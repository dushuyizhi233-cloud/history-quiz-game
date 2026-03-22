import Phaser from 'phaser';
import { selectQuestionsForGame, getDynastyById } from '../utils/questionPicker.js';
import NavigationManager from '../utils/NavigationManager.js';
import { addWrongAnswer } from '../utils/storage.js';

export default class QuizScene extends Phaser.Scene {
  constructor() {
    super({ key: 'QuizScene' });
  }

  init(data) {
    this.levelId = data.levelId;
    this.playerName = data.playerName;
    this.reviewMode = data.reviewMode || false;
    this.reviewQuestions = data.reviewQuestions || null;

    // v2: 使用 questionPicker 抽取题目
    if (!this.reviewMode) {
      this.gameQuestions = selectQuestionsForGame(this.levelId);
    } else {
      this.gameQuestions = this.reviewQuestions || [];
    }

    // 获取朝代信息（v2）
    this.level = getDynastyById(this.levelId) || { name: `关卡${this.levelId}`, icon: '⚔️' };

    // v2: 导航管理器
    this.navManager = new NavigationManager(this.gameQuestions.length);
    this.navManager.onChange(() => this._onNavChange());

    this.currentQuestionIndex = 0;
    this.score = 0;
    this.correctCount = 0;
    this.answered = false;
    this.questionStartTime = 0;
    this.totalQuestions = this.gameQuestions.length;
    this.maxTime = 30;

    // 本次游戏错题列表（用于 ResultScene）
    this.wrongAnswersThisGame = [];
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // v2: 顶部导航栏（重新设计）
    this.createTopBar(width);

    // v2: 进度指示器（10个圆点）
    this.createProgressDots(width);

    // 题目类型标签（story时显示）
    this.typeTag = this.add.text(width / 2, 130, '', {
      fontSize: '18px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      backgroundColor: '#3a2a00',
      padding: { x: 12, y: 4 },
    });
    this.typeTag.setOrigin(0.5, 0.5);
    this.typeTag.setVisible(false);

    // Question area
    const questionBg = this.add.rectangle(width / 2, 290, 900, 150, 0x2a2a4a, 1);
    this.questionText = this.add.text(width / 2, 270, '', {
      fontSize: '28px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: 860 },
    });
    this.questionText.setOrigin(0.5, 0.5);

    // v2: 故事型题目 - 关联当下内容
    this.modernConnectionText = this.add.text(width / 2, 385, '', {
      fontSize: '16px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#b0a080',
      align: 'center',
      wordWrap: { width: 840 },
    });
    this.modernConnectionText.setOrigin(0.5, 0.5);
    this.modernConnectionText.setVisible(false);

    // Timer
    const timerBg = this.add.rectangle(width - 100, 460, 160, 50, 0x2a2a4a, 1);
    this.timerBarBg = this.add.rectangle(width - 100, 460, 150, 20, 0x2a2a4a, 1);
    this.timerBar = this.add.rectangle(width - 175, 460, 150, 20, 0x00aa00, 1);
    this.timerBar.setOrigin(0, 0.5);
    this.timerText = this.add.text(width - 100, 460, '30秒', {
      fontSize: '24px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#00aa00',
      fontStyle: 'bold',
    });
    this.timerText.setOrigin(0.5, 0.5);

    // Option buttons
    this.optionButtons = [];
    this.optionTexts = [];
    const optionY = [500, 590, 680, 770];
    const optionLabels = ['A', 'B', 'C', 'D'];

    for (let i = 0; i < 4; i++) {
      const btn = this.add.rectangle(width / 2, optionY[i], 850, 70, 0x2a2a4a, 1);
      btn.setStrokeStyle(2, 0x555555);
      btn.setInteractive({ useHandCursor: true });
      btn.optionIndex = i;

      const label = this.add.text(width / 2 - 380, optionY[i], optionLabels[i], {
        fontSize: '26px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffd700',
        fontStyle: 'bold',
      });
      label.setOrigin(0.5, 0.5);

      const text = this.add.text(width / 2 - 300, optionY[i], '', {
        fontSize: '22px',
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

    // v2: 导航按钮（上一题 / 下一题）
    this.createNavButtons(width, height);

    this.loadQuestion();
    this.startTimer();

    this.cameras.main.fadeIn(400, 15, 15, 26);
  }

  createTopBar(width) {
    const topBar = this.add.rectangle(width / 2, 40, width, 80, 0x2a2a4a, 0.9);

    // 退出按钮
    this.createExitButton(80, 40);

    // 朝代名称
    this.levelNameText = this.add.text(width / 2, 40, `${this.level.name} · 华夏起源`, {
      fontSize: '26px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    this.levelNameText.setOrigin(0.5, 0.5);

    // 分数
    this.scoreText = this.add.text(width - 80, 40, '分数: 0', {
      fontSize: '22px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
    });
    this.scoreText.setOrigin(0.5, 0.5);
  }

  createProgressDots(width) {
    // 进度文字
    this.progressLabel = this.add.text(width / 2 - 300, 100, '1 / 10', {
      fontSize: '16px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    this.progressLabel.setOrigin(0.5, 0.5);

    // 10个圆点
    this.progressDots = [];
    const dotStartX = width / 2 - 180;
    const dotY = 100;
    const dotSpacing = 40;

    for (let i = 0; i < this.totalQuestions; i++) {
      const dot = this.add.circle(dotStartX + i * dotSpacing, dotY, 10, 0x444444);
      dot.setOrigin(0.5, 0.5);
      this.progressDots.push(dot);
    }

    // 当前题高亮
    this.progressDots[0].setFillStyle(0xffd700);
    this.progressDots[0].setStrokeStyle(2, 0xffd700);
  }

  createNavButtons(width, height) {
    const btnY = height - 50;
    const btnW = 140;
    const btnH = 50;

    // 上一题
    this.prevBtn = this.add.rectangle(width / 2 - 200, btnY, btnW, btnH, 0x2a2a4a, 1);
    this.prevBtn.setStrokeStyle(2, 0x555555);
    this.prevBtn.setInteractive({ useHandCursor: true });
    this.prevBtn.setAlpha(0.4); // 默认禁用

    const prevText = this.add.text(width / 2 - 200, btnY, '◀ 上一题', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#aaaaaa',
    });
    prevText.setOrigin(0.5, 0.5);

    this.prevBtn.on('pointerover', () => {
      if (this.navManager.canGoPrev() && this.navManager.isCurrentSubmitted()) {
        this.prevBtn.setFillStyle(0x3a3a5a, 1);
        prevText.setColor('#ffd700');
      }
    });
    this.prevBtn.on('pointerout', () => {
      this.prevBtn.setFillStyle(0x2a2a4a, 1);
      prevText.setColor(this.navManager.canGoPrev() && this.navManager.isCurrentSubmitted() ? '#ffd700' : '#aaaaaa');
    });
    this.prevBtn.on('pointerup', () => {
      if (this.navManager.canGoPrev() && this.navManager.isCurrentSubmitted()) {
        this.goToQuestion(this.navManager.getCurrentIndex() - 1);
      }
    });

    // 下一题
    this.nextBtn = this.add.rectangle(width / 2 + 200, btnY, btnW, btnH, 0x2a2a4a, 1);
    this.nextBtn.setStrokeStyle(2, 0x555555);
    this.nextBtn.setInteractive({ useHandCursor: true });
    this.nextBtn.setAlpha(0.4);

    this.nextText = this.add.text(width / 2 + 200, btnY, '下一题 ▶', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#aaaaaa',
    });
    this.nextText.setOrigin(0.5, 0.5);

    this.nextBtn.on('pointerover', () => {
      if (this.navManager.canGoNext() && this.navManager.isCurrentSubmitted()) {
        this.nextBtn.setFillStyle(0x3a3a5a, 1);
        this.nextText.setColor('#ffd700');
      }
    });
    this.nextBtn.on('pointerout', () => {
      this.nextBtn.setFillStyle(0x2a2a4a, 1);
      this.nextText.setColor(this.navManager.canGoNext() && this.navManager.isCurrentSubmitted() ? '#ffd700' : '#aaaaaa');
    });
    this.nextBtn.on('pointerup', () => {
      if (this.navManager.canGoNext()) {
        if (this.navManager.isCurrentSubmitted()) {
          this.goToQuestion(this.navManager.getCurrentIndex() + 1);
        }
      } else if (this.navManager.isCurrentSubmitted()) {
        // 最后一题已答，提交
        this.finishQuiz();
      }
    });
  }

  _onNavChange() {
    // 更新导航按钮状态
    const canPrev = this.navManager.canGoPrev();
    const canNext = this.navManager.canGoNext();
    const currSubmitted = this.navManager.isCurrentSubmitted();

    this.prevBtn.setAlpha(canPrev && currSubmitted ? 1 : 0.4);
    this.prevText.setColor(canPrev && currSubmitted ? '#ffd700' : '#aaaaaa');

    // 最后一题特殊处理
    const isLast = this.navManager.isLastQuestion();
    this.nextBtn.setAlpha(canNext || (isLast && currSubmitted) ? 1 : 0.4);
    this.nextText.setText(isLast ? (currSubmitted ? '完成答题 ✓' : '下一题 ▶') : '下一题 ▶');
    this.nextText.setColor((canNext || isLast) && currSubmitted ? '#ffd700' : '#aaaaaa');
  }

  goToQuestion(index) {
    if (!this.navManager.goTo(index)) return;
    this.currentQuestionIndex = index;
    this.loadQuestion();
  }

  loadQuestion() {
    if (this.currentQuestionIndex >= this.totalQuestions) {
      this.finishQuiz();
      return;
    }

    const q = this.gameQuestions[this.currentQuestionIndex];

    // 更新题目文字
    this.questionText.setText(q.question);

    // v2: 类型标签
    if (q.type === 'story') {
      this.typeTag.setText('📖 故事型题目');
      this.typeTag.setVisible(true);
      this.modernConnectionText.setText(q.modernConnection ? `💡 关联当下：${q.modernConnection}` : '');
      this.modernConnectionText.setVisible(!!q.modernConnection);
    } else {
      this.typeTag.setVisible(false);
      this.modernConnectionText.setVisible(false);
    }

    // 更新选项
    for (let i = 0; i < 4; i++) {
      this.optionButtons[i].setFillStyle(0x2a2a4a, 1);
      this.optionButtons[i].setStrokeStyle(2, 0x555555);
      this.optionButtons[i].setVisible(true);
      this.optionTexts[i].setText(q.options[i]);
      this.optionTexts[i].setVisible(true);
    }

    this.answered = false;
    this.questionStartTime = this.time.now;
    this.updateProgress();

    // 更新导航状态
    this._onNavChange();
    this.startTimer();
  }

  startTimer() {
    this.remainingTime = this.maxTime;
    this.timerWidth = 150;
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
      this.answerQuestion(-1);
    }
  }

  answerQuestion(selectedIndex) {
    if (this.answered) return;
    this.answered = true;
    if (this.timerEvent) this.timerEvent.remove();

    const q = this.gameQuestions[this.currentQuestionIndex];
    const correctIndex = q.answer;
    const isCorrect = selectedIndex === correctIndex && selectedIndex !== -1;

    // v2: 提交到 NavigationManager（锁定答案）
    const submitted = this.navManager.submitAnswer(selectedIndex, correctIndex);
    if (!submitted) return;

    // v2: 错题实时记录
    if (!isCorrect) {
      this.wrongAnswersThisGame.push({
        questionId: q.id,
        dynastyId: q.dynastyId ?? this.levelId,
        dynastyName: this.level.name,
        question: q.question,
        options: q.options,
        answer: correctIndex,
        selectedAnswer: selectedIndex,
        questionType: q.type,
        explanation: q.explanation || '',
      });
      // 不在这里调用 addWrongAnswerFromQuestion（延迟到 showResults 统一处理）
    }

    // 计算分数
    if (isCorrect) {
      this.correctCount++;
      const timeBonus = Math.floor(this.remainingTime * 10);
      this.score += 100 + timeBonus;
      this.scoreText.setText(`分数: ${this.score}`);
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

    // 更新圆点颜色
    const idx = this.currentQuestionIndex;
    this.progressDots[idx].setFillStyle(isCorrect ? 0xffd700 : 0xff4444);
    this.progressDots[idx].setStrokeStyle(2, isCorrect ? 0xffd700 : 0xff4444);

    // 震动效果
    this.cameras.main.shake(200, 0.01);

    // v2: 延迟后跳转下一题
    this.time.delayedCall(1800, () => {
      if (this.navManager.canGoNext()) {
        this.goToQuestion(this.navManager.getCurrentIndex() + 1);
      } else {
        this.finishQuiz();
      }
    });
  }

  updateProgress() {
    const idx = this.currentQuestionIndex;
    this.progressLabel.setText(`${idx + 1} / ${this.totalQuestions}`);
  }

  finishQuiz() {
    if (this.timerEvent) this.timerEvent.remove();

    const accuracy = Math.round((this.correctCount / this.totalQuestions) * 100);
    let stars = 0;
    if (accuracy >= 90) stars = 3;
    else if (accuracy >= 70) stars = 2;
    else if (accuracy >= 50) stars = 1;

    // 保存分数
    const scores = JSON.parse(localStorage.getItem('historyQuiz_scores') || '{}');
    const key = `${this.playerName}_level${this.levelId}`;
    scores[key] = { score: this.score, accuracy, stars };
    localStorage.setItem('historyQuiz_scores', JSON.stringify(scores));

    // 更新 leaderboard
    const leaderboard = JSON.parse(localStorage.getItem(`historyQuiz_leaderboard_level${this.levelId}`) || '[]');
    const existingIndex = leaderboard.findIndex(e => e.name === this.playerName);
    const newEntry = { name: this.playerName, score: this.score, accuracy };
    if (existingIndex >= 0) {
      if (this.score > leaderboard[existingIndex].score) leaderboard[existingIndex] = newEntry;
    } else {
      leaderboard.push(newEntry);
    }
    leaderboard.sort((a, b) => b.score - a.score);
    localStorage.setItem(`historyQuiz_leaderboard_level${this.levelId}`, JSON.stringify(leaderboard.slice(0, 10)));

    // 解锁下一关（兼容旧版）
    if (stars > 0) {
      const unlocked = JSON.parse(localStorage.getItem('historyQuiz_unlocked_levels') || '[true,false,false,false,false]');
      if (this.levelId < 4 && !unlocked[this.levelId + 1]) {
        unlocked[this.levelId + 1] = true;
        localStorage.setItem('historyQuiz_unlocked_levels', JSON.stringify(unlocked));
      }
    }

    // v2: 导航管理器统计
    const navStats = this.navManager.getStats();

    // v2: 将本次错题记录到 storage
    this.wrongAnswersThisGame.forEach(wa => {
      addWrongAnswer(this.playerName, wa);
    });

    this.scene.start('ResultScene', {
      levelId: this.levelId,
      score: this.score,
      accuracy,
      stars,
      correctCount: this.correctCount,
      totalQuestions: this.totalQuestions,
      playerName: this.playerName,
      wrongAnswers: this.wrongAnswersThisGame,
      // v2 新增
      dynastyId: this.levelId,
      dynastyName: this.level.name,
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

    btn.on('pointerover', () => btn.setFillStyle(0x5a2a2a, 1));
    btn.on('pointerout', () => btn.setFillStyle(0x2a2a4a, 1));
    btn.on('pointerup', () => this.scene.start('LevelSelectScene', { playerName: this.playerName }));
  }
}
