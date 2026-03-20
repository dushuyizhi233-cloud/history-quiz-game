import { levels } from '../../data/questions';

export default class QuizScene extends Phaser.Scene {
  constructor() {
    super({ key: 'QuizScene' });
  }

  init(data) {
    this.levelId = data.levelId;
    this.playerName = data.playerName;
    this.level = levels[this.levelId];
    this.questions = this.shuffleArray([...this.level.questions]);
    this.currentQuestionIndex = 0;
    this.score = 0;
    this.correctCount = 0;
    this.answered = false;
    this.questionStartTime = 0;
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Top bar
    const topBar = this.add.rectangle(width / 2, 35, width, 70, 0x2a2a4a, 1);

    // Exit button
    this.createExitButton(80, 35);

    // Level name
    const levelName = this.add.text(width / 2, 35, this.level.name, {
      fontSize: '28px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    levelName.setOrigin(0.5, 0.5);

    // Score display
    this.scoreText = this.add.text(width - 100, 35, '分数: 0', {
      fontSize: '24px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
    });
    this.scoreText.setOrigin(0.5, 0.5);

    // Progress bar background
    const progressBg = this.add.rectangle(width / 2, 100, 900, 20, 0x2a2a4a, 1);
    this.progressBar = this.add.rectangle(width / 2 - 450 + 5, 100, 10, 16, 0xffd700, 1);
    this.progressBar.setOrigin(0, 0.5);

    // Progress text
    this.progressText = this.add.text(width / 2, 100, `1 / ${this.questions.length}`, {
      fontSize: '18px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    this.progressText.setOrigin(0.5, 0.5);

    // Timer background
    const timerBg = this.add.rectangle(width - 100, 150, 160, 50, 0x2a2a4a, 1);
    this.timerBarBg = this.add.rectangle(width - 100, 150, 150, 20, 0x2a2a4a, 1);
    this.timerBar = this.add.rectangle(width - 175, 150, 150, 20, 0x00aa00, 1);
    this.timerBar.setOrigin(0, 0.5);
    this.timerText = this.add.text(width - 100, 150, '30秒', {
      fontSize: '24px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#00aa00',
      fontStyle: 'bold',
    });
    this.timerText.setOrigin(0.5, 0.5);

    // Question area
    const questionBg = this.add.rectangle(width / 2, 280, 900, 150, 0x2a2a4a, 1);
    this.questionText = this.add.text(width / 2, 280, '', {
      fontSize: '28px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: 860 },
    });
    this.questionText.setOrigin(0.5, 0.5);

    // Option buttons
    this.optionButtons = [];
    this.optionTexts = [];
    const optionY = [370, 470, 570, 670];
    const optionLabels = ['A', 'B', 'C', 'D'];

    for (let i = 0; i < 4; i++) {
      const btn = this.add.rectangle(width / 2, optionY[i], 850, 80, 0x2a2a4a, 1);
      btn.setStrokeStyle(2, 0x555555);
      btn.setInteractive({ useHandCursor: true });
      btn.optionIndex = i;

      const label = this.add.text(width / 2 - 380, optionY[i], optionLabels[i], {
        fontSize: '28px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffd700',
        fontStyle: 'bold',
      });
      label.setOrigin(0.5, 0.5);

      const text = this.add.text(width / 2 - 300, optionY[i], '', {
        fontSize: '24px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffffff',
        wordWrap: { width: 520 },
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

    // Container for visual elements
    this.uiContainer = this.add.container(0, 0);
    this.uiContainer.add([
      topBar,
      progressBg,
      this.progressBar,
      this.progressText,
      questionBg,
      this.questionText,
      timerBg,
      this.timerBarBg,
      this.timerBar,
      this.timerText,
    ]);

    this.loadQuestion();
    this.startTimer();
  }

  loadQuestion() {
    if (this.currentQuestionIndex >= this.questions.length) {
      this.showResults();
      return;
    }

    const question = this.questions[this.currentQuestionIndex];
    this.questionText.setText(question.question);

    for (let i = 0; i < 4; i++) {
      this.optionButtons[i].setFillStyle(0x2a2a4a, 1);
      this.optionButtons[i].setStrokeStyle(2, 0x555555);
      this.optionButtons[i].setVisible(true);
      this.optionTexts[i].setText(question.options[i]);
      this.optionTexts[i].setVisible(true);
    }

    this.answered = false;
    this.questionStartTime = this.time.now;
    this.updateProgress();
  }

  startTimer() {
    this.maxTime = 30;
    this.remainingTime = this.maxTime;
    this.timerWidth = 150;

    if (this.timerEvent) {
      this.timerEvent.remove();
    }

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

    // Color change
    if (ratio > 0.5) {
      this.timerBar.setFillStyle(0x00aa00);
      this.timerText.setColor('#00aa00');
    } else if (ratio > 0.25) {
      this.timerBar.setFillStyle(0xffaa00);
      this.timerText.setColor('#ffaa00');
    } else {
      this.timerBar.setFillStyle(0xff4444);
      this.timerText.setColor('#ff4444');
    }

    this.timerText.setText(`${Math.ceil(this.remainingTime)}秒`);

    if (this.remainingTime <= 0) {
      this.answerQuestion(-1); // Timeout
    }
  }

  answerQuestion(selectedIndex) {
    if (this.answered) return;
    this.answered = true;

    if (this.timerEvent) {
      this.timerEvent.remove();
    }

    const question = this.questions[this.currentQuestionIndex];
    const correctIndex = question.answer;

    // Calculate time bonus
    const timeBonus = Math.floor(this.remainingTime * 10);
    const isCorrect = selectedIndex === correctIndex && selectedIndex !== -1;

    if (isCorrect) {
      this.correctCount++;
      this.score += 100 + timeBonus;
      this.scoreText.setText(`分数: ${this.score}`);

      // Green highlight
      this.optionButtons[selectedIndex].setFillStyle(0x00aa00, 1);
      this.optionButtons[selectedIndex].setStrokeStyle(3, 0x00aa00);
    } else {
      // Wrong answer or timeout
      if (selectedIndex !== -1) {
        this.optionButtons[selectedIndex].setFillStyle(0xff4444, 1);
        this.optionButtons[selectedIndex].setStrokeStyle(3, 0xff4444);
      }
      // Show correct answer
      this.optionButtons[correctIndex].setFillStyle(0x00aa00, 1);
      this.optionButtons[correctIndex].setStrokeStyle(3, 0x00aa00);
    }

    // Shake effect
    this.cameras.main.shake(200, 0.01);

    // Next question after delay
    this.time.delayedCall(1500, () => {
      this.currentQuestionIndex++;
      if (this.currentQuestionIndex < this.questions.length) {
        this.loadQuestion();
        this.startTimer();
      } else {
        this.showResults();
      }
    });
  }

  updateProgress() {
    const progress = (this.currentQuestionIndex + 1) / this.questions.length;
    this.progressBar.setScale(progress, 1);
    this.progressText.setText(`${this.currentQuestionIndex + 1} / ${this.questions.length}`);
  }

  showResults() {
    // Save score
    const accuracy = Math.round((this.correctCount / this.questions.length) * 100);
    let stars = 0;
    if (accuracy >= 90) stars = 3;
    else if (accuracy >= 70) stars = 2;
    else if (accuracy >= 50) stars = 1;

    const scores = JSON.parse(localStorage.getItem('historyQuiz_scores') || '{}');
    const key = `${this.playerName}_level${this.levelId}`;
    scores[key] = { score: this.score, accuracy, stars };
    localStorage.setItem('historyQuiz_scores', JSON.stringify(scores));

    // Update leaderboard
    const leaderboard = JSON.parse(localStorage.getItem(`historyQuiz_leaderboard_level${this.levelId}`) || '[]');
    const existingIndex = leaderboard.findIndex((entry) => entry.name === this.playerName);
    const newEntry = { name: this.playerName, score: this.score, accuracy };

    if (existingIndex >= 0) {
      if (this.score > leaderboard[existingIndex].score) {
        leaderboard[existingIndex] = newEntry;
      }
    } else {
      leaderboard.push(newEntry);
    }

    leaderboard.sort((a, b) => b.score - a.score);
    const top10 = leaderboard.slice(0, 10);
    localStorage.setItem(`historyQuiz_leaderboard_level${this.levelId}`, JSON.stringify(top10));

    // Unlock next level
    if (stars > 0) {
      const unlockedLevels = JSON.parse(localStorage.getItem('historyQuiz_unlocked_levels') || '[true,false,false,false,false]');
      if (this.levelId < 4 && !unlockedLevels[this.levelId + 1]) {
        unlockedLevels[this.levelId + 1] = true;
        localStorage.setItem('historyQuiz_unlocked_levels', JSON.stringify(unlockedLevels));
      }
    }

    this.scene.start('ResultScene', {
      levelId: this.levelId,
      score: this.score,
      accuracy,
      stars,
      correctCount: this.correctCount,
      totalQuestions: this.questions.length,
      playerName: this.playerName,
    });
  }

  createExitButton(x, y) {
    const btn = this.add.rectangle(x, y, 80, 50, 0x2a2a4a, 1);
    btn.setStrokeStyle(2, 0xff4444);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, '退出', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ff4444',
    });
    btnText.setOrigin(0.5, 0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0x5a2a2a, 1);
    });

    btn.on('pointerout', () => {
      btn.setFillStyle(0x2a2a4a, 1);
    });

    btn.on('pointerup', () => {
      this.scene.start('LevelSelectScene', { playerName: this.playerName });
    });
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}
