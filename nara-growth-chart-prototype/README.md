# Growth Chart Fix: Show What the Numbers Mean

This is the second interactive prototype in the Nara Baby Product Concepts repository.

It demonstrates one narrow product problem and its fix:

> A growth chart that reports weight in one unit on the Y-axis and a different unit in the tooltip is asking a sleep-deprived parent to do conversion math at 3 AM.

## What the prototype demonstrates

### Unit toggle fix

- Selecting **kg** renders the Y-axis labels and the tooltip value in kilograms.
- Selecting **lbs** re-renders both surfaces simultaneously.
- In the original Nara app: the axis was labeled in lbs; the tooltip reported kg. Two surfaces, two units, no indication they diverged.

### Dot encoding fix

- Every confirmed measurement renders as a **solid filled circle**.
- The latest data point gets an amber halo as a "you are here" marker.
- In the original Nara app: the selected data point appeared as an open circle, which visually reads as projected or empty — not confirmed.

### Always-visible dual-unit context

- The stats card shows both kg and lbs simultaneously, regardless of the active toggle.
- Hovering a dot reveals a tooltip with both units — no conversion required.
- In the original: the two units were split across surfaces. You had to calculate whether the data point even landed where it should.

### Percentile visual hierarchy

- The **50th percentile (median)** curve is thickest and darkest.
- The 25th and 75th are medium weight.
- The 3rd and 97th are faint and dashed.
- In the original: nine lines at equal stroke weight competed visually with the baby's actual trajectory.

## Run locally

No installation or build step required.

Open `index.html` directly in any browser, or serve this folder locally:

```
cd nara-growth-chart-prototype
python3 -m http.server 8000
```

Then open:

```
http://localhost:8000
```

## Publish with GitHub Pages

Because this prototype has no build step, it can be published directly from the repository.

One simple structure is:

```
nara-baby-product-concepts/
└── nara-growth-chart-prototype/
    ├── index.html
    ├── styles.css
    ├── app.js
    └── README.md
```

GitHub Pages can publish a root or `/docs` folder directly. Because this prototype lives under `nara-growth-chart-prototype`, a later iteration can either:

- move the demo into a dedicated Pages branch;
- copy it into a `/docs/nara-growth-chart-prototype` site folder; or
- add a small deployment workflow.

For the first iteration, reviewing it locally is enough.

## Prototype boundaries

This is an interaction and state-model prototype, not a production implementation.

It intentionally does not include:

- real Nara accounts or authentication;
- a real backend or Nara API;
- persistent storage;
- real-time networking;
- real caregiver or child data;
- a live connection to WHO reference data.

The WHO percentile curves are computed from published reference tables via linear interpolation. The baby measurements are sourced from a Nara app screenshot and used here only to illustrate the visualization problem.

## Key implementation decisions represented

- Unit toggle drives the Y-axis label and tooltip value simultaneously
- Solid dot encoding for every confirmed measurement
- Always-visible dual-unit stats card (both kg and lbs rendered at once)
- Percentile visual hierarchy via stroke weight and dash pattern
- Inline "what this fixes" panel for case-study review — togglable, same pattern as the server-state panel in the sync prototype

## Suggested usability questions

- Is it immediately clear that the unit toggle changes every number on screen?
- Does the amber halo read as "most recent measurement" without a label?
- Does showing both units in the stats card feel useful, or cluttered?
- Is the visual contrast between the 50th percentile curve and the outer bands clear enough on a phone screen?
- Is the "What this fixes" panel useful for explaining the case study, or should it be hidden in a consumer-facing test?
