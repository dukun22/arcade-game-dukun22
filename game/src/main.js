// Pasar Malam Rush — bootstrap: size the canvas, build the game, start the loop.
// The canvas is fixed at 1280x720 (the arena's logical size) and scaled by CSS
// to fit the window, so screenshots are always the same size.

import { PasarMalamRush } from './game.js';
import { ARENA } from './config.js';

const canvas = document.getElementById('game');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const game = new PasarMalamRush(canvas);
game.applyDemoParams(new URLSearchParams(window.location.search));

// Expose a tiny handle for play-testing and screenshots: the state machine,
// the score, and a way to start the game from a script.
window.__pasarMalam = {
  game,
  start: () => {
    game.resetRun();
    game.state = 'playing';
  },
};

game.start();

// Keep the page's title in sync with the run: useful on the hosted site.
document.title = 'Pasar Malam Rush — 10 stalls, 6 customers, 5 power-ups, 2 bosses';

// Fit the 1280x720 canvas into the window without stretching it.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / ARENA.width, window.innerHeight / ARENA.height);
  canvas.style.width = Math.floor(ARENA.width * scale) + 'px';
  canvas.style.height = Math.floor(ARENA.height * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
