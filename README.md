# 🏈 Sleeper Lab

A zero-dependency fantasy football **sleeper finder** and live draft companion. Open it on draft day, filter by position, and let a transparent value-over-ADP engine surface the cheap players with the most upside.

**Live site:** https://srathish.github.io/ff-sleeper-tool/

## What it does

- **Sleeper Score** — every player gets a 0–100 score blending *value vs ADP*, *opportunity*, *upside*, and a *risk* penalty.
- **Tunable engine** — sliders re-weight the model to fit your league (PPR, best-ball, superflex, etc.). Changes recompute instantly.
- **Live draft board** — mark players as drafted; picks persist in your browser so a refresh never loses your board.
- **Filter & sort** — by position, search, or any metric.
- **Fully static** — just HTML/CSS/JS. No build, no backend, no API keys.

## How the score works

A sleeper isn't just *cheap* — it's a genuinely good player going **later than their quality warrants**. So value is measured as a quality-vs-price gap, not raw lateness:

```
quality   = 0.30·opportunity + 0.30·upside + 0.20·talent + 0.20·situation
expected  = what the market pays for at this ADP (early pick ≈ 95, late ≈ 45)
valueGap  = quality − expected            (positive = underpriced = sleeper fuel)

score     = weighted blend of (50 + valueGap), opportunity, upside
          − risk penalty (scaled by the risk slider)
```

The full, readable formula lives in [`app.js`](app.js) → `computeSleeperScore()`.

## Editing the player pool

All players and their signals live in [`data.js`](data.js). Each entry is plain data —
adjust `adp`, `opportunity`, `upside`, `risk`, or the scouting `note` and the board updates on reload.

## What I learned

- **Modeling a fuzzy idea as a transparent formula.** A "sleeper" is intuition; turning it into a defensible score forced me to separate *intrinsic quality* from *price (ADP)* and define value as the gap between them — not just "who's cheap."
- **Why naive scoring misleads.** My first version ranked the cheapest players highest regardless of talent. Testing the output (not just the code) exposed it, and I reworked the math to measure quality-vs-price instead.
- **Weighting and normalization.** Blending several 0–100 signals with user-adjustable weights, then normalizing so the total weight doesn't distort the scale.
- **State persistence in the browser.** Using `localStorage` so draft picks and slider settings survive a refresh — no backend needed.
- **Rendering UI from data.** Driving the whole board off a single data array and a render function, so editing `data.js` updates everything.
- **Shipping a static site on GitHub Pages.** Structuring a no-build project (HTML/CSS/JS) and deploying it straight from the repo root.

## Run locally

```bash
# any static server works
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy

Hosted on GitHub Pages from the `main` branch root. Push changes and the site updates automatically.
