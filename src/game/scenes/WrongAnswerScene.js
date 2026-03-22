import Phaser from 'phaser';
import { getFilteredWrongAnswers, clearWrongAnswers, markMastered, markUnmastered } from '../utils/storage.js';

export default class WrongAnswerScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WrongAnswerScene' });
  }

  init(data) {
    this.playerName = data.playerName || '';
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Title
    const title = this.add.text(width / 2, 50, '📖 错题本 v2.0', {
      fontSize: '48px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700', fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // Decorative line
    const line = this.add.graphics();
    line.lineStyle(2, 0xffd700, 0.6);
    line.lineBetween(width / 2 - 200, 95, width / 2 + 200, 95);

    // Back button
    this.createSmallButton(width - 90, 50, '← 返回', () => {
      this.scene.start('MenuScene', { playerName: this.playerName });
    });

    // v2: Filter bar
    this.createFilterBar(width, 110);

    // Load wrong answers with current filter
    this.currentFilter = { dynastyId: undefined, mastered: undefined, type: undefined };
    this.reloadWrongAnswers();
  }

  createFilterBar(width, y) {
    const filterY = y;
    const btnW = 110;
    const btnH = 32;

    // Filter: All / Unmastered / Mastered
    const filters = [
      { label: '全部', key: 'all' },
      { label: '未掌握', key: 'unmastered' },
      { label: '已掌握', key: 'mastered' },
    ];

    filters.forEach((f, i) => {
      const bx = width / 2 - 160 + i * 110;
      const btn = this.add.rectangle(bx, filterY, btnW, btnH, 0x2a2a4a, 1);
      btn.setStrokeStyle(1, 0x555555);
      btn.setInteractive({ useHandCursor: true });

      const txt = this.add.text(bx, filterY, f.label, {
        fontSize: '14px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#888888',
      });
      txt.setOrigin(0.5, 0.5);

      btn.on('pointerover', () => {
        btn.setFillStyle(0x3a3a5a, 1);
        btn.setStrokeStyle(1, 0xffd700);
        txt.setColor('#ffd700');
      });
      btn.on('pointerout', () => {
        btn.setFillStyle(0x2a2a4a, 1);
        btn.setStrokeStyle(1, 0x555555);
        txt.setColor('#888888');
      });
      btn.on('pointerup', () => {
        this.currentFilter.mastered = f.key === 'mastered' ? true : (f.key === 'unmastered' ? false : undefined);
        this.reloadWrongAnswers();
      });

      if (i === 0) {
        // Active by default
        btn.setFillStyle(0x3a3a5a, 1);
        btn.setStrokeStyle(2, 0xffd700);
        txt.setColor('#ffd700');
      }
    });

    // Clear all button
    const clearBtn = this.add.rectangle(width - 70, filterY, 100, btnH, 0x2a2a4a, 1);
    clearBtn.setStrokeStyle(1, 0xff4444);
    clearBtn.setInteractive({ useHandCursor: true });
    const clearTxt = this.add.text(width - 70, filterY, '🗑 清空', {
      fontSize: '13px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ff4444',
    });
    clearTxt.setOrigin(0.5, 0.5);
    clearBtn.on('pointerover', () => clearBtn.setFillStyle(0x5a2a2a, 1));
    clearBtn.on('pointerout', () => clearBtn.setFillStyle(0x2a2a4a, 1));
    clearBtn.on('pointerup', () => {
      clearWrongAnswers(this.playerName);
      this.reloadWrongAnswers();
    });
  }

  reloadWrongAnswers() {
    if (this.listContainer) this.listContainer.destroy();

    this.listContainer = this.add.container(0, 150);
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const wrongAnswers = getFilteredWrongAnswers(this.playerName, {
      mastered: this.currentFilter.mastered,
      type: this.currentFilter.type,
      dynastyId: this.currentFilter.dynastyId,
    });

    if (wrongAnswers.length === 0) {
      const emptyText = this.add.text(width / 2, height / 2, '🎉 暂无错题\n太棒了，全部掌握！', {
        fontSize: '28px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#888888', align: 'center',
      });
      emptyText.setOrigin(0.5, 0.5);
      this.listContainer.add(emptyText);
      return;
    }

    // Header
    const headers = [
      { x: 60, text: '#', w: 40 },
      { x: 200, text: '朝代', w: 100 },
      { x: 400, text: '题目', w: 420 },
      { x: 870, text: '状态', w: 80 },
    ];

    headers.forEach(h => {
      const ht = this.add.text(h.x, 160, h.text, {
        fontSize: '16px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffd700', fontStyle: 'bold',
      });
      ht.setOrigin(0.5, 0.5);
    });

    const divider = this.add.graphics();
    divider.lineStyle(1, 0xffd700, 0.3);
    divider.lineBetween(40, 180, width - 40, 180);

    const startY = 195;
    const rowH = 65;
    const maxVisible = Math.floor((height - startY - 80) / rowH);
    const visibleWA = wrongAnswers.slice(0, maxVisible);

    visibleWA.forEach((wa, index) => {
      const y = startY + index * rowH;

      // Row bg
      const rowBg = this.add.rectangle(width / 2, y, width - 80, rowH - 3, 0x2a2a4a, 1);
      if (index % 2 === 0) rowBg.setFillStyle(0x252545, 1);

      // Index
      this.add.text(60, y, `${index + 1}`, {
        fontSize: '18px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffffff',
      }).setOrigin(0.5, 0.5);

      // Dynasty name
      this.add.text(200, y, wa.dynastyName || '未知', {
        fontSize: '16px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#aaaaaa',
      }).setOrigin(0.5, 0.5);

      // Question text (clickable -> show explanation)
      const qText = wa.question.length > 35 ? wa.question.slice(0, 33) + '...' : wa.question;
      const qLabel = this.add.text(400, y, qText, {
        fontSize: '16px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffffff',
      });
      qLabel.setOrigin(0, 0.5);

      // Status badge
      const statusBg = this.add.rectangle(870, y, 70, 30, 0x1a1a2e, 1);
      statusBg.setStrokeStyle(1, wa.mastered ? 0x00aa00 : 0xffaa00);

      const statusTxt = this.add.text(870, y, wa.mastered ? '✓已掌握' : '⏳复习中', {
        fontSize: '13px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: wa.mastered ? '#00aa00' : '#ffaa00',
        fontStyle: 'bold',
      });
      statusTxt.setOrigin(0.5, 0.5);

      // Wrong count
      const countTxt = this.add.text(950, y, `×${wa.wrongCount || 1}`, {
        fontSize: '14px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ff6666',
      });
      countTxt.setOrigin(0.5, 0.5);

      // Click -> toggle explanation
      const hitArea = this.add.rectangle(width / 2, y, width - 80, rowH - 3, 0x000000, 0);
      hitArea.setInteractive({ useHandCursor: true });

      hitArea.on('pointerover', () => {
        rowBg.setFillStyle(0x3a3a5a, 1);
        hitArea.setCursor('pointer');
      });
      hitArea.on('pointerout', () => {
        rowBg.setFillStyle(index % 2 === 0 ? 0x252545 : 0x2a2a4a, 1);
        hitArea.setCursor('default');
      });
      hitArea.on('pointerup', () => {
        this.showExplanationModal(wa);
      });
    });

    // Scroll hint if more
    if (wrongAnswers.length > maxVisible) {
      this.add.text(width / 2, height - 30, `共 ${wrongAnswers.length} 题，显示前${maxVisible}题`, {
        fontSize: '14px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#666666',
      }).setOrigin(0.5, 0.5);
    }

    // Clear button at bottom
    const clearY = height - 30;
    const clearBtn = this.add.rectangle(width / 2, clearY, 160, 40, 0x2a2a4a, 1);
    clearBtn.setStrokeStyle(1, 0xff4444);
    clearBtn.setInteractive({ useHandCursor: true });
    const clearTxt = this.add.text(width / 2, clearY, '清空错题本', {
      fontSize: '16px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif', color: '#ff4444',
    });
    clearTxt.setOrigin(0.5, 0.5);
    clearBtn.on('pointerover', () => clearBtn.setFillStyle(0x5a2a2a, 1));
    clearBtn.on('pointerout', () => clearBtn.setFillStyle(0x2a2a4a, 1));
    clearBtn.on('pointerup', () => {
      clearWrongAnswers(this.playerName);
      this.reloadWrongAnswers();
    });
  }

  showExplanationModal(wa) {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Overlay
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
    overlay.setInteractive();

    // Modal
    const modalW = 800;
    const modalH = 500;
    const modal = this.add.container(width / 2, height / 2);

    const bg = this.add.rectangle(0, 0, modalW, modalH, 0x2a2a4a, 1);
    bg.setStrokeStyle(2, 0xffd700);
    modal.add(bg);

    // Header
    const header = this.add.text(0, -modalH / 2 + 35, '📖 题目解析', {
      fontSize: '24px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700', fontStyle: 'bold',
    });
    header.setOrigin(0.5, 0.5);
    modal.add(header);

    // Question
    const qText = this.add.text(0, -modalH / 2 + 90, wa.question, {
      fontSize: '20px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff', wordWrap: { width: modalW - 60 },
      align: 'center',
    });
    qText.setOrigin(0.5, 0.5);
    modal.add(qText);

    // Options display
    wa.options.forEach((opt, i) => {
      const isCorrect = i === wa.answer;
      const isWrong = i === wa.selectedAnswer && !isCorrect;
      const optColor = isCorrect ? '#00aa00' : (isWrong ? '#ff4444' : '#888888');
      const optText = this.add.text(0, -modalH / 2 + 180 + i * 45, `${'ABCD'[i]}. ${opt}`, {
        fontSize: '18px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: optColor,
      });
      optText.setOrigin(0.5, 0.5);
      if (isCorrect) optText.setFontStyle('bold');
      modal.add(optText);
    });

    // v2: Explanation
    if (wa.explanation) {
      const expLabel = this.add.text(-modalW / 2 + 30, -modalH / 2 + 380, '💡 解析：', {
        fontSize: '16px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#ffd700', fontStyle: 'bold',
      });
      modal.add(expLabel);

      const expText = this.add.text(-modalW / 2 + 30, -modalH / 2 + 410, wa.explanation, {
        fontSize: '15px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
        color: '#f5e6d3', wordWrap: { width: modalW - 60 },
      });
      modal.add(expText);
    }

    // Close button
    const closeBtn = this.add.rectangle(modalW / 2 - 20, -modalH / 2 + 20, 36, 36, 0xff4444, 1);
    closeBtn.setInteractive({ useHandCursor: true });
    const closeTxt = this.add.text(modalW / 2 - 20, -modalH / 2 + 20, '✕', {
      fontSize: '20px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff', fontStyle: 'bold',
    });
    closeTxt.setOrigin(0.5, 0.5);
    closeBtn.on('pointerup', () => {
      modal.destroy();
      overlay.destroy();
    });
    modal.add(closeBtn, closeTxt);

    // Mark mastered / unmastered button
    const masteredBtn = this.add.rectangle(-modalW / 2 + 100, modalH / 2 - 30, 140, 40, 0x1a4a1a, 1);
    masteredBtn.setStrokeStyle(1, 0x00aa00);
    masteredBtn.setInteractive({ useHandCursor: true });
    const masteredTxt = this.add.text(-modalW / 2 + 100, modalH / 2 - 30, wa.mastered ? '标记为未掌握' : '标记为已掌握', {
      fontSize: '14px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#00aa00',
    });
    masteredTxt.setOrigin(0.5, 0.5);
    masteredBtn.on('pointerover', () => masteredBtn.setFillStyle(0x2a6a2a, 1));
    masteredBtn.on('pointerout', () => masteredBtn.setFillStyle(0x1a4a1a, 1));
    masteredBtn.on('pointerup', () => {
      if (wa.mastered) {
        markUnmastered(this.playerName, wa.questionId);
      } else {
        markMastered(this.playerName, wa.questionId);
      }
      modal.destroy();
      overlay.destroy();
      this.reloadWrongAnswers();
    });
    modal.add(masteredBtn, masteredTxt);
  }

  createSmallButton(x, y, text, callback) {
    const btn = this.add.rectangle(x, y, 140, 44, 0x2a2a4a, 1);
    btn.setStrokeStyle(1, 0xffd700);
    btn.setInteractive({ useHandCursor: true });

    const btnText = this.add.text(x, y, text, {
      fontSize: '18px', fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif', color: '#ffd700',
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
