// The HUD: score, distance, lives, stage and the farmer-danger meter.
// Everything the player needs to know mid-run, drawn big enough to read
// when the screenshot is shrunk to a contact-sheet cell.

import { farmerDangerLevel } from './farmer.js';
import { ESCAPE_DISTANCE_METERS } from './world.js';

// drawHud paints the top bar: hearts, score, distance and the stage name.
export function drawHud(ctx, width, state) {
  const { score, distance, lives, stage, farmer, muted, time } = state;
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
  ctx.fillRect(0, 0, width, 64);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 36 + i * 36, 34, 13, i < lives ? '#e63946' : 'rgba(255,255,255,0.25)');
  }
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`SCORE ${score}`, 150, 42);
  // Distance with a progress bar to the 1500 m finish line.
  const progress = Math.min(1, distance / ESCAPE_DISTANCE_METERS);
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(distance)} m / ${ESCAPE_DISTANCE_METERS} m`, width - 24, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(width - 324, 40, 300, 10);
  ctx.fillStyle = '#7bc950';
  ctx.fillRect(width - 324, 40, 300 * progress, 10);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.label, width / 2, 26);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(stage.hint, width / 2, 48);
  // Farmer danger meter, bottom-left, with a warning when he is close.
  const danger = farmerDangerLevel(farmer);
  const meterX = 24;
  const meterY = 668;
  ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
  ctx.fillRect(meterX - 8, meterY - 26, 250, 44);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', meterX, meterY - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(meterX + 74, meterY - 20, 150, 12);
  ctx.fillStyle = danger > 0.66 ? '#e63946' : danger > 0.33 ? '#f4a259' : '#7bc950';
  ctx.fillRect(meterX + 74, meterY - 20, 150 * danger, 12);
  if (danger > 0.66) {
    const blink = Math.floor(time * 6) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ffdf3d';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", width / 2, 120);
    }
  }
  // Mute state, bottom-right, and the controls reminder.
  ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
  ctx.fillRect(width - 268, meterY - 26, 244, 44);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'MUTED (M)' : 'SOUND ON (M)', width - 32, meterY - 8);
}

// drawHeart paints one heart at (x, y) with the given radius and colour.
export function drawHeart(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + radius * 0.9);
  ctx.bezierCurveTo(x - radius * 1.3, y, x - radius * 0.6, y - radius, x, y - radius * 0.3);
  ctx.bezierCurveTo(x + radius * 0.6, y - radius, x + radius * 1.3, y, x, y + radius * 0.9);
  ctx.fill();
}

// drawStageBanner paints a big centre-screen banner, e.g. on stage change.
export function drawStageBanner(ctx, width, height, text, subtext, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(43, 26, 14, 0.78)';
  ctx.fillRect(0, height / 2 - 74, width, 148);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, width / 2, height / 2 - 8);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(subtext, width / 2, height / 2 + 38);
  ctx.restore();
}

// drawSpottedFlash paints the red edge flash when the farmer spots the turkey.
export function drawSpottedFlash(ctx, width, height, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 26;
  ctx.strokeRect(0, 0, width, height);
  ctx.restore();
}
