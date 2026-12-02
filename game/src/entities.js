// Pasar Malam Rush — entities: the people of the night market.
// Customers walk in, wait at the counter with an order, and storm off when
// their patience runs out. Walkers cross the lane as moving obstacles.
// Power-ups fall from the string lights. The boss blocks the lane.

import { CUSTOMERS, CUSTOMER_TYPES, POWERUP_TYPES, BOSS } from './config.js';

let nextId = 1;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function makeCustomer(wave, arena) {
  const type = pick(CUSTOMER_TYPES);
  const def = CUSTOMERS[type];
  const x = arena.cartMinX + 40 + Math.random() * (arena.cartMaxX - arena.cartMinX - 80);
  return {
    id: nextId++,
    kind: 'customer',
    type,
    name: def.name,
    x,
    y: arena.spawnTopY,
    targetY: arena.counterY - def.size,
    speed: def.speed * (0.9 + Math.random() * 0.25),
    size: def.size,
    color: def.color,
    order: null, // set by the game from the wave menu once the customer arrives
    patience: def.patience,
    patienceMax: def.patience,
    points: def.points,
    state: 'walking', // walking -> waiting -> served | angry
    bobPhase: Math.random() * Math.PI * 2,
    servedFlash: 0,
  };
}

// A crowd walker: a pedestrian crossing the lane horizontally.
export function makeWalker(wave, arena, crowdRate) {
  const fromLeft = Math.random() < 0.5;
  const y = arena.walkerMinY + Math.random() * (arena.walkerMaxY - arena.walkerMinY);
  const speed = (55 + Math.random() * 70) * crowdRate;
  return {
    id: nextId++,
    kind: 'walker',
    x: fromLeft ? -40 : arena.width + 40,
    y,
    vx: fromLeft ? speed : -speed,
    size: 24 + Math.random() * 12,
    color: pick(['#7ec8e3', '#e8a34c', '#c9a0e8', '#8fae6b', '#e36b6b', '#d8c49a']),
    bobPhase: Math.random() * Math.PI * 2,
    hasBag: Math.random() < 0.5,
  };
}

// A falling power-up, glowing under the string lights.
export function makePowerup(arena) {
  return {
    id: nextId++,
    kind: 'powerup',
    type: pick(POWERUP_TYPES),
    x: arena.cartMinX + 60 + Math.random() * (arena.cartMaxX - arena.cartMinX - 120),
    y: 110,
    vy: 90,
    size: 22,
    spin: 0,
  };
}

// The boss: Preman Pasar. He paces across the lane, blocks customers behind
// him, and must be served his order three times to be chased off.
export function makeBoss(arena) {
  return {
    id: nextId++,
    kind: 'boss',
    name: BOSS.name,
    x: arena.width / 2,
    y: arena.counterY - BOSS.height,
    vx: BOSS.speed,
    width: BOSS.width,
    height: BOSS.height,
    color: BOSS.color,
    hitsLeft: BOSS.hits,
    order: null, // set by the game from the wave menu
    patience: 20,
    patienceMax: 20,
    bobPhase: 0,
    flash: 0,
  };
}

// Move a customer one step: walk down to the counter, then wait and burn
// patience. Returns 'angry' the frame their patience runs out.
export function stepCustomer(c, dt, frozen) {
  c.bobPhase += dt * 6;
  if (c.state === 'walking') {
    c.y += c.speed * dt;
    if (c.y >= c.targetY) {
      c.y = c.targetY;
      c.state = 'waiting';
    }
    return null;
  }
  if (c.state === 'waiting' && !frozen) {
    c.patience -= dt;
    if (c.patience <= 0) {
      c.state = 'angry';
      return 'angry';
    }
  }
  if (c.servedFlash > 0) c.servedFlash -= dt;
  return null;
}

// Move a walker across the lane; true when it has left the arena.
export function stepWalker(w, dt, slowFactor) {
  w.x += w.vx * slowFactor * dt;
  w.bobPhase += dt * 7;
  return w.x < -60 || w.x > 1280 + 60;
}

// The boss paces left and right across the counter line.
export function stepBoss(b, dt, arena) {
  b.x += b.vx * dt;
  b.bobPhase += dt * 4;
  if (b.flash > 0) b.flash -= dt;
  if (b.x < arena.cartMinX + 40) {
    b.x = arena.cartMinX + 40;
    b.vx = Math.abs(b.vx);
  }
  if (b.x > arena.cartMaxX - 40) {
    b.x = arena.cartMaxX - 40;
    b.vx = -Math.abs(b.vx);
  }
}
