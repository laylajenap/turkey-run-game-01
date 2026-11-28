// Gobble's Great Escape — the game loop, state machine and input.
// A turkey runs 1500 m from the farmyard to the kitchen, chased by the
// farmer, jumping fences and ovens, ducking carving knives, grabbing corn
// and hiding in haystacks. Keyboard and mouse, desktop browser, no network.
//
// Screenshot states for the maker (deterministic, seeded):
//   ?shot=start&seed=1  — title screen
//   ?shot=play&seed=1   — mid-run, turkey jumping a knife, HUD live
//   ?shot=chase&seed=1  — the farmer right behind the turkey, oven ahead
//   ?shot=end&seed=1    — the escaped end screen with restart

import { SoundBank } from './audio.js';
import {
  drawAutumnTree, drawBarn, drawCarvingKnife, drawCornCob, drawFence,
  drawGround, drawHills, drawHaystack, drawOven, drawPumpkin, drawSky,
  drawTurkey, drawFarmer,
} from './art.js';
import { makeFarmer, updateFarmerChase, farmerCaughtTurkey, farmerSpotsTurkey } from './farmer.js';
import { drawHud, drawSpottedFlash, drawStageBanner } from './hud.js';
import { makeSeededRandom } from './rng.js';
import { drawCaughtScreen, drawEscapedScreen, drawPausedOverlay, drawTitleScreen } from './screens.js';
import {
  ESCAPE_DISTANCE_METERS, makeBackgroundProps, makeFallingLeaves,
  spawnPlan, stageForDistance, updateFallingLeaves,
} from './world.js';
import {
  TURKEY_X, makeTurkey, requestTurkeyJump, setTurkeyDucking,
  turkeyBounds, turkeyFootY, turkeyHitByObstacle, turkeyIsInvulnerable,
  turkeySpeedFactor, updateTurkey,
} from './turkey.js';

const WIDTH = 1280;
const HEIGHT = 720;
const GROUND_Y = 620;
const PIXELS_PER_METER = 8;
const BASE_SPEED = 340;
const MAX_SPEED = 560;
const HIDE_MAX_SECONDS = 2.5;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// readShotParams reads ?shot=, ?seed= and ?result= from the page URL.
function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number.parseInt(params.get('seed') || '1', 10);
  return {
    shot: params.get('shot') || '',
    result: params.get('result') || 'escaped',
    seed: Number.isFinite(seed) ? seed : 1,
  };
}

// makeGameState builds a fresh run: new world, new turkey, new farmer.
function makeGameState(seed) {
  const random = makeSeededRandom(seed);
  const plan = spawnPlan(random);
  return {
    seed,
    mode: 'title', // title | playing | paused | caught | escaped
    time: 0,
    scroll: 0,
    distance: 0,
    score: 0,
    stageBonus: 0,
    corn: 0,
    lives: 3,
    bestScore: 0,
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    stage: stageForDistance(0),
    bannerText: '',
    bannerSubtext: '',
    bannerUntil: 0,
    spottedFlashUntil: 0,
    hideTimer: 0,
    obstacles: plan.obstacles,
    corns: plan.corns,
    haystacks: plan.haystacks,
    props: makeBackgroundProps(random),
    leaves: makeFallingLeaves(random, 26),
    sounds: new SoundBank(),
  };
}

const shot = readShotParams();
const game = makeGameState(shot.seed);

// currentSpeed returns the world scroll speed in px/s for this moment.
function currentSpeed() {
  const ramp = Math.min(1, game.distance / ESCAPE_DISTANCE_METERS);
  const base = BASE_SPEED + (MAX_SPEED - BASE_SPEED) * ramp;
  if (game.turkey.hiding) return 0;
  return base * turkeySpeedFactor(game.turkey);
}

// obstacleScreenX converts an obstacle's world x to a screen x.
function obstacleScreenX(obstacle) {
  return obstacle.x - game.scroll;
}

// turkeyWorldX is the turkey's position in world coordinates.
function turkeyWorldX() {
  return game.scroll + TURKEY_X;
}

// knifeBladeDown reports whether a swinging knife's blade is in the low,
// dangerous part of its arc right now.
function knifeBladeDown(obstacle, time) {
  return Math.sin(time * 2.5 + obstacle.swing) > 0.2;
}

