# Sync Prototype: Save Once, Close Everywhere

This is the first interactive prototype for the **Shared Timeline Integrity** concept.

It demonstrates one narrow product invariant:

> One logical session has one identity, one lifecycle, and one authoritative finalized record.

## What the prototype demonstrates

### Online sync path

1. Alice starts a sleep session.
2. The same session ID and version appear on Theo's phone.
3. Theo ends the sleep session.
4. The server accepts one `active → finalized` transition.
5. Both online phones immediately replace the active timer with the same finalized record.

### Offline recovery path

1. Alice starts the shared session and then goes offline.
2. Theo finalizes the session at 5:02 AM.
3. Alice's stale phone still shows its older active copy.
4. Alice queues a later 5:08 AM finalization while offline.
5. When Alice reconnects, the server rejects the second lifecycle transition and returns the canonical 5:02 AM record.
6. Alice can accept that record or explicitly edit it to 5:08 AM.

The edit creates a new version. It does not masquerade as another session finalization.

## Run locally

No installation or build command is required.

You can open `index.html` directly, or serve this folder locally:

```bash
cd prototype/sync
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Publish with GitHub Pages

Because the prototype has no build step, it can be published directly from the repository.

One simple structure is:

```text
prototype/
└── sync/
    ├── index.html
    ├── styles.css
    ├── app.js
    └── README.md
```

GitHub Pages can publish a root or `/docs` folder directly. Because this prototype lives under `prototype/sync`, a later iteration can either:

- move the demo into a dedicated Pages branch;
- copy it into a `/docs/prototype/sync` site folder; or
- add a small deployment workflow.

For the first iteration, reviewing it locally is enough.

## Prototype boundaries

This is an interaction and state-model prototype, not a production implementation.

It intentionally does not include:

- real accounts or authentication;
- a real backend;
- persistent storage;
- real-time networking;
- Nara data or private APIs;
- real caregiver or child data.

The simulated “server” is an in-memory JavaScript object. The two phone interfaces hold separate local copies so stale and offline states can be demonstrated.

## Key implementation decisions represented

- Stable session identity created at start time
- Server-authoritative session lifecycle
- Idempotent conceptual finalization
- Versioned records
- Stale-write protection
- Cross-device invalidation
- Explicit edits after finalization
- Offline reconciliation
- Visible event history

## Suggested usability questions

1. Is it clear that both phones refer to the same session?
2. Does the immediate closure on the other online phone feel expected?
3. Is the offline conflict explanation understandable without technical language?
4. Is “Use saved record” the right default action?
5. Does separating “finalize” from “edit” make sense to caregivers?
6. Is the server-state panel useful for explaining the case study, or should it be hidden in a consumer-facing test?
