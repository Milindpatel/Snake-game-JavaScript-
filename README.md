# Snake

Classic Snake in plain JavaScript: no libraries, no build step. Open `index.html` in a browser to play.

- **Move:** arrow keys or WASD (or swipe / the on-screen buttons on a phone)
- **Pause:** Space
- **Restart:** Enter or the Restart button

Eat the red fruit to grow; hitting the green wall or your own tail ends the game. Your best score is saved in the browser.

## Code

| File | What it does |
| --- | --- |
| `snake-logic.js` | Game rules (movement, growing, collisions, fruit), with no DOM code |
| `snake.js` | Draws the board on a `<canvas>` and handles keys, swipes and buttons |
| `test/` | Unit tests for the rules (`npm test`, Node 20+) |

CI runs the tests on every push.
