# Nara Baby Product Concepts from a New Parent and TPM

**Author:** Alice Zheng — Senior Technical Program Manager and new parent  
**Context:** Daily use in a two-caregiver, multi-device household during the newborn stage

> An independent product case study inspired by real-world use of Nara Baby.  
> This project is not affiliated with or endorsed by Nara. It uses no proprietary code, private APIs, or real child data.  
> Names used in illustrative scenarios other than the author's are pseudonyms.

## The moment the shared timeline breaks

At 3:07 AM, one parent starts a sleep timer after putting the baby down. At 5:02 AM, the other parent picks up the crying baby, ends that same sleep session on a second phone, and starts a feed.

The first phone still shows the sleep timer running.

Later, the first parent opens that phone and is asked to save a session that was already finalized elsewhere. Saving it again may produce an error or replace the accurate wake time with a later one.

Both caregivers did the right thing. The shared record still became unreliable.

## Why this project exists

Nara Baby's free multi-caregiver tracking is not just a convenient feature. It changes how responsibility can be shared.

When both parents can independently log sleep, feeding, diapers, medicine, and growth, a father or partner does not have to merely “help” while one parent remains the keeper of all baby information. Both caregivers can own the work, understand the baby's day, and hand responsibility back and forth without relying on one exhausted person to maintain the record.

That is the product behavior I value most—and the reason the synchronization edge cases matter.

Two caregivers, multiple phones, active timers, delayed entries, and a crying newborn can move faster than the interface reconciles. The consequence is not merely a messy chart. It is uncertainty about which screen is correct, whose contribution will be preserved, and whether the timeline can still be trusted.

This repository explores how to preserve Nara's collaborative model while making the shared timeline more trustworthy, forgiving, and useful.

---

## The proposals at a glance

| Priority | Product opportunity | User value |
|---|---|---|
| **P0** | Save once, close everywhere | Prevent stale devices from re-saving an already finalized session |
| **P1** | Guided activity transitions | Move from sleep to feeding without managing two timers |
| **P1** | Delay-aware sequencing | Reflect what happened, not merely the order in which it was logged |
| **P2** | Clearer weight visualization | Make measurements and unit conversions easier to interpret |
| **P2** | Memory and keepsake exports | Turn months of tracking into something families can keep |
| **P3** | Data-aware parent insights | Help parents understand their own logs without leaving the app |

The first prototype will focus on the first three proposals as one connected concept:

# Shared Timeline Integrity

> **How might a baby-tracking app preserve one reliable timeline when multiple caregivers log interrupted, overlapping, and delayed activities from different devices?**

---

# 1. Save once, close everywhere

## The real-world problem

An active session can remain open and actionable on several devices after one caregiver has already saved it.

For example:

1. I start a sleep session on Phone A.
2. The same active session appears on Phone B.
3. I end and save the session on Phone B.
4. Later, Phone A still displays the older timer as active.
5. I may accidentally try to save it again, receive an error, or submit a later and less accurate end time.

The same issue can occur between caregivers. My husband may correctly end a session while my phone continues showing a stale, saveable copy.

The problem is not necessarily that two separate sessions were intentionally created. It is that **one logical session still appears writable in more than one state after it has already been finalized**.

## Why it matters

Multi-caregiver tracking only feels empowering when each caregiver can trust that the other person's work will be preserved.

A parent should not have to remember which phone finalized a timer or wonder whether touching an older screen will change the accurate record.

## Desired behavior

A session may be visible and controllable across several devices, but it should be finalized only once.

When any caregiver saves or ends the session:

- that saved record becomes the authoritative version;
- the active timer stops across connected devices;
- stale editable copies are replaced by the finalized result;
- another device cannot silently save the session again with a different end time;
- a later correction is treated as an explicit edit to the saved record, not another finalization.

If a device was offline, it should reconcile when it reconnects and show a plain-language message such as:

> This sleep session was already saved by Theo at 9:42 PM.

The caregiver can then view the saved record or intentionally edit it.

## Technical framing

This is primarily a **stale-state, synchronization, and concurrency-control problem**, not a broad CAP theorem claim.

The product invariant is simple:

> **One logical session has one identity, one lifecycle, and one authoritative finalized record.**

For the lifecycle transition from `active` to `finalized`, accuracy matters more than allowing a stale client to remain independently writable.

A possible implementation could combine:

- a stable session ID generated when the timer starts;
- idempotent finalization requests;
- a server-authoritative session status;
- record revisions or version numbers;
- atomic comparison of the client's expected revision with the current revision;
- cross-device invalidation or refresh;
- an edit history for intentional corrections.

This proposal does not assume or claim anything about Nara's current architecture.

## Acceptance criteria

