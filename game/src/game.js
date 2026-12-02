// Pasar Malam Rush — the game itself: state, waves, serving, combo, lives.
// One rule, learned in ten seconds: move the cart under a waiting customer
// and press the key of the dish they ordered. Everything else is escalation.

import { ARENA, WAVES, DISHES, CUSTOMERS, POWERUPS, SCORING, BOSS } from './config.js';
import { MarketAudio } from './audio.js';
import { MarketInput } from './input.js';
import { makeCustomer, makeWalker, makePowerup, makeBoss, stepCustomer, stepWalker, stepBoss } from './entities.js';
import {
  drawBackground, drawSteam, drawCart, drawCustomer, drawWalker, drawPowerup, drawBoss,
  drawHUD, drawFloaters, drawWaveBanner, drawTitle, drawGameOver, drawPaused, drawDishIcon,
} from './render.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export class PasarMalamRush {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = new MarketAudio();
    this.input = new MarketInput(canvas, (a) => this.handleAction(a));
    this.state = 'title'; // title | playing | waveclear | gameover
    this.paused = false;
    this.time = 0;
    this.last = 0;
    this.phraseTimer = 0;
    this.phraseIndex = 0;
    this.resetRun();
  }

  resetRun() {
    this.score = 0;
    this.lives = SCORING.startLives;
    this.maxLives = SCORING.maxLives;
    this.wave = 1;
    this.totalServed = 0;
    this.combo = 0;
    this.comboMult = 1;
    this.cart = { x: ARENA.width / 2, vx: 0 };
    this.customers = [];
    this.walkers = [];
    this.powerups = [];
    this.floaters = [];
    this.boss = null;
    this.bossSpawned = false;
    this.servedThisWave = 0;
    this.spawnTimer = 0.6;
    this.walkerTimer = 2.5;
    this.powerupTimer = 14;
    this.stun = 0;
    this.banner = null;
    this.bannerTimer = 0;
    this.effects = { slowUntil: 0, doubleUntil: 0, freezeUntil: 0 };
    this.startWave(1);
  }

  get waveDef() {
    return WAVES[this.wave - 1];
  }

  get waveName() {
    return this.waveDef.name;
  }

  get waveMenu() {
    return this.waveDef.dishes;
  }

  get waveQuota() {
    return this.waveDef.quota;
  }

  startWave(n) {
    this.wave = n;
    this.servedThisWave = 0;
    this.boss = null;
    this.bossSpawned = false;
    this.customers = [];
    this.walkers = [];
    this.spawnTimer = 0.5;
    this.showBanner('WAVE ' + n, 'Lapak: ' + this.waveDef.name + '  •  Sajikan ' + this.waveDef.quota + ' pelanggan');
    if (this.waveDef.boss) this.audio.gong();
  }

  showBanner(text, sub) {
    this.banner = { text, sub };
    this.bannerTimer = 2.2;
  }

  activeEffectsText() {
    const parts = [];
    if (this.time < this.effects.doubleUntil) parts.push('2x POIN');
    if (this.time < this.effects.slowUntil) parts.push('PAYUNG');
    if (this.time < this.effects.freezeUntil) parts.push('ES BATU');
    return parts.length > 0 ? parts.join('  •  ') : '—';
  }

  handleAction(action) {
    this.audio.unlock();
    if (action === 'mute') {
      this.audio.toggleMute();
      return;
    }
    if (action === 'pause') {
      if (this.state === 'playing') this.paused = !this.paused;
      return;
    }
    if (action === 'restart') {
      this.resetRun();
      this.state = 'playing';
      this.paused = false;
      return;
    }
    if (action === 'start') {
      if (this.state === 'title' || this.state === 'gameover') {
        this.resetRun();
        this.state = 'playing';
      }
      return;
    }
    if (action.startsWith('serve')) {
      if (this.state === 'playing' && !this.paused) {
        this.serveDish(Number(action.slice(5)));
      }
      return;
    }
    if (action.startsWith('click:')) {
      if (this.state === 'title' || this.state === 'gameover') {
        this.resetRun();
        this.state = 'playing';
        return;
      }
      if (this.state !== 'playing' || this.paused) return;
      const [, xy] = action.split(':');
      const [x, y] = xy.split(',').map(Number);
      // Clicking a dish button at the bottom-left serves that dish.
      const menu = this.waveMenu;
      for (let i = 0; i < menu.length; i++) {
        const bx = 28 + i * 96;
        const by = ARENA.height - 66;
        if (x >= bx && x <= bx + 84 && y >= by && y <= by + 52) {
          this.serveDish(i);
          return;
        }
      }
      // Clicking anywhere else steers the cart there.
      this.cart.x = clamp(x, ARENA.cartMinX, ARENA.cartMaxX);
    }
  }

  // --- Serving ---------------------------------------------------------------

  // The front waiting customer (or the boss) whose order matches the dish.
  serveDish(slot) {
    if (this.stun > 0) return;
    const dishId = this.waveMenu[slot];
    if (!dishId) return;
    const dish = DISHES[dishId];

    // The boss eats first: if he is up, only his order counts.
    if (this.boss) {
      if (this.boss.order === dishId && Math.abs(this.cart.x - this.boss.x) < 110) {
        this.boss.hitsLeft -= 1;
        this.boss.flash = 0.3;
        this.score += SCORING.bossServe;
        this.addFloater(this.boss.x, this.boss.y - 60, '+' + SCORING.bossServe, '#ffd94d', 24);
        this.audio.serveJingle(3);
        if (this.boss.hitsLeft <= 0) {
          this.score += SCORING.bossClear;
          this.addFloater(this.boss.x, this.boss.y - 90, 'PREMAN KABUR! +' + SCORING.bossClear, '#7ee0a3', 26);
          this.audio.chime();
          this.boss = null;
        }
      } else {
        this.combo = 0;
        this.comboMult = 1;
      }
      return;
    }

    const waiting = this.customers.filter((c) => c.state === 'waiting');
    if (waiting.length === 0) return;
    // The nearest waiting customer to the cart is the one we try to serve.
    waiting.sort((a, b) => Math.abs(a.x - this.cart.x) - Math.abs(b.x - this.cart.x));
    const target = waiting[0];
    if (Math.abs(target.x - this.cart.x) > 95) return; // too far: no serve
    if (target.order === dishId) {
      const fast = target.patience > target.patienceMax / 2;
      this.combo += 1;
      this.comboMult = Math.min(SCORING.comboMax, 1 + Math.floor(this.combo / SCORING.comboStep));
      let pts = Math.round(dish.price * (SCORING.baseServe / 100) * this.comboMult);
      if (fast) pts += SCORING.fastBonus;
      if (this.time < this.effects.doubleUntil) pts *= 2;
      this.score += pts;
      this.servedThisWave += 1;
      this.totalServed += 1;
      target.state = 'served';
      target.servedFlash = 0.4;
      this.addFloater(target.x, target.y - 70, '+' + pts, '#ffd94d', 24);
      this.audio.serveJingle(this.combo);
      this.customers = this.customers.filter((c) => c !== target);
      if (this.servedThisWave >= this.waveQuota) this.clearWave();
    } else {
      // Wrong dish: the combo dies, the customer grumbles.
      this.combo = 0;
      this.comboMult = 1;
      this.addFloater(target.x, target.y - 70, 'Salah hidangan!', '#ff5c5c', 18);
    }
  }

  clearWave() {
    const bonus = SCORING.waveClear * this.wave;
    this.score += bonus;
    if (this.wave >= WAVES.length) {
      // All ten stalls served: the market closes in triumph.
      this.state = 'gameover';
      this.showBanner('PASAR TUTUP!', 'Semua 10 lapak habis dilayani');
      return;
    }
    this.state = 'waveclear';
    this.showBanner('LAPAK SELESAI!', 'Bonus +' + bonus);
    this.waveClearTimer = 1.6;
  }

  loseLife(reason) {
    this.lives -= 1;
    this.combo = 0;
    this.comboMult = 1;
    this.audio.angryBlip();
    if (reason) this.addFloater(this.cart.x, ARENA.cartY - 140, reason, '#ff5c5c', 22);
    if (this.lives <= 0) {
      this.lives = 0;
      this.state = 'gameover';
      this.audio.gong();
    }
  }

  addFloater(x, y, text, color, size) {
    this.floaters.push({ x, y, text, color, size, life: 1.1, maxLife: 1.1 });
  }

  // --- Power-ups --------------------------------------------------------------

  applyPowerup(type) {
    const def = POWERUPS[type];
    this.audio.chime();
    this.addFloater(this.cart.x, ARENA.cartY - 150, def.name + '!', def.color, 24);
    if (type === 'payung') this.effects.slowUntil = this.time + 10;
    if (type === 'kipas') {
      this.walkers = [];
      this.addFloater(this.cart.x, ARENA.cartY - 120, 'Jalur bersih!', '#7ee0c2', 20);
    }
    if (type === 'lampu') this.effects.doubleUntil = this.time + 10;
    if (type === 'es') this.effects.freezeUntil = this.time + 8;
    if (type === 'kerupuk' && this.lives < this.maxLives) this.lives += 1;
  }

  // --- Update -----------------------------------------------------------------

  update(dt) {
    this.time += dt;
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    for (const f of this.floaters) {
      f.y -= 42 * dt;
      f.life -= dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    if (this.state !== 'playing' || this.paused) return;

    // The market tune: one pentatonic phrase every few seconds.
    this.phraseTimer -= dt;
    if (this.phraseTimer <= 0) {
      this.phraseTimer = 2.6;
      this.audio.playPhrase(this.phraseIndex++);
    }

    // Move the cart: keys first, the mouse overrides when it moved recently.
    if (this.stun > 0) this.stun -= dt;
    const dir = this.input.moveDirection();
    if (dir !== 0) {
      this.cart.x = clamp(this.cart.x + dir * ARENA.cartSpeed * dt, ARENA.cartMinX, ARENA.cartMaxX);
    } else if (this.input.mouseX !== null) {
      const target = clamp(this.input.mouseX, ARENA.cartMinX, ARENA.cartMaxX);
      const diff = target - this.cart.x;
      this.cart.x += clamp(diff, -ARENA.cartSpeed * dt, ARENA.cartSpeed * dt);
    }

    // Spawn customers until the wave quota is met.
    const waiting = this.customers.filter((c) => c.state === 'waiting').length;
    const walking = this.customers.filter((c) => c.state === 'walking').length;
    const remaining = this.waveQuota - this.servedThisWave - waiting - walking;
    this.spawnTimer -= dt;
    if (remaining > 0 && this.spawnTimer <= 0 && waiting + walking < 3) {
      const c = makeCustomer(this.wave, ARENA);
      this.customers.push(c);
      this.spawnTimer = 1.1;
    }

    // The boss appears on waves 5 and 10 once half the wave is served.
    if (this.waveDef.boss && !this.bossSpawned && !this.boss && this.servedThisWave >= Math.ceil(this.waveQuota / 2)) {
      this.boss = makeBoss(ARENA);
      this.boss.order = pick(this.waveMenu);
      this.bossSpawned = true;
      this.showBanner(this.boss.name + '!', 'Sajikan pesanannya 3 kali untuk mengusirnya');
      this.audio.gong();
    }

    // Walkers drift in from the sides; the crowd thickens every wave.
    this.walkerTimer -= dt;
    if (this.walkerTimer <= 0) {
      this.walkers.push(makeWalker(this.wave, ARENA, this.waveDef.crowd));
      this.walkerTimer = Math.max(0.9, 3.2 - this.wave * 0.18) * (0.8 + Math.random() * 0.4);
    }

    // Power-ups fall from the string lights now and then.
    this.powerupTimer -= dt;
    if (this.powerupTimer <= 0) {
      this.powerups.push(makePowerup(ARENA));
      this.powerupTimer = 11 + Math.random() * 8;
    }

    // Step every entity.
    const frozen = this.time < this.effects.freezeUntil;
    for (const c of [...this.customers]) {
      if (c.state === 'walking' && c.y >= c.targetY - 1 && !c.order) {
        c.order = pick(this.waveMenu);
      }
      const result = stepCustomer(c, dt, frozen);
      if (result === 'angry') {
        this.customers = this.customers.filter((x) => x !== c);
        this.loseLife('Pelanggan ngambek!');
      }
    }
    const slow = this.time < this.effects.slowUntil ? 0.5 : 1;
    this.walkers = this.walkers.filter((w) => !stepWalker(w, dt, slow));
    if (this.boss) stepBoss(this.boss, dt, ARENA);
    for (const p of this.powerups) {
      p.y += p.vy * dt;
      p.spin += dt * 3;
    }
    this.powerups = this.powerups.filter((p) => p.y < ARENA.height - 20);

    // Catch a power-up with the cart.
    for (const p of [...this.powerups]) {
      if (Math.abs(p.x - this.cart.x) < 70 && Math.abs(p.y - ARENA.cartY) < 70) {
        this.powerups = this.powerups.filter((x) => x !== p);
        this.applyPowerup(p.type);
      }
    }

    // A walker bumping the cart stuns it and kills the combo.
    for (const w of this.walkers) {
      if (Math.abs(w.x - this.cart.x) < 46 && Math.abs(w.y - ARENA.cartY) < 60) {
        this.walkers = this.walkers.filter((x) => x !== w);
        this.stun = 1.0;
        this.combo = 0;
        this.comboMult = 1;
        this.addFloater(this.cart.x, ARENA.cartY - 140, 'Ketabrak!', '#ff8a5c', 20);
        break;
      }
    }

    // The boss barging into the cart costs a life and shoves him back.
    if (this.boss && Math.abs(this.boss.x - this.cart.x) < 70) {
      this.boss.x = clamp(this.boss.x + (this.boss.x < this.cart.x ? -160 : 160), ARENA.cartMinX, ARENA.cartMaxX);
      this.loseLife('Preman Pasar menyeruduk!');
    }
  }

  // Wave-clear is a short breather, then the next stall opens.
  updateWaveclear(dt) {
    this.time += dt;
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    this.waveClearTimer -= dt;
    if (this.waveClearTimer <= 0) {
      this.startWave(this.wave + 1);
      this.state = 'playing';
    }
  }

  // --- Render -----------------------------------------------------------------

  render() {
    const ctx = this.ctx;
    drawBackground(ctx, this.time, this.waveDef.color);
    drawSteam(ctx, this.time);
    for (const w of this.walkers) drawWalker(ctx, w);
    for (const c of this.customers) drawCustomer(ctx, c);
    for (const p of this.powerups) drawPowerup(ctx, p, this.time);
    if (this.boss) drawBoss(ctx, this.boss);
    drawCart(ctx, this.cart, this.stun);
    drawFloaters(ctx, this.floaters);
    if (this.state !== 'title') drawHUD(ctx, this);
    if (this.banner && this.bannerTimer > 0 && (this.state === 'playing' || this.state === 'waveclear')) {
      drawWaveBanner(ctx, this.banner.text, this.banner.sub, Math.min(1, this.bannerTimer));
    }
    if (this.state === 'title') drawTitle(ctx, this.time);
    if (this.state === 'gameover') drawGameOver(ctx, this);
    if (this.paused && this.state === 'playing') drawPaused(ctx);
  }

  // --- Main loop ---------------------------------------------------------------

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    this.input.drain();
    if (this.state === 'waveclear') this.updateWaveclear(dt);
    else this.update(dt);
    this.render();
  }

  start() {
    this.last = performance.now();
    const loop = (now) => {
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // Demo states for screenshots: start the game already in a lively state.
  // ?demo=play&wave=3&score=12500 — mid-game at wave 3 with customers waiting.
  // ?demo=gameover&score=24800 — the game-over screen with a final score.
  applyDemoParams(params) {
    const demo = params.get('demo');
    if (!demo) return;
    if (demo === 'play') {
      const wave = clamp(Number(params.get('wave') || 3), 1, 10);
      this.resetRun();
      this.wave = wave;
      this.servedThisWave = Math.floor(this.waveDef.quota / 2);
      this.score = Number(params.get('score') || 12500);
      this.combo = 4;
      this.comboMult = 2;
      this.state = 'playing';
      this.banner = null;
      this.bannerTimer = 0;
      for (let i = 0; i < 3; i++) {
        const c = makeCustomer(wave, ARENA);
        c.y = c.targetY;
        c.state = 'waiting';
        c.order = this.waveMenu[i % this.waveMenu.length];
        c.x = 320 + i * 320;
        this.customers.push(c);
      }
      this.walkers.push(makeWalker(wave, ARENA, 1));
      this.walkers[0].x = 900;
      this.walkers[0].y = 320;
      const p = makePowerup(ARENA);
      p.x = 620;
      p.y = 300;
      this.powerups.push(p);
      this.cart.x = 640;
    } else if (demo === 'gameover') {
      this.resetRun();
      this.score = Number(params.get('score') || 24800);
      this.wave = Number(params.get('wave') || 7);
      this.totalServed = 41;
      this.lives = 0;
      this.state = 'gameover';
      this.banner = null;
      this.bannerTimer = 0;
    }
  }
}
