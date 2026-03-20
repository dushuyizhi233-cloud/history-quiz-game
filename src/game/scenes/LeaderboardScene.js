import { levels } from '../../data/questions';

export default class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LeaderboardScene' });
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Title
    const title = this.add.text(width / 2, 60, '排行榜', {
      fontSize: '48px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // Level tabs
    this.selectedLevel = 0;
    this.levelTabs = [];

    const tabWidth = 150;
    const tabHeight = 50;
    const tabStartX = width / 2 - ((levels.length * (tabWidth + 20)) / 2) - 10;
    const tabY = 130;

    levels.forEach((level, index) => {
      const tabX = tabStartX + index * (tabWidth + 20) + tabWidth / 2;
      const tab = this.add.rectangle(tabX, tabY, tabWidth, tabHeight, index === 0 ? 0xffd700 : 0x2a2a4a, 1);
      tab.setStrokeStyle(2, index === 0 ? 0xffd700 : 0x555555);
      tab.setInteractive({ useHandCursor: true });
      tab.levelId = index;

      const tabText = this.add.text(tabX, tabY, level.name, {
        fontSize: '18px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: index === 0 ? '#1a1a2e' : '#ffffff',
        fontStyle: 'bold',
      });
      tabText.setOrigin(0.5, 0.5);

      tab.on('pointerover', () => {
        if (index !== this.selectedLevel) {
          tab.setFillStyle(0x3a3a5a, 1);
        }
      });

      tab.on('pointerout', () => {
        if (index !== this.selectedLevel) {
          tab.setFillStyle(0x2a2a4a, 1);
        }
      });

      tab.on('pointerup', () => {
        this.selectLevel(index);
      });

      this.levelTabs.push({ tab, tabText });
    });

    // Leaderboard container
    this.listContainer = this.add.container(0, 180);

    this.loadLeaderboard(0);

    // Return button
    this.createReturnButton(80, 720);
  }

  selectLevel(levelId) {
    // Update tab styles
    this.levelTabs.forEach((item, index) => {
      if (index === levelId) {
        item.tab.setFillStyle(0xffd700, 1);
        item.tab.setStrokeStyle(2, 0xffd700);
        item.tabText.setColor('#1a1a2e');
      } else {
        item.tab.setFillStyle(0x2a2a4a, 1);
        item.tab.setStrokeStyle(2, 0x555555);
        item.tabText.setColor('#ffffff');
      }
    });

    this.selectedLevel = levelId;
    this.loadLeaderboard(levelId);
  }

  loadLeaderboard(levelId) {
    // Clear container
    this.listContainer.removeAll(true);

    const width = this.cameras.main.width;
    const leaderboard = JSON.parse(localStorage.getItem(`historyQuiz_leaderboard_level${levelId}`) || '[]');

    // Header
    const headerY = 0;
    const headerBg = this.add.rectangle(width / 2, headerY, 850, 50, 0x2a2a4a, 1);
    this.listContainer.add(headerBg);

    const rankHeader = this.add.text(width / 2 - 350, headerY, '排名', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
      fontStyle: 'bold',
    });
    rankHeader.setOrigin(0.5, 0.5);

    const nameHeader = this.add.text(width / 2 - 100, headerY, '玩家名', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
      fontStyle: 'bold',
    });
    nameHeader.setOrigin(0.5, 0.5);

    const accuracyHeader = this.add.text(width / 2 + 100, headerY, '正确率', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
      fontStyle: 'bold',
    });
    accuracyHeader.setOrigin(0.5, 0.5);

    const scoreHeader = this.add.text(width / 2 + 300, headerY, '得分', {
      fontSize: '20px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#888888',
      fontStyle: 'bold',
    });
    scoreHeader.setOrigin(0.5, 0.5);

    this.listContainer.add([rankHeader, nameHeader, accuracyHeader, scoreHeader]);

    // Divider
    const divider = this.add.graphics();
    divider.lineStyle(2, 0xffd700, 0.5);
    divider.lineBetween(width / 2 - 425, 25, width / 2 + 425, 25);
    this.listContainer.add(divider);

    if (leaderboard.length === 0) {
      const emptyText = this.add.text(width / 2, 300, '暂无记录', {
        fontSize: '28px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#888888',
      });
      emptyText.setOrigin(0.5, 0.5);
      this.listContainer.add(emptyText);
      return;
    }

    // Rows
    const rowHeight = 55;
    const startY = 55;

    leaderboard.forEach((entry, index) => {
      const y = startY + index * rowHeight;
      const isTop3 = index < 3;

      // Row background
      const rowBg = this.add.rectangle(width / 2, y, 850, rowHeight - 5, isTop3 ? 0x3a3a5a : 0x2a2a4a, 1);
      this.listContainer.add(rowBg);

      // Rank with medal colors
      let rankColor = '#ffffff';
      let rankPrefix = '';
      if (index === 0) {
        rankColor = '#ffd700';
        rankPrefix = '🥇 ';
      } else if (index === 1) {
        rankColor = '#c0c0c0';
        rankPrefix = '🥈 ';
      } else if (index === 2) {
        rankColor = '#cd7f32';
        rankPrefix = '🥉 ';
      }

      const rank = this.add.text(width / 2 - 350, y, `${rankPrefix}${index + 1}`, {
        fontSize: '24px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: rankColor,
        fontStyle: 'bold',
      });
      rank.setOrigin(0.5, 0.5);

      const name = this.add.text(width / 2 - 100, y, entry.name, {
        fontSize: '22px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: isTop3 ? '#ffd700' : '#ffffff',
      });
      name.setOrigin(0.5, 0.5);

      const accuracy = this.add.text(width / 2 + 100, y, `${entry.accuracy}%`, {
        fontSize: '22px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffffff',
      });
      accuracy.setOrigin(0.5, 0.5);

      const score = this.add.text(width / 2 + 300, y, `${entry.score}`, {
        fontSize: '22px',
        fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffd700',
        fontStyle: 'bold',
      });
      score.setOrigin(0.5, 0.5);

      this.listContainer.add([rank, name, accuracy, score]);
    });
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
