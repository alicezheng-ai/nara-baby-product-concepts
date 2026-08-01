# Nara · Pattern Explainer (prototype)

A standalone, no-build-step prototype of an in-app agent for Nara Baby: a
**pattern explainer** with **anomaly hints** and a **next-nap / wake-window
prediction**, seeded from a real ~96-hour export and fully editable in the
browser.

![Preview](./prototype-preview.png)

*The preview above is a static mockup illustrating the design, not an
automated screenshot — the actual app looks the same, rendered live from
the log data.*

## Run it

No install needed.

```
open index.html
```

or serve the folder so relative fetches behave normally:

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

## What's in here

| File | Purpose |
|---|---|
| `index.html` | Page shell, loads fonts + `styles.css` + `app.js` |
| `styles.css` | Design tokens (dark "twilight nursery" palette) and layout |
| `app.js` | All app logic: state, wake-window math, anomaly rules, the explainer, and rendering |
| `prototype-preview.png` | Static preview image of the UI |

## The three capabilities

**1. Wake Arc + next-nap prediction.** Age is computed live from a birth
date against a wake-window baseline table (age-bracketed, in minutes). The
arc fills as awake time accrues since the last completed nap; it switches
to an "asleep since…" state automatically when the most recent sleep entry
has no end time yet — which is the actual current state in the seeded data.

**2. Anomaly hints.** Rule-based and deliberately conservative: flags a nap
well outside the recent average, an awake stretch past the baseline window,
a notably short breastfeed, or an unusually long stretch since the last wet
diaper. Defaults to "tracking close to the recent norm" when nothing trips —
it's meant to reduce noise, not manufacture alerts.

**3. Pattern explainer ("Ask").** Answers questions like *"why was the last
nap long?"* or *"when's the next nap likely?"* by reading only the events in
the current log — no invented data. It works two ways:

- **Offline / default:** a rule-based explainer (`explainRuleBased` in
  `app.js`) that pattern-matches the question and answers from the log
  directly. No network call, no key required.
- **Optional live mode:** expand "Use live Claude API" and paste your own
  Anthropic API key to route questions through Claude instead, for a more
  flexible free-text answer. The key lives only in `sessionStorage` for
  that browser tab and is sent solely to `api.anthropic.com`. **This is a
  demo pattern, not a shipping one** — a real product would proxy this
  through a backend rather than hold a key in the client.

## Editable input

The log is fully editable from the UI:

- **Add** a sleep, breastfeed, bottle feed, or diaper entry with the form
  at the bottom of the log card.
- **Delete** any entry with the ✕ on its row.
- **Reference time** is adjustable (defaults to the most recent log entry)
  so you can demo the wake-arc and anomaly logic at any point in the
  timeline, not just "now."
- **Reset to sample data** restores the original seeded log.

All edits persist to `localStorage` in that browser only — nothing is
uploaded or shared.

## About the seed data

The default log is real Nara export data (`export_narababy_sai_20260731.csv`),
narrowed to the most recent ~96 hours and normalized into a flat event
format. The profile is labeled **"Milo"** rather than the real name,
consistent with the pseudonymization used across other public-facing
material built from this data.

## Known gaps (prototype, not production)

- Anomaly thresholds (1.5x / 0.4x / 1.3x multipliers) are hand-picked, not
  calibrated against real false-positive rates — a real version would want
  this tuned against a larger dataset and probably a feedback loop
  ("was this hint useful?").
- The rule-based explainer only recognizes a handful of question shapes
  (nap, wake/next-nap, feed); anything else falls back to a generic prompt.
  The live-Claude path handles open-ended questions much better.
- No multi-device sync — this is single-browser, `localStorage`-backed
  state, intentionally out of scope for this prototype.
