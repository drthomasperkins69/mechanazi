import Phaser from 'phaser';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  create() {
    this.playerHp = 5;
    this.playerMax = 5;
    this.bossHp = 12;
    this.bossMax = 12;
    this.bossActive = false;
    this.message = '';

    this.playerLabel = this.add.text(16, 12, 'HP', {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '14px',
      color: '#ffe066'
    });

    this.playerBar = this.add.graphics();
    this.bossBar = this.add.graphics();

    this.messageText = this.add.text(this.scale.width / 2, 28, '', {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(0.5, 0.5);

    this.bossLabel = this.add.text(this.scale.width / 2, this.scale.height - 28, 'MECHANAZI', {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '14px',
      color: '#ff5555',
      stroke: '#000',
      strokeThickness: 3
    }).setOrigin(0.5, 0.5).setVisible(false);

    this.padIndicator = this.add.text(this.scale.width - 12, 14, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#9af29a'
    }).setOrigin(1, 0);

    const game = this.scene.get('GameScene');
    this.gamepadId = null;
    game.events.on('hud-update', (data) => {
      if (data.playerHp !== undefined) this.playerHp = data.playerHp;
      if (data.playerMax !== undefined) this.playerMax = data.playerMax;
      if (data.bossHp !== undefined) this.bossHp = data.bossHp;
      if (data.bossMax !== undefined) this.bossMax = data.bossMax;
      if (data.bossActive !== undefined) this.bossActive = data.bossActive;
      if (data.message !== undefined) this.message = data.message;
      if (data.gamepad !== undefined) this.gamepadId = data.gamepad;
      this.redraw();
    });

    this.redraw();
  }

  redraw() {
    this.playerBar.clear();
    // bg
    this.playerBar.fillStyle(0x000000, 0.5);
    this.playerBar.fillRoundedRect(40, 8, 160, 18, 4);
    this.playerBar.lineStyle(2, 0xffe066, 1);
    this.playerBar.strokeRoundedRect(40, 8, 160, 18, 4);
    // segments
    const segW = 152 / Math.max(1, this.playerMax);
    for (let i = 0; i < this.playerHp; i++) {
      this.playerBar.fillStyle(0xff4d4d, 1);
      this.playerBar.fillRoundedRect(44 + i * segW, 12, segW - 3, 10, 2);
    }

    this.bossBar.clear();
    if (this.bossActive) {
      const w = this.scale.width - 200;
      const x = 100;
      const y = this.scale.height - 50;
      this.bossBar.fillStyle(0x000000, 0.6);
      this.bossBar.fillRoundedRect(x, y, w, 18, 4);
      this.bossBar.lineStyle(2, 0xff3030, 1);
      this.bossBar.strokeRoundedRect(x, y, w, 18, 4);
      const ratio = Math.max(0, this.bossHp) / this.bossMax;
      this.bossBar.fillStyle(0xb22222, 1);
      this.bossBar.fillRoundedRect(x + 3, y + 3, (w - 6) * ratio, 12, 3);
      this.bossLabel.setVisible(true);
      this.bossLabel.y = y - 14;
    } else {
      this.bossLabel.setVisible(false);
    }

    this.messageText.setText(this.message || '');

    if (this.gamepadId) {
      // Trim long names like "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)"
      const short = String(this.gamepadId).split('(')[0].trim().slice(0, 28) || 'Gamepad';
      this.padIndicator.setText('🎮 ' + short);
    } else {
      this.padIndicator.setText('');
    }
  }
}
