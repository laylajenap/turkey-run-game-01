// The farmer: the chaser. He starts a little behind the turkey and never
// stops. Run clean and the gap grows; get hit, and he closes in. Hide in a
// haystack and he loses the trail and slows to search. When the gap hits
// zero, dinner is served.

// FARMER_START_GAP is how far behind the turkey the farmer begins, in px.
export const FARMER_START_GAP = 170;
// FARMER_CATCH_GAP is the gap at which the farmer grabs the turkey.
export const FARMER_CATCH_GAP = 26;

// makeFarmer creates the farmer at the start of a run.
export function makeFarmer() {
  return {
    gap: FARMER_START_GAP, // px behind the turkey; 0 = caught
    pose: 0, // run-cycle phase
    searching: false, // true while he hunts a hidden turkey
    searchTimer: 0,
    spotted: false, // true for a beat after a hit, when he yells
    spottedTimer: 0,
  };
}

// updateFarmerChase moves the gap one frame. `speed` is the turkey's world
// speed in px/s; the farmer runs a touch slower when the turkey runs clean
// and faster after a hit, so one mistake is survivable but two are not.
export function updateFarmerChase(farmer, dt, turkeySpeed, turkeyHiding, turkeyStumbling, difficulty) {
  farmer.pose += dt * 12;
  if (farmer.spottedTimer > 0) {
    farmer.spottedTimer -= dt;
    if (farmer.spottedTimer <= 0) farmer.spotted = false;
  }
  if (turkeyHiding) {
    farmer.searching = true;
    farmer.searchTimer = 1.6;
    // He wanders and searches: the gap grows while he looks the wrong way.
    farmer.gap += 26 * dt;
  } else if (farmer.searching) {
    farmer.searchTimer -= dt;
    farmer.gap += 12 * dt;
    if (farmer.searchTimer <= 0) farmer.searching = false;
  } else if (turkeyStumbling) {
    // A stumbling turkey is easy prey: he sprints.
    farmer.gap -= 150 * dt;
  } else {
    // Clean running: the turkey slowly pulls away, faster early on.
    const pullAway = 10 + difficulty * 4;
    farmer.gap += pullAway * dt;
  }
  // He never falls further back than the start gap plus a little slack.
  if (farmer.gap > FARMER_START_GAP + 60) farmer.gap = FARMER_START_GAP + 60;
  if (farmer.gap < 0) farmer.gap = 0;
}

// farmerCaughtTurkey reports whether the gap has closed to a grab.
export function farmerCaughtTurkey(farmer) {
  return farmer.gap <= FARMER_CATCH_GAP;
}

// farmerSpotsTurkey makes him yell and surge after the turkey is hit.
export function farmerSpotsTurkey(farmer) {
  farmer.spotted = true;
  farmer.spottedTimer = 1.2;
  farmer.gap -= 42;
  if (farmer.gap < 0) farmer.gap = 0;
}

// farmerDangerLevel returns 0..1: how close dinner time is, for the HUD.
export function farmerDangerLevel(farmer) {
  const span = FARMER_START_GAP - FARMER_CATCH_GAP;
  return 1 - Math.max(0, Math.min(1, (farmer.gap - FARMER_CATCH_GAP) / span));
}
