# Back to It

A gym-floor training log for your phone, built from the "Back to It — gym-floor redesign" canvas.
Plain HTML/CSS/JS with no build step. It works offline once loaded, and everything you log stays on the phone.

## Files

| File | What it is |
|---|---|
| `program.json` | **Your training program.** Claude rewrites this when your program changes. |
| `index.html`, `styles.css`, `app.js` | The app |
| `sw.js`, `manifest.webmanifest`, `icon*` | Offline support and the home-screen icon |

## The loop with Claude

1. Train and log in the app.
2. On **This week**, tap **Copy log for Claude** and paste it into chat. You get the last 6 weeks: sets, swaps, skipped exercises and warm-ups.
3. Claude sends back an updated program as JSON. Either:
   - tap **Update program** in the app and paste it in (works right away, no redeploy), or
   - have Claude update `program.json` and redeploy the files.

Your logged history is never touched by a program change. Sessions you haven't started this week switch to the new plan, and the ones you've started keep their sets.

## program.json format

```json
{
  "name": "Back to It — 3 lifts + 2 easy runs",
  "updated": "2026-11-27T12:00",
  "weekSummary": "optional — replaces the line under THIS WEEK",
  "warmup": { "steps": [{ "title": "Easy cardio · 5–8 min", "detail": "…" }], "note": "optional pink line" },
  "sessions": [
    {
      "id": "A", "name": "Session A", "focus": "Chest & quads", "minutes": 48,
      "days": ["Mon"], "kind": "lift",
      "exercises": [
        {
          "name": "Incline DB press",
          "group": "main",
          "target": "Top set 4–6, then 2 × 8–10",
          "unit": "kg",
          "sets": [[26, 6], [22, 9], [22, 8]],
          "variants": ["Dumbbell", "Machine"],
          "alternatives": ["Flat DB press", "Incline barbell bench"]
        }
      ]
    }
  ],
  "library": ["Exercise names offered when adding or swapping"]
}
```

- **kind**: `lift` (shows the warm-up), or `run`. For a `run` session with one exercise per day in `days`, each run fills in its own day.
- **group**: `main` (Main lifts), `ss` (Superset, blue outline), `fin` (Finishers), `run`, `list`. Anything else becomes its own grey section.
- **unit**: `kg` (weight × reps), `bw` (bodyweight reps), `s` (timed hold, seconds), `km` (distance).
- **sets**: the starting point for each set. `[kg, reps]` for `kg`; a plain number for the others (`[10, 10]` means 2 sets of 10). Once you've logged an exercise, the app pre-fills from your last session instead.
- A `target` starting with "Top set" labels the rows TOP, B1, B2…
- Bump `updated` whenever the program changes. That's how the phone knows a deployed `program.json` is new.

## Running it

On this Mac:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. To use it on your iPhone, host these files on any HTTPS static host (GitHub Pages works). Open the page in Safari, then choose **Share › Add to Home Screen**.
