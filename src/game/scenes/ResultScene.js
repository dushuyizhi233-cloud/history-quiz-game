import { levels } from '../../data/questions';

export default class ResultScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ResultScene' });
  }

  init(data) {
    this.levelId = data.levelId;
    this.score = data.score;
    this.accuracy = data.accuracy;
    this.stars = data.stars;
    this.correctCount = data.correctCount;
    this.totalQuestions = data.totalQuestions;
    this.playerName = data.playerName;
    this.level = levels[this.levelId];
    this.nextLevelUnlocked = this.levelId < 4;
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Title
    const title = this.add.text(width / 2, 80, '挑战完成!', {
      fontSize: '56px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // Level name
    const levelName = this.add.text(width / 2, 150, this.level.name, {
      fontSize: '32px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
    });
    levelName.setOrigin(0.5, 0.5);

    // Stars
    const starText = '⭐'.repeat(this.stars) + '☆'.repeat(3 - this.stars);
    const starsDisplay = this.add.text(width / 2, 220, starText, {
      fontSize: '60px',
    });
    starsDisplay.setOrigin(0.5, 0.5);

    // Results container
    const resultBg = this.add.rectangle(width / 2, 380, 500, 200, 0x2a2a4a, 1);
    resultBg.setStrokeStyle(2, 0xffd700);

    // Stats
    const statsY = 320;
    const statSpacing = 160;

    // Correct count
    const correctLabel = this.add.text(width / 2 - statSpacing, statsY, '答对题数', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    correctLabel.setOrigin(0.5, 0.5);

    const correctValue = this.add.text(width / 2 - statSpacing, statsY + 40, `${this.correctCount} / ${this.totalQuestions}`, {
      fontSize: '36px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    correctValue.setOrigin(0.5, 0.5);

    // Accuracy
    const accuracyLabel = this.add.text(width / 2, statsY, '正确率', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    accuracyLabel.setOrigin(0.5, 0.5);

    const accuracyValue = this.add.text(width / 2, statsY + 40, `${this.accuracy}%`, {
      fontSize: '36px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: this.accuracy >= 70 ? '#00aa00' : '#ffaa00',
      fontStyle: 'bold',
    });
    accuracyValue.setOrigin(0.5, 0.5);

    // Score
    const scoreLabel = this.add.text(width / 2 + statSpacing, statsY, '总得分', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    scoreLabel.setOrigin(0.5, 0.5);

    const scoreValue = this.add.text(width / 2 + statSpacing, statsY + 40, `${this.score}`, {
      fontSize: '36px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    scoreValue.setOrigin(0.5, 0.5);

    // Next level unlock notification
    if (this.stars > 0 && this.nextLevelUnlocked) {
      const unlockBg = this.add.rectangle(width / 2, 500, 400, 60, 0x00aa00, 1);
      unlockBg.setAlpha(0.3);

      const unlockText = this.add.text(width / 2, 500, `🎉 解锁新关卡: ${levels[this.levelId + 1].name}`, {
        fontSize: '22px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#00aa00',
        fontStyle: 'bold',
      });
      unlockText.setOrigin(0.5, 0.5);
    }

    // Buttons
    const btnY = 620;

    // Play again button
    this.createButton(width / 2 - 180, btnY, '再玩一次', () => {
      this.scene.start('QuizScene', {
        levelId: this.levelId,
        playerName: this.playerName,
      });
    });

    // Select level button
    this.createButton(width / 2 + 180, btnY, '选择关卡', () => {
      this.scene.start('LevelSelectScene', { playerName: this.playerName });
    });

    // Return to menu
    this.createSmallButton(width / 2, 700, '返回主菜单', () => {
      this.scene.start('MenuScene');
    });
  }

  createButton(x, y, text, callback) {
    const btn = this.add.rectangle(x, y, 220, 60, 0x2a2a4a, 1);
    btn.setStrokeStyle(2, 0xffd700);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '24px',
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

    btn.on('pointerup', () => {
      btnText.setScale(1);
      callback();
    });

    return btn;
  }

  createSmallButton(x, y, text, callback) {
    const btn = this.add.rectangle(x, y, 160, 45, 0x2a2a4a, 1);
    btn.setStrokeStyle(1, 0x555555);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '18px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    btnText.setOrigin(0.5, 0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0x3a3a5a, 1);
      btnText.setColor('#ffffff');
    });

    btn.on('pointerout', () => {
      btn.setFillStyle(0x2a2a4a, 1);
      btnText.setColor('#888888');
    });

    btn.on('pointerup', () => {
      callback();
    });

    return btn;
  }
}
