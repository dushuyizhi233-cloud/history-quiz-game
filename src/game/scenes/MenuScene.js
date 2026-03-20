export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Title
    const title = this.add.text(width / 2, 150, '历史知识问答', {
      fontSize: '64px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    const subtitle = this.add.text(width / 2, 220, '闯关游戏', {
      fontSize: '36px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
    });
    subtitle.setOrigin(0.5, 0.5);

    // Decorative line
    const line = this.add.graphics();
    line.lineStyle(3, 0xffd700, 1);
    line.lineBetween(width / 2 - 200, 260, width / 2 + 200, 260);

    // Player name input label
    const nameLabel = this.add.text(width / 2, 340, '请输入你的名字', {
      fontSize: '24px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    nameLabel.setOrigin(0.5, 0.5);

    // Input field background
    const inputBg = this.add.rectangle(width / 2, 400, 400, 60, 0x2a2a4a, 1);
    inputBg.setStrokeStyle(2, 0xffd700);

    // Input text (using DOM element would be ideal, but Phaser text input simulation)
    this.playerName = '';
    this.maxNameLength = 10;

    const nameText = this.add.text(width / 2, 400, '', {
      fontSize: '32px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
    });
    nameText.setOrigin(0.5, 0.5);

    this.inputField = {
      bg: inputBg,
      text: nameText,
      isActive: true,
    };

    // Cursor blink effect
    this.time.addEvent({
      delay: 500,
      callback: () => {
        if (this.inputField.isActive) {
          const currentText = this.playerName + (this.playerName.length < this.maxNameLength ? '|' : '');
          this.inputField.text.setText(currentText);
        }
      },
      loop: true,
    });

    // Handle keyboard input
    this.input.keyboard.on('keydown', (event) => {
      if (!this.inputField.isActive) return;

      if (event.key === 'Backspace') {
        this.playerName = this.playerName.slice(0, -1);
      } else if (event.key.length === 1 && this.playerName.length < this.maxNameLength) {
        // Only allow Chinese characters and ASCII letters/numbers
        if (/[\u4e00-\u9fa5a-zA-Z0-9]/.test(event.key)) {
          this.playerName += event.key;
        }
      }
      this.updateInputDisplay();
    });

    // Mouse click to focus
    inputBg.setInteractive();
    inputBg.on('pointerdown', () => {
      this.inputField.isActive = true;
      inputBg.setStrokeStyle(3, 0xffd700);
    });

    // Click elsewhere to blur
    this.input.on('pointerdown', (pointer) => {
      const bounds = inputBg.getBounds();
      if (!bounds.contains(pointer.x, pointer.y)) {
        this.inputField.isActive = false;
        inputBg.setStrokeStyle(2, 0xffd700);
        this.updateInputDisplay();
      }
    });

    // Error message (hidden initially)
    const errorText = this.add.text(width / 2, 470, '请输入玩家名字', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ff4444',
    });
    errorText.setOrigin(0.5, 0.5);
    errorText.setVisible(false);
    this.errorText = errorText;

    // Start button
    this.createButton(width / 2, 550, '开始闯关', () => {
      if (!this.playerName.trim()) {
        this.errorText.setVisible(true);
        // Shake effect
        this.tweens.add({
          targets: inputBg,
          x: width / 2 + 10,
          duration: 50,
          yoyo: true,
          repeat: 5,
          onComplete: () => {
            inputBg.x = width / 2;
          },
        });
        return;
      }
      this.errorText.setVisible(false);
      localStorage.setItem('historyQuiz_playerName', this.playerName.trim());
      this.scene.start('LevelSelectScene', { playerName: this.playerName.trim() });
    });

    // Leaderboard button
    this.createButton(width / 2, 640, '排行榜', () => {
      this.scene.start('LeaderboardScene');
    });

    // Instructions
    const instructionText = this.add.text(width / 2, 720, '点击输入框输入名字，按回车确认', {
      fontSize: '16px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    instructionText.setOrigin(0.5, 0.5);

    this.updateInputDisplay = () => {
      const displayText = this.playerName + (this.inputField.isActive && this.playerName.length < this.maxNameLength ? '|' : '');
      this.inputField.text.setText(displayText);
    };
  }

  createButton(x, y, text, callback) {
    const btn = this.add.rectangle(x, y, 280, 60, 0x2a2a4a, 1);
    btn.setStrokeStyle(2, 0xffd700);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '28px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
    });
    btnText.setOrigin(0.5, 0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0x3a3a5a, 1);
      btnText.setScale(1.05);
    });

    btn.on('pointerout', () => {
      btn.setFillStyle(0x2a2a4a, 1);
      btnText.setScale(1);
    });

    btn.on('pointerdown', () => {
      btn.setFillStyle(0x1a1a3a, 1);
      btnText.setScale(0.98);
    });

    btn.on('pointerup', () => {
      btn.setFillStyle(0x3a3a5a, 1);
      btnText.setScale(1);
      callback();
    });

    return btn;
  }
}
