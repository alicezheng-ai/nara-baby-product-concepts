# MVP Execution Plan: Shared Timeline Integrity

This document expands the implementation approach for the primary case study in the repository README.

The goal is not to prescribe Nara's internal architecture. It is to demonstrate how the proposed behavior could be made technically coherent, testable, observable, and safe to roll out.

## Product invariant

The prototype should demonstrate the product behavior clearly before attempting production-scale infrastructure.

## 1. Define the session lifecycle

The minimum state model is:

```mermaid
stateDiagram-v2
    [*] --> Active: Start session
    Active --> Finalized: Finalize accepted
    Active --> Finalized: Another device finalizes
    Finalized --> Edited: Intentional correction
    Edited --> Edited: Additional correction
```

A finalized session does not return to `Active`. A later timing correction updates the existing record through an explicit edit flow.

The client may also temporarily represent local synchronization states such as:

- `syncing`;
- `offline_pending`;
- `stale`;
- `conflict_resolved`.

These describe the device's relationship to the authoritative session. They do not create additional baby-care sessions.

## 2. Give each logical session one stable identity

The device that starts a timer creates a unique `session_id` immediately rather than waiting until the timer is ended.

A minimal synthetic record could look like:

```json
{
  "session_id": "sleep_01JABC123",
  "child_id": "child_demo",
  "activity_type": "sleep",
  "status": "active",
  "started_at": "2026-07-16T03:07:00-07:00",
  "ended_at": null,
  "version": 1,
  "started_by": "caregiver_alice",
  "finalized_by": null,
  "updated_at": "2026-07-16T03:07:02-07:00"
}
```

Every device refers to this same `session_id`. A second phone should subscribe to or fetch the existing active session rather than create a competing representation of it.

## 3. Make finalization atomic and idempotent

A device finalizing the session sends:

- `session_id`;
- proposed `ended_at`;
- `expected_version`;
- a unique `request_id`;
- caregiver identity.

Conceptually:

```http
POST /sessions/sleep_01JABC123/finalize
Idempotency-Key: request_01JXYZ789
```

```json
{
  "expected_version": 1,
  "ended_at": "2026-07-16T05:02:00-07:00",
  "finalized_by": "caregiver_theo"
}
```

The server performs one atomic transition:

```text
Finalize only when:
session_id matches
AND status = active
AND version = expected_version
```

When accepted, the server:

1. sets the status to `finalized`;
2. records the end time and caregiver;
3. increments the version;
4. persists the canonical record;
5. publishes the updated state to other devices.

Repeating the same request returns the same result rather than creating a new entry.

## 4. Reconcile the other devices

The expected cross-device flow is:

```mermaid
sequenceDiagram
    participant A as Phone A
    participant S as Session service
    participant B as Phone B

    A->>S: Start sleep (session ID, version 1)
    S-->>B: Sleep is active
    B->>S: Finalize at 5:02 AM (expected version 1)
    S-->>B: Finalized record, version 2
    S-->>A: Replace active timer with version 2
    A->>S: Stale finalize attempt (expected version 1)
    S-->>A: Already finalized; return version 2
```

Phone A should stop displaying an actionable timer as soon as it receives version 2.

If Phone A was offline, its pending request should reconcile when connectivity returns. It should receive the canonical session rather than create a duplicate or silently replace the end time.

## 5. Separate finalization from editing

This distinction is important:

- **Finalize:** complete an active session once.
- **Edit:** intentionally correct an already finalized record.

If the stale device believes the end time should be different, the interface should not retry finalization. It should show the saved record and offer an explicit edit action:

> Theo saved this sleep session ending at 5:02 AM. Change the end time?

An edit should record:

- the previous value;
- the new value;
- who changed it;
- when it changed;
- an optional reason.

A lightweight history protects caregiver trust without requiring a complicated version-control interface.

## 6. Add the transition and sequencing layer

After the core session lifecycle works, add contextual rules:

### Active sleep → new feeding

1. Detect the active sleep session.
2. Ask whether the baby woke and began feeding.
3. On confirmation, finalize sleep at the feed start time.
4. Start the feed.
5. publish both changes as one coordinated transition;
6. allow undo.

### Newly logged diaper near a feed

1. Detect that the diaper entry was created shortly after the feed began.
2. Ask whether it happened before, during, or after the feed.
3. Preserve the user's selected relationship.
4. Avoid fabricating precision when the exact second is unknown.
5. Mark an inferred time as `Estimated` where appropriate.

The first prototype can implement these rules locally with synthetic state. The interaction—not production infrastructure—is the initial object of testing.

## 7. Design the failure states explicitly

The prototype should include more than the happy path.

| Condition | Expected experience |
|---|---|
| Another device already finalized the session | Replace the timer with the saved result |
| A stale device tries to finalize | Return the canonical record; do not duplicate |
| The device is offline | Queue the request and reconcile on reconnect |
| Two devices submit different end times | Accept one lifecycle transition; offer explicit edit on the other |
| A real sleep/feed overlap is intended | Allow the caregiver to keep both active |
| An inferred sequence is wrong | Offer immediate undo or correction |
| Real-time update fails | Refresh on foreground/open and display sync status |

## 8. Instrument and test the risky behaviors

Useful prototype events include:

- `session_started`;
- `session_finalized`;
- `stale_finalize_attempted`;
- `canonical_record_returned`;
- `session_edit_started`;
- `transition_prompt_shown`;
- `transition_accepted`;
- `transition_dismissed`;
- `transition_undone`;
- `estimated_time_confirmed`.

The test matrix should cover:

- two caregivers on two online devices;
- one caregiver switching devices;
- one device temporarily offline;
- duplicate network retries;
- two different end times submitted close together;
- intentional sleep/feed overlap;
- late diaper entry before feeding;
- app backgrounding and reopening.

## 9. Roll out in small, reversible stages

A production rollout could proceed as:

1. **Observe:** measure stale-session and duplicate-finalization behavior without changing the interface.
2. **Protect:** make finalization idempotent and reject stale writes.
3. **Inform:** show who finalized the session and when.
4. **Assist:** introduce guided sleep/feed transitions.
5. **Infer carefully:** add delay-aware sequencing behind a feature flag.
6. **Tune:** use acceptance, dismissal, undo, and correction rates to refine prompts.

The key guardrail is that the basic act of starting or ending a timer must not become slower or more confusing.
