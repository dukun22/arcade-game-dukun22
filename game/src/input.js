// Pasar Malam Rush — input: keyboard and mouse, answered the same frame.
// Arrow keys / A D move the cart, 1 2 3 serve the three dishes of the wave,
// Enter starts, R restarts instantly, P pauses, M mutes. The mouse steers
// the cart and clicking a dish button serves it.

export class MarketInput {
  constructor(canvas, onAction) {
    this.canvas = canvas;
    this.onAction = onAction; // (action) => void, actions: start, restart, pause, mute, serve0..2
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.mouseDown = false;
    this.pressed = new Set(); // edge-triggered keys, consumed once per frame
    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') this.left = true;
      if (k === 'arrowright' || k === 'd') this.right = true;
      if (k === '1' || k === '2' || k === '3') {
        this.pressed.add('serve' + (Number(k) - 1));
      }
      if (k === 'enter') this.pressed.add('start');
      if (k === 'r') this.pressed.add('restart');
      if (k === 'p') this.pressed.add('pause');
      if (k === 'm') this.pressed.add('mute');
      if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') this.left = false;
      if (k === 'arrowright' || k === 'd') this.right = false;
    });
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    });
    this.canvas.addEventListener('mousedown', (e) => {
      this.mouseDown = true;
      const rect = this.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      this.pressed.add('click:' + Math.round(x) + ',' + Math.round(y));
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
    this.canvas.addEventListener('mouseleave', () => {
      this.mouseX = null;
    });
  }

  // -1, 0 or +1: which way the cart should move this frame.
  moveDirection() {
    if (this.left && !this.right) return -1;
    if (this.right && !this.left) return 1;
    return 0;
  }

  // Drain the edge-triggered actions, calling onAction for each.
  drain() {
    if (this.pressed.size === 0) return;
    for (const action of this.pressed) this.onAction(action);
    this.pressed.clear();
  }

  // Forget held keys (used when the game restarts so a stuck key can't linger).
  reset() {
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.mouseDown = false;
    this.pressed.clear();
  }
}
