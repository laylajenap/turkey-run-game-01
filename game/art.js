// All art in Gobble's Great Escape, drawn in code on the canvas.
// No image files are loaded: the turkey, the farmer, the barn, the oven and
// the carving knife are all shapes, arcs and gradients painted here, in one
// warm Thanksgiving palette (amber sky, rust barn, golden corn, brown earth).

export const PALETTE = {
  skyTop: '#f7b733',
  skyBottom: '#fde9b8',
  sun: '#fff3c4',
  hillFar: '#d9a441',
  hillNear: '#b97e2e',
  ground: '#8a5a22',
  groundDark: '#6e4518',
  barnRed: '#a63d2a',
  barnDark: '#7e2c1e',
  barnRoof: '#5e3a24',
  leafOrange: '#e2701d',
  leafRed: '#c0392b',
  leafGold: '#f1c40f',
  turkeyBrown: '#8d5a2b',
  turkeyDark: '#6b3f1d',
  turkeyFeather: '#a9713a',
  turkeyRed: '#d43d2a',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2e4d7a',
  farmerSkin: '#f0c08a',
  farmerHat: '#7a5a2e',
  ovenBody: '#4a4a52',
  ovenFire: '#ff7b24',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#3b2a1a',
  cornYellow: '#ffd94d',
  cornGreen: '#4e8f3a',
};

// drawSky paints the amber Thanksgiving sunset and the low sun.
export function drawSky(ctx, width, height, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height * 0.62);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height * 0.62);
  const sunX = width * 0.82;
  const sunY = height * 0.16 + Math.sin(time * 0.4) * 4;
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 78, 0, Math.PI * 2);
  ctx.fill();
  // A few lazy clouds drifting across the sky.
  ctx.fillStyle = 'rgba(255, 248, 220, 0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((time * 12 + i * 430) % (width + 260)) - 130;
    const cy = 52 + i * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// drawHills paints the rolling farmland behind the running track.
export function drawHills(ctx, width, height, scroll) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.52);
  for (let x = 0; x <= width; x += 40) {
    ctx.lineTo(x, height * 0.52 - Math.sin((x + scroll * 0.3) * 0.004) * 26 - 8);
  }
  ctx.lineTo(width, height * 0.62);
  ctx.lineTo(0, height * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.6);
  for (let x = 0; x <= width; x += 40) {
    ctx.lineTo(x, height * 0.6 - Math.sin((x + scroll * 0.55) * 0.006 + 2) * 18 - 4);
  }
  ctx.lineTo(width, height * 0.68);
  ctx.lineTo(0, height * 0.68);
  ctx.closePath();
  ctx.fill();
}

