/* ==========================================================
   Nara · Pattern Explainer — prototype
   Vanilla JS, no build step. Open index.html directly, or serve
   the folder with any static server.

   Data: seeded from a real ~96-hour Nara export (profile
   pseudonymized as "Milo" per standard practice for anything
   that leaves a private context — see README). Fully editable
   from the UI; edits persist to localStorage in this browser.
   ========================================================== */

const STORAGE_KEY = "nara-pattern-explainer:events:v1";
const API_KEY_STORAGE = "nara-pattern-explainer:api-key";
const BABY_NAME = "Milo";
const BIRTH_DATE = new Date("2026-06-12T00:00:00");

// ---------- Seed data (real logs, pseudonymized profile) ----------
const SEED_EVENTS = [
  {"type":"feed","method":"breast","start":"2026-07-27T11:16:47","durationMin":10.0,"side":"right"},
  {"type":"diaper","start":"2026-07-27T12:15:59","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-27T13:40:00","durationMin":10.0,"side":"left"},
  {"type":"diaper","start":"2026-07-27T14:16:39","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-27T16:54:00","durationMin":13.0,"side":"left+right"},
  {"type":"diaper","start":"2026-07-27T17:41:05","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-27T19:44:00","durationMin":13.3,"side":"left"},
  {"type":"sleep","start":"2026-07-27T20:45:30","end":"2026-07-28T01:09:34","durationMin":264.1},
  {"type":"feed","method":"breast","start":"2026-07-28T01:11:32","durationMin":6.7,"side":"right"},
  {"type":"sleep","start":"2026-07-28T01:34:00","end":"2026-07-28T01:46:48","durationMin":12.8},
  {"type":"feed","method":"breast","start":"2026-07-28T03:19:00","durationMin":11.0,"side":"left"},
  {"type":"sleep","start":"2026-07-28T03:20:07","end":"2026-07-28T05:20:00","durationMin":119.9},
  {"type":"feed","method":"breast","start":"2026-07-28T05:28:00","durationMin":5.0,"side":"right"},
  {"type":"sleep","start":"2026-07-28T05:35:00","end":"2026-07-28T07:10:00","durationMin":95.0},
  {"type":"feed","method":"breast","start":"2026-07-28T07:30:00","durationMin":5.0,"side":"left"},
  {"type":"diaper","start":"2026-07-28T07:30:20","kind":"Dirty Wet"},
  {"type":"sleep","start":"2026-07-28T08:15:00","end":"2026-07-28T08:53:37","durationMin":38.6},
  {"type":"diaper","start":"2026-07-28T09:57:12","kind":"Wet"},
  {"type":"feed","method":"breast","start":"2026-07-28T10:50:00","durationMin":10.0,"side":"left+right"},
  {"type":"sleep","start":"2026-07-28T11:05:00","end":"2026-07-28T12:50:00","durationMin":105.0},
  {"type":"feed","method":"breast","start":"2026-07-28T12:58:00","durationMin":9.2,"side":"right"},
  {"type":"diaper","start":"2026-07-28T13:15:21","kind":"Dirty Wet"},
  {"type":"sleep","start":"2026-07-28T13:25:00","end":"2026-07-28T14:32:18","durationMin":67.3},
  {"type":"feed","method":"breast","start":"2026-07-28T14:33:36","durationMin":4.8,"side":"left"},
  {"type":"sleep","start":"2026-07-28T15:01:08","end":"2026-07-28T16:41:20","durationMin":100.2},
  {"type":"diaper","start":"2026-07-28T16:45:10","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-28T16:58:30","durationMin":21.7,"side":"left+right"},
  {"type":"sleep","start":"2026-07-28T18:08:50","end":"2026-07-28T18:38:00","durationMin":29.2},
  {"type":"diaper","start":"2026-07-28T18:40:57","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-28T18:44:51","durationMin":12.2,"side":"left"},
  {"type":"feed","method":"breast","start":"2026-07-28T19:14:19","durationMin":9.0,"side":"right"},
  {"type":"diaper","start":"2026-07-28T20:15:51","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-28T20:27:00","durationMin":7.2,"side":"left"},
  {"type":"sleep","start":"2026-07-28T20:44:26","end":"2026-07-28T21:51:40","durationMin":67.2},
  {"type":"feed","method":"breast","start":"2026-07-28T21:53:00","durationMin":36.2,"side":"left+right"},
  {"type":"sleep","start":"2026-07-28T22:41:04","end":"2026-07-29T01:18:28","durationMin":157.4},
  {"type":"feed","method":"breast","start":"2026-07-29T01:21:38","durationMin":17.6,"side":"left+right"},
  {"type":"sleep","start":"2026-07-29T01:40:33","end":"2026-07-29T01:55:52","durationMin":15.3},
  {"type":"sleep","start":"2026-07-29T02:14:03","end":"2026-07-29T04:44:53","durationMin":150.8},
  {"type":"diaper","start":"2026-07-29T04:48:20","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-29T04:52:01","durationMin":9.9,"side":"left+right"},
  {"type":"sleep","start":"2026-07-29T05:34:38","end":"2026-07-29T06:31:35","durationMin":57.0},
  {"type":"diaper","start":"2026-07-29T07:11:41","kind":"Dirty Wet"},
  {"type":"sleep","start":"2026-07-29T07:45:40","end":"2026-07-29T09:05:00","durationMin":79.3},
  {"type":"feed","method":"breast","start":"2026-07-29T09:11:07","durationMin":7.5,"side":"left"},
  {"type":"sleep","start":"2026-07-29T09:20:00","end":"2026-07-29T09:40:00","durationMin":20.0},
  {"type":"diaper","start":"2026-07-29T09:50:02","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-29T10:00:49","durationMin":3.9,"side":"right"},
  {"type":"diaper","start":"2026-07-29T10:20:16","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-29T10:39:41","durationMin":12.9,"side":"right"},
  {"type":"sleep","start":"2026-07-29T11:08:55","end":"2026-07-29T11:23:37","durationMin":14.7},
  {"type":"feed","method":"breast","start":"2026-07-29T11:31:14","durationMin":17.1,"side":"left"},
  {"type":"sleep","start":"2026-07-29T11:49:00","end":"2026-07-29T13:08:04","durationMin":79.1},
  {"type":"diaper","start":"2026-07-29T13:10:35","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-29T13:16:17","durationMin":13.6,"side":"right"},
  {"type":"sleep","start":"2026-07-29T14:03:40","end":"2026-07-29T15:47:49","durationMin":104.2},
  {"type":"feed","method":"breast","start":"2026-07-29T15:58:12","durationMin":19.9,"side":"left+right"},
  {"type":"diaper","start":"2026-07-29T16:30:38","kind":"Dirty Wet"},
  {"type":"diaper","start":"2026-07-29T17:20:24","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-29T17:46:24","durationMin":17.2,"side":"left+right"},
  {"type":"sleep","start":"2026-07-29T18:01:19","end":"2026-07-29T18:18:00","durationMin":16.7},
  {"type":"sleep","start":"2026-07-29T19:00:00","end":"2026-07-29T20:32:48","durationMin":92.8},
  {"type":"diaper","start":"2026-07-29T20:40:23","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-29T20:48:11","durationMin":14.6,"side":"left"},
  {"type":"sleep","start":"2026-07-29T21:03:45","end":"2026-07-29T23:24:38","durationMin":140.9},
  {"type":"feed","method":"breast","start":"2026-07-29T23:26:43","durationMin":8.7,"side":"right"},
  {"type":"sleep","start":"2026-07-29T23:36:45","end":"2026-07-30T01:59:00","durationMin":142.2},
  {"type":"feed","method":"breast","start":"2026-07-30T01:59:16","durationMin":6.6,"side":"left"},
  {"type":"diaper","start":"2026-07-30T02:16:04","kind":"Wet"},
  {"type":"sleep","start":"2026-07-30T02:21:11","end":"2026-07-30T04:06:42","durationMin":105.5},
  {"type":"feed","method":"breast","start":"2026-07-30T04:08:02","durationMin":6.1,"side":"right"},
  {"type":"sleep","start":"2026-07-30T04:16:33","end":"2026-07-30T06:45:00","durationMin":148.4},
  {"type":"diaper","start":"2026-07-30T06:50:32","kind":"Dirty Wet"},
  {"type":"diaper","start":"2026-07-30T07:15:01","kind":"Dirty Wet"},
  {"type":"feed","method":"bottle","start":"2026-07-30T07:25:32","volumeOz":1.8},
  {"type":"sleep","start":"2026-07-30T08:22:00","end":"2026-07-30T08:55:53","durationMin":33.9},
  {"type":"diaper","start":"2026-07-30T08:41:30","kind":"Wet"},
  {"type":"feed","method":"breast","start":"2026-07-30T09:02:35","durationMin":10.5,"side":"left"},
  {"type":"diaper","start":"2026-07-30T09:41:36","kind":"Dirty Wet"},
  {"type":"sleep","start":"2026-07-30T10:16:41","end":"2026-07-30T11:25:00","durationMin":68.3},
  {"type":"feed","method":"breast","start":"2026-07-30T11:26:06","durationMin":10.0,"side":"left+right"},
  {"type":"diaper","start":"2026-07-30T11:45:41","kind":"Wet"},
  {"type":"sleep","start":"2026-07-30T11:55:19","end":"2026-07-30T12:49:41","durationMin":54.4},
  {"type":"feed","method":"breast","start":"2026-07-30T12:52:56","durationMin":13.7,"side":"left"},
  {"type":"sleep","start":"2026-07-30T13:08:13","end":"2026-07-30T14:08:19","durationMin":60.1},
  {"type":"diaper","start":"2026-07-30T14:10:21","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-30T14:18:07","durationMin":11.0,"side":"right"},
  {"type":"sleep","start":"2026-07-30T14:32:37","end":"2026-07-30T15:42:48","durationMin":70.2},
  {"type":"feed","method":"breast","start":"2026-07-30T15:46:44","durationMin":9.0,"side":"right"},
  {"type":"sleep","start":"2026-07-30T15:59:40","end":"2026-07-30T16:29:13","durationMin":29.6},
  {"type":"diaper","start":"2026-07-30T16:50:12","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-30T17:02:04","durationMin":9.9,"side":"left"},
  {"type":"sleep","start":"2026-07-30T17:20:37","end":"2026-07-30T17:40:00","durationMin":19.4},
  {"type":"diaper","start":"2026-07-30T17:46:40","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-30T17:49:37","durationMin":12.2,"side":"left"},
  {"type":"feed","method":"breast","start":"2026-07-30T18:43:00","durationMin":10.3,"side":"right"},
  {"type":"diaper","start":"2026-07-30T19:30:12","kind":"Dirty Wet"},
  {"type":"sleep","start":"2026-07-30T19:42:00","end":"2026-07-30T19:54:00","durationMin":12.0},
  {"type":"feed","method":"bottle","start":"2026-07-30T19:56:28","volumeOz":1.0},
  {"type":"feed","method":"bottle","start":"2026-07-30T20:08:16","volumeOz":1.0},
  {"type":"feed","method":"bottle","start":"2026-07-30T20:35:46","volumeOz":1.0},
  {"type":"sleep","start":"2026-07-30T20:38:00","end":"2026-07-30T23:57:00","durationMin":199.0},
  {"type":"feed","method":"breast","start":"2026-07-31T00:00:24","durationMin":11.2,"side":"left"},
  {"type":"sleep","start":"2026-07-31T00:13:41","end":"2026-07-31T02:56:32","durationMin":162.8},
  {"type":"diaper","start":"2026-07-31T03:00:40","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-31T03:03:35","durationMin":7.5,"side":"right"},
  {"type":"sleep","start":"2026-07-31T03:23:00","end":"2026-07-31T05:38:55","durationMin":135.9},
  {"type":"feed","method":"breast","start":"2026-07-31T05:40:51","durationMin":9.8,"side":"left"},
  {"type":"diaper","start":"2026-07-31T05:58:11","kind":"Dirty Wet"},
  {"type":"sleep","start":"2026-07-31T06:20:00","end":"2026-07-31T06:40:00","durationMin":20.0},
  {"type":"feed","method":"breast","start":"2026-07-31T06:48:34","durationMin":15.9,"side":"left"},
  {"type":"feed","method":"bottle","start":"2026-07-31T08:23:44","volumeOz":2.7},
  {"type":"diaper","start":"2026-07-31T09:00:29","kind":"Dirty Wet"},
  {"type":"feed","method":"breast","start":"2026-07-31T09:12:13","durationMin":9.8,"side":"right"},
  {"type":"sleep","start":"2026-07-31T09:24:13","end":"2026-07-31T09:53:45","durationMin":29.6},
  {"type":"sleep","start":"2026-07-31T10:07:12","end":null,"durationMin":null,"inProgress":true}
];