// checkObstacleCollisions tests the turkey against every near obstacle.
function checkObstacleCollisions() {
  const turkey = game.turkey;
  const bounds = turkeyBounds(turkey, turkeyWorldX());
  for (const obstacle of game.obstacles) {
    // Forgiving edges: a few pixels of the drawn obstacle never hurt.
    const left = obstacle.x + 6;
    const right = obstacle.x + obstacle.width - 6;
    if (right < bounds.left - 20 || left > bounds.right + 20) continue;
    if (obstacle.kind === 'knife') {
      const headClear = turkey.y > 78;
      if (!turkey.ducking && !headClear && knifeBladeDown(obstacle, game.time)) {
        hitObstacle(obstacle);
      } else if (turkey.ducking && knifeBladeDown(obstacle, game.time)) {
        game.sounds.playKnifeWhizz();
      }
      continue;
    }
    // Fences, hay bales, pumpkins and ovens: the turkey's feet must clear
    // the top of the obstacle, or it is a hit.
    if (turkey.y < obstacle.height - 10) hitObstacle(obstacle);
  }
}

// hitObstacle applies one hit: lose a life, stumble, the farmer surges.
function hitObstacle(obstacle) {
  const turkey = game.turkey;
  if (turkeyIsInvulnerable(turkey, game.time)) return;
  if (!turkeyHitByObstacle(turkey, game.time)) return;
  game.lives -= 1;
  game.spottedFlashUntil = game.time + 0.5;
  farmerSpotsTurkey(game.farmer);
  game.sounds.playThud();
  game.sounds.playSpotted();
  if (obstacle.kind === 'oven') game.sounds.playOvenSizzle();
  if (game.lives <= 0) endRun('caught');
}

// collectCorn picks up any corn cob the turkey runs through.
function collectCorn() {
  const turkey = game.turkey;
  const centerY = -turkey.y - 36;
  for (const corn of game.corns) {
    if (corn.taken) continue;
    if (Math.abs(corn.x - turkeyWorldX()) > 42) continue;
    if (Math.abs(corn.y - centerY) > 56) continue;
    corn.taken = true;
    game.corn += 1;
    game.score += 50;
    game.sounds.playCornPickup();
    game.sounds.playGobble();
  }
}

// checkHaystackHide lets a ducking turkey slip into a haystack to hide.
function checkHaystackHide() {
  const turkey = game.turkey;
  if (!turkey.ducking || !turkey.grounded) {
    if (turkey.hiding) turkey.hiding = false;
    return;
  }
  for (const haystack of game.haystacks) {
    const near = Math.abs(turkeyWorldX() - haystack.x) < haystack.width / 2;
    if (near) {
      if (!turkey.hiding) {
        turkey.hiding = true;
        game.hideTimer = HIDE_MAX_SECONDS;
      }
      return;
    }
  }
  turkey.hiding = false;
}

// updateRun advances one frame of the playing state.
function updateRun(dt) {
  const turkey = game.turkey;
  updateTurkey(turkey, dt, currentSpeed());
  if (turkey.hiding) {
    game.hideTimer -= dt;
    if (game.hideTimer <= 0) {
      turkey.hiding = false;
      turkey.ducking = false;
    }
  }
  const speed = currentSpeed();
  game.scroll += speed * dt;
  game.distance = game.scroll / PIXELS_PER_METER;
  game.score = Math.floor(game.distance) + game.corn * 50 + game.stageBonus;
  const stage = stageForDistance(game.distance);
  if (stage.name !== game.stage.name) {
    game.stage = stage;
    game.stageBonus = (game.stageBonus || 0) + 250;
    game.score += 250;
    game.bannerText = stage.label;
    game.bannerSubtext = stage.hint;
    game.bannerUntil = game.time + 2.5;
    game.sounds.playStageUp();
  }
  checkHaystackHide();
  checkObstacleCollisions();
  collectCorn();
  const difficulty = Math.min(1, game.distance / ESCAPE_DISTANCE_METERS);
  updateFarmerChase(game.farmer, dt, speed, turkey.hiding, turkey.stumble > 0, difficulty);
  if (farmerCaughtTurkey(game.farmer)) endRun('caught');
  if (game.distance >= ESCAPE_DISTANCE_METERS) endRun('escaped');
  updateFallingLeaves(game.leaves, dt, game.time, WIDTH, HEIGHT);
}

// endRun switches to an end screen and banks the best score.
function endRun(result) {
  if (game.mode !== 'playing') return;
  game.mode = result;
  game.bestScore = Math.max(game.bestScore, game.score);
  if (result === 'escaped') game.sounds.playEscapeFanfare();
  else game.sounds.playCaught();
}

