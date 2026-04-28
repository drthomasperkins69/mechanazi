# Mechanazi

A 2D platformer in the spirit of *Dan the Man* and *Wonder Boy in Monster Land*. You and your squad are dismantling the war machine of a tin-pot dictator robot — the **Mechanazi** — boss-fight by boss-fight.

Built with **Vite + Phaser 3**. Deployed on **Vercel**.

## Controls

**Keyboard**

- **← / →** — move
- **Space / ↑** — jump
- **X** — punch
- **R** — restart level

**Gamepad** (Bluetooth or USB — Xbox, PlayStation, 8BitDo, etc.)

- **Left stick / D-pad** — move
- **A / Cross** (button 0) — jump
- **X / Square** (button 2) — punch
- **Start** (button 9) — restart level

The browser only registers a gamepad after you press a button on it once — so if nothing happens, click the game window and tap any controller button. A green "🎮" badge appears in the top-right when a controller is detected.

For Bluetooth controllers, pair them at the OS level first (macOS: System Settings → Bluetooth → pair). Once paired, Chrome / Safari / Firefox expose them through the standard Web Gamepad API automatically.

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