// ---------- Wake-window baseline table (minutes, by age bracket) ----------
const WAKE_WINDOW_TABLE = [
  { maxWeeks: 2, min: 45, max: 60 },
  { maxWeeks: 4, min: 60, max: 75 },
  { maxWeeks: 6, min: 60, max: 90 },
  { maxWeeks: 8, min: 75, max: 105 },
  { maxWeeks: 12, min: 90, max: 120 },
  { maxWeeks: Infinity, min: 105, max: 135 },
];

function baselineForAge(weeks) {
  const b = WAKE_WINDOW_TABLE.find((x) => weeks <= x.maxWeeks) || WAKE_WINDOW_TABLE.at(-1);
  return { min: b.min, max: b.max, mid: Math.round((b.min + b.max) / 2) };
}

function ageAt(now) {
  const days = Math.floor((now - BIRTH_DATE) / 86400000);
  return { days, weeks: days / 7 };
}

// ---------- State ----------
let state = {
  events: loadEvents(),
  now: latestReferenceTime(loadEvents()),
  showAllLogs: false,
};

function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    /* fall through to seed */
  }
  return structuredClone(SEED_EVENTS);
}

function saveEvents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.events));
}

function latestReferenceTime(events) {
  const times = events.map((e) => new Date(e.start)).filter((d) => !isNaN(d));
  if (times.length === 0) return new Date();
  return new Date(Math.max(...times.map((d) => d.getTime())));
}

