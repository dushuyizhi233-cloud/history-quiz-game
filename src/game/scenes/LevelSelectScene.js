import Phaser from 'phaser';
import { getAllDynasties, getDynastyById } from '../utils/questionPicker.js';
import { getDynastyBestStars } from '../utils/storage.js';
import {
  COLORS,
  drawCloudPattern,
  drawClassicalFrame,
  drawInkWash,
  addFloatingAnim,
  drawCornerDecor,
} from '../utils/ChineseDecorations';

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
    const bgGradient = this.add.graphics();
    bgGradient.fillGradientStyle(COLORS.BG_PRIMARY, COLORS.BG_PRIMARY, COLORS.BG_SECONDARY, COLORS.BG_SECONDARY, 1);
    bgGradient.fillRect(0, 0, width, height);
    drawCloudPattern(this.add.graphics(), 0, 0, width, height, 0.05);

    // Corner decorations
    this.drawAllCorners(width, height);

    // Title
    const titleFrame = this.add.graphics();
    drawClassicalFrame(titleFrame, width / 2 - 200, 30, 400, 80, COLORS.GOLD, 2);

    const titleShadow = this.add.text(width / 2, 69, '选择关卡', {
      fontSize: '48px',
      fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#8b6914',
      fontStyle: 'bold',
    });
    titleShadow.setOrigin(0.5, 0.5);
    titleShadow.setAlpha(0.5);

    const title = this.add.text(width / 2, 67, '选择关卡', {
      fontSize: '48px',
      fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#d4af37',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);
    title.setStroke('#8b6914', 4);
    addFloatingAnim(this, [title, titleShadow], 5, 2800);

    // Player name
    const playerText = this.add.text(width / 2, 148, `欢迎，${this.playerName}`, {
      fontSize: '24px',
      fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#f5e6d3',
    });
    playerText.setOrigin(0.5, 0.5);

    // v2: 获取所有朝代信息
    const allDynasties = getAllDynasties();

    // v2: 解锁状态
    const unlocked = JSON.parse(localStorage.getItem('historyQuiz_unlocked_dynasties') || '[]');
    // 默认解锁先秦
    if (unlocked.length === 0) {
      unlocked[0] = true;
      localStorage.setItem('historyQuiz_unlocked_dynasties', JSON.stringify(unlocked));
    }

    // Layout: 4 columns x 5 rows for 20 dynasties
    const cols = 4;
    const rows = 5;
    const cardW = 220;
    const cardH = 130;
    const colGap = (width - cols * cardW) / (cols + 1);
    const rowGap = 20;
    const startY = 200;
    const startX = colGap + cardW / 2;

    allDynasties.forEach((dynasty, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = startX + col * (cardW + colGap);
      const y = startY + row * (cardH + rowGap);
      const isUnlocked = unlocked[dynasty.id] === true;

      this.createDynastyCard(x, y, cardW, cardH, dynasty, isUnlocked);
    });

    this.createReturnButton(80, height - 40);

    this.cameras.main.fadeIn(600, 15, 15, 26);
  }

  drawAllCorners(width, height) {
    drawCornerDecor(this, 30, 30, 'tl', COLORS.GOLD);
    drawCornerDecor(this, width - 30, 30, 'tr', COLORS.GOLD);
    drawCornerDecor(this, 30, height - 30, 'bl', COLORS.GOLD);
    drawCornerDecor(this, width - 30, height - 30, 'br', COLORS.GOLD);
    const corners = this.add.graphics();
    corners.fillStyle(COLORS.GOLD, 0.06);
    corners.fillCircle(30, 30, 20);
    corners.fillCircle(width - 30, 30, 20);
    corners.fillCircle(30, height - 30, 20);
    corners.fillCircle(width - 30, height - 30, 20);
  }

  createDynastyCard(x, y, w, h, dynasty, isUnlocked) {
    const cardBg = this.add.graphics();

    if (isUnlocked) {
      cardBg.fillStyle(COLORS.CARD_BG, 1);
      cardBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      cardBg.lineStyle(2, COLORS.GOLD, 0.9);
      cardBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      cardBg.fillStyle(COLORS.GOLD, 0.15);
      cardBg.fillRect(x - w / 2 + 8, y - h / 2 + 8, w - 16, 4);
    } else {
      cardBg.fillStyle(0x2a2a3a, 1);
      cardBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      cardBg.lineStyle(2, 0x444444, 0.8);
      cardBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
    }

    const hit = this.add.rectangle(x, y, w, h, 0xffffff, 0);
    hit.setInteractive({ useHandCursor: isUnlocked });

    // Icon
    const icon = this.add.text(x, y - 35, dynasty.icon, { fontSize: '32px' });
    icon.setOrigin(0.5, 0.5);
    if (!isUnlocked) icon.setAlpha(0.4);

    // Name
    const name = this.add.text(x, y, dynasty.name, {
      fontSize: '22px',
      fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: isUnlocked ? '#d4af37' : '#666666',
      fontStyle: 'bold',
    });
    name.setOrigin(0.5, 0.5);
    if (!isUnlocked) name.setAlpha(0.5);

    // Description
    const desc = this.add.text(x, y + 22, dynasty.description, {
      fontSize: '14px',
      fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: isUnlocked ? '#f5e6d3' : '#555555',
    });
    desc.setOrigin(0.5, 0.5);
    if (!isUnlocked) desc.setAlpha(0.4);

    // Question count badge
    const badge = this.add.text(x + w / 2 - 25, y - h / 2 + 20, `${dynasty.questionCount}题`, {
      fontSize: '12px',
      fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: '#8b7355',
    });
    badge.setOrigin(0.5, 0.5);
    if (!isUnlocked) badge.setAlpha(0.4);

    // Stars (if completed)
    const stars = getDynastyBestStars(this.playerName, dynasty.id);
    if (stars > 0 && isUnlocked) {
      const starsText = this.add.text(x, y + 42, '⭐'.repeat(stars) + '☆'.repeat(3 - stars), {
        fontSize: '16px',
      });
      starsText.setOrigin(0.5, 0.5);
    }

    // Lock overlay
    if (!isUnlocked) {
      const lockOverlay = this.add.graphics();
      lockOverlay.fillStyle(0x000000, 0.3);
      lockOverlay.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      lockOverlay.setDepth(5);

      const lockIcon = this.add.text(x, y - 15, '🔒', { fontSize: '36px' });
      lockIcon.setOrigin(0.5, 0.5);
      lockIcon.setDepth(6);
      addFloatingAnim(this, [lockIcon], 5, 1500);

      const lockText = this.add.text(x, y + 20, '未解锁', {
        fontSize: '16px',
        fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
        color: '#8b7355',
      });
      lockText.setOrigin(0.5, 0.5);
      lockText.setDepth(6);
    }

    // Click handler
    if (isUnlocked) {
      hit.on('pointerover', () => {
        cardBg.clear();
        cardBg.fillStyle(COLORS.CARD_HOVER, 1);
        cardBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
        cardBg.lineStyle(3, COLORS.GOLD, 1);
        cardBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
        cardBg.fillStyle(COLORS.GOLD, 0.2);
        cardBg.fillRect(x - w / 2 + 8, y - h / 2 + 8, w - 16, 4);
        name.setScale(1.05);
      });
      hit.on('pointerout', () => {
        cardBg.clear();
        cardBg.fillStyle(COLORS.CARD_BG, 1);
        cardBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
        cardBg.lineStyle(2, COLORS.GOLD, 0.9);
        cardBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
        cardBg.fillStyle(COLORS.GOLD, 0.15);
        cardBg.fillRect(x - w / 2 + 8, y - h / 2 + 8, w - 16, 4);
        name.setScale(1);
      });
      hit.on('pointerup', () => {
        this.scene.start('QuizScene', {
          levelId: dynasty.id,
          playerName: this.playerName,
        });
      });
    }
  }

  createReturnButton(x, y) {
    const btnW = 120;
    const btnH = 50;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(COLORS.CARD_BG, 1);
    btnBg.fillRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);
    btnBg.lineStyle(2, COLORS.GOLD, 0.8);
    btnBg.strokeRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 8);

    const btnHit = this.add.rectangle(x, y, btnW, btnH, 0xffffff, 0);
    btnHit.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, '返回', {
      fontSize: '22px',
      fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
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
    btnHit.on('pointerup', () => this.scene.start('MenuScene'));
  }

  shutdown() {
    this.tweens.killAll();
  }
}
