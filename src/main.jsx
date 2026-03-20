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
  }
};

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeGame);
} else {
  initializeGame();
}