function resetToSeed() {
  state.events = structuredClone(SEED_EVENTS);
  state.now = latestReferenceTime(state.events);
  saveEvents();
  render();
}

// ---------- Derived helpers ----------
function sortedEvents() {
  return [...state.events].sort((a, b) => new Date(a.start) - new Date(b.start));
}

function completedSleeps() {
  return sortedEvents().filter((e) => e.type === "sleep" && e.end);
}

function currentSleepInProgress() {
  const sleeps = sortedEvents().filter((e) => e.type === "sleep");
  const last = sleeps.at(-1);
  return last && !last.end ? last : null;
}

function lastCompletedSleep() {
  const s = completedSleeps();
  return s.at(-1) || null;
}

function recentFeeds(n = 6) {
  return sortedEvents().filter((e) => e.type === "feed").slice(-n);
}

// ---------- Anomaly detection (rule-based, conservative) ----------
function detectAnomalies(baseline, now) {
  const hints = [];
  const inProgress = currentSleepInProgress();
  const naps = completedSleeps().slice(-8);
  const avgNap = naps.length ? naps.reduce((a, n) => a + n.durationMin, 0) / naps.length : null;

  if (!inProgress) {
    const last = lastCompletedSleep();
    if (last && avgNap && naps.length > 3) {
      if (last.durationMin > avgNap * 1.5) {
        hints.push({
          tone: "flare",
          text: `The last nap ran ${Math.round(last.durationMin)}m, well past the recent ${Math.round(
            avgNap
          )}m average — a longer stretch like this can shift the next feed and wake time.`,
        });
      } else if (last.durationMin < avgNap * 0.4) {
        hints.push({
          tone: "flare",
          text: `The last nap was only ${Math.round(last.durationMin)}m, short against the recent ${Math.round(
            avgNap
          )}m average — short naps often mean the next awake window runs shorter too.`,
        });
      }
    }
    if (last) {
      const awakeMins = (now - new Date(last.end)) / 60000;
      if (awakeMins > baseline.max * 1.3) {
        hints.push({
          tone: "flare",
          text: `${BABY_NAME} has been awake ${Math.round(
            awakeMins
          )}m, past the usual ${baseline.min}–${baseline.max}m window for this age — overtiredness can make the next nap harder to land.`,
        });
      }
    }
  }

  const feeds = recentFeeds(8);
  const durationsMin = feeds.filter((f) => f.method === "breast" && f.durationMin != null);
  if (durationsMin.length >= 4) {
    const last = durationsMin.at(-1);
    const prior = durationsMin.slice(0, -1);
    const avg = prior.reduce((a, f) => a + f.durationMin, 0) / prior.length;
    if (last.durationMin < avg * 0.4) {
      hints.push({
        tone: "flare",
        text: `Last breastfeed lasted ${last.durationMin.toFixed(
          1
        )}m, short next to the recent ${avg.toFixed(1)}m average — one short feed alone usually isn't a concern.`,
      });
    }
  }

  const wetDiapers = sortedEvents()
    .filter((e) => e.type === "diaper" && (e.kind || "").toLowerCase().includes("wet"));
  if (wetDiapers.length) {
    const lastWet = new Date(wetDiapers.at(-1).start);
    const hoursSince = (now - lastWet) / 3600000;
    if (hoursSince > 6) {
      hints.push({
        tone: "flare",
        text: `It's been ${hoursSince.toFixed(1)}h since the last wet diaper — worth keeping an eye on.`,
      });
    }
  }

  if (hints.length === 0) {
    hints.push({ tone: "sage", text: "Today's pattern is tracking close to the recent norm." });
  }
  return hints;
}