- A session started on one device appears as the same logical session on another device.
- Ending it on either device ends that session everywhere.
- Repeating the same finalize request does not create another entry or change the saved time.
- If two devices submit competing finalize requests, only one valid `active → finalized` transition is accepted; the other device receives the canonical finalized record and an explicit option to edit it.
- A stale device cannot silently replace the authoritative result.
- Offline devices reconcile safely when they reconnect.
- Intentional edits remain possible and are distinguishable from session finalization.

---

# 2. Guide transitions between active activities

## The real-world problem

A baby wakes crying, so the parent begins feeding immediately. The sleep timer is still active because ending it is less urgent than responding to the baby.

The parent now has two workflows to manage:

1. start the feed;
2. remember to navigate back and end the sleep session.

That reconciliation step is easy to forget during newborn care.

## Product nuance

Sleep and feeding should not be modeled as universally impossible to overlap.

A baby may nurse while drowsy, fall asleep during a feed, or continue comfort nursing after sleep begins. The product should support the common transition without deleting a legitimate overlap.

## Proposed interaction

When a caregiver starts feeding while sleep is active:

> **Milo still has an active sleep session. What happened?**

- **He woke and started feeding**  
  End sleep at the feeding start time and begin feeding.
- **Keep both active**  
  Preserve the overlap.
- **Choose another wake time**  
  Adjust the sleep end time.
- **Cancel**

The reverse flow can apply when sleep begins while a feeding session remains open.

## Design principles

- Recommend the most likely transition without forcing it.
- Use the new activity's start time as the suggested boundary.
- Preserve intentional overlaps.
- Synchronize the chosen transition across devices.
- Provide immediate undo.
- Avoid repeatedly asking after the caregiver has made an intentional choice.

---

# 3. Make delayed logging reflect real event order

## The real-world problem

Parents often log events while holding, soothing, changing, or feeding a crying baby. Save order is therefore not always event order.

### Scenario A: diaper before feeding

My actual sequence is:

> diaper change → feeding

But feeding has a timer, so I start it immediately. I then go back and record the diaper change.

The diaper entry was created later, but it happened first.

### Scenario B: delayed sleep ending

The baby wakes crying. I feed or change him before returning to end the sleep timer.

The sleep start time is accurate, but the recorded end time may reflect when I reopened the app rather than when the baby actually woke.

## Proposed interaction

When a diaper entry is added close to a newly started feed:

> **When did this diaper change happen?**

- Immediately before the feed
- During the feed
- Just now
- Choose a time

When a feed begins while sleep is active:

> **It looks like Milo may have woken before this feed. End sleep when feeding started?**

The caregiver can confirm, adjust, preserve the overlap, or dismiss the suggestion.

## Avoid false precision

The app should not automatically separate activities by an arbitrary minute merely to create visual order.

Two events can share the same displayed minute while retaining their sequence through exact timestamps or an explicit ordering value.

When the caregiver only knows an approximate time, the app should label the value **Estimated** rather than presenting it as exact.

## Design principles

- Detect likely out-of-order events within a short time window.
- Offer one-tap contextual choices instead of a full time editor.
- Support “immediately before” and “immediately after.”
- Preserve the sequence of events that share the same displayed minute.
- Label inferred or approximate timestamps.
- Make all automatic adjustments reversible.
- Do not keep prompting after the user dismisses a suggestion.

---

# Why these three ideas belong together

These are not separate timer enhancements. They address one underlying need:

> **The timeline should represent what happened to the baby, not which caregiver or device happened to save last.**

Together, they create a shared record that is:

- **conflict-safe** across caregivers and devices;
- **transition-aware** when one activity naturally follows another;
- **forgiving** when logging is delayed;
- **transparent** when a time is inferred or edited.

---

# Recommended first prototype

The first interactive prototype should simulate:

- Alice's phone;
- Theo's phone;
- one shared activity timeline;
- an active sleep session visible on both devices;
- finalization from one device;
- immediate closure on the stale device;
- an offline or delayed stale-save attempt;
- a sleep-to-feed transition prompt;
- an intentional-overlap option;
- an out-of-order diaper entry;
- an **Estimated** time indicator;
- undo behavior.

The prototype does not need:

- a production backend;
- real authentication;
- real Nara data;
- reverse-engineered APIs;
- medical interpretation;
- a complete baby-tracking application.

Synthetic caregiver and baby data should be used throughout.

---

# Execution overview

The MVP should establish one invariant:

> **One logical session has one identity, one lifecycle, and one authoritative finalized record.**

A practical prototype can demonstrate this through five layers:

1. **Stable identity:** Create a session ID when the timer starts and share that identity across devices.
2. **Atomic finalization:** Accept one valid `active → finalized` transition and make retries idempotent.
3. **Cross-device reconciliation:** Replace stale active timers with the canonical finalized record.
4. **Explicit correction:** Treat a later time change as an edit with lightweight history, not another save.
5. **Contextual assistance:** Add sleep-to-feed transitions and delay-aware sequencing only after the core lifecycle is reliable.

The detailed state model, request flow, offline behavior, failure cases, instrumentation, test matrix, and staged rollout are documented in [`docs/execution-plan.md`](docs/execution-plan.md).


