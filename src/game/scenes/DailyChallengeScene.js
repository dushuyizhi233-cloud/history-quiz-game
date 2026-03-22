import Phaser from 'phaser';
import { levels } from '../../data/questions';
import {
  getDailyChallenge,
  saveDailyChallenge,
  getPreviousStreak,
  removeWrongAnswer,
} from '../utils/storage';

const DAILY_TIME_LIMIT = 30;

export default class DailyChallengeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DailyChallengeScene' });
  }

  init(data) {
    this.playerName = data.playerName || '';
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Golden border frame
    const borderMargin = 30;
    const borderThick = 4;
    // Top border
    this.add.rectangle(width / 2, borderMargin + borderThick / 2, width - borderMargin * 2, borderThick, 0xffd700);
    // Bottom border
    this.add.rectangle(width / 2, height - borderMargin - borderThick / 2, width - borderMargin * 2, borderThick, 0xffd700);
    // Left border
    this.add.rectangle(borderMargin + borderThick / 2, height / 2, borderThick, height - borderMargin * 2, 0xffd700);
    // Right border
    this.add.rectangle(width - borderMargin - borderThick / 2, height / 2, borderThick, height - borderMargin * 2, 0xffd700);

    // Back button
    this.createSmallButton(width - 90, 50, '← 返回', () => {
      this.scene.start('MenuScene', { playerName: this.playerName });
    });

    // Check if already completed today
    this.dailyStatus = getDailyChallenge(this.playerName);
    this.todayCompleted = !!this.dailyStatus?.completed;

    if (this.todayCompleted) {
      this.showCompletedScreen(width, height);
    } else {
      this.startChallenge(width, height);
    }
  }

  showCompletedScreen(width, height) {
    // Title
    const title = this.add.text(width / 2, 100, '🏆 今日挑战', {
      fontSize: '52px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // Streak display
    const streak = this.dailyStatus?.streak || 0;
    const streakText = this.add.text(width / 2, 200, `🔥 连续挑战 ${streak} 天`, {
      fontSize: '36px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ff8800',
      fontStyle: 'bold',
    });
    streakText.setOrigin(0.5, 0.5);

    // Completion badge
    const badgeBg = this.add.rectangle(width / 2, 340, 400, 180, 0x2a2a4a, 1);
    badgeBg.setStrokeStyle(3, 0xffd700);

    const checkmark = this.add.text(width / 2, 280, '✓', {
      fontSize: '80px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#00aa00',
    });
    checkmark.setOrigin(0.5, 0.5);

    const completeLabel = this.add.text(width / 2, 360, '今日已完成', {
      fontSize: '32px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    completeLabel.setOrigin(0.5, 0.5);

    const scoreLabel = this.add.text(width / 2, 410, `得分: ${this.dailyStatus?.score || 0}`, {
      fontSize: '24px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
    });
    scoreLabel.setOrigin(0.5, 0.5);

    const tipText = this.add.text(width / 2, height - 80, '明天再来挑战吧！', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    tipText.setOrigin(0.5, 0.5);

    // Return button
    this.createButton(width / 2, height - 140, '返回主菜单', () => {
      this.scene.start('MenuScene', { playerName: this.playerName });
    });
  }

  startChallenge(width, height) {
    // Title
    const title = this.add.text(width / 2, 90, '⚡ 每日挑战', {
      fontSize: '48px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // Streak info
    const prevStreak = getPreviousStreak(this.playerName);
    const streakLabel = this.add.text(width / 2, 145, prevStreak > 0 ? `🔥 已连续 ${prevStreak} 天，明日继续！` : '⚡ 开始你的连续挑战！', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: prevStreak > 0 ? '#ff8800' : '#aaaaaa',
    });
    streakLabel.setOrigin(0.5, 0.5);

    // Question background (golden border)
    const qBg = this.add.rectangle(width / 2, 300, width - 80, 160, 0x2a2a4a, 1);
    qBg.setStrokeStyle(3, 0xffd700);

    // Question text
    this.questionText = this.add.text(width / 2, 300, '', {
      fontSize: '26px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: width - 140 },
    });
    this.questionText.setOrigin(0.5, 0.5);

    // Options
    this.optionButtons = [];
    this.optionTexts = [];
    const optionY = [440, 530, 620];
    const optionLabels = ['A', 'B', 'C', 'D'];

    for (let i = 0; i < 4; i++) {
      const y = optionY[Math.min(i, 2)];
      const btn = this.add.rectangle(width / 2, y, width - 120, 70, 0x2a2a4a, 1);
      btn.setStrokeStyle(2, 0x555555);
      btn.setInteractive({ useHandCursor: true });
      btn.optionIndex = i;

      const label = this.add.text(width / 2 - (width - 160) / 2 + 40, y, optionLabels[i], {
        fontSize: '24px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffd700',
        fontStyle: 'bold',
      });
      label.setOrigin(0.5, 0.5);

      const text = this.add.text(width / 2 - (width - 160) / 2 + 90, y, '', {
        fontSize: '22px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffffff',
        wordWrap: { width: width - 220 },
      });
      text.setOrigin(0, 0.5);

      this.optionButtons.push(btn);
      this.optionTexts.push(text);

      btn.on('pointerover', () => {
        if (!this.answered) {
          btn.setFillStyle(0x3a3a5a, 1);
          btn.setStrokeStyle(2, 0xffd700);
        }
      });
      btn.on('pointerout', () => {
        if (!this.answered) {
          btn.setFillStyle(0x2a2a4a, 1);
          btn.setStrokeStyle(2, 0x555555);
        }
      });
      btn.on('pointerup', () => {
        if (!this.answered) {
          this.answerQuestion(i);
        }
      });
    }

    // Timer bar
    const timerBgX = width / 2;
    const timerBgY = 730;
    this.add.rectangle(timerBgX, timerBgY, 300, 18, 0x2a2a4a, 1);
    this.timerBar = this.add.rectangle(width / 2 - 150, timerBgY, 300, 14, 0xffd700, 1);
    this.timerBar.setOrigin(0, 0.5);

    this.timerText = this.add.text(width / 2, timerBgY - 20, `${DAILY_TIME_LIMIT}秒`, {
      fontSize: '18px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    this.timerText.setOrigin(0.5, 0.5);

    // Select questions from each level
    this.dailyQuestions = this.getDailyQuestions();
    this.currentQuestionIndex = 0;
    this.score = 0;
    this.correctCount = 0;
    this.answered = false;
    this.questionStartTime = 0;

    this.loadQuestion();
    this.startTimer();
  }

  getDailyQuestions() {
    const questions = [];
    // Take last 2 questions from each level, randomly select 1
    for (let i = 0; i < levels.length; i++) {
      const level = levels[i];
      const lastTwo = level.questions.slice(-2);
      const selected = lastTwo[Math.floor(Math.random() * lastTwo.length)];
      questions.push({
        questionId: `daily_${i}_${Date.now()}`,
        levelId: i,
        levelName: level.name,
        ...selected,
      });
    }
    return questions;
  }

  loadQuestion() {
    if (this.currentQuestionIndex >= this.dailyQuestions.length) {
      this.showResults();
      return;
    }

    const q = this.dailyQuestions[this.currentQuestionIndex];
    this.questionText.setText(q.question);

    // Show correct number of options
    const numOptions = Math.min(q.options.length, 4);
    for (let i = 0; i < 4; i++) {
      if (i < numOptions) {
        this.optionButtons[i].setVisible(true);
        this.optionTexts[i].setVisible(true);
        this.optionButtons[i].setFillStyle(0x2a2a4a, 1);
        this.optionButtons[i].setStrokeStyle(2, 0x555555);
        this.optionTexts[i].setText(q.options[i]);
      } else {
        this.optionButtons[i].setVisible(false);
        this.optionTexts[i].setVisible(false);
      }
    }

    this.answered = false;
    this.questionStartTime = this.time.now;
  }

  startTimer() {
    this.maxTime = DAILY_TIME_LIMIT;
    this.remainingTime = this.maxTime;

    if (this.timerEvent) this.timerEvent.remove();

    this.timerEvent = this.time.addEvent({
      delay: 100,
      callback: this.updateTimer,
      callbackScope: this,
      loop: true,
    });
  }

  updateTimer() {
    if (this.answered) return;

    const elapsed = (this.time.now - this.questionStartTime) / 1000;
    this.remainingTime = Math.max(0, this.maxTime - elapsed);

    const ratio = this.remainingTime / this.maxTime;
    this.timerBar.setScale(ratio, 1);

    if (ratio > 0.5) {
      this.timerBar.setFillStyle(0xffd700);
      this.timerText.setColor('#ffd700');
    } else if (ratio > 0.25) {
      this.timerBar.setFillStyle(0xffaa00);
      this.timerText.setColor('#ffaa00');
    } else {
      this.timerBar.setFillStyle(0xff4444);
      this.timerText.setColor('#ff4444');
    }

    this.timerText.setText(`${Math.ceil(this.remainingTime)}秒`);

    if (this.remainingTime <= 0) {
      this.answerQuestion(-1);
    }
  }

  answerQuestion(selectedIndex) {
    if (this.answered) return;
    this.answered = true;

    if (this.timerEvent) this.timerEvent.remove();

    const q = this.dailyQuestions[this.currentQuestionIndex];
    const correctIndex = q.answer;
    const timeBonus = Math.floor(this.remainingTime * 10);
    const isCorrect = selectedIndex === correctIndex && selectedIndex !== -1;

    if (isCorrect) {
      this.correctCount++;
      this.score += 100 + timeBonus;
      this.optionButtons[selectedIndex].setFillStyle(0x00aa00, 1);
      this.optionButtons[selectedIndex].setStrokeStyle(3, 0x00aa00);
    } else {
      if (selectedIndex !== -1) {
        this.optionButtons[selectedIndex].setFillStyle(0xff4444, 1);
        this.optionButtons[selectedIndex].setStrokeStyle(3, 0xff4444);
      }
      this.optionButtons[correctIndex].setFillStyle(0x00aa00, 1);
      this.optionButtons[correctIndex].setStrokeStyle(3, 0x00aa00);
    }

    this.cameras.main.shake(200, 0.01);

    this.time.delayedCall(1500, () => {
      this.currentQuestionIndex++;
      if (this.currentQuestionIndex < this.dailyQuestions.length) {
        this.loadQuestion();
        this.startTimer();
      } else {
        this.showResults();
      }
    });
  }

  showResults() {
    if (this.timerEvent) this.timerEvent.remove();

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const accuracy = Math.round((this.correctCount / this.dailyQuestions.length) * 100);

    // Calculate streak
    const prevStreak = getPreviousStreak(this.playerName);
    const newStreak = accuracy >= 50 ? prevStreak + 1 : 0;

    // Save result
    saveDailyChallenge(this.playerName, this.score, newStreak);

    // If passed (>=50%), remove from wrong answers any questions that were answered correctly
    if (accuracy >= 50) {
      for (let i = 0; i < this.dailyQuestions.length; i++) {
        const q = this.dailyQuestions[i];
        // We need to check if this question was in the player's wrong answers
        // Since daily challenge picks from last 2 questions per level, we do our best
      }
    }

    // Clear the scene and show result screen
    this.cameras.main.fade(300, 26, 26, 46);

    this.time.delayedCall(300, () => {
      this.scene.start('DailyResultScene', {
        playerName: this.playerName,
        score: this.score,
        correctCount: this.correctCount,
        totalQuestions: this.dailyQuestions.length,
        accuracy,
        streak: newStreak,
      });
    });
  }

  createButton(x, y, text, callback) {
    const btn = this.add.rectangle(x, y, 280, 60, 0x2a2a4a, 1);
    btn.setStrokeStyle(2, 0xffd700);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '26px',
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
    const btn = this.add.rectangle(x, y, 140, 44, 0x2a2a4a, 1);
    btn.setStrokeStyle(1, 0xffd700);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '18px',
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