// ---------- Wake Arc SVG (signature visual) ----------
function wakeArcSVG(awakeMinutes, targetMinutes, overdue) {
  const size = 220;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2 + 10;
  const startAngle = Math.PI;
  const pctRaw = targetMinutes > 0 ? awakeMinutes / targetMinutes : 0;
  const pct = Math.min(Math.max(pctRaw, 0), 1);
  const sweep = Math.PI * pct;
  const endAngle = startAngle + sweep;

  const pt = (a) => ({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  const start = pt(startAngle);
  const end = pt(endAngle);
  const trackEnd = pt(startAngle + Math.PI);
  const largeArc = sweep > Math.PI ? 1 : 0;

  const fill = overdue ? "#E58C7A" : pct > 0.85 ? "#F0B86E" : "#B9AEE0";

  return `
  <svg width="${size}" height="${cy + stroke}" viewBox="0 0 ${size} ${cy + stroke}">
    <path d="M ${start.x} ${start.y} A ${r} ${r} 0 1 1 ${trackEnd.x} ${trackEnd.y}"
      fill="none" stroke="#2C3A56" stroke-width="${stroke}" stroke-linecap="round" />
    <path d="M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}"
      fill="none" stroke="${fill}" stroke-width="${stroke}" stroke-linecap="round" />
    <circle cx="${end.x}" cy="${end.y}" r="${stroke * 0.55}" fill="${fill}" />
  </svg>`;
}

// ---------- Pattern explainer: rule-based fallback (always works, no key needed) ----------
function explainRuleBased(question, baseline, now) {
  const q = question.toLowerCase();
  const naps = completedSleeps().slice(-8);
  const avgNap = naps.length ? naps.reduce((a, n) => a + n.durationMin, 0) / naps.length : null;
  const last = lastCompletedSleep();
  const inProgress = currentSleepInProgress();
  const feeds = recentFeeds(6);

  if (q.includes("nap") && (q.includes("long") || q.includes("short") || q.includes("why"))) {
    if (!last) return "There's no completed nap in the current log to compare.";
    const diff = last.durationMin - (avgNap || last.durationMin);
    const direction = diff > 0 ? "longer than" : "close to or shorter than";
    return `The last completed nap ran ${Math.round(last.durationMin)} minutes, starting at ${fmtTime(
      last.start
    )}. That's ${direction} the recent average of ${avgNap ? Math.round(avgNap) : "n/a"} minutes across the last ${naps.length} naps in the log. Nap length varies a lot at this age and isn't usually a sign of anything on its own — it's more useful as one data point alongside the awake window before and after it.`;
  }

  if (q.includes("wake") || q.includes("next nap") || q.includes("when")) {
    if (inProgress) {
      return `${BABY_NAME} is currently asleep — this nap started at ${fmtTime(
        inProgress.start
      )}. Once it ends, the next nap would be predicted around ${baseline.mid} minutes later, based on the ${
        baseline.min
      }–${baseline.max} minute typical window for this age.`;
    }
    if (last) {
      const awakeMins = Math.round((now - new Date(last.end)) / 60000);
      const remaining = baseline.mid - awakeMins;
      return remaining > 0
        ? `${BABY_NAME} has been awake ${awakeMins} minutes since the last nap ended at ${fmtTime(
            last.end
          )}. Based on the typical ${baseline.min}–${baseline.max} minute window for this age, the next nap is likely in about ${remaining} minutes.`
        : `${BABY_NAME} has been awake ${awakeMins} minutes, past the typical ${baseline.min}–${baseline.max} minute window for this age. The next nap may already be due.`;
    }
    return "There's no completed nap yet in the current log to predict from.";
  }

  if (q.includes("feed") || q.includes("eat") || q.includes("breastfe") || q.includes("bottle")) {
    if (!feeds.length) return "There are no feeds in the current log.";
    const lastFeed = feeds.at(-1);
    const detail =
      lastFeed.method === "breast"
        ? `${lastFeed.durationMin?.toFixed(1)} minutes (${lastFeed.side || "side not logged"})`
        : `${lastFeed.volumeOz} oz by bottle`;
    return `The last feed was at ${fmtTime(lastFeed.start)} — ${detail}. Over the last ${
      feeds.length
    } feeds in the log, the pattern looks fairly typical for this stretch; ask about a specific feed's duration or volume for more detail.`;
  }

  return `I can answer questions about naps, wake windows, and feeds using the entries in the log below — try asking something like "why was the last nap long?" or "when's the next nap likely?"`;
}

function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function fmtRel(iso, now) {
  const mins = Math.round((now - new Date(iso)) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m ago`;
}

// ---------- Live Claude API (optional — needs a user-supplied key) ----------
function summarizeLogsForPrompt(baseline, now) {
  const recent = sortedEvents().slice(-40);
  const lines = recent.map((e) => {
    if (e.type === "sleep") {
      return e.end
        ? `Sleep: started ${fmtRel(e.start, now)}, lasted ${Math.round(e.durationMin)} min.`
        : `Sleep: started ${fmtRel(e.start, now)}, still in progress.`;
    }
    if (e.type === "feed") {
      return e.method === "breast"
        ? `Breastfeed: ${fmtRel(e.start, now)}, ${e.durationMin?.toFixed(1)} min (${e.side || "side unknown"}).`
        : `Bottle feed: ${fmtRel(e.start, now)}, ${e.volumeOz} oz.`;
    }
    return `Diaper (${e.kind}): ${fmtRel(e.start, now)}.`;
  });
  const age = ageAt(now);
  return `Baby age: ~${Math.floor(age.days / 7)} weeks ${age.days % 7} days.
Typical awake window for this age: ${baseline.min}-${baseline.max} minutes.
Recent log, oldest first:
${lines.join("\n")}`;
}

async function askLiveClaude(question, baseline, now, apiKey) {
  const system = `You are a calm, precise infant-care pattern explainer inside a baby-tracking app.
Answer ONLY using the data below — never invent feeds, naps, or times that aren't listed.
If the data doesn't cover the question, say so plainly rather than guessing.
Keep the answer to 2-4 short sentences, plain language, no bullet points, no headers.

DATA:
${summarizeLogsForPrompt(baseline, now)}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 400,
      system,
      messages: [{ role: "user", content: question }],
    }),
  });
  if (!res.ok) throw new Error(`API responded ${res.status}`);
  const data = await res.json();
  return (data.content || [])
    .map((b) => (b.type === "text" ? b.text : ""))
    .filter(Boolean)
    .join("\n")
    .trim();
}

