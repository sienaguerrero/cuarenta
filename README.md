Cuarenta is webapp based on the card game "Cuarenta" (the national card game of Ecuador).

Cuarenta means "40" in Spanish; it is both the number of cards in play and the number of points needed to win.

You play a full mesa against El Guapo, a computer opponent. The interface is in Spanish, with an English toggle.

## Run it

```bash
cd cuarenta-frontend
npm install
npm run dev
```

Save a file in `cuarenta-frontend/src` and the open page updates on its own. Once `npm install` has run, this works offline, except that the Google fonts fall back to system ones. When `package-lock.json` changes, run `npm install` again while you're online.

`npm test` runs the rules engine tests. `npm run build` writes a static site to `cuarenta-frontend/dist`.

## Where things live

- `cuarenta-frontend/src/game/engine.ts`: the rules. Captures, caída, limpia, ronda, the 30 and 38 limits, cartón, chica, mesa, and zapatería.
- `cuarenta-frontend/src/game/ai.ts`: El Guapo. He weighs points and cards taken against the odds that you can catch what he leaves on the table.
- `cuarenta-frontend/src/components/`: the table, cards, scoreboard, and rules pages.
- `cuarenta-frontend/src/components/Mesa.tsx`: the game in play. It holds the state, the timers for El Guapo's moves, toasts and speech, and what happens when you click a card.
- `cuarenta-frontend/src/components/mesa/`: the pieces Mesa draws: each seat, the felt, the score toast, the capture chooser, the play log, and the end-of-hand result. `helpers.ts` works out which captures a card can make and how El Guapo reacts to a play.
- `cuarenta-frontend/src/styles/`: one CSS file per block. Most are named after their class (`seat.css` styles `.seat`). `tokens.css` holds the colors, `base.css` the resets, and `animations.css` the keyframes. A block's narrow-screen rules sit at the bottom of its file. `styles.css` imports them in order, and that order is the cascade.

## Rules

Rules follow [pagat.com](https://www.pagat.com/fishing/cuarenta.html). Two simplifications: a card that can capture always captures, and the escalera is taken for you.
