/**
 * Snake game rules, with no DOM code so they can be unit tested.
 * Works as a browser global (window.SnakeLogic) and as a CommonJS module.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SnakeLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

  /** A random free cell inside the walls, or null when the board is full. */
  function placeFruit(state, random = Math.random) {
    const free = [];
    for (let y = 1; y < state.height - 1; y++) {
      for (let x = 1; x < state.width - 1; x++) {
        if (!state.snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
      }
    }
    return free.length ? free[Math.floor(random() * free.length)] : null;
  }

  /** New game. The board includes a one-cell wall all around. */
  function createGame({ width = 30, height = 30, random = Math.random } = {}) {
    const state = {
      width,
      height,
      snake: [{ x: 2, y: 2 }],
      direction: 'down',
      queued: [],
      fruit: null,
      score: 0,
      status: 'ready', // ready | running | paused | over | won
    };
    state.fruit = placeFruit(state, random);
    return state;
  }

  /**
   * Queue a turn. Up to two turns are buffered so quick key presses between
   * ticks aren't lost, and a turn straight back into the snake is ignored.
   */
  function turn(state, direction) {
    if (!DIRECTIONS[direction] || state.status === 'over' || state.status === 'won') return;
    const last = state.queued.length ? state.queued[state.queued.length - 1] : state.direction;
    if (direction !== last && direction !== OPPOSITE[last] && state.queued.length < 2) {
      state.queued.push(direction);
    }
    if (state.status === 'ready' || state.status === 'paused') state.status = 'running';
  }

  function togglePause(state) {
    if (state.status === 'running') state.status = 'paused';
    else if (state.status === 'paused') state.status = 'running';
  }

  /** Advance one step. */
  function tick(state, random = Math.random) {
    if (state.status !== 'running') return state;
    if (state.queued.length) state.direction = state.queued.shift();

    const d = DIRECTIONS[state.direction];
    const head = { x: state.snake[0].x + d.x, y: state.snake[0].y + d.y };
    const eats = state.fruit && head.x === state.fruit.x && head.y === state.fruit.y;

    const hitsWall = head.x <= 0 || head.y <= 0 || head.x >= state.width - 1 || head.y >= state.height - 1;
    // The tail moves out of the way this turn unless the snake is growing.
    const body = eats ? state.snake : state.snake.slice(0, -1);
    const hitsSelf = body.some((s) => s.x === head.x && s.y === head.y);
    if (hitsWall || hitsSelf) {
      state.status = 'over';
      return state;
    }

    state.snake = [head, ...body];
    if (eats) {
      state.score += 1;
      state.fruit = placeFruit(state, random);
      if (!state.fruit) state.status = 'won';
    }
    return state;
  }

  /** Maps a KeyboardEvent.key to an action. */
  function keyToAction(key) {
    switch (key) {
      case 'ArrowUp': case 'w': case 'W': return 'up';
      case 'ArrowDown': case 's': case 'S': return 'down';
      case 'ArrowLeft': case 'a': case 'A': return 'left';
      case 'ArrowRight': case 'd': case 'D': return 'right';
      case ' ': case 'p': case 'P': return 'pause';
      case 'Enter': return 'restart';
      default: return null;
    }
  }

  return { createGame, turn, togglePause, tick, placeFruit, keyToAction };
});
