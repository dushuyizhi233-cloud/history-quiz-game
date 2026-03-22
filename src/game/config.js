import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import MenuScene from './scenes/MenuScene';
import LevelSelectScene from './scenes/LevelSelectScene';
import QuizScene from './scenes/QuizScene';
import ResultScene from './scenes/ResultScene';
import LeaderboardScene from './scenes/LeaderboardScene';
import WrongAnswerScene from './scenes/WrongAnswerScene';
import DailyChallengeScene from './scenes/DailyChallengeScene';
import DailyResultScene from './scenes/DailyResultScene';

const config = {
  type: Phaser.AUTO,
  width: 1024,
  height: 768,
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.NONE,
  },
  scene: [
    BootScene,
    MenuScene,
    LevelSelectScene,
    QuizScene,
    ResultScene,
    LeaderboardScene,
    WrongAnswerScene,
    DailyChallengeScene,
    DailyResultScene,
  ],
};

export default config;
