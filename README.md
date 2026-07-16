# Shared Timeline Integrity for Collaborative Baby Tracking

> An independent product concept inspired by real-world use of Nara Baby.  
> This project is not affiliated with, endorsed by, or based on proprietary code from Nara.  
> Any future prototype will use synthetic caregiver and baby data only.

## Project summary

Nara Baby's free multi-caregiver tracking is one of its most valuable product choices.

It allows fathers, partners, grandparents, and other caregivers to do more than “help.” They can independently own feeding, sleep, diapering, and other essential baby-care responsibilities while staying aligned through one shared timeline.

That collaborative model is empowering, but it also creates a difficult product problem: multiple people and devices may view or update the same active session at nearly the same time.

At the same time, new parents rarely log events under ideal conditions. They may be holding a crying baby, switching immediately from a diaper change to feeding, beginning the next activity before ending the previous timer, or recording an event several minutes after it happened.

The opportunity is to make the shared timeline more trustworthy without making tracking slower or more complicated.

---

## Core problem statement

**Parents need a shared baby-care timeline that remains accurate when multiple caregivers log interrupted, overlapping, and delayed activities from different devices.**

Today, several related situations can reduce confidence in the timeline:

1. A device may display stale session state after another device or caregiver has already changed the entry.
2. A caregiver may accidentally save an older version and overwrite or duplicate newer work.
3. A parent may begin feeding before ending an active sleep session because the baby woke crying.
4. A parent may record a diaper change after starting a feeding timer even though the diaper change happened first.
5. Session end times may reflect when the parent returned to the app rather than when the real-world activity ended.

These are not isolated usability issues. Together, they affect whether families can trust the shared record.

---

## Technical framing

This is primarily a **synchronization, concurrency-control, and stale-state problem**, rather than a direct application of the CAP theorem.

The desired behavior is:

- do not silently overwrite newer caregiver contributions;
- make repeated saves safe rather than duplicative;
- keep active-session state synchronized across devices;
- detect likely activity transitions;
- ask for the smallest possible decision when the correct timeline is ambiguous;
- preserve history when two legitimate edits conflict.

Potential implementation patterns include:

- client-generated event IDs;
- idempotent writes;
- record versioning;
- optimistic concurrency checks;
- server-authoritative active-session state;
- real-time subscription or refresh behavior;
- field-level conflict resolution;
- a lightweight edit history.

This concept does not assume or claim anything about Nara's current architecture.

---

# MVP concept: Conflict-Safe Shared Tracking

The first prototype should focus on three connected workflows:

1. Prevent stale or conflicting saves.
2. Guide transitions between active sessions.
3. Support delayed and out-of-order logging.

These three workflows form one coherent product concept rather than three unrelated feature requests.

---

## 1. Prevent stale or conflicting session saves

### Example scenario: two devices

1. Alice starts a sleep session on iPhone 1.
2. The same active sleep session appears on iPhone 2.
3. Alice uses iPhone 2 to begin or record a breastfeeding session.
4. Later, she returns to iPhone 1, which still displays an older version of the sleep session.
5. The app asks her to save the stale sleep session again or allows an older save to conflict with the newer timeline.

### Example scenario: two caregivers

1. Sid ends or edits a sleep or feeding session.
2. Alice still has an older version open on her phone.
3. Alice continues another workflow and accidentally saves the stale version.
4. Sid's newer contribution may be overwritten, duplicated, or reopened.

### Why it matters

Multi-caregiver tracking only feels empowering when each caregiver can trust that their work will be preserved.

Silent “last write wins” behavior is especially risky because the parent may not realize that the timeline has changed.

### Proposed behavior

Once an event is saved or changed, all connected devices should receive the latest state.

A stale device should not be allowed to silently overwrite a newer record.

When a stale write is attempted, the app should explain the conflict in plain language:

> This sleep session was already ended on another device at 9:42 PM.

The caregiver could then:

- use the latest version;
- view what changed;
- add a separate entry;
- merge non-conflicting changes;
- cancel without changing the timeline.

### Functional requirements

