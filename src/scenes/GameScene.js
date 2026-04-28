import Phaser from 'phaser';

const TILE = 32;
const WORLD_TILES_W = 120; // long level
const WORLD_TILES_H = 17;
const WORLD_W = WORLD_TILES_W * TILE;
const WORLD_H = WORLD_TILES_H * TILE;

const PLAYER_SPEED = 220;
const PLAYER_JUMP = 540;
const PLAYER_MAX_HP = 5;
const BOSS_MAX_HP = 12;

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBackgroundColor('#1a1428');

    this.drawParallaxBackground();

    // groups
    this.solids = this.physics.add.staticGroup();
    this.spikes = this.physics.add.staticGroup();
    this.enemies = this.physics.add.group();
    this.bossBullets = this.physics.add.group();

    this.buildLevel();

    // player
    this.player = this.physics.add.sprite(80, WORLD_H - 200, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.setSize(16, 28).setOffset(4, 4);
    this.player.hp = PLAYER_MAX_HP;
    this.player.invuln = 0;
    this.player.facing = 1;
    this.player.punchCooldown = 0;
    this.player.dead = false;

    // fist (melee hitbox shown briefly)
    this.fist = this.physics.add.sprite(-100, -100, 'fist');
    this.fist.body.setAllowGravity(false);
    this.fist.setVisible(false);
    this.fist.active = false;

    // boss
    this.spawnBoss();

    // collisions
    this.physics.add.collider(this.player, this.solids);
    this.physics.add.collider(this.enemies, this.solids);
    this.physics.add.collider(this.boss, this.solids);
    this.physics.add.collider(this.bossBullets, this.solids, (b) => b.destroy());

    this.physics.add.overlap(this.player, this.spikes, () => this.damagePlayer(1, 0));
    this.physics.add.overlap(this.player, this.enemies, (p, e) => this.playerEnemyHit(p, e));
    this.physics.add.overlap(this.player, this.boss, () => this.damagePlayer(1, this.boss.x));
    this.physics.add.overlap(this.player, this.bossBullets, (p, b) => {
      this.damagePlayer(1, b.x);
      b.destroy();
    });
    this.physics.add.overlap(this.fist, this.enemies, (_f, e) => this.punchEnemy(e));
    this.physics.add.overlap(this.fist, this.boss, () => this.punchBoss());

    // camera
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyJump = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyPunch = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.keyRestart = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

    // gamepad — Phaser exposes any HID/Bluetooth gamepad once the user
    // presses a button on it. We track previous-frame button state so we
    // can detect "just pressed" edges for jump / punch / restart.
    this.padPrev = { jump: false, punch: false, restart: false };
    if (this.input.gamepad) {
      this.input.gamepad.on('connected', (pad) => {
        this.events.emit('hud-update', { gamepad: pad.id || 'connected' });
      });
      this.input.gamepad.on('disconnected', () => {
        this.events.emit('hud-update', { gamepad: null });
      });
      // if a pad was already connected before this scene started
      const existing = this.input.gamepad.getPad(0);
      if (existing) this.events.emit('hud-update', { gamepad: existing.id || 'connected' });
    }

    // emit initial HUD state
    this.events.emit('hud-update', {
      playerHp: this.player.hp,
      playerMax: PLAYER_MAX_HP,
      bossHp: this.boss.hp,
      bossMax: BOSS_MAX_HP,
      bossActive: false,
      message: 'LEVEL 1 — get to the Mechanazi'
    });
  }

  drawParallaxBackground() {
    // Stylised sky with mountain silhouettes — drawn as a fixed bg behind world
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x2a1a3f, 0x2a1a3f, 0x55244a, 0x70214a, 1);
    sky.fillRect(0, 0, WORLD_W, WORLD_H);
    sky.setScrollFactor(0.0);

    const mountains = this.add.graphics();
    mountains.fillStyle(0x14101e, 1);
    for (let x = 0; x < 1200; x += 80) {
      mountains.fillTriangle(x, 360, x + 40, 200 + Math.sin(x * 0.05) * 50, x + 80, 360);
    }
    mountains.setScrollFactor(0.2);

    const mid = this.add.graphics();
    mid.fillStyle(0x0c0a14, 1);
    for (let x = 0; x < 1400; x += 60) {
      mid.fillTriangle(x, 420, x + 30, 280 + Math.cos(x * 0.07) * 40, x + 60, 420);
    }
    mid.setScrollFactor(0.5);
  }

  buildLevel() {
    // Floor + a few platforms + spikes + enemies. Hand-authored layout.
    const groundY = WORLD_TILES_H - 1; // bottom row

    const placeBlock = (tx, ty, key = 'tile-ground') => {
      const x = tx * TILE + TILE / 2;
      const y = ty * TILE + TILE / 2;
      const tile = this.solids.create(x, y, key);
      tile.refreshBody();
    };

    const placeSpike = (tx, ty) => {
      const x = tx * TILE + TILE / 2;
      const y = ty * TILE + TILE - 8;
      const s = this.spikes.create(x, y, 'tile-spike');
      s.body.setSize(TILE - 4, 12);
      s.refreshBody();
    };

    // ground (with two pits) + ceiling on far edges
    for (let x = 0; x < WORLD_TILES_W; x++) {
      // pits
      if ((x >= 28 && x <= 30) || (x >= 60 && x <= 62)) continue;
      placeBlock(x, groundY);
      placeBlock(x, groundY - 0); // single layer
    }

    // platforms scattered along the way
    const platforms = [
      [12, 12, 4],
      [18, 9, 3],
      [24, 11, 3],
      [33, 11, 4],
      [42, 9, 3],
      [48, 12, 5],
      [56, 9, 3],
      [66, 11, 4],
      [74, 9, 4],
      [82, 11, 5],
      [92, 8, 4],
      [98, 11, 4]
    ];
    for (const [tx, ty, w] of platforms) {
      for (let i = 0; i < w; i++) placeBlock(tx + i, ty, 'tile-platform');
    }

    // spikes near pits and on a couple platforms
    placeSpike(31, groundY - 1); // edge of pit 1
    placeSpike(63, groundY - 1); // edge of pit 2
    placeSpike(50, 11); // on a platform
    placeSpike(76, 8);

    // enemies — patrolling grunts on the ground at intervals
    const enemyXs = [16, 27, 38, 53, 70, 85, 96];
    for (const tx of enemyXs) {
      const e = this.enemies.create(tx * TILE, (groundY - 2) * TILE, 'enemy-grunt');
      e.setBounce(0);
      e.setCollideWorldBounds(true);
      e.body.setSize(20, 28).setOffset(4, 4);
      e.dir = -1;
      e.speed = 60 + Math.random() * 30;
      e.hp = 2;
      e.setVelocityX(e.dir * e.speed);
    }

    // arena wall and boss flag at the end
    const arenaStart = WORLD_TILES_W - 14;
    // ceiling caps over the boss arena to make it feel like a chamber
    for (let x = arenaStart; x < WORLD_TILES_W; x++) placeBlock(x, 1);
    // back wall
    for (let y = 2; y < groundY; y++) placeBlock(WORLD_TILES_W - 1, y);

    this.bossArenaTriggerX = arenaStart * TILE;

    // flagpole as a visual goal next to where the boss starts
    this.add.image(arenaStart * TILE + TILE * 4, (groundY - 2) * TILE, 'flag').setOrigin(0.5, 1);

    // record some marker positions for spawning
    this.bossSpawnX = (WORLD_TILES_W - 5) * TILE;
    this.bossSpawnY = (groundY - 2) * TILE;
  }

  spawnBoss() {
    this.boss = this.physics.add.sprite(this.bossSpawnX, this.bossSpawnY, 'mechanazi');
    this.boss.setCollideWorldBounds(true);
    this.boss.body.setSize(80, 88).setOffset(8, 8);
    this.boss.hp = BOSS_MAX_HP;
    this.boss.dir = -1;
    this.boss.activated = false;
    this.boss.shootTimer = 0;
    this.boss.invuln = 0;
    // boss is heavy
    this.boss.body.setMass(5);
  }

  readGamepad() {
    // Returns { left, right, jump, jumpJust, punch, punchJust, restartJust }
    // by combining the first connected gamepad's stick + dpad + buttons.
    const out = {
      left: false, right: false,
      jump: false, jumpJust: false,
      punch: false, punchJust: false,
      restartJust: false
    };
    const pad = this.input.gamepad && this.input.gamepad.getPad(0);
    if (!pad) return out;
    const DEAD = 0.25;
    const lx = (pad.leftStick && pad.leftStick.x) || 0;
    if (lx < -DEAD || pad.left) out.left = true;
    if (lx > DEAD || pad.right) out.right = true;
    // A/cross = jump (button 0). B/circle (1) also accepted for southpaw.
    const jump = !!(pad.A || (pad.buttons[0] && pad.buttons[0].pressed));
    // X/square = punch (button 2). Y/triangle (3) also accepted.
    const punch = !!(pad.X || (pad.buttons[2] && pad.buttons[2].pressed));
    // Start (button 9) = restart.
    const restart = !!(pad.buttons[9] && pad.buttons[9].pressed);

    out.jump = jump;
    out.jumpJust = jump && !this.padPrev.jump;
    out.punch = punch;
    out.punchJust = punch && !this.padPrev.punch;
    out.restartJust = restart && !this.padPrev.restart;

    this.padPrev.jump = jump;
    this.padPrev.punch = punch;
    this.padPrev.restart = restart;
    return out;
  }

  update(_time, delta) {
    const pad = this.readGamepad();

    if (this.keyRestart.isDown || pad.restartJust) {
      this.scene.restart();
      return;
    }
    if (this.player.dead) return;

    // -------- player movement (keyboard OR gamepad)
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    let vx = 0;
    if (this.cursors.left.isDown || pad.left) {
      vx = -PLAYER_SPEED;
      this.player.facing = -1;
      this.player.flipX = true;
    } else if (this.cursors.right.isDown || pad.right) {
      vx = PLAYER_SPEED;
      this.player.facing = 1;
      this.player.flipX = false;
    }
    this.player.setVelocityX(vx);

    const jumpJust = Phaser.Input.Keyboard.JustDown(this.keyJump) ||
                     Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
                     pad.jumpJust;
    if (jumpJust && onGround) {
      this.player.setVelocityY(-PLAYER_JUMP);
    }

    // -------- punch
    this.player.punchCooldown = Math.max(0, this.player.punchCooldown - delta);
    const punchJust = Phaser.Input.Keyboard.JustDown(this.keyPunch) || pad.punchJust;
    if (punchJust && this.player.punchCooldown === 0) {
      this.doPunch();
    }
    if (this.fist.active) {
      this.fist.x = this.player.x + this.player.facing * 14;
      this.fist.y = this.player.y;
    }

    // -------- invuln flicker
    this.player.invuln = Math.max(0, this.player.invuln - delta);
    this.player.alpha = this.player.invuln > 0 ? 0.4 + 0.6 * Math.sin(this.player.invuln * 0.05) : 1;

    // -------- enemies AI: walk + flip at edge/wall
    this.enemies.children.iterate((e) => {
      if (!e || !e.active) return;
      // flip on wall
      if (e.body.blocked.left) { e.dir = 1; e.flipX = false; }
      else if (e.body.blocked.right) { e.dir = -1; e.flipX = true; }
      e.setVelocityX(e.dir * e.speed);
    });

    // -------- boss activation + AI
    if (!this.boss.activated && this.player.x > this.bossArenaTriggerX) {
      this.boss.activated = true;
      this.events.emit('hud-update', { bossActive: true, message: 'MECHANAZI' });
      // close arena: drop a wall behind player so they can't backtrack
      const wallX = (WORLD_TILES_W - 14) * TILE - TILE / 2;
      for (let y = 2; y < WORLD_TILES_H - 1; y++) {
        const t = this.solids.create(wallX, y * TILE + TILE / 2, 'tile-ground');
        t.refreshBody();
      }
    }
    if (this.boss.activated && this.boss.active) {
      this.boss.invuln = Math.max(0, this.boss.invuln - delta);
      this.boss.alpha = this.boss.invuln > 0 ? 0.5 : 1;
      const dx = this.player.x - this.boss.x;
      const ax = Math.abs(dx);
      // pace toward player but stop within range
      if (ax > 140) {
        this.boss.setVelocityX(Math.sign(dx) * 80);
        this.boss.flipX = dx < 0;
      } else {
        this.boss.setVelocityX(0);
      }
      // small hops
      if ((this.boss.body.blocked.down || this.boss.body.touching.down) && Math.random() < 0.005) {
        this.boss.setVelocityY(-360);
      }
      // shoot
      this.boss.shootTimer -= delta;
      if (this.boss.shootTimer <= 0) {
        this.boss.shootTimer = 1100 + Math.random() * 500;
        this.bossShoot();
      }
    }
  }

  doPunch() {
    this.player.punchCooldown = 280;
    this.fist.active = true;
    this.fist.setVisible(true);
    this.fist.body.enable = true;
    this.fist.x = this.player.x + this.player.facing * 14;
    this.fist.y = this.player.y;
    this.fist.flipX = this.player.facing < 0;
    this.time.delayedCall(120, () => {
      this.fist.active = false;
      this.fist.setVisible(false);
      this.fist.body.enable = false;
      this.fist.x = -100;
      this.fist.y = -100;
    });
  }

  punchEnemy(e) {
    if (!e.active) return;
    if (e.invuln && e.invuln > 0) return;
    e.hp -= 1;
    e.invuln = 200;
    e.setVelocityX(this.player.facing * 200);
    e.setVelocityY(-200);
    this.time.delayedCall(200, () => { if (e.active) e.invuln = 0; });
    this.cameras.main.shake(80, 0.004);
    if (e.hp <= 0) {
      e.disableBody(true, true);
    }
  }

  punchBoss() {
    if (!this.boss.active || this.boss.invuln > 0) return;
    this.boss.hp -= 1;
    this.boss.invuln = 350;
    this.boss.setVelocityX(this.player.facing * 80);
    this.cameras.main.shake(140, 0.008);
    this.events.emit('hud-update', { bossHp: this.boss.hp });
    if (this.boss.hp <= 0) {
      this.bossDefeated();
    }
  }

  bossShoot() {
    const b = this.bossBullets.create(this.boss.x, this.boss.y - 10, 'bullet');
    if (!b) return;
    b.body.setAllowGravity(false);
    const dx = this.player.x - this.boss.x;
    const dy = this.player.y - this.boss.y;
    const len = Math.hypot(dx, dy) || 1;
    const speed = 320;
    b.setVelocity((dx / len) * speed, (dy / len) * speed);
    b.body.setSize(8, 8);
    this.time.delayedCall(3000, () => b.active && b.destroy());
  }

  damagePlayer(amount, sourceX) {
    if (this.player.invuln > 0 || this.player.dead) return;
    this.player.hp -= amount;
    this.player.invuln = 900;
    const knockDir = sourceX !== undefined && sourceX < this.player.x ? 1 : -1;
    this.player.setVelocity(knockDir * 220, -260);
    this.cameras.main.shake(120, 0.006);
    this.events.emit('hud-update', { playerHp: this.player.hp });
    if (this.player.hp <= 0) {
      this.playerDeath();
    }
  }

  playerEnemyHit(_player, enemy) {
    if (!enemy.active) return;
    // stomp: if player falling and above enemy, kill the enemy instead
    if (this.player.body.velocity.y > 80 && this.player.y < enemy.y - 8) {
      enemy.disableBody(true, true);
      this.player.setVelocityY(-380);
      this.cameras.main.shake(60, 0.003);
      return;
    }
    this.damagePlayer(1, enemy.x);
  }

  playerDeath() {
    this.player.dead = true;
    this.player.setVelocity(0, -260);
    this.player.setTint(0x884444);
    this.events.emit('hud-update', { message: 'DEFEATED — press R to retry' });
    this.time.delayedCall(1200, () => {
      this.cameras.main.fade(600, 0, 0, 0);
    });
    this.time.delayedCall(2200, () => this.scene.restart());
  }

  bossDefeated() {
    this.boss.disableBody(true, false);
    this.boss.setTint(0x444466);
    this.events.emit('hud-update', { message: 'MECHANAZI DOWN — level clear', bossActive: false });
    this.cameras.main.shake(400, 0.012);
    // simple win flourish
    for (let i = 0; i < 14; i++) {
      this.time.delayedCall(i * 80, () => {
        const px = this.boss.x + (Math.random() - 0.5) * 80;
        const py = this.boss.y + (Math.random() - 0.5) * 80;
        const c = this.add.circle(px, py, 6, 0xffe066);
        this.tweens.add({ targets: c, alpha: 0, scale: 3, duration: 500, onComplete: () => c.destroy() });
      });
    }
  }
}
