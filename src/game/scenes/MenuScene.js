import {
  COLORS,
  drawCloudPattern,
  drawClassicalFrame,
  drawInkWash,
  startPetalEffect,
  addGoldenGlow,
  addFloatingAnim,
  drawCornerDecor,
} from '../utils/ChineseDecorations';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // === BACKGROUND ===
    // Deep gradient background
    const bgGradient = this.add.graphics();
    bgGradient.fillGradientStyle(COLORS.BG_PRIMARY, COLORS.BG_PRIMARY, COLORS.BG_SECONDARY, COLORS.BG_SECONDARY, 1);
    bgGradient.fillRect(0, 0, width, height);

    // Subtle cloud pattern overlay
    const cloudPattern = this.add.graphics();
    drawCloudPattern(cloudPattern, 0, 0, width, height, 0.06);

    // Corner decorations
    this.drawAllCorners(width, height);

    // Ink wash decorations in corners
    const ink1 = this.add.graphics();
    drawInkWash(ink1, 100, height - 100, 200, 0.12);
    const ink2 = this.add.graphics();
    drawInkWash(ink2, width - 100, 100, 150, 0.1);

    // === TITLE SECTION ===
    // Classical frame behind title
    const titleFrame = this.add.graphics();
    const frameW = 560;
    const frameH = 160;
    const frameX = width / 2 - frameW / 2;
    const frameY = 100;
    drawClassicalFrame(titleFrame, frameX, frameY, frameW, frameH, COLORS.GOLD, 2);

    // Inner frame glow
    const frameGlow = this.add.graphics();
    frameGlow.fillStyle(COLORS.GOLD, 0.05);
    frameGlow.fillRect(frameX + 8, frameY + 8, frameW - 16, frameH - 16);

    // Main title with golden outline effect (shadow layers)
    const titleShadow = this.add.text(width / 2, 158, '历史知识问答', {
      fontSize: '64px',
      fontFamily: '"Noto Serif SC", "STSong", "SimSun", serif',
      color: '#8b6914',
      fontStyle: 'bold',
    });
    titleShadow.setOrigin(0.5, 0.5);
    titleShadow.setAlpha(0.5);

    const title = this.add.text(width / 2, 155, '历史知识问答', {
      fontSize: '64px',
      fontFamily: '"Noto Serif SC", "STSong", "SimSun", serif',
      color: '#d4af37',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);
    title.setStroke('#8b6914', 4);
    title.setFill('#d4af37');

    // Floating animation for title
    addFloatingAnim(this, [title, titleShadow], 6, 3000);

    // Decorative line under title
    const decorLine = this.add.graphics();
    decorLine.lineStyle(2, COLORS.GOLD, 0.8);
    decorLine.lineBetween(width / 2 - 180, 240, width / 2 + 180, 240);
    // End caps
    decorLine.fillStyle(COLORS.GOLD, 1);
    decorLine.fillCircle(width / 2 - 180, 240, 4);
    decorLine.fillCircle(width / 2 + 180, 240, 4);
    // Center diamond
    decorLine.fillStyle(COLORS.VERMILION, 1);
    decorLine.fillRect(width / 2 - 4, 236, 8, 8);

    // Subtitle with ink wash effect
    const subtitleShadow = this.add.text(width / 2, 278, '闯关游戏', {
      fontSize: '36px',
      fontFamily: '"Noto Serif SC", "STSong", "SimSun", serif',
      color: '#8b7355',
    });
    subtitleShadow.setOrigin(0.5, 0.5);
    subtitleShadow.setAlpha(0.4);

    const subtitle = this.add.text(width / 2, 275, '闯关游戏', {
      fontSize: '36px',
      fontFamily: '"Noto Serif SC", "STSong", "SimSun", serif',
      color: '#f5e6d3',
    });
    subtitle.setOrigin(0.5, 0.5);

    addFloatingAnim(this, [subtitle, subtitleShadow], 4, 2500);

    // === PLAYER NAME INPUT ===
    const inputY = 380;

    // Input label with classical style
    const nameLabel = this.add.text(width / 2, inputY - 55, '请输入你的名字', {
      fontSize: '22px',
      fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#8b7355',
    });
    nameLabel.setOrigin(0.5, 0.5);

    // Scroll-style input background
    const inputBg = this.add.graphics();
    this.drawScrollInput(inputBg, width / 2, inputY, 400, 60);

    // Input text display
    this.playerName = '';
    this.maxNameLength = 10;

    const nameText = this.add.text(width / 2, inputY, '', {
      fontSize: '32px',
      fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: '#f5e6d3',
    });
    nameText.setOrigin(0.5, 0.5);

    // Make input area interactive
    const inputHitArea = this.add.rectangle(width / 2, inputY, 400, 60, 0xffffff, 0);
    inputHitArea.setInteractive({ useHandCursor: true });
    this.inputField = {
      bg: inputBg,
      text: nameText,
      isActive: true,
      hitArea: inputHitArea,
    };

    // Cursor blink
    this.time.addEvent({
      delay: 500,
      callback: () => {
        if (this.inputField.isActive) {
          const cursor = this.playerName.length < this.maxNameLength ? '|' : '';
          this.inputField.text.setText(this.playerName + cursor);
        }
      },
      loop: true,
    });

    // Keyboard input
    this.input.keyboard.on('keydown', (event) => {
      if (!this.inputField.isActive) return;

      if (event.key === 'Backspace') {
        this.playerName = this.playerName.slice(0, -1);
      } else if (event.key === 'Enter') {
        if (!this.playerName.trim()) {
          this.errorText.setVisible(true);
          this.shakeInput(this.inputField.bg);
          return;
        }
        this.errorText.setVisible(false);
        localStorage.setItem('historyQuiz_playerName', this.playerName.trim());
        this.scene.start('LevelSelectScene', { playerName: this.playerName.trim() });
      } else if (event.key.length === 1 && this.playerName.length < this.maxNameLength) {
        if (/[\u4e00-\u9fa5a-zA-Z0-9]/.test(event.key)) {
          this.playerName += event.key;
        }
      }
      this.updateInputDisplay();
    });

    inputHitArea.on('pointerdown', () => {
      this.inputField.isActive = true;
      this.updateInputBorder(true);
    });

    this.input.on('pointerdown', (pointer) => {
      const bounds = inputHitArea.getBounds();
      if (!bounds.contains(pointer.x, pointer.y)) {
        this.inputField.isActive = false;
        this.updateInputBorder(false);
        this.updateInputDisplay();
      }
    });

    // Error message
    const errorText = this.add.text(width / 2, inputY + 65, '请输入玩家名字', {
      fontSize: '20px',
      fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: '#c41e3a',
    });
    errorText.setOrigin(0.5, 0.5);
    errorText.setVisible(false);
    this.errorText = errorText;

    // === BUTTONS ===
    // Main "开始闯关" button
    this.createMainButton(width / 2, 520, '开始闯关', () => {
      if (!this.playerName.trim()) {
        this.errorText.setVisible(true);
        this.shakeInput(inputBg);
        return;
      }
      this.errorText.setVisible(false);
      localStorage.setItem('historyQuiz_playerName', this.playerName.trim());
      this.scene.start('LevelSelectScene', { playerName: this.playerName.trim() });
    });

    // "排行榜" button
    this.createMainButton(width / 2, 600, '排行榜', () => {
      this.scene.start('LeaderboardScene');
    });

    // Bottom row buttons
    this.createSmallGoldButton(width / 2 - 180, 680, '📖 错题本', () => {
      if (!this.playerName.trim()) {
        this.errorText.setVisible(true);
        this.shakeInput(inputBg);
        return;
      }
      this.scene.start('WrongAnswerScene', { playerName: this.playerName.trim() });
    });

    this.createSmallGoldButton(width / 2 + 180, 680, '⚡ 每日挑战', () => {
      if (!this.playerName.trim()) {
        this.errorText.setVisible(true);
        this.shakeInput(inputBg);
        return;
      }
      this.scene.start('DailyChallengeScene', { playerName: this.playerName.trim() });
    });

    // Instructions
    const instructionText = this.add.text(width / 2, 730, '点击输入框输入名字，中文/英文/数字均可', {
      fontSize: '16px',
      fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: '#8b7355',
    });
    instructionText.setOrigin(0.5, 0.5);

    // === PARTICLE EFFECTS ===
    this.petalTimer = startPetalEffect(this, width);

    // Update function reference
    this.updateInputDisplay = () => {
      const cursor = this.inputField.isActive && this.playerName.length < this.maxNameLength ? '|' : '';
      this.inputField.text.setText(this.playerName + cursor);
    };

    // Scene transition in
    this.cameras.main.fadeIn(600, 15, 15, 26);
  }

  shutdown() {
    this.tweens.killAll();
    if (this.petalTimer) this.petalTimer.remove();
  }

  drawAllCorners(width, height) {
    drawCornerDecor(this, 30, 30, 'tl', COLORS.GOLD);
    drawCornerDecor(this, width - 30, 30, 'tr', COLORS.GOLD);
    drawCornerDecor(this, 30, height - 30, 'bl', COLORS.GOLD);
    drawCornerDecor(this, width - 30, height - 30, 'br', COLORS.GOLD);

    // Additional corner cloud curls
    const corners = this.add.graphics();
    corners.fillStyle(COLORS.GOLD, 0.08);
    corners.fillCircle(30, 30, 25);
    corners.fillCircle(width - 30, 30, 25);
    corners.fillCircle(30, height - 30, 25);
    corners.fillCircle(width - 30, height - 30, 25);
  }

  drawScrollInput(graphics, x, y, w, h) {
    const rollerW = 14;
    // Main area
    graphics.fillStyle(COLORS.BG_SECONDARY, 1);
    graphics.fillRect(x - w / 2 + rollerW, y - h / 2, w - rollerW * 2, h);
    // Left roller
    graphics.fillStyle(COLORS.GOLD, 1);
    graphics.fillRect(x - w / 2, y - h / 2, rollerW, h);
    // Right roller
    graphics.fillRect(x + w / 2 - rollerW, y - h / 2, rollerW, h);
    // Roller end caps
    graphics.fillStyle(COLORS.VERMILION, 1);
    graphics.fillCircle(x - w / 2 + rollerW / 2, y - h / 2 + 8, rollerW / 2 + 2);
    graphics.fillCircle(x - w / 2 + rollerW / 2, y + h / 2 - 8, rollerW / 2 + 2);
    graphics.fillCircle(x + w / 2 - rollerW / 2, y - h / 2 + 8, rollerW / 2 + 2);
    graphics.fillCircle(x + w / 2 - rollerW / 2, y + h / 2 - 8, rollerW / 2 + 2);
    // Border
    graphics.lineStyle(1, COLORS.GOLD, 0.6);
    graphics.strokeRect(x - w / 2 + rollerW, y - h / 2, w - rollerW * 2, h);
  }

  updateInputBorder(active) {
    const x = this.cameras.main.width / 2;
    const y = 380;
    const w = 400;
    const h = 60;
    const g = this.inputField.bg;
    g.clear();
    this.drawScrollInput(g, x, y, w, h);
    if (active) {
      g.lineStyle(2, COLORS.GOLD, 1);
      g.strokeRect(x - w / 2 + 14, y - h / 2, w - 28, h);
    }
  }

  shakeInput(graphics) {
    this.tweens.add({
      targets: graphics,
      x: 10,
      duration: 50,
      yoyo: true,
      repeat: 5,
      onComplete: () => {
        graphics.x = 0;
      },
    });
  }

  createMainButton(x, y, text, callback) {
    const btnW = 280;
    const btnH = 62;

    // Button background with gradient effect (drawn manually)
    const btnBg = this.add.graphics();
    this.drawButtonBg(btnBg, x, y, btnW, btnH, false);

    // Glow effect underneath
    const glow = this.add.graphics();
    glow.fillStyle(COLORS.GOLD, 0.08);
    glow.fillEllipse(x, y + btnH / 2 + 5, btnW * 1.1, 20);
    glow.setDepth(0);

    const btnHit = this.add.rectangle(x, y, btnW, btnH, 0xffffff, 0);
    btnHit.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '28px',
      fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#d4af37',
      fontStyle: 'bold',
    });
    btnText.setOrigin(0.5, 0.5);

    btnHit.on('pointerover', () => {
      this.drawButtonBg(btnBg, x, y, btnW, btnH, true);
      btnText.setScale(1.05);
      btnText.setColor('#f5e6d3');
    });

    btnHit.on('pointerout', () => {
      this.drawButtonBg(btnBg, x, y, btnW, btnH, false);
      btnText.setScale(1);
      btnText.setColor('#d4af37');
    });

    btnHit.on('pointerdown', () => {
      btnText.setScale(0.97);
    });

    btnHit.on('pointerup', () => {
      btnText.setScale(1.05);
      callback();
    });

    addFloatingAnim(this, [btnBg, btnText, glow], 3, 2200);

    return btnHit;
  }

  drawButtonBg(graphics, x, y, w, h, hovered) {
    graphics.clear();

    // Fill
    graphics.fillStyle(hovered ? 0x3a3a5a : COLORS.CARD_BG, 1);
    graphics.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);

    // Border
    graphics.lineStyle(2, hovered ? COLORS.VERMILION : COLORS.GOLD, 1);
    graphics.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);

    // Inner highlight
    graphics.lineStyle(1, COLORS.GOLD, hovered ? 0.4 : 0.2);
    graphics.strokeRoundedRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 8);
  }

  createSmallGoldButton(x, y, text, callback) {
    const btnW = 220;
    const btnH = 50;

    const btnBg = this.add.graphics();
    btnBg.fillStyle(COLORS.CARD_BG, 1);
    btnBg.fillRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);
    btnBg.lineStyle(2, COLORS.GOLD, 0.8);
    btnBg.strokeRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);

    const btnHit = this.add.rectangle(x, y, btnW, btnH, 0xffffff, 0);
    btnHit.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '20px',
      fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: '#d4af37',
    });
    btnText.setOrigin(0.5, 0.5);

    btnHit.on('pointerover', () => {
      btnBg.clear();
      btnBg.fillStyle(COLORS.CARD_HOVER, 1);
      btnBg.fillRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);
      btnBg.lineStyle(2, COLORS.GOLD, 1);
      btnBg.strokeRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);
      btnText.setScale(1.05);
    });

    btnHit.on('pointerout', () => {
      btnBg.clear();
      btnBg.fillStyle(COLORS.CARD_BG, 1);
      btnBg.fillRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);
      btnBg.lineStyle(2, COLORS.GOLD, 0.8);
      btnBg.strokeRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);
      btnText.setScale(1);
    });

    btnHit.on('pointerup', () => {
      btnText.setScale(1);
      callback();
    });

    return btnHit;
  }
}