- Give every event a unique ID before submission.
- Treat retries of the same action as the same write, not a new entry.
- Track a revision or version for editable records.
- Detect updates based on an older revision.
- Refresh active sessions across devices promptly.
- Attribute meaningful changes to a caregiver and timestamp.
- Preserve a lightweight edit history for corrected or merged sessions.
- Never silently discard or overwrite newer user-entered data.
- Allow users to recover gracefully when a device reconnects after being offline.

### Prototype interaction

The prototype can simulate two screens:

- **Alice's phone**
- **Sid's phone**

A tester should be able to start a session on one device, change it on the other, and observe how the stale device updates or resolves the conflict.

---

## 2. Guide transitions between active sessions

### Example scenario

A sleep timer remains active when the baby wakes and begins feeding.

The parent starts the feeding timer immediately because the baby is crying, then later has to return to the sleep entry to end it.

### Important product nuance

Sleep and feeding should not be treated as universally impossible to overlap.

Some babies nurse while drowsy, fall asleep during a feed, or continue comfort nursing after sleep begins. Some caregivers may intentionally track both sessions.

Therefore, the app should not simply block overlapping sleep and feeding. It should recognize a **likely transition** and make the common action easy while preserving legitimate overlaps.

### Proposed interaction

When a caregiver starts feeding while sleep is active:

> Sai still has an active sleep session. What happened?

Options:

- **He woke and started feeding**  
  End sleep at the feeding start time and begin feeding.
- **Keep both active**  
  Preserve the overlap.
- **Choose another wake time**  
  Adjust the sleep end time.
- **Cancel**

The reverse workflow can apply when sleep begins while a feeding session remains active.

### Functional requirements

- Detect when a newly started activity commonly follows another active activity.
- Offer a recommended transition without forcing it.
- Use the new event's start time as the suggested boundary.
- Allow a custom boundary time.
- Preserve intentional overlaps.
- Update the transition across all connected devices.
- Provide an immediate undo action.
- Avoid repeated prompts when the caregiver has already made an intentional choice.

---

## 3. Support delayed and out-of-order logging

New parents often prioritize the baby over the record, so **save order is not always event order**.

### Example scenario: diaper before feeding

Alice changes Sai's diaper and then immediately begins feeding him.

She starts the feeding timer first so that the feeding start time is accurate. She then goes back and records the diaper change.

Because the diaper entry is created later, the timeline may place it after the feeding event even though it happened first.

### Example scenario: delayed sleep ending

Sai wakes crying.

Alice begins feeding or changes his diaper before returning to the app to end the sleep session.

The recorded sleep end time may reflect when Alice reopened the app, not when Sai actually woke.

### Proposed interaction

When a diaper entry is added close to a newly started feed:

> When did this diaper change happen?

Options:

- **Immediately before the feed**
- **During the feed**
- **Just now**
- **Choose a time**

When a feed starts while sleep is still active:

> It looks like Sai may have woken before this feed. End sleep when feeding started?

The caregiver can confirm, adjust, keep the overlap, or dismiss the suggestion.

### Avoid false precision

The app should not automatically separate events by an arbitrary minute unless that reflects the caregiver's choice.

Two events may occur within the same displayed minute. The data model can preserve their order using exact timestamps or an explicit sequence value while the interface displays both as occurring at, for example, 9:12 PM.

When the parent only knows the approximate timing, the entry can be labeled **Estimated**.

### Functional requirements

- Detect likely out-of-order events within a configurable time window.
- Offer context-aware quick choices rather than opening a full time editor.
- Support “immediately before” and “immediately after” relationships.
- Allow events to share the same displayed minute while preserving sequence.
- Label inferred or approximate times.
- Allow manual correction and undo.
- Do not repeatedly prompt after the caregiver dismisses a suggestion.
- Avoid making assumptions when multiple sequences are equally plausible.

---

# Product principles

1. **Preserve every caregiver's contribution.**  
   Never silently discard or overwrite another person's newer work.

2. **Make shared state visible.**  
   A caregiver should know when an active session has changed elsewhere.

3. **Prefer one-tap transitions.**  
   Parents should not need to navigate backward to close one session before beginning the next.

