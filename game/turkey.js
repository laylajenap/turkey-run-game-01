// The turkey: Gobble, the hero. Physics, running, jumping, ducking and
// hiding — everything the player directly controls lives here.

import { clamp } from './rng.js';

// GROUND_OFFSET is the turkey's foot height above the canvas bottom.
export const TURKEY_X = 300;
export const TURKEY_SCALE = 1.0;
export const JUMP_VELOCITY = 820;
export const GRAVITY = 2000;
export const RUN_BOB_SPEED = 11;

// makeTurkey creates a fresh turkey at the start line.
export function makeTurkey() {
  return {
    y: 0, // height above the ground (0 = feet on the dirt)
    vy: 0,
    grounded: true,
    ducking: false,
    hiding: false,
    pose: 0, // run-cycle phase, drives the legs and wings
    invulnerableUntil: 0, // game time until which hits are ignored
    stumble: 0, // brief slow-down after a hit
  };
}

// turkeyIsInvulnerable reports whether a hit should bounce off right now.
export function turkeyIsInvulnerable(turkey, now) {
  return now < turkey.invulnerableUntil;
}

// requestTurkeyJump starts a jump if the turkey is on the ground.
export function requestTurkeyJump(turkey) {
  if (!turkey.grounded || turkey.hiding) return false;
  turkey.vy = JUMP_VELOCITY;
  turkey.grounded = false;
  turkey.ducking = false;
  return true;
}

// setTurkeyDucking lowers the turkey to slip under a swinging knife.
export function setTurkeyDucking(turkey, ducking) {
  if (turkey.grounded && !turkey.hiding) turkey.ducking = ducking;
}

// updateTurkey advances the turkey's physics one frame. `y` is the height
// of the turkey's feet above the ground (0 = on the dirt, positive = in
// the air), and `vy` is positive while rising.
export function updateTurkey(turkey, dt, speed) {
  turkey.pose += dt * RUN_BOB_SPEED * (0.7 + speed / 900);
  if (!turkey.grounded) {
    turkey.vy -= GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y <= 0) {
      turkey.y = 0;
      turkey.vy = 0;
      turkey.grounded = true;
    }
  }
  if (turkey.stumble > 0) turkey.stumble = Math.max(0, turkey.stumble - dt);
}

// turkeyHitByObstacle knocks the turkey back: brief invulnerability plus a
// stumble that lets the farmer gain ground. Returns true if the hit landed.
export function turkeyHitByObstacle(turkey, now) {
  if (turkeyIsInvulnerable(turkey, now)) return false;
  turkey.invulnerableUntil = now + 1.4;
  turkey.stumble = 0.45;
  return true;
}

// turkeyFootY returns the canvas y of the turkey's feet.
export function turkeyFootY(turkey, groundY) {
  return groundY - turkey.y;
}

// turkeyBounds returns the turkey's hit box in world coordinates. The box
// is deliberately a little smaller than the drawn turkey, so a jump that
// looks like a clear is a clear — a narrow escape should feel fair.
export function turkeyBounds(turkey, worldX) {
  const height = turkey.ducking ? 46 : 72;
  const width = 50;
  return {
    left: worldX - width / 2,
    right: worldX + width / 2,
    top: -turkey.y - height,
    bottom: -turkey.y,
    width,
    height,
  };
}

// clampTurkeySpeed keeps the stumble from ever freezing the run outright.
export function turkeySpeedFactor(turkey) {
  return clamp(1 - turkey.stumble * 1.4, 0.45, 1);
}
