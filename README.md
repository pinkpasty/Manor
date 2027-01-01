# Manor

A single-player strategy game about turning a small UK street gang into a mafia family, played night by night. It has no adverts, no purchases and no timers, and it works offline.

## Play it

Play in a browser: https://pinkpasty.github.io/Manor/

Or download `dist/Manor-offline.html` and open it in a browser. It is the whole game in one file. Your progress is saved in that browser, so clearing its data wipes the save.

To run it from the source, open `index.html` through a local web server:

```
python3 -m http.server
```

## What is in it

- A story in 4 chapters, 18 parts and 98 goals, then endless chapters after that
- Turn-based battles on a grid, settled with a 20-sided dice
- Debts, deals, break-ins, big scores and supply lines
- Arms dealers, and hits planned with a family you are close to
- Lieutenants with loyalty, ambitions, friends and enemies, and a desk full of their problems
- Choices that change the story later on
- A tutorial for new players, and a How to play section in the menu

## Files

| File | What it does |
|---|---|
| `index.html` | The page and its styles |
| `engine.js` | The main rules: money, crew, turf, families, chapters |
| `play.js` | Nights, moves, deals, debts and jobs |
| `battle.js`, `dice.js`, `drive.js` | Battles, dice rolls and the car chase |
| `story.js`, `drama.js`, `tales.js`, `breakins.js` | Goals, conversations and events |
| `lines.js`, `premises.js`, `cabinet.js` | The Lines, buildings and businesses, research and trophies |
| `arms.js` | Arms dealers, the armoury and hits with other families |
| `firm.js` | Loyalty, top jobs, your desk and how the families get on with each other |
| `bank.js` | Bank jobs you plan and kit out yourself, and cars stolen to order |
| `work.js` | Shop hold-ups, security work, shakedowns and deliveries |
| `market.js` | The black market: prices, rumours, orders and your standing |
| `roam.js` | Free roam: side quests from strangers on the map |
| `tutor.js` | The tutorial and the How to play section |
| `alive.js` | The moving map: traffic, boats, trains, weather and police |
| `art.js`, `ui.js` | Pictures and everything on screen |
| `s/`, `f/`, `i/`, `t/` | Places, faces, icons and fonts |

There is no build step. The scripts load in the order listed in `index.html`. A new script has to be added there and in `tools/offline.py`.

## After a change

```
python3 tools/release.py      # stamp a new version and remake the offline file
node tests/scenes.js          # check every conversation
node tests/arms.js            # check arms dealers and joint hits
node tests/firm.js            # check loyalty and the desk
node tests/bank.js            # check bank jobs, cars and odd jobs
node tests/market.js          # check the black market and side quests
node tests/playthrough.js     # play the whole story and time each chapter
```
