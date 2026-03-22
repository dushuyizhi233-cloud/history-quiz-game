import React from 'react';
import ReactDOM from 'react-dom/client';
import Phaser from 'phaser';
import App from './App';
import config from './game/config';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Initialize Phaser game after React mounts
const initializeGame = () => {
  if (!window.game) {
    window.game = new Phaser.Game(config);
    
    // Phaser appends canvas to document.body by default.
    // Move it inside .game-container so overflow:hidden clips it properly.
    const moveCanvas = () => {
      const canvas = document.querySelector('canvas');
      const container = document.querySelector('.game-container');
      if (canvas && container && canvas.parentElement !== container) {
        container.appendChild(canvas);
      }
    };
    
    // Try immediately and also after a short delay (Phaser may re-create canvas)
    moveCanvas();
    setTimeout(moveCanvas, 500);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeGame);
} else {
  initializeGame();
}
