// The world of Gobble's Great Escape: three stages from farmyard to kitchen,
// and the obstacles, corn and hiding haystacks the turkey meets on the way.
// Everything spawns from the seeded random generator, so seed 1 always
// builds the same run.

import { pickOne, randomInt, randomRange } from './rng.js';

// STAGES names each stretch of the escape and what it throws at the turkey.
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 500, label: 'STAGE 1 · THE FARMYARD', hint: 'Jump the fences — grab the corn!' },
  { name: 'BARNYARD', from: 500, to: 1000, label: 'STAGE 2 · THE BARNYARD', hint: 'The farmer is faster now — hide in the hay!' },
  { name: 'KITCHEN', from: 1000, to: 1500, label: 'STAGE 3 · THE KITCHEN', hint: 'The oven is lit! Dodge the knives!' },
];

// ESCAPE_DISTANCE_METERS is the finish line: reach it and the turkey lives.
export const ESCAPE_DISTANCE_METERS = 1500;

// stageForDistance returns the stage a distance in metres belongs to.
export function stageForDistance(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

// makeBackgroundProps scatters barns, trees, pumpkins and fences along the
// whole 1500 m course, so the scenery never repeats exactly.
export function makeBackgroundProps(random) {
  const props = [];
  let x = 200;
  while (x < 1500 * 8) {
    const kind = pickOne(random, ['tree', 'tree', 'pumpkin', 'fence', 'barn', 'tree', 'pumpkin']);
    props.push({ kind, x, scale: randomRange(random, 0.8, 1.25), hue: pickOne(random, ['#e2701d', '#c0392b', '#f1c40f', '#d35400']) });
    x += randomInt(random, 260, 520);
  }
  return props;
}

// Obstacle kinds and how the turkey beats them:
// fence / haybale — jump over; oven — jump over, never touch the fire;
// knife — a carving knife swings down from above: jump past it quickly or
// duck under its arc; pumpkin — jump over the pile.
const OBSTACLE_KINDS = {
  fence: { width: 64, height: 46, beat: 'jump' },
  haybale: { width: 58, height: 40, beat: 'jump' },
  pumpkin: { width: 72, height: 44, beat: 'jump' },
  oven: { width: 96, height: 110, beat: 'jump' },
  knife: { width: 30, height: 120, beat: 'duck' },
};

// spawnPlan builds the full obstacle + corn + haystack schedule for a run.
// Positions are in world pixels (8 px = 1 m). Gaps grow fair: every
// obstacle is reachable with one jump from the previous landing.
export function spawnPlan(random) {
  const obstacles = [];
  const corns = [];
  const haystacks = [];
  let x = 900;
  const endX = ESCAPE_DISTANCE_METERS * 8;
  while (x < endX - 500) {
    const distance = x / 8;
    const stage = stageForDistance(distance);
    let kinds = ['fence', 'fence', 'haybale', 'pumpkin'];
    if (stage.name === 'BARNYARD') kinds = ['fence', 'haybale', 'pumpkin', 'knife', 'knife'];
    if (stage.name === 'KITCHEN') kinds = ['oven', 'knife', 'oven', 'knife', 'fence', 'pumpkin'];
    const kind = pickOne(random, kinds);
    const spec = OBSTACLE_KINDS[kind];
    obstacles.push({ kind, x, width: spec.width, height: spec.height, beat: spec.beat, swing: randomRange(random, 0, Math.PI * 2) });
    // Corn trails between obstacles, sometimes arcing over a fence.
    const cornCount = randomInt(random, 2, 4);
    for (let i = 0; i < cornCount; i += 1) {
      corns.push({ x: x - 260 - i * 52, y: kind === 'fence' && i === 1 ? -150 : -70, taken: false });
    }
    // A haystack to hide in appears before every third obstacle.
    if (obstacles.length % 3 === 0) {
      haystacks.push({ x: x - 430, width: 104, hidden: false });
    }
    const gap = stage.name === 'KITCHEN' ? randomInt(random, 360, 520) : randomInt(random, 420, 620);
    x += gap + spec.width;
  }
  // The kitchen must always have ovens to dodge: seed 1's random picks
  // once left the whole kitchen oven-free, so guarantee at least three by
  // converting the earliest kitchen fences and pumpkins into ovens.
  let ovens = obstacles.filter((o) => o.kind === 'oven').length;
  for (const obstacle of obstacles) {
    if (ovens >= 3) break;
    if (obstacle.x / 8 < 1000) continue;
    if (obstacle.kind === 'oven' || obstacle.kind === 'knife') continue;
    obstacle.kind = 'oven';
    obstacle.width = OBSTACLE_KINDS.oven.width;
    obstacle.height = OBSTACLE_KINDS.oven.height;
    obstacle.beat = 'jump';
    ovens += 1;
  }
  return { obstacles, corns, haystacks };
}

// fallingLeaves creates the drifting autumn leaves for the backdrop.
export function makeFallingLeaves(random, count) {
  const leaves = [];
  for (let i = 0; i < count; i += 1) {
    leaves.push({
      x: randomRange(random, 0, 1280),
      y: randomRange(random, 0, 500),
      size: randomRange(random, 5, 11),
      speed: randomRange(random, 18, 46),
      sway: randomRange(random, 0.6, 1.8),
      phase: randomRange(random, 0, Math.PI * 2),
      color: pickOne(random, ['#e2701d', '#c0392b', '#f1c40f', '#d35400']),
    });
  }
  return leaves;
}

// updateFallingLeaves drifts the leaves down and sideways, wrapping around.
export function updateFallingLeaves(leaves, dt, time, width, height) {
  for (const leaf of leaves) {
    leaf.y += leaf.speed * dt;
    leaf.x += Math.sin(time * leaf.sway + leaf.phase) * 22 * dt;
    if (leaf.y > height) {
      leaf.y = -12;
      leaf.x = (leaf.x + 331) % width;
    }
  }
}
