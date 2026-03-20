import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import MenuScene from './scenes/MenuScene';
import LevelSelectScene from './scenes/LevelSelectScene';
import QuizScene from './scenes/QuizScene';
import ResultScene from './scenes/ResultScene';
import LeaderboardScene from './scenes/LeaderboardScene';

const config = {
  type: Phaser.AUTO,
  width: 1024,
  height: 768,
  parent: 'game-container',
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    BootScene,
    MenuScene,
    LevelSelectScene,
    QuizScene,
    ResultScene,
    LeaderboardScene,
  ],
};

export default config;
