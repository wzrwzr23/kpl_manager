# KPL Manager

A lightweight browser game where you manage a King Pro League (王者荣耀职业联赛 / Honor of Kings esports) club: pick a team, manage a budget, and buy/sell pro players on the transfer market to build the strongest squad — Football-Manager style, but for KPL.

Pure HTML/CSS/JS, no build step, no canvas — just DOM and `localStorage`.

## Play locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## How it works

- Pick one of the 18 real 2026 KPL Summer Split clubs to manage.
- You start with a budget (万 = 10k CNY, an invented in-game currency) and that club's actual reported starting five.
- **Transfer market**: browse every player from every other club (plus free agents), filter by position/club/name, and sign anyone you can afford.
- **My squad**: sell players back to free agency for 70% of their value to fund new signings.
- **All clubs**: see every club's roster size and squad rating; jump straight to their players in the market.
- Progress autosaves to `localStorage`. "重新开始" wipes your save and starts over.

## About the data

Club names and full rosters are drawn from the official 2026 KPL Summer Split "大名单" (full roster) reveal posts published around June 8, 2026, plus surrounding match-lineup reporting. All 18 clubs now have real, named players (no placeholders) — squad sizes vary (5 to 12) because clubs carry different amounts of bench depth. KPL rosters change constantly mid-season (transfers, loans, rotations), and this was compiled from search snippets and screenshots of source posts, so mistakes are possible — an earlier version had AG's roster wrong entirely (fixed) and a few other teams only partially filled in (also fixed after re-checking against the official roster-reveal images). If you spot a wrong name, flag it — treat this as a best-effort snapshot, not an official source.

Player **overall ratings and market values are invented for gameplay** — KPL clubs don't publish official ratings or transfer fees, so these numbers are just a fun abstraction, not real figures.

## Project structure

```
index.html   markup: team picker + main game shell
style.css    layout and theme
data.js      teams, players, positions, starting budget
game.js      game state, rendering, buy/sell logic, save/load
```

## Deploying

Fully static — free to host on GitHub Pages by enabling Pages in the repo settings (branch `main`, root).
