/* Draws the game on a canvas and wires up keyboard, touch and buttons. */
(function () {
  'use strict';

  const { createGame, turn, togglePause, tick, keyToAction } = window.SnakeLogic;

  const CELL = 20;
  const TICK_MS = 100;
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const messageEl = document.getElementById('message');

  let game;
  let best = readBest();

  function readBest() {
    try {
      return Number(localStorage.getItem('snake.best')) || 0;
    } catch {
      return 0;
    }
  }

  function saveBest() {
    try {
      localStorage.setItem('snake.best', String(best));
    } catch {
      /* storage may be blocked; the best score just won't persist */
    }
  }

  function restart() {
    game = createGame();
    canvas.width = game.width * CELL;
    canvas.height = game.height * CELL;
    draw();
  }

  function fillCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
  }

  function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < game.width; i++) {
      fillCell(i, 0, 'green');
      fillCell(i, game.height - 1, 'green');
    }
    for (let i = 0; i < game.height; i++) {
      fillCell(0, i, 'green');
      fillCell(game.width - 1, i, 'green');
    }
    if (game.fruit) fillCell(game.fruit.x, game.fruit.y, 'red');
    game.snake.forEach((s) => fillCell(s.x, s.y, 'white'));

    if (game.score > best) {
      best = game.score;
      saveBest();
    }
    scoreEl.textContent = `Score: ${game.score}`;
    bestEl.textContent = `Best: ${best}`;
    messageEl.textContent = {
      ready: 'Press an arrow key or WASD to start',
      paused: 'Paused (Space to continue)',
      over: 'Game over! Press Enter or tap Restart',
      won: 'You filled the board. You win!',
      running: '',
    }[game.status];
  }

  function act(action) {
    if (!action) return;
    if (action === 'restart') restart();
    else if (action === 'pause') togglePause(game);
    else turn(game, action);
    draw();
  }

  window.addEventListener('keydown', (event) => {
    const action = keyToAction(event.key);
    if (action) {
      event.preventDefault();
      act(action);
    }
  });

  // On-screen buttons for touch devices.
  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => act(button.dataset.action));
  });

  // Swipe on the board to turn.
  let touchStart = null;
  canvas.addEventListener('touchstart', (e) => {
    touchStart = e.touches[0];
  }, { passive: true });
  canvas.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.clientY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) {
      act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    }
    touchStart = null;
  });

  setInterval(() => {
    if (game.status === 'running') {
      tick(game);
      draw();
    }
  }, TICK_MS);

  restart();
})();