// ---------- Rendering ----------
const app = document.getElementById("app");

function render() {
  const now = state.now;
  const age = ageAt(now);
  const baseline = baselineForAge(age.weeks);
  const inProgress = currentSleepInProgress();
  const last = lastCompletedSleep();
  const awakeMinutes = !inProgress && last ? (now - new Date(last.end)) / 60000 : 0;
  const overdue = !inProgress && last && awakeMinutes > baseline.max;
  const nextNapEstimate =
    !inProgress && last ? new Date(new Date(last.end).getTime() + baseline.mid * 60000) : null;
  const anomalies = detectAnomalies(baseline, now);

  const events = sortedEvents().reverse();
  const visibleEvents = state.showAllLogs ? events : events.slice(0, 12);
  const storedKey = sessionStorage.getItem(API_KEY_STORAGE) || "";

  app.innerHTML = `
    <div class="shell">
      <div class="eyebrow">Nara · Pattern Explainer</div>
      <div class="title">${Math.floor(age.days / 7)}w ${age.days % 7}d old</div>
      <div class="subtitle">Typical awake window: ${baseline.min}–${baseline.max} min</div>

      <div class="arc-card">
        ${
          inProgress
            ? `
          ${wakeArcSVG(0, baseline.mid, false)}
          <div class="asleep-pill"><span class="dot"></span> Asleep since ${fmtTime(inProgress.start)}</div>
          <div class="arc-sub">${fmtRel(inProgress.start, now)}</div>
        `
            : `
          ${wakeArcSVG(awakeMinutes, baseline.mid, overdue)}
          <div class="arc-label ${overdue ? "overdue" : ""}">
            ${
              overdue
                ? `Overdue by ~${Math.round(awakeMinutes - baseline.mid)}m`
                : `Next nap in ~${Math.max(0, Math.round(baseline.mid - awakeMinutes))}m`
            }
          </div>
          <div class="arc-sub">
            Awake ${Math.round(awakeMinutes)}m · predicted ${
                nextNapEstimate ? fmtTime(nextNapEstimate) : "—"
              }
          </div>
        `
        }
        <div class="now-control">
          <span>Reference time:</span>
          <input type="datetime-local" id="now-input" value="${toLocalInputValue(now)}" />
          <button id="now-reset">Use latest log entry</button>
        </div>
      </div>

      <div class="section-title">Anomaly hints</div>
      <div class="hints">
        ${anomalies
          .map((a) => `<div class="hint ${a.tone}"><span class="dot"></span><div>${escapeHtml(a.text)}</div></div>`)
          .join("")}
      </div>

      <div class="section-title">Ask about the pattern</div>
      <div class="ask-row">
        <input type="text" id="question-input" placeholder="Why was the last nap so long?" />
        <button id="ask-btn">Ask</button>
      </div>
      <div class="suggested-qs">
        <button data-q="Why was the last nap long?">Why was the last nap long?</button>
        <button data-q="When's the next nap likely?">Next nap timing</button>
        <button data-q="How was the last feed?">Last feed</button>
      </div>
      <div id="answer-slot"></div>

      <details class="api-toggle">
        <summary>Use live Claude API (optional — needs your own key)</summary>
        <div class="api-body">
          <div>Without a key, "Ask" uses a built-in rule-based explainer below — no network call, works offline. Paste an API key here to route questions through Claude instead. The key is kept only in this browser tab's session storage, never sent anywhere but api.anthropic.com, and is not suitable for a shipped product — a real integration would call this from a backend.</div>
          <input type="password" id="api-key-input" placeholder="sk-ant-..." value="${escapeHtml(storedKey)}" />
        </div>
      </details>

      <div class="section-title">Log (${events.length} entries)</div>
      <div class="log-card">
        <div class="log-toolbar">
          <span class="count">Showing ${visibleEvents.length} of ${events.length}</span>
          <div class="actions">
            ${
              events.length > 12
                ? `<button id="toggle-all">${state.showAllLogs ? "Show less" : "Show all"}</button>`
                : ""
            }
            <button id="reset-seed" class="danger">Reset to sample data</button>
          </div>
        </div>
        <div class="log-list">
          ${visibleEvents.map((e) => logRow(e, now)).join("")}
        </div>

        <form class="add-form" id="add-form">
          <div>
            <label>Type</label>
            <select id="f-type">
              <option value="sleep">Sleep</option>
              <option value="feed-breast">Breastfeed</option>
              <option value="feed-bottle">Bottle feed</option>
              <option value="diaper">Diaper</option>
            </select>
          </div>
          <div>
            <label>Start</label>
            <input type="datetime-local" id="f-start" value="${toLocalInputValue(now)}" required />
          </div>
          <div id="f-extra-1"></div>
          <div id="f-extra-2"></div>
          <div class="submit-row full">
            <button type="submit">Add entry</button>
          </div>
        </form>
      </div>

      <div class="footnote">
        Prototype — seeded from a real ~96h Nara export, profile pseudonymized as "${BABY_NAME}."
        Edits persist to this browser only (localStorage), nothing is uploaded.
      </div>
    </div>
  `;

  wireEvents(baseline, now);
  renderFormExtras();
}