4. **Infer carefully.**  
   Automate obvious transitions, but ask when more than one interpretation is reasonable.

5. **Represent uncertainty honestly.**  
   Estimated times should be labeled rather than displayed as exact.

6. **Make corrections reversible.**  
   Parents should be able to undo an automatic reconciliation.

7. **Preserve legitimate overlaps.**  
   The app should assist with likely transitions without enforcing an overly rigid model of infant behavior.

8. **Protect privacy.**  
   Baby data, photos, caregiver identity, and generated insights require explicit privacy controls.

---

# User stories

- As a caregiver using a second device, I want an ended session to update everywhere so I do not accidentally save it again.
- As a caregiver, I want to know when another person changed the entry I am viewing so I do not overwrite their work.
- As a parent holding a crying baby, I want starting a feed to help me close the prior sleep session in one step.
- As a parent logging a diaper change after starting a feed, I want the timeline to reflect the order in which the activities actually happened.
- As a parent reviewing the day, I want estimated and edited times to be transparent so I understand how accurate the timeline is.
- As a co-parent, I want both caregivers' contributions preserved so shared tracking feels like shared ownership.

---

# MVP acceptance criteria

The interactive prototype should demonstrate all of the following:

1. A sleep session is started from Alice's simulated device.
2. The session appears as active on Sid's simulated device.
3. Sid ends or edits the session.
4. Alice's stale screen cannot silently overwrite Sid's newer change.
5. The app explains the conflict and provides safe resolution choices.
6. Starting a feed while sleep is active offers a one-tap transition.
7. The caregiver can intentionally preserve overlapping sleep and feeding sessions.
8. A diaper entry created after a feed can be placed immediately before it.
9. Events can share the same displayed minute while retaining the correct sequence.
10. Estimated or system-adjusted times are visibly identified.
11. A reconciliation can be undone.
12. The prototype uses synthetic data only.

---

# Potential success measures

A production implementation could evaluate:

- rate of conflicting session updates;
- rate of duplicate or reopened sessions;
- number of manual timeline corrections;
- time required to move from one activity to another;
- percentage of suggested transitions accepted;
- percentage of system adjustments later undone;
- caregiver-reported confidence in timeline accuracy;
- continued participation by more than one caregiver.

Guardrail metrics should include:

- accidental session endings;
- unwanted or repetitive prompts;
- legitimate overlaps incorrectly modified;
- increased time to log a basic event;
- confusion about which caregiver made a change.

---

# Additional product opportunities

These ideas are valuable, but they should remain outside the first prototype so the project has a focused and testable scope.

## A. Improve weight-chart readability

### Observed problem

A recorded weight of 9 pounds can appear visually lower than the 9-pound y-axis label because the chart uses the **center of a large hollow circle** as the plotted value.

The lower half of the circle extends below the true value, and the lack of a clear horizontal guide makes the point look incorrectly positioned.

This is mathematically understandable once explained, but visually confusing at a moment when parents may be carefully monitoring weight gain.

### Opportunities

- Show the exact measurement when a point is selected.
- Display a horizontal guide from the point's center to the y-axis.
- Improve marker size, contrast, and selected state.
- Verify label alignment and scaling near unit boundaries.
- Display both unit systems, such as `9 lb 3 oz · 4.17 kg`.
- Convert automatically regardless of which unit the parent enters.
- Store one canonical value internally to avoid conversion drift.
- Optionally show change since the previous measurement.
- Avoid implying a medical assessment unless validated growth references are used and clearly explained.

---

## B. Turn tracked data into family memories

Parents invest substantial effort adding feeds, sleep, milestones, notes, and photos.

That accumulated data has emotional value beyond daily tracking and could become a meaningful record of early parenthood.

Potential outputs include:

- a printable first-week, first-month, or first-year timeline;
- a photo-and-milestone book;
- a short recap video;
- a “day in the life” visualization;
- monthly sleep, feeding, and growth summaries;
- caregiver notes and favorite moments;
- a structured export package for long-term storage.

Parents should be able to select a date range, choose which categories and photos to include, edit generated captions, and preview the result before exporting or ordering anything.

