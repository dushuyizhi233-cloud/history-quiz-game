import { levels } from '../../data/questions';

export default class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
  }

  init(data) {
    this.playerName = data.playerName || localStorage.getItem('historyQuiz_playerName') || '玩家';
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Title
    const title = this.add.text(width / 2, 60, '选择关卡', {
      fontSize: '48px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // Player name display
    const playerText = this.add.text(width / 2, 110, `欢迎，${this.playerName}`, {
      fontSize: '24px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
    });
    playerText.setOrigin(0.5, 0.5);

    // Load unlocked levels
    const unlockedLevels = JSON.parse(localStorage.getItem('historyQuiz_unlocked_levels') || '[true,false,false,false,false]');
    this.unlockedLevels = unlockedLevels;

    // Level cards
    const cardWidth = 280;
    const cardHeight = 180;
    const cols = 3;
    const startX = width / 2 - ((cols - 1) * (cardWidth + 30)) / 2;
    const startY = 280;
    const rowGap = cardHeight + 40;

    levels.forEach((level, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = startX + col * (cardWidth + 30);
      const y = startY + row * rowGap;
      const isUnlocked = unlockedLevels[index];

      this.createLevelCard(x, y, cardWidth, cardHeight, level, index, isUnlocked);
    });

    // Return button
    this.createReturnButton(80, 720);
  }

  createLevelCard(x, y, width, height, level, index, isUnlocked) {
    const card = this.add.rectangle(x, y, width, height, 0x2a2a4a, 1);
    card.setStrokeStyle(2, isUnlocked ? 0xffd700 : 0x555555);

    // Lock overlay
    if (!isUnlocked) {
      const lockOverlay = this.add.rectangle(x, y, width, height, 0x000000, 0.6);
      lockOverlay.setDepth(1);

      const lockIcon = this.add.text(x, y - 20, '🔒', {
        fontSize: '48px',
      });
      lockIcon.setOrigin(0.5, 0.5);
      lockIcon.setDepth(2);

      const lockText = this.add.text(x, y + 30, '未解锁', {
        fontSize: '20px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#888888',
      });
      lockText.setOrigin(0.5, 0.5);
      lockText.setDepth(2);
    }

    // Level icon
    const icon = this.add.text(x, y - 55, level.icon, {
      fontSize: '40px',
    });
    icon.setOrigin(0.5, 0.5);

    // Level name
    const name = this.add.text(x, y - 10, level.name, {
      fontSize: '26px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: isUnlocked ? '#ffd700' : '#888888',
      fontStyle: 'bold',
    });
    name.setOrigin(0.5, 0.5);

    // Description
    const desc = this.add.text(x, y + 25, level.description, {
      fontSize: '18px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: isUnlocked ? '#ffffff' : '#666666',
    });
    desc.setOrigin(0.5, 0.5);

    // Question count
    const count = this.add.text(x, y + 55, `${level.questions.length}题`, {
      fontSize: '16px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
    });
    count.setOrigin(0.5, 0.5);

    // Star display if completed before
    const scores = JSON.parse(localStorage.getItem('historyQuiz_scores') || '{}');
    const key = `${this.playerName}_level${index}`;
    if (scores[key]) {
      const stars = scores[key].stars || 0;
      const starText = this.add.text(x, y + 75, '⭐'.repeat(stars), {
        fontSize: '18px',
      });
      starText.setOrigin(0.5, 0.5);
    }

    if (isUnlocked) {
      card.setInteractive({ useHandCursor: true });

      card.on('pointerover', () => {
        card.setFillStyle(0x3a3a5a, 1);
        card.setScale(1.02);
      });

      card.on('pointerout', () => {
        card.setFillStyle(0x2a2a4a, 1);
        card.setScale(1);
      });

      card.on('pointerup', () => {
        this.scene.start('QuizScene', {
          levelId: index,
          playerName: this.playerName,
        });
      });
    }
  }

  createReturnButton(x, y) {
    const btn = this.add.rectangle(x, y, 120, 50, 0x2a2a4a, 1);
    btn.setStrokeStyle(2, 0xffd700);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, '返回', {
      fontSize: '22px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
    });
    btnText.setOrigin(0.5, 0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0x3a3a5a, 1);
    });

    btn.on('pointerout', () => {
      btn.setFillStyle(0x2a2a4a, 1);
    });

    btn.on('pointerup', () => {
      this.scene.start('MenuScene');
    });
  }
}