function logRow(e, now) {
  let label, meta;
  if (e.type === "sleep") {
    label = "sleep";
    meta = e.end
      ? `Sleep · ${Math.round(e.durationMin)}m`
      : `Sleep · in progress`;
  } else if (e.type === "feed") {
    label = "feed";
    meta =
      e.method === "breast"
        ? `Breastfeed · ${e.durationMin?.toFixed(1)}m (${e.side || "?"})`
        : `Bottle · ${e.volumeOz} oz`;
  } else {
    label = "diaper";
    meta = `Diaper · ${e.kind || "?"}`;
  }
  return `
    <div class="log-row ${label}" data-id="${e.id || ""}" data-start="${e.start}">
      <span class="tag"></span>
      <span class="meta">${escapeHtml(meta)}<span class="when">${fmtTime(e.start)} · ${fmtRel(
    e.start,
    now
  )}</span></span>
      <span class="row-actions"><button class="del-btn" data-start="${e.start}" title="Delete">✕</button></span>
    </div>`;
}

function renderFormExtras() {
  const type = document.getElementById("f-type").value;
  const extra1 = document.getElementById("f-extra-1");
  const extra2 = document.getElementById("f-extra-2");
  extra1.innerHTML = "";
  extra2.innerHTML = "";

  if (type === "sleep") {
    extra1.innerHTML = `<label>End (optional)</label><input type="datetime-local" id="f-end" />`;
  } else if (type === "feed-breast") {
    extra1.innerHTML = `<label>Duration (min)</label><input type="number" step="0.1" id="f-duration" placeholder="10" />`;
    extra2.innerHTML = `<label>Side</label>
      <select id="f-side"><option value="left">left</option><option value="right">right</option><option value="left+right">left+right</option></select>`;
  } else if (type === "feed-bottle") {
    extra1.innerHTML = `<label>Volume (oz)</label><input type="number" step="0.1" id="f-volume" placeholder="2.5" />`;
  } else if (type === "diaper") {
    extra1.innerHTML = `<label>Kind</label>
      <select id="f-kind"><option>Wet</option><option>Dirty Wet</option><option>Dirty</option></select>`;
  }
}