---

## C. Add structured, data-aware parent insights

Parents frequently screenshot activity logs and ask an external AI assistant whether a pattern looks normal, what changed, or what they should ask a pediatrician.

A safer initial concept would be a structured **Ask about this data** experience rather than an unrestricted medical chatbot.

Example prompts:

- Summarize feeding during the past 24 hours.
- What changed compared with Sai's previous seven days?
- Show the longest sleep stretches this week.
- Prepare a concise summary for the pediatrician.
- Which entries may be incomplete or overlapping?
- What questions could I ask at the next well-child visit?

The experience should distinguish among:

1. calculations based on the family's own data;
2. general educational information;
3. situations that require professional medical advice.

Any AI-generated interpretation should:

- identify the data range used;
- avoid diagnosis;
- make uncertainty visible;
- protect the child's private data;
- explain when information is educational rather than medical;
- provide appropriate escalation language for urgent concerns.

---

# Prioritization

| Priority | Opportunity | Rationale |
|---|---|---|
| P0 | Conflict-safe multi-device saves | Protects trust and prevents loss, duplication, or corruption of shared data |
| P1 | Guided active-session transitions | Reduces repetitive work during common newborn-care transitions |
| P1 | Sequence-aware delayed logging | Reflects how parents actually enter data under interruption |
| P2 | Weight-chart readability and dual units | Improves interpretation of an important health-related view |
| P2 | Memory products and richer export | Creates long-term value from data parents already enter |
| P3 | Data-aware parent insights | High potential, but requires substantial privacy, safety, and trust design |

---

# Recommended first prototype

The first interactive prototype should answer this question:

> **How might a baby-tracking app preserve a reliable shared timeline when multiple caregivers log interrupted, overlapping, and delayed activities from different devices?**

The prototype should include:

- two simulated caregiver devices;
- a shared activity timeline;
- an active sleep session;
- a stale-save conflict;
- a plain-language conflict resolution screen;
- a one-tap sleep-to-feed transition;
- an intentional-overlap option;
- an out-of-order diaper-entry flow;
- an estimated-time indicator;
- undo behavior.

It does not need:

- a production backend;
- real authentication;
- real Nara data;
- reverse-engineered APIs;
- medical analysis;
- a complete baby-tracking application.

---

# Research questions

Before proposing a production solution, this project should test:

1. How often do families use more than one device?
2. How often do two caregivers edit or end the same session?
3. Which activity overlaps are intentional?
4. How frequently are events entered late or out of order?
5. Which automatic transitions feel helpful versus intrusive?
6. What information do caregivers need when a conflict occurs?
7. Do parents understand and trust an **Estimated** timestamp?
8. How much edit history is useful before it becomes clutter?
9. Should common transition behavior be customizable by family?
10. At what point does an insight feature feel helpful rather than medically overconfident?

---

# Privacy and safety boundaries

- Use only synthetic baby and caregiver data in the public repository.
- Do not publish screenshots containing Sai's real health, feeding, sleep, weight, or photo data.
- Do not include account identifiers, API tokens, private endpoints, or reverse-engineered application code.
- Treat generated parenting information as educational, not diagnostic.
- Do not claim that this concept represents Nara's current technical architecture.
- Clearly label all screens as an independent concept.
- Do not use Nara's logo or visual assets in a way that implies endorsement.

---

# Planned repository structure

```text
nara-baby-product-concepts/
├── README.md
├── docs/
│   ├── product-requirements.md
│   ├── user-flows.md
│   ├── technical-notes.md
│   └── research-plan.md
├── prototype/
├── screenshots/
├── demo/
└── LICENSE
```

For the first commit, `README.md` is enough.

---

# Next steps

1. Create the public GitHub repository.
2. Add this `README.md`.
3. Convert the MVP into three or four user-flow diagrams.
4. Sketch the two-device conflict workflow.
5. Build a small interactive mobile prototype with synthetic data.
6. Test the prototype with several parents or caregivers.
7. Revise the product brief based on observed confusion.
8. Record a short demo and add it to the repository.
9. Contact Nara with a concise, appreciative product note and the finished case study.

