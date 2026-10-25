const test = require('node:test');
const assert = require('node:assert/strict');
const { createGame, turn, togglePause, tick, placeFruit, keyToAction } = require('../snake-logic');

const noFruit = (g) => {
  g.fruit = { x: g.width - 2, y: g.height - 2 };
  return g;
};

test('starts ready and begins moving on the first turn', () => {
  const g = noFruit(createGame());
  assert.equal(g.status, 'ready');
  tick(g);
  assert.deepEqual(g.snake, [{ x: 2, y: 2 }], 'does not move before starting');
  turn(g, 'right');
  tick(g);
  assert.equal(g.status, 'running');
  assert.deepEqual(g.snake[0], { x: 3, y: 2 });
});

test('ignores reversing into itself and buffers quick turns', () => {
  const g = noFruit(createGame());
  turn(g, 'right');
  tick(g);
  turn(g, 'left');
  assert.deepEqual(g.queued, [], 'reverse ignored');
  turn(g, 'down');
  turn(g, 'left');
  assert.deepEqual(g.queued, ['down', 'left']);
  tick(g);
  tick(g);
  assert.deepEqual(g.snake[0], { x: 2, y: 3 });
});

test('eats fruit, grows and scores', () => {
  const g = createGame({ random: () => 0 });
  g.fruit = { x: 3, y: 2 };
  turn(g, 'right');
  tick(g);
  assert.equal(g.score, 1);
  assert.equal(g.snake.length, 2);
  assert.ok(!g.snake.some((s) => s.x === g.fruit.x && s.y === g.fruit.y), 'new fruit is not on the snake');
});

test('hitting a wall ends the game', () => {
  const g = noFruit(createGame());
  turn(g, 'left');
  tick(g);
  assert.equal(g.status, 'running', 'column 1 is still inside the walls');
  tick(g);
  assert.equal(g.status, 'over');
});

test('running into its own body ends the game, but chasing the tail does not', () => {
  const g = noFruit(createGame({ width: 10, height: 10 }));
  g.status = 'running';
  g.direction = 'up';
  // A 4-cell loop: moving into the cell the tail is leaving is allowed.
  g.snake = [{ x: 3, y: 3 }, { x: 4, y: 3 }, { x: 4, y: 2 }, { x: 3, y: 2 }];
  tick(g);
  assert.equal(g.status, 'running');

  const h = noFruit(createGame({ width: 10, height: 10 }));
  h.status = 'running';
  h.direction = 'up';
  h.snake = [{ x: 3, y: 3 }, { x: 4, y: 3 }, { x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }];
  tick(h);
  assert.equal(h.status, 'over');
});

test('pause stops movement', () => {
  const g = noFruit(createGame());
  turn(g, 'right');
  togglePause(g);
  tick(g);
  assert.deepEqual(g.snake[0], { x: 2, y: 2 });
  togglePause(g);
  tick(g);
  assert.deepEqual(g.snake[0], { x: 3, y: 2 });
});

test('placeFruit returns null when the board is full (no endless loop)', () => {
  const g = createGame({ width: 4, height: 4 });
  g.snake = [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 1, y: 2 }];
  assert.equal(placeFruit(g), null);
});

test('maps arrow keys and WASD', () => {
  assert.equal(keyToAction('ArrowUp'), 'up');
  assert.equal(keyToAction('a'), 'left');
  assert.equal(keyToAction('D'), 'right');
  assert.equal(keyToAction(' '), 'pause');
  assert.equal(keyToAction('Enter'), 'restart');
  assert.equal(keyToAction('x'), null);
});
