import Phaser from 'phaser';
import { getDynastyById } from '../utils/questionPicker.js';
import {
  COLORS,
  drawCloudPattern,
  drawClassicalFrame,
  drawInkWash,
  addGoldenGlow,
  addFloatingAnim,
  drawCornerDecor,
} from '../utils/ChineseDecorations';

export default class ResultScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ResultScene' });
  }

  init(data) {
    this.levelId = data.levelId ?? 0;
    this.dynastyId = data.dynastyId ?? data.levelId ?? 0;
    this.score = data.score ?? 0;
    this.accuracy = data.accuracy ?? 0;
    this.stars = data.stars ?? 0;
    this.correctCount = data.correctCount ?? 0;
    this.totalQuestions = data.totalQuestions ?? 10;
    this.playerName = data.playerName;
    this.wrongAnswers = data.wrongAnswers || [];
    this.dynastyName = data.dynastyName || `关卡${this.dynastyId}`;
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const bgGradient = this.add.graphics();
    bgGradient.fillGradientStyle(COLORS.BG_PRIMARY, COLORS.BG_PRIMARY, COLORS.BG_SECONDARY, COLORS.BG_SECONDARY, 1);
    bgGradient.fillRect(0, 0, width, height);
    drawCloudPattern(this.add.graphics(), 0, 0, width, height, 0.05);
    drawInkWash(this.add.graphics(), 120, height - 120, 250, 0.15);
    drawInkWash(this.add.graphics(), width - 120, 120, 200, 0.12);
    this.drawAllCorners(width, height);

    const titleFrame = this.add.graphics();
    drawClassicalFrame(titleFrame, width / 2 - 240, 30, 480, 90, COLORS.GOLD, 2);

    const titleShadow = this.add.text(width / 2, 84, '挑战完成!', {
      fontSize: '56px', fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#8b6914', fontStyle: 'bold',
    });
    titleShadow.setOrigin(0.5, 0.5);
    titleShadow.setAlpha(0.5);

    const title = this.add.text(width / 2, 82, '挑战完成!', {
      fontSize: '56px', fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#d4af37', fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);
    title.setStroke('#8b6914', 4);
    addFloatingAnim(this, [title, titleShadow], 6, 3000);

    // Dynasty name
    const levelName = this.add.text(width / 2, 150, this.dynastyName, {
      fontSize: '30px', fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: '#f5e6d3',
    });
    levelName.setOrigin(0.5, 0.5);

    // Stars
    this.createStarDisplay(width / 2, 215, this.stars);

    // Stats container
    const statsY = 330;
    this.createStatItem(width / 2 - 180, statsY, '答对题数', `${this.correctCount} / ${this.totalQuestions}`, '#f5e6d3');
    const accColor = this.accuracy >= 70 ? '#00aa00' : (this.accuracy >= 50 ? '#ffaa00' : '#c41e3a');
    const accVal = this.createStatItem(width / 2, statsY, '正确率', `${this.accuracy}%`, accColor);
    const scoreVal = this.createStatItem(width / 2 + 180, statsY, '总得分', `${this.score}`, '#d4af37');
    addFloatingAnim(this, [accVal, scoreVal], 3, 2200);

    // v2: 本次错题概览
    if (this.wrongAnswers && this.wrongAnswers.length > 0) {
      this.createWrongOverview(width, height);
    }

    // Buttons
    this.createResultButton(width / 2 - 160, 600, '再玩一次', '#d4af37', () => {
      this.scene.start('QuizScene', { levelId: this.dynastyId, playerName: this.playerName });
    });
    this.createResultButton(width / 2 + 160, 600, '选择关卡', '#d4af37', () => {
      this.scene.start('LevelSelectScene', { playerName: this.playerName });
    });

    this.createSmallButton(width / 2 - 80, 685, '返回主菜单', () => {
      this.scene.start('MenuScene');
    });

    this.createSmallButton(width / 2 + 80, 685, '📖 查看错题本', () => {
      this.scene.start('WrongAnswerScene', { playerName: this.playerName });
    });

    this.cameras.main.fadeIn(600, 15, 15, 26);
  }

  createWrongOverview(width, height) {
    const y0 = 445;
    const overviewH = Math.min(this.wrongAnswers.length * 30 + 20, 200);

    // Container
    const bg = this.add.rectangle(width / 2, y0 + overviewH / 2, width - 120, overviewH, 0x1a0a2e, 1);
    bg.setStrokeStyle(1, 0xaa4444, 0.6);

    // Header
    const header = this.add.text(width / 2 - 380, y0 + 15, `📝 本次错题 (${this.wrongAnswers.length}题)`, {
      fontSize: '18px', fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: '#ff6666', fontStyle: 'bold',
    });
    header.setOrigin(0, 0.5);

    const maxShow = Math.min(this.wrongAnswers.length, 5);
    for (let i = 0; i < maxShow; i++) {
      const wa = this.wrongAnswers[i];
      const rowY = y0 + 40 + i * 30;
      const qText = wa.question.length > 40 ? wa.question.slice(0, 38) + '...' : wa.question;
      const q = this.add.text(width / 2 - 380, rowY, `${i + 1}. ${qText}`, {
        fontSize: '14px', fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        color: '#ffaaaa',
      });
      q.setOrigin(0, 0.5);
    }

    if (this.wrongAnswers.length > 5) {
      const more = this.add.text(width / 2 - 380, y0 + 40 + maxShow * 30, `...还有 ${this.wrongAnswers.length - 5} 题`, {
        fontSize: '14px', fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        color: '#888888', fontStyle: 'italic',
      });
      more.setOrigin(0, 0.5);
    }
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

  createStarDisplay(x, y, stars) {
    const spacing = 70;
    for (let i = 0; i < 3; i++) {
      const sx = x - spacing + i * spacing + spacing / 2;
      const starGfx = this.add.graphics();
      const filled = i < stars;
      if (filled) {
        starGfx.fillStyle(COLORS.GOLD, 0.15);
        this.drawStar5(starGfx, sx, y, 72);
        starGfx.fillStyle(COLORS.GOLD, 0.3);
        this.drawStar5(starGfx, sx, y, 60);
        starGfx.fillStyle(COLORS.GOLD, 1);
        this.drawStar5(starGfx, sx, y, 52);
        starGfx.fillStyle(0xfff8dc, 0.6);
        this.drawStar5(starGfx, sx, y, 20);
      } else {
        starGfx.lineStyle(2, 0x555555, 0.8);
        this.drawStar5Outline(starGfx, sx, y, 52);
      }
      addFloatingAnim(this, [starGfx], 5 + i * 2, 1800 + i * 200);
      starGfx.setScale(0);
      this.tweens.add({
        targets: starGfx, scale: 1, duration: 500, delay: i * 200, ease: 'Back.easeOut',
      });
    }
  }

  drawStar5(graphics, cx, cy, size) {
    const pts = [];
    const outerR = size / 2, innerR = outerR * 0.4;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    graphics.beginPath();
    graphics.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) graphics.lineTo(pts[i].x, pts[i].y);
    graphics.closePath();
    graphics.fillPath();
  }

  drawStar5Outline(graphics, cx, cy, size) {
    const pts = [];
    const outerR = size / 2, innerR = outerR * 0.4;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    graphics.beginPath();
    graphics.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) graphics.lineTo(pts[i].x, pts[i].y);
    graphics.closePath();
    graphics.strokePath();
  }

  createStatItem(x, y, label, value, color) {
    const labelText = this.add.text(x, y, label, {
      fontSize: '20px', fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      color: '#8b7355',
    });
    labelText.setOrigin(0.5, 0.5);
    const valueText = this.add.text(x, y + 42, value, {
      fontSize: '36px', fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: color, fontStyle: 'bold',
    });
    valueText.setOrigin(0.5, 0.5);
    return valueText;
  }

  createResultButton(x, y, text, color, callback) {
    const btnW = 200, btnH = 58;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(COLORS.CARD_BG, 1);
    btnBg.fillRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 10);
    btnBg.lineStyle(2, color, 0.9);
    btnBg.strokeRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 10);

    const btnHit = this.add.rectangle(x, y, btnW, btnH, 0xffffff, 0);
    btnHit.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '22px', fontFamily: '"Noto Serif SC", "STSong", SimSun, serif',
      color: color, fontStyle: 'bold',
    });
    btnText.setOrigin(0.5, 0.5);

    btnHit.on('pointerover', () => {
      btnBg.clear();
      btnBg.fillStyle(COLORS.CARD_HOVER, 1);
      btnBg.fillRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 10);
      btnBg.lineStyle(3, color, 1);
      btnBg.strokeRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 10);
      btnText.setScale(1.05);
      btnText.setColor('#f5e6d3');
    });
    btnHit.on('pointerout', () => {
      btnBg.clear();
      btnBg.fillStyle(COLORS.CARD_BG, 1);
      btnBg.fillRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 10);
      btnBg.lineStyle(2, color, 0.9);
      btnBg.strokeRoundedRect(x - btnW / 2, y - btnH / 2, btnW, btnH, 10);
      btnText.setScale(1);
      btnText.setColor(color);
    });
    btnHit.on('pointerup', () => { btnText.setScale(1); callback(); });
    addFloatingAnim(this, [btnBg, btnText], 3, 2400);
    return btnHit;
  }

  createSmallButton(x, y, text, callback) {
    const btnW = 150, btnH = 42;
    const btnBg = this.add.rectangle(x, y, btnW, btnH, COLORS.CARD_BG, 1);
    btnBg.setStrokeStyle(1, 0x555555, 0.8);
    const btnHit = this.add.rectangle(x, y, btnW, btnH, 0xffffff, 0);
    btnHit.setInteractive({ useHandCursor: true });
    const btnText = this.add.text(x, y, text, {
      fontSize: '16px', fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif', color: '#8b7355',
    });
    btnText.setOrigin(0.5, 0.5);
    btnHit.on('pointerover', () => {
      btnBg.setFillStyle(COLORS.CARD_HOVER, 1);
      btnBg.setStrokeStyle(2, COLORS.GOLD, 0.8);
      btnText.setColor('#f5e6d3');
    });
    btnHit.on('pointerout', () => {
      btnBg.setFillStyle(COLORS.CARD_BG, 1);
      btnBg.setStrokeStyle(1, 0x555555, 0.8);
      btnText.setColor('#8b7355');
    });
    btnHit.on('pointerup', callback);
    return btnBg;
  }

  shutdown() {
    this.tweens.killAll();
  }
}
