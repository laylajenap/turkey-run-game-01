// The screens: title, caught and escaped. Each one is a full-screen canvas
// painting with the game's name, the story and what to press next, drawn
// big enough to read at a glance in a contact sheet.

import { drawAutumnTree, drawBarn, drawHaystack, drawPumpkin, drawTurkey } from './art.js';

// drawTitleScreen paints the title: the name, the story, the turkey and the
// farmer, the controls and the big "press SPACE" call to action.
export function drawTitleScreen(ctx, width, height, groundY, time, bestScore) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.45)';
  ctx.fillRect(0, 0, width, height);
  // The turkey and the farmer face off on the title screen.
  drawBarn(ctx, 60, groundY, 0.85);
  drawAutumnTree(ctx, 1150, groundY, 1.1, '#c0392b', time);
  drawHaystack(ctx, 1010, groundY, 0.9);
  drawPumpkin(ctx, 180, groundY, 1.0);
  drawPumpkin(ctx, 220, groundY, 0.8);
  drawTurkey(ctx, 470, groundY - 34, 1.5, time * 6, false, false, time);
  // Title block.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('A THANKSGIVING ESCAPE', width / 2, 108);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText("GOBBLE'S", width / 2, 196);
  ctx.fillText('GREAT ESCAPE', width / 2, 282);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('The farmer wants turkey for Thanksgiving dinner.', width / 2, 330);
  ctx.fillText('Run 1500 m through the farmyard, the barnyard and the kitchen.', width / 2, 360);
  ctx.fillText('Jump the fences and the oven. Duck the carving knife. Hide in the hay.', width / 2, 390);
  // Controls.
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('SPACE / CLICK — JUMP      ↓ / S — DUCK & HIDE      P — PAUSE      M — SOUND', width / 2, 452);
  // Blinking start prompt.
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = '#ffdf3d';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN!', width / 2, 522);
  }
  if (bestScore > 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`Best escape so far: ${bestScore} points`, width / 2, 566);
  }
  ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('An original game — all art and sound drawn and synthesized in code.', width / 2, 690);
}

// drawCaughtScreen paints the "caught" ending: the farmer holds the turkey.
export function drawCaughtScreen(ctx, width, height, groundY, time, score, distance, bestScore) {
  ctx.fillStyle = 'rgba(90, 10, 10, 0.55)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffdf3d';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText('CAUGHT!', width / 2, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('The farmer got you — Thanksgiving dinner is served.', width / 2, 205);
  ctx.fillText('So close! The oven was already warming up.', width / 2, 242);
  drawEndScoreBlock(ctx, width, score, distance, bestScore, 300);
  ctx.fillStyle = '#ffdf3d';
  ctx.font = 'bold 30px system-ui, sans-serif';
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', width / 2, 560);
  }
  ctx.fillStyle = 'rgba(255, 243, 214, 0.8)';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Tip: hide in a haystack when the farmer gets close — he loses your trail.', width / 2, 610);
}

// drawEscapedScreen paints the "escaped" ending: the turkey free at last.
export function drawEscapedScreen(ctx, width, height, groundY, time, score, distance, bestScore) {
  ctx.fillStyle = 'rgba(20, 60, 20, 0.5)';
  ctx.fillRect(0, 0, width, height);
  drawAutumnTree(ctx, 170, groundY, 1.2, '#f1c40f', time);
  drawAutumnTree(ctx, 1110, groundY, 1.1, '#e2701d', time);
  drawTurkey(ctx, width / 2, groundY - 34, 1.6, time * 8, false, false, time);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7bc950';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText('ESCAPED!', width / 2, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('Gobble outran the farmer, the oven and the carving knife.', width / 2, 205);
  ctx.fillText('No turkey dinner this Thanksgiving!', width / 2, 242);
  drawEndScoreBlock(ctx, width, score, distance, bestScore, 300);
  ctx.fillStyle = '#ffdf3d';
  ctx.font = 'bold 30px system-ui, sans-serif';
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', width / 2, 560);
  }
  ctx.fillStyle = 'rgba(255, 243, 214, 0.8)';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Run again and beat your best score — the farmer remembers.', width / 2, 610);
}

// drawEndScoreBlock paints the shared score / distance / best block.
export function drawEndScoreBlock(ctx, width, score, distance, bestScore, top) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.8)';
  const boxW = 520;
  ctx.fillRect(width / 2 - boxW / 2, top, boxW, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`SCORE  ${score}`, width / 2, top + 48);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(`Distance  ${Math.floor(distance)} m`, width / 2, top + 92);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`BEST  ${Math.max(bestScore, score)}`, width / 2, top + 128);
}

// drawPausedOverlay paints the pause veil over the frozen game.
export function drawPausedOverlay(ctx, width, height) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', width / 2, height / 2 - 10);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Press P to keep running', width / 2, height / 2 + 36);
}
