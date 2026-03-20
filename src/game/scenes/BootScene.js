export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Create a simple loading bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x2a2a4a, 1);
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

    const loadingText = this.add.text(width / 2, height / 2 - 50, '加载中...', {
      fontSize: '24px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffd700',
    });
    loadingText.setOrigin(0.5, 0.5);

    const percentText = this.add.text(width / 2, height / 2, '0%', {
      fontSize: '18px',
      fontFamily: 'Microsoft YaHei, Heiti SC, sans-serif',
      color: '#ffffff',
    });
    percentText.setOrigin(0.5, 0.5);

    this.load.on('progress', (value) => {
      progressBar.clear();
      progressBar.fillStyle(0xffd700, 1);
      progressBar.fillRect(width / 2 - 155, height / 2 - 20, 310 * value, 40);
      percentText.setText(`${parseInt(value * 100)}%`);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });

    // Simulate loading
    for (let i = 0; i < 100; i++) {
      this.load.spritesheet('loading', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', {
        frameWidth: 32,
        frameHeight: 32,
      });
    }
  }

  create() {
    // Initialize localStorage keys if not exist
    if (!localStorage.getItem('historyQuiz_unlocked_levels')) {
      localStorage.setItem('historyQuiz_unlocked_levels', JSON.stringify([true, false, false, false, false]));
    }
    if (!localStorage.getItem('historyQuiz_scores')) {
      localStorage.setItem('historyQuiz_scores', JSON.stringify({}));
    }

    // Initialize leaderboards for each level
    for (let i = 0; i < 5; i++) {
      if (!localStorage.getItem(`historyQuiz_leaderboard_level${i}`)) {
        localStorage.setItem(`historyQuiz_leaderboard_level${i}`, JSON.stringify([]));
      }
    }

    this.scene.start('MenuScene');
  }
}