function toLocalInputValue(date) {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

// ---------- Event wiring ----------
function wireEvents(baseline, now) {
  document.getElementById("now-input").addEventListener("change", (e) => {
    state.now = new Date(e.target.value);
    render();
  });
  document.getElementById("now-reset").addEventListener("click", () => {
    state.now = latestReferenceTime(state.events);
    render();
  });

  document.getElementById("reset-seed").addEventListener("click", () => {
    if (confirm("Replace the current log with the original sample data? This clears your edits.")) {
      resetToSeed();
    }
  });

  const toggleAll = document.getElementById("toggle-all");
  if (toggleAll) {
    toggleAll.addEventListener("click", () => {
      state.showAllLogs = !state.showAllLogs;
      render();
    });
  }

  document.querySelectorAll(".del-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const start = btn.dataset.start;
      state.events = state.events.filter((e) => e.start !== start);
      saveEvents();
      render();
    });
  });

  document.getElementById("f-type").addEventListener("change", renderFormExtras);

  document.getElementById("add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("f-type").value;
    const start = document.getElementById("f-start").value;
    if (!start) return;
    const startISO = new Date(start).toISOString().slice(0, 19);

    let entry;
    if (type === "sleep") {
      const endVal = document.getElementById("f-end")?.value;
      const end = endVal ? new Date(endVal).toISOString().slice(0, 19) : null;
      entry = {
        type: "sleep",
        start: startISO,
        end,
        durationMin: end ? (new Date(end) - new Date(startISO)) / 60000 : null,
      };
    } else if (type === "feed-breast") {
      entry = {
        type: "feed",
        method: "breast",
        start: startISO,
        durationMin: parseFloat(document.getElementById("f-duration")?.value) || 0,
        side: document.getElementById("f-side")?.value || "left",
      };
    } else if (type === "feed-bottle") {
      entry = {
        type: "feed",
        method: "bottle",
        start: startISO,
        volumeOz: parseFloat(document.getElementById("f-volume")?.value) || 0,
      };
    } else {
      entry = { type: "diaper", start: startISO, kind: document.getElementById("f-kind")?.value || "Wet" };
    }

    state.events.push(entry);
    saveEvents();
    render();
  });

  const askBtn = document.getElementById("ask-btn");
  const questionInput = document.getElementById("question-input");
  const answerSlot = document.getElementById("answer-slot");
  const apiKeyInput = document.getElementById("api-key-input");

  apiKeyInput.addEventListener("change", () => {
    sessionStorage.setItem(API_KEY_STORAGE, apiKeyInput.value.trim());
  });

  async function runAsk(q) {
    if (!q.trim()) return;
    answerSlot.innerHTML = `<div class="answer-box">Thinking…</div>`;
    const apiKey = sessionStorage.getItem(API_KEY_STORAGE);
    try {
      let answer;
      if (apiKey) {
        answer = await askLiveClaude(q, baseline, now, apiKey);
      } else {
        answer = explainRuleBased(q, baseline, now);
      }
      answerSlot.innerHTML = `<div class="answer-box">${escapeHtml(answer)}</div>`;
    } catch (err) {
      answerSlot.innerHTML = `<div class="answer-box error">Couldn't get a live answer (${escapeHtml(
        err.message
      )}). Falling back to the built-in explainer:<br/><br/>${escapeHtml(
        explainRuleBased(q, baseline, now)
      )}</div>`;
    }
  }

  askBtn.addEventListener("click", () => runAsk(questionInput.value));
  questionInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runAsk(questionInput.value);
  });
  document.querySelectorAll(".suggested-qs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      questionInput.value = btn.dataset.q;
      runAsk(btn.dataset.q);
    });
  });
}

render();
