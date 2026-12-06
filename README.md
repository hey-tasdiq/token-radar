# token-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/hey-tasdiq/token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/hey-tasdiq/token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A token launch radar: it reads a sealed snapshot of every protocol DefiLlama tracks, works out which ones still record no token and are not a wrapped or staked product of one that trades, ranks them by what their launch would be worth, and shows the board, a detail view for each protocol and the steps to farm it.

How the value is worked out: a protocol is pre-token when its record carries no market cap, no CoinGecko id and no symbol. The house watchlist rule (no exchange, no versioned name, no Bridge / Liquid Staking / Liquid Restaking / Restaked BTC product, no wrapped or staked name) is applied to every row, not just the watchlist. Implied value is calibrated from the snapshot itself: each category's multiple is the median market-cap/TVL of its live-token protocols (global median as fallback), with a sublinear TVL taper, a damped 7-day growth factor, a saturating maturity factor from the listing date, and a small multi-chain bonus. No protocol name is ever special-cased. Live-token protocols are kept apart and shown at their market values, never mixed into the ranked board. Every row carries a 6-step farm plan with a concrete cost and time.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input /path/to/snapshot.json
```

`main.ts` (Node 22, standard library only) reads the snapshot, writes the ranked board to `board.json`, the dashboard data to `data.js`, copies `dashboard/` and `screenshots/` to the output, and writes `dossier.json` with the vendored make.fun library. Run it twice and the outputs are byte-identical.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zjaaxq0a&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
