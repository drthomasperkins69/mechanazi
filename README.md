# Mechanazi

A 2D platformer in the spirit of *Dan the Man* and *Wonder Boy in Monster Land*. You and your squad are dismantling the war machine of a tin-pot dictator robot — the **Mechanazi** — boss-fight by boss-fight.

Built with **Vite + Phaser 3**. Deployed on **Vercel**.

## Controls

- **← / →** — move
- **Space / ↑** — jump
- **X** — punch
- **R** — restart level

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Build for production

```bash
npm run build
```

The static bundle is emitted to `dist/`. Vercel picks this up automatically.

## Project layout

```
src/
  main.js               # Phaser game config + scene registration
  scenes/
    BootScene.js        # generates placeholder textures procedurally
    GameScene.js        # level, player, enemies, Mechanazi boss
    UIScene.js          # HUD: HP bar, boss bar, messages
index.html              # canvas host page
vite.config.js          # build config
vercel.json             # deploy config
```

## Roadmap

- [ ] Replace generated placeholder sprites with real pixel art
- [ ] Per-level tilemaps (LDtk or Tiled) instead of hand-coded tile placement
- [ ] Sound + music
- [ ] Multiple levels with distinct Mechanazi forms
- [ ] Power-ups (extended punch, ranged weapon)
- [ ] Mobile touch controls
