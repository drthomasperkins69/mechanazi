import Phaser from 'phaser';

/**
 * BootScene — generates all placeholder textures procedurally so we don't need
 * to ship art assets yet. Replace these with real sprites later.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.makeTile('tile-ground', 0x6a4a2b, 0x3a2818, 32, 32);
    this.makeTile('tile-platform', 0x8a5a36, 0x4a2818, 32, 16);
    this.makeTile('tile-spike', 0xb0b0c0, 0x707080, 32, 16, 'spike');

    this.makePlayerSprite('player', 0xf2c98a, 0x2a1a3a);
    this.makeBullet('bullet', 0xffe066);
    this.makeEnemySprite('enemy-grunt', 0x3a3a4a, 0x1f1f2a);
    this.makeBossSprite('mechanazi', 0x6c6c7e, 0xb22222);
    this.makeFist('fist', 0xf2c98a);

    this.makeFlag('flag', 0xff4444);

    this.scene.start('GameScene');
    this.scene.launch('UIScene');
  }

  makeTile(key, fill, edge, w, h, kind = 'block') {
    const g = this.add.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(fill, 1);
    g.fillRect(0, 0, w, h);
    g.lineStyle(2, edge, 1);
    g.strokeRect(1, 1, w - 2, h - 2);
    if (kind === 'spike') {
      g.fillStyle(0xdadce0, 1);
      for (let i = 0; i < w; i += 8) {
        g.fillTriangle(i, h, i + 4, 0, i + 8, h);
      }
    } else {
      // subtle stippling
      g.fillStyle(edge, 0.4);
      g.fillRect(4, 4, 3, 3);
      g.fillRect(w - 8, h - 8, 3, 3);
    }
    g.generateTexture(key, w, h);
    g.destroy();
  }

  makePlayerSprite(key, skin, hair) {
    // 24x32 character — head, body, legs
    const g = this.add.graphics({ x: 0, y: 0, add: false });
    // body (jacket)
    g.fillStyle(0x224488, 1);
    g.fillRect(4, 14, 16, 12);
    // head
    g.fillStyle(skin, 1);
    g.fillRect(6, 4, 12, 12);
    // hair
    g.fillStyle(hair, 1);
    g.fillRect(6, 4, 12, 4);
    // eyes
    g.fillStyle(0x111111, 1);
    g.fillRect(9, 9, 2, 2);
    g.fillRect(14, 9, 2, 2);
    // legs
    g.fillStyle(0x1a1a2a, 1);
    g.fillRect(6, 26, 4, 6);
    g.fillRect(14, 26, 4, 6);
    // boots
    g.fillStyle(0x000000, 1);
    g.fillRect(5, 30, 6, 2);
    g.fillRect(13, 30, 6, 2);
    g.generateTexture(key, 24, 32);
    g.destroy();
  }

  makeFist(key, skin) {
    const g = this.add.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(skin, 1);
    g.fillRect(0, 0, 14, 10);
    g.fillStyle(0x222222, 1);
    g.fillRect(0, 0, 14, 2);
    g.generateTexture(key, 14, 10);
    g.destroy();
  }

  makeEnemySprite(key, body, edge) {
    const g = this.add.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(body, 1);
    g.fillRect(2, 6, 24, 22);
    g.fillStyle(edge, 1);
    g.fillRect(2, 6, 24, 4);
    // angry red eye
    g.fillStyle(0xff3030, 1);
    g.fillRect(8, 14, 4, 3);
    g.fillRect(16, 14, 4, 3);
    // legs
    g.fillStyle(0x111122, 1);
    g.fillRect(4, 28, 6, 4);
    g.fillRect(18, 28, 6, 4);
    g.generateTexture(key, 28, 32);
    g.destroy();
  }

  makeBossSprite(key, metal, accent) {
    const g = this.add.graphics({ x: 0, y: 0, add: false });
    // body
    g.fillStyle(metal, 1);
    g.fillRect(4, 12, 88, 70);
    // head dome
    g.fillStyle(0x4a4a5a, 1);
    g.fillRect(20, 0, 56, 20);
    // visor
    g.fillStyle(accent, 1);
    g.fillRect(24, 6, 48, 8);
    // chest light
    g.fillStyle(0xffe066, 1);
    g.fillRect(42, 30, 12, 12);
    // shoulder vents
    g.fillStyle(0x2a2a3a, 1);
    g.fillRect(0, 18, 12, 28);
    g.fillRect(84, 18, 12, 28);
    // arms
    g.fillStyle(metal, 1);
    g.fillRect(0, 46, 12, 30);
    g.fillRect(84, 46, 12, 30);
    // legs
    g.fillRect(16, 82, 22, 14);
    g.fillRect(58, 82, 22, 14);
    // outline
    g.lineStyle(2, 0x111111, 1);
    g.strokeRect(4, 12, 88, 70);
    g.generateTexture(key, 96, 96);
    g.destroy();
  }

  makeBullet(key, color) {
    const g = this.add.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(color, 1);
    g.fillCircle(4, 4, 4);
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(3, 3, 1.5);
    g.generateTexture(key, 8, 8);
    g.destroy();
  }

  makeFlag(key, color) {
    const g = this.add.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x553311, 1);
    g.fillRect(0, 0, 4, 48);
    g.fillStyle(color, 1);
    g.fillTriangle(4, 4, 28, 12, 4, 20);
    g.generateTexture(key, 32, 48);
    g.destroy();
  }
}
