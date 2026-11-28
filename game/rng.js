// Seeded random numbers for Gobble's Great Escape.
// One tiny deterministic generator (mulberry32) so the same seed always
// builds the same farm, the same obstacles and the same screenshot states.

// makeSeededRandom returns a function that yields a deterministic float in
// [0, 1) for a given integer seed. The same seed replays the same run.
export function makeSeededRandom(seed) {
  let state = (seed | 0) >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// pickOne chooses one entry from a list using the given random function.
export function pickOne(random, list) {
  return list[Math.floor(random() * list.length)];
}

// randomRange returns a float between low (inclusive) and high (exclusive).
export function randomRange(random, low, high) {
  return low + random() * (high - low);
}

// randomInt returns an integer between low and high, both inclusive.
export function randomInt(random, low, high) {
  return low + Math.floor(random() * (high - low + 1));
}

// clamp keeps a value inside [low, high].
export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

// lerp blends from a to b by t (0..1).
export function lerp(a, b, t) {
  return a + (b - a) * t;
}
