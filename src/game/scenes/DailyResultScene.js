import Phaser from 'phaser';

export default class DailyResultScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DailyResultScene' });
  }

  init(data) {
    this.playerName = data.playerName || '';
    this.score = data.score || 0;
    this.correctCount = data.correctCount || 0;
    this.totalQuestions = data.totalQuestions || 5;
    this.accuracy = data.accuracy || 0;
    this.streak = data.streak || 0;
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Golden border
    const bm = 30;
    const bt = 4;
    this.add.rectangle(width / 2, bm + bt / 2, width - bm * 2, bt, 0xffd700);
    this.add.rectangle(width / 2, height - bm - bt / 2, width - bm * 2, bt, 0xffd700);
    this.add.rectangle(bm + bt / 2, height / 2, bt, height - bm * 2, 0xffd700);
    this.add.rectangle(width - bm - bt / 2, height / 2, bt, height - bm * 2, 0xffd700);

    // Title
    const title = this.add.text(width / 2, 80, this.accuracy >= 50 ? '🏆 挑战成功！' : '⚡ 挑战结束', {
      fontSize: '52px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // Streak badge
    const streakBg = this.add.rectangle(width / 2, 160, 300, 60, 0x2a2a4a, 1);
    streakBg.setStrokeStyle(2, 0xff8800);
    const streakText = this.add.text(width / 2, 160, `🔥 连续挑战 ${this.streak} 天`, {
      fontSize: '28px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ff8800',
      fontStyle: 'bold',
    });
    streakText.setOrigin(0.5, 0.5);

    // Stats container
    const statsBg = this.add.rectangle(width / 2, 340, 500, 200, 0x2a2a4a, 1);
    statsBg.setStrokeStyle(2, 0xffd700);

    const statsY = 280;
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
      color: this.accuracy >= 70 ? '#00aa00' : this.accuracy >= 50 ? '#ffaa00' : '#ff4444',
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

    // Encouragement
    const encourageText = this.accuracy < 50
      ? '别灰心，明天继续加油！'
      : this.streak > 1
      ? `太棒了！连续 ${this.streak} 天！`
      : '继续保持，明天再来！';

    const encourageLabel = this.add.text(width / 2, 460, encourageText, {
      fontSize: '22px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: this.accuracy >= 50 ? '#00aa00' : '#ff6666',
    });
    encourageLabel.setOrigin(0.5, 0.5);

    // Buttons
    const btnY = 560;

    this.createButton(width / 2 - 160, btnY, '返回主菜单', () => {
      this.scene.start('MenuScene', { playerName: this.playerName });
    });

    this.createButton(width / 2 + 160, btnY, '查看错题本', () => {
      this.scene.start('WrongAnswerScene', { playerName: this.playerName });
    });
  }

  createButton(x, y, text, callback) {
    const btn = this.add.rectangle(x, y, 240, 60, 0x2a2a4a, 1);
    btn.setStrokeStyle(2, 0xffd700);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '22px',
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
}
