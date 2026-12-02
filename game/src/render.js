// Pasar Malam Rush — rendering: the whole night market on one canvas.
// Warm string lights, batik awnings, steam, a wooden gerobak, and a HUD
// with the score at the top, lives in a corner, and the wave number.

import { PALETTE, DISHES, POWERUPS, ARENA } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A dish icon drawn with vector shapes, 32x32 centred on (cx, cy).
export function drawDishIcon(ctx, dishId, cx, cy, s = 1) {
  const dish = DISHES[dishId];
  if (!dish) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  if (dish.icon === 'skewer') {
    ctx.strokeStyle = '#8a6238';
    ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(12, -8); ctx.stroke();
    ctx.fillStyle = '#e07840';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(-6 + i * 6, 4 - i * 4, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (dish.icon === 'glass' || dish.icon === 'cup') {
    ctx.fillStyle = dish.icon === 'glass' ? '#f2c14e' : '#e88ca0';
    ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(8, -8); ctx.lineTo(6, 10); ctx.lineTo(-6, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(2, -14); ctx.lineTo(6, -6); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(-8, -10, 16, 3);
  } else if (dish.icon === 'bowl' || dish.icon === 'plate') {
    ctx.fillStyle = '#d8c49a';
    ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dish.color;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(i * 6, -2, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#8fae6b'; ctx.fillRect(-2, -9, 4, 5);
  } else if (dish.icon === 'fry') {
    ctx.fillStyle = '#c98a2e';
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, -12 + i * 8, -4 + (i % 2) * 4, 7, 12, 3); ctx.fill();
    }
  } else if (dish.icon === 'cracker') {
    ctx.fillStyle = '#f6e3c5';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? 12 : 6;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8a34c'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (dish.icon === 'pan') {
    ctx.fillStyle = '#a86f3c';
    roundRect(ctx, -12, -6, 24, 14, 4); ctx.fill();
    ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(0, 1, 5, 0, Math.PI * 2); ctx.fill();
  } else if (dish.icon === 'corn') {
    ctx.fillStyle = '#f2d54e';
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 11, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c98a2e'; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(4, 8); ctx.moveTo(4, -8); ctx.lineTo(-4, 8); ctx.stroke();
  } else if (dish.icon === 'spiky') {
    ctx.fillStyle = '#c9d64f';
    ctx.beginPath(); ctx.ellipse(0, 2, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fae6b';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 4, -4); ctx.lineTo(i * 4 + 2, -11); ctx.lineTo(i * 4 + 4, -4); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

// A power-up icon, 32x32 centred on (cx, cy).
export function drawPowerupIcon(ctx, type, cx, cy, s = 1) {
  const def = POWERUPS[type];
  if (!def) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.fillStyle = def.color;
  ctx.strokeStyle = def.color;
  ctx.lineWidth = 2;
  if (def.icon === 'umbrella') {
    ctx.beginPath(); ctx.arc(0, 2, 11, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 12); ctx.stroke();
  } else if (def.icon === 'fan') {
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.rotate((i * Math.PI * 2) / 3);
      ctx.beginPath(); ctx.ellipse(0, -7, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (def.icon === 'lamp') {
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = def.color; ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(0, 12); ctx.stroke();
  } else if (def.icon === 'ice') {
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(9, 0); ctx.lineTo(0, 12); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 12 : 5;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// --- The scene ----------------------------------------------------------------

export function drawBackground(ctx, time, waveColor) {
  const { width, height } = ARENA;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyBottom);
  sky.addColorStop(1, PALETTE.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.7)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 317) % width;
    const y = (i * 173) % 150;
    const tw = 0.4 + 0.3 * Math.sin(time * 2 + i);
    ctx.globalAlpha = Math.max(0.15, tw);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Distant stall silhouettes with lit awnings.
  for (let i = 0; i < 6; i++) {
    const x = 30 + i * 215;
    ctx.fillStyle = '#241533';
    ctx.fillRect(x, 120, 170, 90);
    drawAwning(ctx, x - 6, 108, 182, 26, i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningTeal);
    ctx.fillStyle = 'rgba(255, 217, 77, 0.85)';
    ctx.fillRect(x + 20, 150, 34, 26);
    ctx.fillRect(x + 110, 150, 34, 26);
  }

  // String lights sagging across the sky, swaying gently.
  for (let row = 0; row < 2; row++) {
    const yBase = 58 + row * 34;
    ctx.strokeStyle = 'rgba(40, 20, 40, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, yBase - 14);
    for (let x = 0; x <= width; x += 80) {
      ctx.lineTo(x, yBase + Math.sin(x / 180 + row * 2) * 10 + 6);
    }
    ctx.stroke();
    for (let i = 0; i < 22; i++) {
      const x = 30 + i * 58;
      const y = yBase + Math.sin(x / 180 + row * 2) * 10 + 6;
      const sway = Math.sin(time * 1.4 + i) * 2;
      const color = PALETTE.bulbColors[i % PALETTE.bulbColors.length];
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(x + sway, y + 8, 12, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(x + sway, y + 8, 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // The ground and the walking lane.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, 470, width, height - 470);
  ctx.fillStyle = PALETTE.lane;
  ctx.fillRect(0, 470, width, 58);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.08)';
  for (let x = 20; x < width; x += 90) ctx.fillRect(x, 496, 50, 4);

  // The serving counter: a long wooden stall front with a batik stripe.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(40, ARENA.counterY, width - 80, 64);
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(40, ARENA.counterY, width - 80, 10);
  ctx.fillStyle = waveColor;
  ctx.fillRect(40, ARENA.counterY + 34, width - 80, 8);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.5)';
  for (let x = 60; x < width - 60; x += 44) {
    ctx.beginPath(); ctx.arc(x, ARENA.counterY + 52, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawAwning(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.awningCream;
  const stripes = 6;
  for (let i = 0; i < stripes; i += 2) {
    ctx.fillRect(x + (i * w) / stripes, y, w / stripes, h);
  }
  ctx.fillStyle = color;
  for (let i = 0; i < stripes; i++) {
    ctx.beginPath();
    ctx.arc(x + ((i + 0.5) * w) / stripes, y + h, w / stripes / 2, 0, Math.PI);
    ctx.fill();
  }
}

// Steam wisps rising from the counter, purely decorative.
export function drawSteam(ctx, time) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const x = 140 + i * 150 + Math.sin(time * 0.8 + i * 1.7) * 12;
    const y = ARENA.counterY - ((time * 22 + i * 47) % 60);
    ctx.beginPath();
    ctx.moveTo(x, y + 18);
    ctx.quadraticCurveTo(x + 10, y + 8, x - 6, y);
    ctx.stroke();
  }
  ctx.restore();
}

// --- The cart, the people, the boss -------------------------------------------

export function drawCart(ctx, cart, stunned) {
  const x = cart.x;
  const y = ARENA.cartY;
  ctx.save();
  if (stunned > 0 && Math.floor(stunned * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  // Umbrella.
  ctx.fillStyle = PALETTE.cartCloth;
  ctx.beginPath(); ctx.arc(x, y - 78, 52, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.awningCream;
  ctx.beginPath(); ctx.arc(x, y - 78, 52, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = PALETTE.cartCloth;
  for (let i = -2; i <= 2; i += 2) {
    ctx.beginPath(); ctx.moveTo(x + i * 22, y - 78); ctx.lineTo(x + i * 22 + 12, y - 78); ctx.lineTo(x + i * 22 + 6, y - 128); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 78); ctx.lineTo(x, y - 128); ctx.stroke();
  // The wooden cart body with its three dish pots.
  ctx.fillStyle = PALETTE.cartWood;
  roundRect(ctx, x - 62, y - 46, 124, 46, 8); ctx.fill();
  ctx.fillStyle = '#7a4f27';
  ctx.fillRect(x - 62, y - 46, 124, 8);
  for (let i = -1; i <= 1; i++) {
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath(); ctx.arc(x + i * 38, y - 52, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07840';
    ctx.beginPath(); ctx.arc(x + i * 38, y - 52, 10, 0, Math.PI * 2); ctx.fill();
  }
  // Wheels and handle.
  ctx.fillStyle = '#2a1a2e';
  ctx.beginPath(); ctx.arc(x - 44, y + 4, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 44, y + 4, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8c49a';
  ctx.beginPath(); ctx.arc(x - 44, y + 4, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 44, y + 4, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 62, y - 20); ctx.lineTo(x + 88, y + 2); ctx.stroke();
  ctx.restore();
}

export function drawCustomer(ctx, c) {
  const bob = Math.sin(c.bobPhase) * 2;
  const x = c.x;
  const y = c.y + bob;
  ctx.save();
  if (c.state === 'angry') ctx.globalAlpha = 0.55;
  // Body: a chibi figure with a coloured shirt.
  ctx.fillStyle = c.color;
  roundRect(ctx, x - c.size / 2, y, c.size, c.size + 14, 8); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(x, y - 8, c.size / 2 - 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a2e';
  ctx.beginPath(); ctx.arc(x, y - 14, c.size / 2 - 2, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2a1a2e';
  ctx.beginPath(); ctx.arc(x - 6, y - 8, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 6, y - 8, 2, 0, Math.PI * 2); ctx.fill();
  if (c.state === 'waiting' && c.order) {
    // Order bubble with the dish icon and a patience ring.
    ctx.fillStyle = 'rgba(255, 243, 214, 0.95)';
    ctx.beginPath(); ctx.arc(x, y - 52, 22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 6, y - 32); ctx.lineTo(x + 6, y - 32); ctx.lineTo(x, y - 22); ctx.closePath(); ctx.fill();
    drawDishIcon(ctx, c.order, x, y - 52, 0.8);
    const frac = Math.max(0, c.patience / c.patienceMax);
    ctx.strokeStyle = frac > 0.5 ? PALETTE.good : frac > 0.25 ? '#ffd94d' : PALETTE.danger;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - 52, 25, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
  }
  if (c.state === 'angry') {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y - 34);
  }
  ctx.restore();
}

export function drawWalker(ctx, w) {
  const bob = Math.sin(w.bobPhase) * 2;
  ctx.save();
  ctx.fillStyle = w.color;
  roundRect(ctx, w.x - w.size / 2, w.y + bob, w.size, w.size + 12, 7); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(w.x, w.y + bob - 6, w.size / 2 - 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a2e';
  ctx.beginPath(); ctx.arc(w.x, w.y + bob - 11, w.size / 2 - 3, Math.PI, 0); ctx.fill();
  if (w.hasBag) {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(w.x + w.size / 2 - 2, w.y + bob + 8, 10, 12);
  }
  ctx.restore();
}

export function drawPowerup(ctx, p, time) {
  const glow = 0.5 + 0.3 * Math.sin(time * 5 + p.spin);
  ctx.save();
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(p.x, p.y, p.size + 8, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(20, 10, 30, 0.85)';
  ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  drawPowerupIcon(ctx, p.type, p.x, p.y, 1.0);
  ctx.restore();
}

export function drawBoss(ctx, b) {
  const bob = Math.sin(b.bobPhase) * 2;
  ctx.save();
  if (b.flash > 0) ctx.globalAlpha = 0.6;
  ctx.fillStyle = b.color;
  roundRect(ctx, b.x - b.width / 2, b.y + bob, b.width, b.height, 10); ctx.fill();
  ctx.fillStyle = '#c9a0e8';
  ctx.fillRect(b.x - b.width / 2, b.y + bob + 30, b.width, 10);
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(b.x, b.y + bob - 10, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a2e';
  ctx.fillRect(b.x - 22, b.y + bob - 34, 44, 10);
  ctx.fillStyle = '#ff5c5c';
  ctx.beginPath(); ctx.arc(b.x - 10, b.y + bob - 8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + 10, b.y + bob - 8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2a1a2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(b.x - 14, b.y + bob + 4); ctx.lineTo(b.x + 14, b.y + bob + 4); ctx.stroke();
  // His order bubble and his remaining hits.
  if (b.order) {
    ctx.fillStyle = 'rgba(255, 243, 214, 0.95)';
    ctx.beginPath(); ctx.arc(b.x, b.y + bob - 62, 24, 0, Math.PI * 2); ctx.fill();
    drawDishIcon(ctx, b.order, b.x, b.y + bob - 62, 0.9);
  }
  ctx.fillStyle = PALETTE.danger;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('x'.repeat(b.hitsLeft), b.x, b.y + bob + b.height + 18);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(b.name, b.x, b.y + bob - 92);
  ctx.restore();
}

// --- HUD and screens ------------------------------------------------------------

// The HUD: score at the top, lives in a corner, the wave number, the combo.
export function drawHUD(ctx, game) {
  const { width } = ARENA;
  ctx.save();
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, 12, 10, 300, 64, 10); ctx.fill();
  roundRect(ctx, width - 312, 10, 300, 64, 10); ctx.fill();
  roundRect(ctx, width / 2 - 150, 10, 300, 64, 10); ctx.fill();

  // Lives in the top-left corner.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NYAWA', 28, 32);
  for (let i = 0; i < game.maxLives; i++) {
    const x = 28 + i * 30;
    const y = 52;
    ctx.fillStyle = i < game.lives ? '#ff5c7a' : 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.bezierCurveTo(x - 10, y - 6, x - 4, y - 14, x, y - 6);
    ctx.bezierCurveTo(x + 4, y - 14, x + 10, y - 6, x, y + 4);
    ctx.fill();
  }

  // Score at the top, dead centre.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKOR', width / 2, 32);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(game.score).padStart(6, '0'), width / 2, 62);

  // Wave number at the top-right, with the stall name.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WAVE ' + game.wave + ' / 10', width - 28, 32);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(game.waveName, width - 28, 58);

  // Combo meter under the score, and the wave quota progress.
  if (game.combo >= 2) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COMBO x' + game.comboMult + '  (' + game.combo + ' beruntun)', width / 2, 96);
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Served ' + game.servedThisWave + ' / ' + game.waveQuota + '  •  ' + game.activeEffectsText(), width / 2, 116);

  // The three dish buttons of this wave, bottom-left, with their keys.
  const menu = game.waveMenu;
  menu.forEach((dishId, i) => {
    const bx = 28 + i * 96;
    const by = ARENA.height - 66;
    ctx.fillStyle = 'rgba(20, 10, 30, 0.72)';
    roundRect(ctx, bx, by, 84, 52, 10); ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    roundRect(ctx, bx, by, 84, 52, 10); ctx.stroke();
    drawDishIcon(ctx, dishId, bx + 26, by + 26, 0.85);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('[' + (i + 1) + ']', bx + 48, by + 31);
  });
  ctx.restore();
}

// Floating "+points" texts that rise and fade.
export function drawFloaters(ctx, floaters) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = f.color;
    ctx.font = 'bold ' + f.size + 'px sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}

// The wave banner: big stall name across the middle of the screen.
export function drawWaveBanner(ctx, text, sub, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(20, 10, 30, 0.6)';
  ctx.fillRect(0, 280, ARENA.width, 130);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, ARENA.width / 2, 340);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '20px sans-serif';
  ctx.fillText(sub, ARENA.width / 2, 378);
  ctx.restore();
}

// The title screen: the game name, how to play, and the stall list.
export function drawTitle(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 30, 0.55)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('PASAR MALAM RUSH', ARENA.width / 2, 190);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px sans-serif';
  ctx.fillText('Gerobakmu keliling pasar malam — layani pelanggan sebelum mereka ngambek!', ARENA.width / 2, 232);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '18px sans-serif';
  ctx.fillText('Gerak:  ← →  atau mouse   •   Sajikan: tombol 1, 2, 3 (atau klik hidangan)', ARENA.width / 2, 300);
  ctx.fillText('Tangkap power-up yang jatuh   •   Waspada Preman Pasar di wave 5 dan 10', ARENA.width / 2, 330);
  ctx.fillText('10 lapak  •  6 tipe pelanggan  •  5 power-up  •  2 boss', ARENA.width / 2, 360);
  const blink = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#7ee0a3';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Tekan ENTER untuk mulai', ARENA.width / 2, 440);
  ctx.restore();
}

// The game-over screen: the final score, big and unmissable.
export function drawGameOver(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 30, 0.78)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.danger;
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('PASAR TUTUP!', ARENA.width / 2, 220);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px sans-serif';
  ctx.fillText('Pelanggan terakhir pulang dengan perut kosong...', ARENA.width / 2, 262);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('SKOR AKHIR', ARENA.width / 2, 330);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(String(game.score).padStart(6, '0'), ARENA.width / 2, 396);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px sans-serif';
  ctx.fillText('Wave tercapai: ' + game.wave + ' / 10   •   Pelanggan dilayani: ' + game.totalServed, ARENA.width / 2, 440);
  ctx.fillStyle = '#7ee0a3';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Tekan R untuk main lagi', ARENA.width / 2, 500);
  ctx.restore();
}

// A short pause veil.
export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 30, 0.6)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JEDA  —  tekan P untuk lanjut', ARENA.width / 2, 360);
  ctx.restore();
}