---

# Additional product opportunities

## 4. Improve weight-chart readability and unit consistency

### Observed problem

A recorded weight can appear visually lower than its y-axis value because the center of a large circular marker represents the measurement while the lower half extends beneath it.

Without a clear guide between the marker's center and the axis, the graph can feel misaligned at a time when parents may be watching weight gain carefully.

### Opportunities

- Surface the exact reading when a point is selected.
- Add a horizontal guide from the point's center to the y-axis.
- Improve marker size, contrast, and selected state.
- Display both systems, for example: `9 lb 3 oz · 4.17 kg`.
- Convert automatically regardless of the entered unit.
- Store one canonical value internally to prevent conversion drift.
- Optionally flag the change since the previous entry.

---

## 5. Turn accumulated logs and photos into family memories

Parents invest substantial effort adding feeds, sleep, milestones, notes, measurements, and photos. After the immediate tracking need passes, that data still has emotional value.

Potential outputs include:

- a printable first-week, first-month, or first-year timeline;
- a photo-and-milestone book;
- a short recap video;
- a “day in the life” visualization;
- monthly feeding, sleep, and growth summaries;
- caregiver notes and favorite moments;
- a structured archive for long-term storage.

Parents should be able to select the date range, categories, photos, and captions before exporting or ordering anything.

This could extend the value of logging from daily coordination into memory preservation.

---

## 6. Add structured, data-aware parent insights

New parents often screenshot their charts and ask an external assistant:

- Is this pattern normal?
- What changed this week?
- How much did the baby eat or sleep?
- What should I mention to the pediatrician?

A useful first version would be a structured **Ask about this data** experience rather than an unrestricted medical chatbot.

Example prompts:

- Summarize feeding during the past 24 hours.
- What changed compared with the previous seven days?
- Show the longest sleep stretches this week.
- Prepare a concise summary for the pediatrician.
- Which entries may be incomplete or overlapping?
- What questions could I ask at the next visit?

The experience should clearly distinguish:

1. calculations from the family's own data;
2. general educational information;
3. situations requiring professional medical advice.

Any generated interpretation should identify the data range, communicate uncertainty, avoid diagnosis, and protect the child's private information.

---

# Product principles

1. **Preserve every caregiver's contribution.**  
   Never silently discard or replace another person's newer work.

2. **Make shared state visible.**  
   A caregiver should know when a session changes elsewhere.

3. **Prefer one-tap transitions.**  
   The parent should not have to navigate backward before responding to the baby.

4. **Infer carefully.**  
   Automate obvious cases and ask when multiple interpretations are reasonable.

5. **Represent uncertainty honestly.**  
   Estimated times should be labeled.

6. **Make corrections reversible.**  
   Every reconciliation should support undo or intentional editing.

7. **Preserve legitimate overlaps.**  
   The product should assist rather than enforce an overly rigid model of infant behavior.

8. **Protect privacy.**  
   Baby data, photos, caregiver identities, and generated insights require explicit safeguards.

---

# How success could be measured

A production implementation could evaluate:

- stale or conflicting finalization attempts;
- duplicate or reopened sessions;
- manual timeline corrections;
- time required to transition between activities;
- acceptance and undo rates for suggested transitions;
- caregiver confidence in timeline accuracy;
- continued participation by multiple caregivers.

Guardrails should include:

- accidental session endings;
- repetitive or intrusive prompts;
- legitimate overlaps incorrectly changed;
- added time required to log a basic event;
- confusion about which caregiver made a change.

---

# Research questions

1. How often do households use more than one device?
2. How frequently does a finalized session remain active elsewhere?
3. How often do two caregivers attempt to edit the same session?
4. Which sleep and feeding overlaps are intentional?
5. How frequently are activities entered late or out of order?
6. Which automatic transitions feel helpful rather than intrusive?
7. Do parents understand and trust an **Estimated** timestamp?
8. How much edit history is useful before it becomes clutter?
9. Should transition preferences be customizable by household?
10. Which insights are useful without crossing into medical diagnosis?

---

# Repository roadmap

- [x] Document the product problem and opportunity areas
- [ ] Create the two-device session-finalization flow
- [ ] Create the sleep-to-feed transition flow
- [ ] Create the delayed diaper-entry flow
- [ ] Define the synthetic data model
- [ ] Build an interactive prototype
- [ ] Test with parents and caregivers
- [ ] Record a short demo
- [ ] Publish findings and iteration notes

---

# Privacy and scope

- Use only synthetic baby and caregiver data in this public repository.
- Do not publish screenshots containing real feeding, sleep, health, weight, or photo data.
- Do not include account identifiers, private endpoints, tokens, or reverse-engineered application code.
- Do not imply that this project represents Nara's current architecture or roadmap.
- Clearly label all prototypes as independent concepts.
- Treat parenting insights as educational rather than diagnostic.
