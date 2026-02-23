# 📓 Market Journal

A local-first prediction market trade journal. Track your positions, log your thesis, review outcomes, and measure your calibration over time.

Built for prediction market traders who want to get better at predicting, not just betting.

## Why?

Most traders track P&L but not *reasoning*. Market Journal captures both — your thesis at entry, notes during, and post-mortem at resolution. Over time, the calibration stats reveal whether your confidence matches reality.

## Install

```bash
cd ~/Projects/market-journal
npm link
```

Now `mj` is available globally.

## Commands

| Command | Description |
|---------|-------------|
| `mj add` | Log a new position (interactive prompts) |
| `mj list` | Show all positions |
| `mj open` | Show open positions only |
| `mj resolved` | Show resolved positions |
| `mj resolve` | Mark a position as won/lost/closed |
| `mj note` | Add a note to an open position |
| `mj stats` | Performance analytics & confidence calibration |
| `mj export` | Export journal as markdown |

## What Gets Tracked

- **Market question** — the actual prediction
- **Side & price** — YES/NO at what price
- **Thesis** — *why* you took this position
- **Confidence** — 1-10 self-rated confidence
- **Tags** — categorize by topic (politics, crypto, sports, etc.)
- **Notes** — ongoing observations as the market evolves
- **Outcome & P&L** — final resolution with post-mortem
- **Calibration** — are you as good as you think? Stats don't lie.

## Data

Everything stored locally in `data/positions.json`. No cloud, no accounts, no tracking. Your data stays on your machine.

## Platforms

Works with any prediction market — Polymarket, Kalshi, Metaculus, PredictIt, or custom. Just a label.

## License

MIT