// startRun begins a fresh escape from the title or an end screen.
function startRun() {
  const best = game.bestScore;
  const seed = game.seed;
  const fresh = makeGameState(seed);
  fresh.bestScore = best;
  fresh.seed = seed;
  Object.assign(game, fresh);
  game.mode = 'playing';
  game.bannerText = game.stage.label;
  game.bannerSubtext = game.stage.hint;
  game.bannerUntil = game.time + 2.5;
  game.sounds.unlock();
}

// togglePause freezes and unfreezes a run in progress.
function togglePause() {
  if (game.mode === 'playing') game.mode = 'paused';
  else if (game.mode === 'paused') game.mode = 'playing';
}

// handleJumpInput is the shared jump / start / restart action.
function handleJumpInput() {
  game.sounds.unlock();
  if (game.mode === 'title' || game.mode === 'caught' || game.mode === 'escaped') {
    startRun();
    return;
  }
  if (game.mode === 'paused') {
    togglePause();
    return;
  }
  if (game.turkey.hiding) {
    game.turkey.hiding = false;
    game.turkey.ducking = false;
  }
  if (requestTurkeyJump(game.turkey)) game.sounds.playJump();
}

// handleDuckInput holds the turkey down while the key is held.
function handleDuckInput(down) {
  if (game.mode !== 'playing') return;
  setTurkeyDucking(game.turkey, down);
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
    event.preventDefault();
    handleJumpInput();
  } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
    event.preventDefault();
    handleDuckInput(true);
  } else if (event.code === 'KeyP') {
    togglePause();
  } else if (event.code === 'KeyM') {
    game.sounds.toggleMute();
  } else if (event.code === 'KeyR') {
    if (game.mode === 'caught' || game.mode === 'escaped' || game.mode === 'title') startRun();
  }
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'ArrowDown' || event.code === 'KeyS') handleDuckInput(false);
});
canvas.addEventListener('pointerdown', () => handleJumpInput());

// drawBackground paints sky, hills, kitchen wall, props and ground.
function drawBackground() {
  drawSky(ctx, WIDTH, HEIGHT, game.time);
  drawHills(ctx, WIDTH, HEIGHT, game.scroll);
  if (game.stage.name === 'KITCHEN') {
    // The kitchen: a warm brick wall behind the track.
    ctx.fillStyle = '#b06a3b';
    ctx.fillRect(0, HEIGHT * 0.3, WIDTH, HEIGHT * 0.32);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row += 1) {
      const y = HEIGHT * 0.3 + row * 22;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
  }
  for (const prop of game.props) {
    const screenX = prop.x - game.scroll;
    if (screenX < -320 || screenX > WIDTH + 320) continue;
    if (prop.kind === 'barn') drawBarn(ctx, screenX, GROUND_Y, prop.scale);
    else if (prop.kind === 'tree') drawAutumnTree(ctx, screenX, GROUND_Y, prop.scale, prop.hue, game.time);
    else if (prop.kind === 'pumpkin') drawPumpkin(ctx, screenX, GROUND_Y, prop.scale);
    else if (prop.kind === 'fence') drawFence(ctx, screenX, GROUND_Y, 120, prop.scale);
  }
  drawGround(ctx, WIDTH, HEIGHT, GROUND_Y, game.scroll);
}

// drawObstacle paints one obstacle at its screen position.
function drawObstacle(obstacle) {
  const screenX = obstacleScreenX(obstacle);
  if (screenX < -220 || screenX > WIDTH + 220) return;
  if (obstacle.kind === 'fence') drawFence(ctx, screenX, GROUND_Y, obstacle.width, 1);
  else if (obstacle.kind === 'haybale') drawHaystack(ctx, screenX + obstacle.width / 2, GROUND_Y, 0.55);
  else if (obstacle.kind === 'pumpkin') {
    drawPumpkin(ctx, screenX + 16, GROUND_Y, 0.9);
    drawPumpkin(ctx, screenX + 48, GROUND_Y, 0.75);
  } else if (obstacle.kind === 'oven') drawOven(ctx, screenX, GROUND_Y, 1, game.time);
  else if (obstacle.kind === 'knife') {
    const angle = -0.9 + (Math.sin(game.time * 2.5 + obstacle.swing) * 0.5 + 0.5) * 1.1;
    const glint = (Math.sin(game.time * 3 + obstacle.swing) * 0.5 + 0.5);
    drawCarvingKnife(ctx, screenX + 15, GROUND_Y - 168, 1.15, angle, glint);
    // The hook the knife hangs from.
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(screenX + 10, GROUND_Y - 236, 10, 74);
  }
}