// drawGround paints the dirt track the turkey runs on, with tufts and stones.
export function drawGround(ctx, width, height, groundY, scroll) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = PALETTE.groundDark;
  ctx.fillRect(0, groundY, width, 6);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 173 - scroll) % (width + 80) + width + 80) % (width + 80) - 40;
    const y = groundY + 26 + ((i * 37) % 64);
    ctx.beginPath();
    ctx.ellipse(x, y, 14 + (i % 3) * 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// drawBarn paints the big red barn with white trim and a hayloft door.
export function drawBarn(ctx, x, groundY, scale) {
  const w = 190 * scale;
  const h = 150 * scale;
  const top = groundY - h;
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(x, top + 40 * scale, w, h - 40 * scale);
  // Roof.
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 12 * scale, top + 46 * scale);
  ctx.lineTo(x + w / 2, top);
  ctx.lineTo(x + w + 12 * scale, top + 46 * scale);
  ctx.closePath();
  ctx.fill();
  // White trim and cross-braced doors.
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5 * scale;
  ctx.strokeRect(x + w * 0.32, top + h * 0.52, w * 0.36, h * 0.48);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.32, top + h * 0.52);
  ctx.lineTo(x + w * 0.68, top + h);
  ctx.moveTo(x + w * 0.68, top + h * 0.52);
  ctx.lineTo(x + w * 0.32, top + h);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(x + w * 0.42, top + h * 0.18, w * 0.16, h * 0.2);
  ctx.fillStyle = PALETTE.barnDark;
  ctx.font = `bold ${Math.round(20 * scale)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('★ BARN ★', x + w / 2, top + h * 0.42);
}

// drawAutumnTree paints a tree with a round autumn canopy and falling leaves.
export function drawAutumnTree(ctx, x, groundY, scale, hue, time) {
  const trunkH = 110 * scale;
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(x - 7 * scale, groundY - trunkH, 14 * scale, trunkH);
  ctx.fillStyle = hue;
  const blobs = [[0, -trunkH - 18, 46], [-34, -trunkH + 4, 32], [34, -trunkH + 2, 34], [0, -trunkH - 52, 30]];
  for (const [dx, dy, r] of blobs) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, groundY + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  // A couple of leaves drifting down from this tree.
  ctx.fillStyle = PALETTE.leafGold;
  for (let i = 0; i < 3; i += 1) {
    const lx = x + Math.sin(time * 1.4 + i * 2.1) * 26 * scale + (i - 1) * 30 * scale;
    const ly = groundY - trunkH + ((time * 26 + i * 47) % 130) * scale;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 2 + i);
    ctx.fillRect(-4 * scale, -2.5 * scale, 8 * scale, 5 * scale);
    ctx.restore();
  }
}

// drawPumpkin paints a ribbed pumpkin with a curly stem.
export function drawPumpkin(ctx, x, groundY, scale) {
  const r = 26 * scale;
  ctx.fillStyle = '#e2701d';
  ctx.beginPath();
  ctx.ellipse(x, groundY - r, r, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9540f';
  ctx.lineWidth = 2 * scale;
  for (const dx of [-r * 0.45, 0, r * 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, groundY - r, r * 0.5, r * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#4e8f3a';
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, groundY - r * 1.8);
  ctx.quadraticCurveTo(x + 8 * scale, groundY - r * 2.1, x + 12 * scale, groundY - r * 1.9);
  ctx.stroke();
}

// drawCornCob paints a collectible corn cob with green husk leaves.
export function drawCornCob(ctx, x, y, scale, bob) {
  const cy = y + Math.sin(bob) * 4;
  ctx.fillStyle = PALETTE.cornGreen;
  ctx.beginPath();
  ctx.moveTo(x - 16 * scale, cy + 14 * scale);
  ctx.quadraticCurveTo(x - 26 * scale, cy - 6 * scale, x - 8 * scale, cy - 18 * scale);
  ctx.lineTo(x - 4 * scale, cy + 10 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 16 * scale, cy + 14 * scale);
  ctx.quadraticCurveTo(x + 26 * scale, cy - 6 * scale, x + 8 * scale, cy - 18 * scale);
  ctx.lineTo(x + 4 * scale, cy + 10 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cornYellow;
  ctx.beginPath();
  ctx.ellipse(x, cy, 12 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b400';
  for (let row = -2; row <= 2; row += 1) {
    ctx.fillRect(x - 8 * scale, cy + row * 7 * scale, 16 * scale, 2 * scale);
  }
}

// drawFence paints a wooden fence section the turkey must jump.
export function drawFence(ctx, x, groundY, width, scale) {
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(x, groundY - 46 * scale, 8 * scale, 46 * scale);
  ctx.fillRect(x + width - 8 * scale, groundY - 46 * scale, 8 * scale, 46 * scale);
  ctx.fillStyle = '#96602e';
  ctx.fillRect(x - 4 * scale, groundY - 40 * scale, width + 8 * scale, 8 * scale);
  ctx.fillRect(x - 4 * scale, groundY - 22 * scale, width + 8 * scale, 8 * scale);
}

// drawHaystack paints a golden haystack the turkey can hide inside.
export function drawHaystack(ctx, x, groundY, scale) {
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.moveTo(x - 52 * scale, groundY);
  ctx.quadraticCurveTo(x - 48 * scale, groundY - 78 * scale, x, groundY - 84 * scale);
  ctx.quadraticCurveTo(x + 48 * scale, groundY - 78 * scale, x + 52 * scale, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c99a22';
  ctx.lineWidth = 2 * scale;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 18 * scale, groundY - 78 * scale + Math.abs(i) * 10 * scale);
    ctx.lineTo(x + i * 14 * scale, groundY - 6 * scale);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a22';
  ctx.font = `bold ${Math.round(13 * scale)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('HIDE!', x, groundY - 88 * scale);
}

// drawOven paints the dreaded Thanksgiving oven, door open, fire inside.
export function drawOven(ctx, x, groundY, scale, time) {
  const w = 96 * scale;
  const h = 110 * scale;
  const top = groundY - h;
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(x, top, w, h);
  ctx.fillStyle = '#33333a';
  ctx.fillRect(x + 6 * scale, top + 6 * scale, w - 12 * scale, 22 * scale);
  // Fire glowing in the open door.
  const flicker = 0.75 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23) * 0.1;
  ctx.fillStyle = `rgba(255, 123, 36, ${flicker})`;
  ctx.fillRect(x + 12 * scale, top + 36 * scale, w - 24 * scale, h - 48 * scale);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, top + 44 * scale);
  ctx.quadraticCurveTo(x + w * 0.2, top + h * 0.72, x + w / 2, top + h - 14 * scale);
  ctx.quadraticCurveTo(x + w * 0.8, top + h * 0.72, x + w / 2, top + 44 * scale);
  ctx.fill();
  // Knobs and the warning label.
  ctx.fillStyle = '#dfe6ee';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 22 * scale + i * 26 * scale, top + 17 * scale, 5 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = `bold ${Math.round(13 * scale)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('HOT OVEN!', x + w / 2, top - 10 * scale);
}

// drawCarvingKnife paints a big carving knife, blade glinting, mid-swing.
export function drawCarvingKnife(ctx, x, y, scale, angle, glint) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Handle.
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-10 * scale, -58 * scale, 20 * scale, 34 * scale);
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(-10 * scale, -30 * scale, 20 * scale, 6 * scale);
  // Blade.
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-11 * scale, -24 * scale);
  ctx.lineTo(11 * scale, -24 * scale);
  ctx.lineTo(4 * scale, 62 * scale);
  ctx.lineTo(-4 * scale, 62 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9fb0c3';
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(0, -20 * scale);
  ctx.lineTo(0, 56 * scale);
  ctx.stroke();
  // Glint travelling down the blade.
  ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + glint * 0.4})`;
  ctx.fillRect(-6 * scale, -16 * scale + glint * 52 * scale, 5 * scale, 14 * scale);
  ctx.restore();
}

