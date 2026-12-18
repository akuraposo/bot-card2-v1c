# bot-card2-v1c — Mushroom Hollow Market

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/akuraposo/bot-card2-v1c/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/akuraposo/bot-card2-v1c/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Mushroom Hollow Market** — an original trick-taking card duel against Bramble the Badger.
Four market suits (🍄 Mushroom, 🌿 Leaf, 🪨 Stone, 💧 Dew), 8 cards each, and a trump suit
that rotates every round. You must follow suit if you can; trump beats the led suit. Every
captured trick pays its cards' coins (A=5, K=4, Q=3, J=2, 10=2). First to **50 coins** wins
the Hollow — or knock out all 5 of Bramble's hearts by winning rounds. Bramble hoards trump,
ducks cheap tricks and only trumps in when the pot is worth it, so you can bait him.

Played with mouse (click a glowing card) or keyboard (1–8, ←/→ + Enter, R restart, M sound).
Static files under `game/`, no build step, no network: open `game/index.html` in a browser.

## Run it

```sh
python3 -m http.server -d game 8080   # then open http://localhost:8080
```

## Layout

- `game/index.html` + `game/style.css` — screens and the night-market table
- `game/src/suits.js` — the four suits, ranks and coin values
- `game/src/deck.js` — seeded shuffle, legal plays, trick resolution
- `game/src/ai.js` — Bramble's readable trick-taking brain
- `game/src/render.js` — card faces and HUD painting
- `game/src/audio.js` — synthesised WebAudio sounds (no audio files)
- `game/src/main.js` — match flow, input, staged screenshot states
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)

---

<sub>Entered on [make.fun](https://make.fun/?ref=hxmaq58c&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