// drawWorld paints the whole playing scene: background, props, obstacles,
// corn, haystacks, turkey, farmer and falling leaves.
function drawWorld() {
  drawBackground();
  for (const haystack of game.haystacks) {
    const screenX = haystack.x - game.scroll;
    if (screenX < -200 || screenX > WIDTH + 200) continue;
    drawHaystack(ctx, screenX, GROUND_Y, 1);
  }
  for (const corn of game.corns) {
    if (corn.taken) continue;
    const screenX = corn.x - game.scroll;
    if (screenX < -60 || screenX > WIDTH + 60) continue;
    drawCornCob(ctx, screenX, GROUND_Y + corn.y, 1, game.time * 3 + corn.x);
  }
  for (const obstacle of game.obstacles) drawObstacle(obstacle);
  // Soft shadows under the farmer and the turkey, so both pop off the dirt.
  const farmerX = TURKEY_X - game.farmer.gap;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  if (farmerX > -120) {
    ctx.beginPath();
    ctx.ellipse(farmerX, GROUND_Y + 8, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(TURKEY_X, GROUND_Y + 8, 36, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // The farmer runs behind the turkey.
  if (farmerX > -120) {
    drawFarmer(ctx, farmerX, GROUND_Y, 1.05, game.farmer.pose, game.time);
  }
  // The turkey, half-hidden when it ducks into a haystack.
  const turkey = game.turkey;
  ctx.save();
  if (turkey.hiding) ctx.globalAlpha = 0.35;
  drawTurkey(ctx, TURKEY_X, turkeyFootY(turkey, GROUND_Y) - 34, 1, turkey.pose, turkey.ducking, turkeyIsInvulnerable(turkey, game.time), game.time);
  ctx.restore();
  // Falling autumn leaves on top.
  for (const leaf of game.leaves) {
    ctx.fillStyle = leaf.color;
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(game.time * leaf.sway + leaf.phase));
    ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size, leaf.size / 2);
    ctx.restore();
  }
}

// drawFrame paints one frame for the current mode.
function drawFrame() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  if (game.mode === 'title') {
    drawBackground();
    drawTitleScreen(ctx, WIDTH, HEIGHT, GROUND_Y, game.time, game.bestScore);
    return;
  }
  drawWorld();
  drawHud(ctx, WIDTH, {
    score: game.score, distance: game.distance, lives: game.lives,
    stage: game.stage, farmer: game.farmer, muted: game.sounds.muted, time: game.time,
  });
  if (game.time < game.bannerUntil) {
    const alpha = Math.min(1, (game.bannerUntil - game.time) / 0.6);
    drawStageBanner(ctx, WIDTH, HEIGHT, game.bannerText, game.bannerSubtext, alpha);
  }
  if (game.time < game.spottedFlashUntil) {
    drawSpottedFlash(ctx, WIDTH, HEIGHT, (game.spottedFlashUntil - game.time) * 1.6);
  }
  if (game.mode === 'caught') {
    drawCaughtScreen(ctx, WIDTH, HEIGHT, GROUND_Y, game.time, game.score, game.distance, game.bestScore);
  } else if (game.mode === 'escaped') {
    drawEscapedScreen(ctx, WIDTH, HEIGHT, GROUND_Y, game.time, game.score, game.distance, game.bestScore);
  } else if (game.mode === 'paused') {
    drawPausedOverlay(ctx, WIDTH, HEIGHT);
  }
}

// autoPlayStep plays one scripted frame: jump every obstacle at the right
// moment (a good jump clears fences, ovens and even a low carving knife),
// and only duck under a lone knife when no jumpable obstacle is near.
// Used to build deterministic screenshot states.
function autoPlayStep() {
  const turkey = game.turkey;
  const here = turkeyWorldX();
  let jumpable = null;
  let knife = null;
  for (const obstacle of game.obstacles) {
    const ahead = obstacle.x - here;
    if (ahead < 30 || ahead > 300) continue;
    if (obstacle.kind === 'knife') {
      if (!knife || obstacle.x < knife.x) knife = obstacle;
    } else if (!jumpable || obstacle.x < jumpable.x) {
      jumpable = obstacle;
    }
  }
  if (jumpable && jumpable.x - here < 165) {
    setTurkeyDucking(turkey, false);
    if (turkey.grounded) requestTurkeyJump(turkey);
    return;
  }
  if (knife && knife.x - here < 165) {
    // Duck under the knife — unless a fence is right behind it, in which
    // case a jump clears them both.
    if (!jumpable || jumpable.x - here > 300) {
      setTurkeyDucking(turkey, true);
      return;
    }
    if (turkey.grounded) requestTurkeyJump(turkey);
    return;
  }
  setTurkeyDucking(turkey, false);
}

