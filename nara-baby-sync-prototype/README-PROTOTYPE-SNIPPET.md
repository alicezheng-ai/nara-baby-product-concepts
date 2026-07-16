## Interactive prototype

The first prototype explores **save once, close everywhere** behavior for a shared sleep session.

It simulates two caregiver phones and one authoritative session record, including:

- immediate cross-device closure when both phones are online;
- an offline phone retaining stale local state;
- rejection of a second finalization attempt;
- recovery to the canonical saved record;
- an explicit edit path for intentional corrections.

Open [`prototype/sync/index.html`](prototype/sync/index.html) locally or follow the instructions in [`prototype/sync/README.md`](prototype/sync/README.md).