// drawTurkey paints the hero: a plump brown turkey mid-stride, wings out,
// red wattle bobbing, tail feathers fanned. `pose` is the run-cycle phase.
export function drawTurkey(ctx, x, y, scale, pose, ducking, invulnerable, time) {
  ctx.save();
  if (invulnerable && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(x, y);
  if (ducking) ctx.scale(1.15, 0.72);
  const bob = Math.sin(pose) * 3 * scale;
  // Fanned tail feathers.
  ctx.fillStyle = PALETTE.turkeyFeather;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26 * scale, -18 * scale + bob);
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(0, -26 * scale, 9 * scale, 26 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i === 0 ? PALETTE.turkeyRed : PALETTE.turkeyFeather;
    ctx.beginPath();
    ctx.ellipse(0, -46 * scale, 5 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyFeather;
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30 * scale, 24 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyFeather;
  ctx.beginPath();
  ctx.ellipse(-6 * scale, 6 * scale, 20 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping with the run cycle.
  const flap = Math.sin(pose * 2) * 0.5;
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.save();
  ctx.translate(-4 * scale, -6 * scale + bob);
  ctx.rotate(-0.5 + flap);
  ctx.beginPath();
  ctx.ellipse(-12 * scale, 0, 20 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Legs, scissoring as it runs.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5 * scale;
  const legSwing = Math.sin(pose) * 12 * scale;
  ctx.beginPath();
  ctx.moveTo(-8 * scale, 20 * scale);
  ctx.lineTo(-8 * scale + legSwing, 34 * scale);
  ctx.moveTo(8 * scale, 20 * scale);
  ctx.lineTo(8 * scale - legSwing, 34 * scale);
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(24 * scale, -26 * scale + bob, 9 * scale, 16 * scale, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(30 * scale, -42 * scale + bob, 12 * scale, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle and worried eye.
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(40 * scale, -44 * scale + bob);
  ctx.lineTo(52 * scale, -40 * scale + bob);
  ctx.lineTo(40 * scale, -36 * scale + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyRed;
  ctx.beginPath();
  ctx.ellipse(36 * scale, -32 * scale + bob, 4 * scale, 8 * scale, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(33 * scale, -45 * scale + bob, 3 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(34 * scale, -46 * scale + bob, 1.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// drawFarmer paints the chasing farmer: straw hat, blue overalls, red shirt,
// big boots and a very determined moustache. `pose` drives his run cycle.
export function drawFarmer(ctx, x, y, scale, pose, time) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.abs(Math.sin(pose)) * -4 * scale;
  ctx.translate(0, bob);
  // Legs and boots.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 11 * scale;
  const swing = Math.sin(pose) * 14 * scale;
  ctx.beginPath();
  ctx.moveTo(-6 * scale, -52 * scale);
  ctx.lineTo(-6 * scale + swing, 0);
  ctx.moveTo(6 * scale, -52 * scale);
  ctx.lineTo(6 * scale - swing, 0);
  ctx.stroke();
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(-16 * scale + swing, -6 * scale, 20 * scale, 9 * scale);
  ctx.fillRect(-4 * scale - swing, -6 * scale, 20 * scale, 9 * scale);
  // Overalls body.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-18 * scale, -104 * scale, 36 * scale, 56 * scale);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-18 * scale, -118 * scale, 36 * scale, 20 * scale);
  // Arms pumping.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 9 * scale;
  ctx.beginPath();
  ctx.moveTo(-16 * scale, -112 * scale);
  ctx.lineTo(-30 * scale, -88 * scale - swing * 0.6);
  ctx.moveTo(16 * scale, -112 * scale);
  ctx.lineTo(30 * scale, -88 * scale + swing * 0.6);
  ctx.stroke();
  // Head, moustache and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -132 * scale, 16 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a22';
  ctx.fillRect(-14 * scale, -128 * scale, 28 * scale, 5 * scale);
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(-6 * scale, -134 * scale, 2 * scale, 0, Math.PI * 2);
  ctx.arc(6 * scale, -134 * scale, 2 * scale, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -144 * scale, 26 * scale, 6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13 * scale, -158 * scale, 26 * scale, 14 * scale);
  // Shout bubble when he is close.
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(34 * scale, -168 * scale, 30 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a63d2a';
    ctx.font = `bold ${Math.round(12 * scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('DINNER!', 34 * scale, -164 * scale);
  }
  ctx.restore();
}