// simulateRun fast-forwards the game with the scripted player for up to
// `maxFrames` frames, stopping early when `stopWhen` returns true.
function simulateRun(maxFrames, stopWhen) {
  const dt = 1 / 60;
  for (let frame = 0; frame < maxFrames; frame += 1) {
    if (game.mode !== 'playing') break;
    autoPlayStep();
    game.time += dt;
    updateRun(dt);
    if (stopWhen && stopWhen(frame)) break;
  }
}

// buildShotState sets up the deterministic state for ?shot=.
function buildShotState() {
  if (shot.shot === 'start') {
    game.mode = 'title';
    game.time = 3.2;
    return;
  }
  if (shot.shot === 'play') {
    game.mode = 'playing';
    // Freeze mid-jump in the barnyard, past 550 m, with a carving knife
    // in frame: the turkey is up in the air against the sky (easy to
    // see), the knife hangs ahead, and the HUD shows a live score,
    // distance and full lives.
    simulateRun(1200, () => game.distance > 550 && game.turkey.y > 60);
    simulateRun(600, () => {
      if (game.turkey.y < 40) return false;
      return game.obstacles.some((o) => o.kind === 'knife' && o.x - game.scroll > 480 && o.x - game.scroll < 1000);
    });
    // No stage banner in the frozen frame: the play shot should show the
    // turkey, the track and the HUD, not a banner across the middle.
    game.bannerText = '';
    game.bannerUntil = 0;
    return;
  }
  if (shot.shot === 'chase') {
    game.mode = 'playing';
    // Run clean into the kitchen, then run carelessly into the next
    // obstacle: the freeze catches the hit's red flash, the farmer right
    // behind the turkey, and the lit oven ahead in the kitchen. The shot
    // stages a moment any real run can reach (full lives, the farmer
    // closing in), so the hit that follows never ends the run here.
    simulateRun(20000, () => game.distance > 1000);
    game.lives = 3;
    // A wide gap here: the staged hit still costs the turkey a life and
    // lets the farmer surge, but he must not catch it outright.
    game.farmer.gap = 200;
    const livesBeforeHit = game.lives;
    const dt = 1 / 60;
    for (let frame = 0; frame < 900; frame += 1) {
      game.time += dt;
      updateRun(dt);
      if (game.lives < livesBeforeHit || game.mode !== 'playing') break;
    }
    if (game.mode === 'playing') {
      // Chase the next oven and freeze as the turkey jumps it: the oven
      // is in frame, the turkey is mid-air over it, the farmer is still
      // close behind, and the spotted flash is still bright.
      simulateRun(600, () => {
        if (game.turkey.y < 40) return false;
        return game.obstacles.some((o) => o.kind === 'oven' && o.x - game.scroll > 380 && o.x - game.scroll < 950);
      });
    }
    if (game.mode !== 'playing') {
      // Fallback: the farmyard chase. Rebuild the run and take the first
      // fence carelessly instead.
      Object.assign(game, makeGameState(shot.seed));
      game.mode = 'playing';
      for (let frame = 0; frame < 700; frame += 1) {
        game.time += dt;
        updateRun(dt);
        if (game.lives < 3) break;
      }
      simulateRun(24);
    }
    game.bannerText = '';
    game.bannerUntil = 0;
    return;
  }
  if (shot.shot === 'end') {
    game.mode = 'playing';
    simulateRun(20000, () => game.distance >= ESCAPE_DISTANCE_METERS);
    if (game.mode === 'playing') endRun(shot.result);
    return;
  }
  game.mode = 'title';
}

// frameLoop is the live rAF loop for real play (not used for frozen shots).
let lastTimestamp = 0;
function frameLoop(timestamp) {
  const dt = Math.min(0.033, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;
  game.time += dt;
  if (game.mode === 'playing') updateRun(dt);
  drawFrame();
  window.requestAnimationFrame(frameLoop);
}

if (shot.shot) {
  buildShotState();
  drawFrame();
} else {
  drawFrame();
  window.requestAnimationFrame(frameLoop);
}

// Exposed for play-testing and screenshot tooling.
window.__turkeyGame = game;
window.__gameReady = true;
