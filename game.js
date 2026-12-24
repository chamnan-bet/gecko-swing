(() => {
  "use strict";

  /* ======================================================================
   * 1. CONFIG — All tuning numbers live here
   * ====================================================================== */
  const CONFIG = {
    // Simulation
    fixedDt: 1 / 60,
    maxFrameDt: 0.05, // Clamp dt spikes after tab switch

    // Virtual world height (width scales dynamically to fit aspect ratio)
    worldHeight: 820,

    // Physics & Movement
    gravity: 1380,
    airDrag: 0.9985,
    swingAngularDamping: 0.999,
    swingForwardBoost: 420,     // Tangential accel boost when swinging forward (+vx)
    maxSwingSpeed: 1080,
    minRopeLength: 75,
    maxRopeLength: 235,
    ropeReelSpeed: 520,         // px/s the tongue reels in/out toward a valid length (no snapping)
    tongueMaxRange: 295,        // Max distance to grab a lantern
    releaseBoostNormal: 1.07,   // Subtle pop on normal release
    releaseBoostGold: 1.38,     // Strong launch on gold lantern release
    releaseUpwardKick: -65,     // Tiny upward arc forgiveness on release
    releaseUpwardKickGold: -155,

    // Skill bonuses
    perfectAngleMin: 0.5,       // Rope angle window (radians past straight down, swinging forward)...
    perfectAngleMax: 1.1,       // ...that launches the gecko up and ahead at roughly 30–60°
    perfectMinSpeed: 360,       // Lazy swings don't count
    perfectBoost: 1.08,         // Extra speed on top of the normal release boost
    perfectPoints: 2,
    nearMissPoints: 3,
    soupSaveHeight: 175,        // Grabbing a lantern this close above the soup is a close call
    batNearMargin: 32,          // Passing a bat within hit radius + this is a close call

    // Gecko
    geckoRadius: 18,
    startX: 180,

    // Intro: gecko perches on a spoon, then hops to the first lantern
    spoonX: 110,
    spoonY: 575,                // Rim of the spoon bowl (gecko sits here, below the title card)
    introCatchOffsetX: -70,     // Hop peaks at this offset from the first lantern...
    introCatchOffsetY: 120,     // ...where the tongue auto-catches it
    introSwingSpeed: 2.0,       // Min angular velocity after the catch

    // Lanterns
    lanternRadius: 24,
    paleBurnTime: 1.0,          // Seconds before pale lantern burns out after grab
    paleWarnTime: 0.45,         // Flicker intensifies during final portion
    lanternSpawnAhead: 1200,
    lanternDespawnBehind: 500,

    // Procedural Generation (guaranteed reachable gaps)
    gapXMin: 185,
    gapXMax: 285,
    gapGrowth: 50,              // Extra gap added at full difficulty
    lanternYMin: 125,
    lanternYMax: 345,
    maxDeltaY: 95,
    safeLanterns: 5,            // First N generated lanterns are always red
    chanceGold: 0.15,
    chancePaleStart: 0.12,      // Pale chance ramps from this...
    chancePaleMax: 0.37,        // ...to this at full difficulty
    paleStartMeters: 40,        // No pale lanterns before this distance
    fullDifficultyMeters: 900,

    // Soup: falling below this line ends the run
    soupY: 765,
    ceilingY: -60,              // Upward speed is damped above this

    // Moths (food) and bats (hazard), placed in the gaps between lanterns
    mothGroupChance: 0.65,
    mothEatRadius: 40,
    chainWindow: 2.2,           // Seconds to eat the next moth to keep the chain going
    maxChain: 5,
    batStartMeters: 200,
    batChanceStart: 0.3,
    batChanceMax: 0.7,
    batHitRadius: 40,
    batBobRange: 85,
    batStunTime: 0.25,          // Can't grab right after a bat hit
    blepTime: 0.18,             // Tongue flick shown when pressing with nothing in range

    // Camera
    cameraLeadX: 0.34,          // Gecko sits at ~34% from left edge
    cameraSmooth: 7.5,

    // Juice (Particles & Screen Shake)
    shakeGold: 8,
    shakeBurnout: 7,
    shakeDecay: 28,
    particleCountGrab: 8,
    particleCountRelease: 7,
    particleCountGold: 14,
    particleCountBurn: 14,

    // Feedback
    sfxVolume: 0.5,
    restartDelay: 0.8,          // Seconds of ignored input after game over (prevents accidental restart)
    gameOverCardDelay: 0.65,    // Let the soup splash play before showing the card
    bestScoreKey: "geckoSwing.bestScore",
    mutedKey: "geckoSwing.muted",

    // Scenery
    wireY: 38,                  // Height of the lantern wires near the top of the screen
    wireSag: 34,

    // Colors (Teal night market palette)
    colors: {
      skyTop: "#0b2f33",
      skyMid: "#164a4c",
      skyBottom: "#24615d",
      moon: "#fbf1cf",
      moonCrater: "rgba(205, 192, 145, 0.45)",
      cityFar: "#1b4f4d",
      cityFarWindow: "rgba(240, 196, 98, 0.45)",
      cityNear: "#2b6763",
      cityNearWindow: "#f2c35f",
      stallRoof: "#113a3b",
      stallWindow: "#f0b75a",
      counter: "#0c2a2c",
      awningRed: "#d9473b",
      awningTeal: "#3d8f8a",
      awningCream: "#f4ecd8",
      pot: "#2b3d41",
      potRim: "#435a5e",
      soup: "#e8a23a",
      soupDark: "#c77f22",
      garnish: "#6fae5a",
      steam: "rgba(230, 240, 235, 0.22)",
      wire: "rgba(6, 24, 26, 0.85)",
      lanternRed: "#e64833",
      lanternRedDark: "#a8291b",
      lanternGold: "#f7c244",
      lanternGoldDark: "#c78b18",
      lanternPale: "#e9ebe4",
      lanternPaleDark: "#adb5ad",
      lanternCap: "#2b1c17",
      targetRing: "#fff5d6",
      geckoBody: "#f4d03f",
      geckoSpot: "#eb7a28",
      eyePupil: "#1a1a1a",
      tongue: "#ff7d9a",
      mothWing: "#fff3d6",
      mothWingLow: "#e0b878",
      mothBody: "#5b3a22",
      bat: "#0a1f25",
      batEye: "#ffd23e",
      floatText: "#ffffff",
      floatPerfect: "#f7c244",
      floatClose: "#ff9b85",
      spoon: "#f3eee2",
      spoonShade: "#cfc7b4",
      spoonStripe: "#4f7fb0",
      bamboo: "#5f7f36",
      bambooDark: "#3e5a22"
    }
  };

  /* ======================================================================
   * 2. STATE — Pure game data (no canvas calls here)
   * ====================================================================== */
  const state = {
    mode: "ready", // "ready" | "playing" | "paused" | "gameover"
    inputHeld: false,
    introJump: false,   // True while hopping from the spoon to the first lantern
    introLanternId: null,
    autoHold: false,    // Keeps swinging on the first lantern until the player taps
    hasSwungOnce: false,
    hintAlpha: 1,
    time: 0,
    muted: false,

    // World metrics (updated on resize)
    viewWidth: 460,
    viewHeight: CONFIG.worldHeight,
    scale: 1,

    // Camera & juice
    cameraX: 0,
    shakeTime: 0,
    shakePower: 0,

    // Score: metres travelled + points from moths (chain bonus) + skill bonuses
    distanceMeters: 0,
    swingsCount: 0,
    mothsEaten: 0,
    mothPoints: 0,
    bonusPoints: 0,     // Perfect releases and close calls
    perfects: 0,
    closeCalls: 0,
    chain: 0,
    chainTimer: 0,
    bestScore: 0,
    isNewBest: false,
    gameOverAt: 0,

    // Short-lived states
    stunTime: 0,        // After a bat hit, grabbing is disabled
    blepTime: 0,        // Missed-grab tongue flick
    lastLanternId: null, // Don't immediately re-grab the lantern just released

    // Gecko physics
    gecko: {
      x: CONFIG.spoonX,
      y: CONFIG.spoonY,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2, // Heading the head points toward (top-down view, 0 = right)
      attachedId: null,
      ropeLength: 0,
      ropeTarget: 0,
      angularVel: 0,
      ropeAngle: 0 // Angle from lantern down to gecko (0 = straight down, +right, -left)
    },

    // Entities
    lanterns: [],
    nextLanternId: 1,
    targetLanternId: null,
    moths: [],
    bats: [],
    particles: [],      // Includes floating "+N" score text (particles with a `text` field)

    // Background decoration (skyline is hashed from position, so only stars are stored)
    stars: []
  };

  /* ======================================================================
   * 2b. FEEDBACK — Audio (synthesized, no assets), haptics, best score
   * ====================================================================== */
  const audio = { ctx: null, master: null, noise: null };

  // Must be called from a user gesture (mobile browsers block audio otherwise)
  function initAudio() {
    if (audio.ctx) {
      if (audio.ctx.state === "suspended") audio.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = state.muted ? 0 : CONFIG.sfxVolume;
    audio.master.connect(audio.ctx.destination);

    // Shared 0.5s white-noise buffer for whoosh / fizzle sounds
    const len = Math.floor(audio.ctx.sampleRate * 0.5);
    audio.noise = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
    const data = audio.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  function envelope(gain, t, volume, duration) {
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  }

  function playTone(type, freqStart, freqEnd, duration, volume, delay = 0) {
    if (!audio.ctx) return;
    const t = audio.ctx.currentTime + delay;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
    envelope(gain, t, volume, duration);
    osc.connect(gain).connect(audio.master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function playNoise(filterType, freqStart, freqEnd, duration, volume) {
    if (!audio.ctx) return;
    const t = audio.ctx.currentTime;
    const src = audio.ctx.createBufferSource();
    src.buffer = audio.noise;
    const filter = audio.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freqStart, t);
    filter.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
    const gain = audio.ctx.createGain();
    envelope(gain, t, volume, duration);
    src.connect(filter).connect(gain).connect(audio.master);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  const SFX = {
    jump: () => playTone("sine", 300, 720, 0.15, 0.35),
    grab: () => playTone("triangle", 420, 980, 0.09, 0.45),
    release: () => playNoise("bandpass", 1800, 500, 0.18, 0.3),
    gold: () => {
      playTone("sine", 880, 880, 0.25, 0.35);
      playTone("sine", 1320, 1320, 0.4, 0.3, 0.07);
      playNoise("highpass", 3000, 6000, 0.25, 0.15);
    },
    burnout: () => playNoise("lowpass", 3200, 180, 0.4, 0.5),
    blep: () => playTone("square", 500, 820, 0.06, 0.12),
    // Pentatonic note that climbs with the moth chain
    eat: (chain) => {
      const f = [523, 587, 659, 784, 880][chain - 1];
      playTone("triangle", f, f * 1.5, 0.12, 0.35);
    },
    bat: () => playTone("sawtooth", 160, 60, 0.25, 0.3),
    soup: () => {
      playTone("sine", 300, 50, 0.5, 0.45);
      playTone("sine", 90, 220, 0.2, 0.35, 0.35);
      playNoise("lowpass", 900, 200, 0.45, 0.35);
    },
    perfect: () => {
      playTone("triangle", 784, 784, 0.1, 0.3);
      playTone("triangle", 1175, 1175, 0.22, 0.3, 0.06);
    },
    closeCall: () => playTone("sine", 440, 990, 0.2, 0.3),
    newBest: () =>
      [523, 659, 784, 1047].forEach((f, i) => playTone("square", f, f, 0.16, 0.14, i * 0.09))
  };

  function haptic(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {
      /* Unsupported (e.g. iOS Safari) — ignore */
    }
  }

  function setMuted(muted) {
    state.muted = muted;
    if (audio.master) audio.master.gain.value = muted ? 0 : CONFIG.sfxVolume;
    try {
      localStorage.setItem(CONFIG.mutedKey, muted ? "1" : "0");
    } catch (_) {
      /* Storage blocked — setting just won't persist */
    }
  }

  function loadMuted() {
    try {
      return localStorage.getItem(CONFIG.mutedKey) === "1";
    } catch (_) {
      return false;
    }
  }

  function loadBest() {
    try {
      return parseInt(localStorage.getItem(CONFIG.bestScoreKey), 10) || 0;
    } catch (_) {
      return 0;
    }
  }

  function saveBest(score) {
    try {
      localStorage.setItem(CONFIG.bestScoreKey, String(score));
    } catch (_) {
      /* Storage blocked (private mode) — best score just won't persist */
    }
  }

  /* ======================================================================
   * 3. GAME RULES & PHYSICS — Strictly separated from drawing
   * ====================================================================== */
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // Rotate the gecko's heading toward a target angle along the shortest arc
  function turnToward(g, target, t) {
    const diff = Math.atan2(Math.sin(target - g.angle), Math.cos(target - g.angle));
    g.angle += diff * Math.min(1, t);
  }

  function initBackground() {
    state.stars = [];
    for (let i = 0; i < 36; i++) {
      state.stars.push({
        x: Math.random(),
        y: Math.random() * 0.62,
        r: randRange(0.9, 2.2),
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  // Respect the OS "reduce motion" setting: no shake, particles or sway
  const reducedMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  function metersAt(x) {
    return Math.max(0, (x - CONFIG.startX) / 28);
  }

  // 0 at the start, 1 at fullDifficultyMeters
  function difficultyAt(x) {
    return Math.min(1, metersAt(x) / CONFIG.fullDifficultyMeters);
  }

  function pickLanternType(index, x) {
    if (index < CONFIG.safeLanterns) return "red";
    const r = Math.random();
    if (r < CONFIG.chanceGold) return "gold";
    if (metersAt(x) < CONFIG.paleStartMeters) return "red";
    const paleChance =
      CONFIG.chancePaleStart + (CONFIG.chancePaleMax - CONFIG.chancePaleStart) * difficultyAt(x);
    return r < CONFIG.chanceGold + paleChance ? "pale" : "red";
  }

  // Fill the gap between two lanterns with either a moth arc or (later on) a bat
  function populateGap(from, to) {
    const gap = to.x - from.x;
    const maxY = CONFIG.soupY - 140;

    if (Math.random() < CONFIG.mothGroupChance) {
      const n = 3 + Math.floor(Math.random() * 3);
      const bulge = Math.random() < 0.5 ? 55 : -70; // Arc dips down or bows up
      for (let k = 0; k < n; k++) {
        const a = (k + 0.5) / n;
        state.moths.push({
          x: from.x + gap * a,
          y: Math.min(maxY, from.y + 150 + Math.sin(a * Math.PI) * bulge),
          phase: Math.random() * Math.PI * 2
        });
      }
    } else if (metersAt(from.x) > CONFIG.batStartMeters) {
      const batChance =
        CONFIG.batChanceStart + (CONFIG.batChanceMax - CONFIG.batChanceStart) * difficultyAt(from.x);
      if (Math.random() < batChance) {
        state.bats.push({
          x: from.x + gap / 2,
          y0: Math.min(maxY - CONFIG.batBobRange, from.y + 190),
          y: 0,
          phase: Math.random() * Math.PI * 2,
          hit: false
        });
      }
    }
  }

  function createLantern(x, y, type) {
    return {
      id: state.nextLanternId++,
      x,
      y,
      radius: CONFIG.lanternRadius,
      type, // "red" | "gold" | "pale"
      swayPhase: Math.random() * Math.PI * 2,
      grabbed: false,
      burnTimer: 0,      // Counts up when pale lantern is grabbed
      burnedOut: false,
      grabFlash: 0
    };
  }

  function ensureLanternsAhead() {
    let last = state.lanterns[state.lanterns.length - 1];
    const neededX = state.cameraX + state.viewWidth + CONFIG.lanternSpawnAhead;

    while (!last || last.x < neededX) {
      const prevX = last ? last.x : CONFIG.startX + 40;
      const prevY = last ? last.y : 210;

      // Constrain gap and vertical delta so every next lantern is reachable;
      // gaps slowly widen with distance
      const gapX =
        randRange(CONFIG.gapXMin, CONFIG.gapXMax) + CONFIG.gapGrowth * difficultyAt(prevX);
      const nextX = prevX + gapX;

      const deltaY = randRange(-CONFIG.maxDeltaY, CONFIG.maxDeltaY);
      const nextY = clamp(prevY + deltaY, CONFIG.lanternYMin, CONFIG.lanternYMax);

      // Lantern #1 is placed by resetGame, so generated lanterns start at id 2 -> index 0
      const type = pickLanternType(state.nextLanternId - 2, nextX);
      const lantern = createLantern(nextX, nextY, type);
      if (last && last.id !== state.introLanternId) populateGap(last, lantern);
      state.lanterns.push(lantern);
      last = lantern;
    }
  }

  function pruneBehind() {
    const minX = state.cameraX - CONFIG.lanternDespawnBehind;
    state.lanterns = state.lanterns.filter(
      (l) => l.x > minX || l.id === state.gecko.attachedId
    );
    state.moths = state.moths.filter((m) => m.x > minX);
    state.bats = state.bats.filter((b) => b.x > minX);
  }

  function addShake(power) {
    if (reducedMotion) return;
    state.shakePower = Math.max(state.shakePower, power);
    state.shakeTime = Math.max(state.shakeTime, 0.22);
  }

  // `up` adds an upward bias (used for the soup splash)
  function spawnParticles(x, y, color, count, speedMin = 60, speedMax = 210, up = 0) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = randRange(speedMin, speedMax);
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - up,
        life: randRange(0.25, 0.55),
        maxLife: 0.55,
        r: randRange(2.2, 5.2),
        color
      });
    }
  }

  function spawnFloatText(x, y, text, color = CONFIG.colors.floatText) {
    state.particles.push({ x, y, vx: 0, vy: -60, life: 0.8, maxLife: 0.8, text, color });
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (!p.text) p.vy += 320 * dt;
      }
    }
  }

  function currentScore() {
    return state.distanceMeters + state.mothPoints + state.bonusPoints;
  }

  function findBestLanternInRange() {
    const gx = state.gecko.x;
    const gy = state.gecko.y;
    let best = null;
    let bestScore = -Infinity;

    for (let i = 0; i < state.lanterns.length; i++) {
      const l = state.lanterns[i];
      if (l.burnedOut) continue;

      const dx = l.x - gx;
      const dy = l.y - gy;
      const dist = Math.hypot(dx, dy);

      if (dist > CONFIG.tongueMaxRange || dist < 10) continue;
      // Lanterns well below the gecko would only drag it toward the soup
      if (dy > 40) continue;

      // Prefer lanterns ahead of the gecko (+dx), while still rewarding closeness;
      // avoid snapping straight back onto the lantern just released
      const aheadBonus = dx >= -15 ? 180 : -140;
      const repeatPenalty = l.id === state.lastLanternId ? 200 : 0;
      const score = aheadBonus + dx * 0.65 - dist * 0.85 - repeatPenalty;

      if (score > bestScore) {
        bestScore = score;
        best = l;
      }
    }
    return best;
  }

  function attachToLantern(lantern, isInitial = false) {
    if (!lantern || lantern.burnedOut) return;

    const g = state.gecko;
    g.attachedId = lantern.id;
    lantern.grabbed = true;
    lantern.grabFlash = 1;

    const dx = g.x - lantern.x;
    const dy = g.y - lantern.y;
    const rawDist = Math.hypot(dx, dy);
    // Start at the real distance and reel toward a valid length, instead of teleporting
    g.ropeLength = rawDist;
    g.ropeTarget = clamp(rawDist, CONFIG.minRopeLength, CONFIG.maxRopeLength);

    // Angle measured from straight down (0, +1)
    g.ropeAngle = Math.atan2(dx, dy);

    // Convert linear velocity to tangential angular velocity
    const tx = Math.cos(g.ropeAngle);
    const ty = -Math.sin(g.ropeAngle);
    const tangentialVel = g.vx * tx + g.vy * ty;
    g.angularVel = tangentialVel / g.ropeLength;

    if (!isInitial) {
      state.swingsCount += 1;
      state.hasSwungOnce = true;
      const pColor =
        lantern.type === "gold"
          ? CONFIG.colors.lanternGold
          : lantern.type === "pale"
          ? CONFIG.colors.lanternPale
          : CONFIG.colors.tongue;
      spawnParticles(lantern.x, lantern.y, pColor, CONFIG.particleCountGrab, 50, 170);
      SFX.grab();
      haptic(12);
      // Saved at the last moment, just above the soup
      if (g.y > CONFIG.soupY - CONFIG.soupSaveHeight) awardCloseCall(g.x, g.y);
    }
  }

  function releaseLantern(causedByBurnout = false) {
    const g = state.gecko;
    if (g.attachedId === null) return;

    const lantern = state.lanterns.find((l) => l.id === g.attachedId);
    state.lastLanternId = g.attachedId;
    g.attachedId = null;

    // Convert current angular velocity back to world tangent velocity
    const tx = Math.cos(g.ropeAngle);
    const ty = -Math.sin(g.ropeAngle);
    const speed = g.angularVel * g.ropeLength;

    g.vx = tx * speed;
    g.vy = ty * speed;

    if (!causedByBurnout && lantern) {
      if (lantern.type === "gold") {
        g.vx *= CONFIG.releaseBoostGold;
        g.vy = g.vy * CONFIG.releaseBoostGold + CONFIG.releaseUpwardKickGold;
        addShake(CONFIG.shakeGold);
        spawnParticles(
          lantern.x,
          lantern.y,
          CONFIG.colors.lanternGold,
          CONFIG.particleCountGold,
          90,
          280
        );
        SFX.gold();
        haptic(35);
      } else {
        g.vx *= CONFIG.releaseBoostNormal;
        g.vy = g.vy * CONFIG.releaseBoostNormal + CONFIG.releaseUpwardKick;
        spawnParticles(
          g.x,
          g.y,
          CONFIG.colors.targetRing,
          CONFIG.particleCountRelease,
          40,
          140
        );
        SFX.release();
      }

      // Letting go on the forward upswing launches up and ahead: reward that timing
      const isPerfect =
        g.angularVel > 0 &&
        speed >= CONFIG.perfectMinSpeed &&
        g.ropeAngle >= CONFIG.perfectAngleMin &&
        g.ropeAngle <= CONFIG.perfectAngleMax;
      if (isPerfect) {
        g.vx *= CONFIG.perfectBoost;
        g.vy *= CONFIG.perfectBoost;
        state.perfects += 1;
        state.bonusPoints += CONFIG.perfectPoints;
        spawnParticles(g.x, g.y, CONFIG.colors.lanternGold, 8, 60, 200);
        spawnFloatText(g.x, g.y - 30, `Perfect! +${CONFIG.perfectPoints}`, CONFIG.colors.floatPerfect);
        SFX.perfect();
        haptic(18);
      }
    }
  }

  function awardCloseCall(x, y) {
    state.closeCalls += 1;
    state.bonusPoints += CONFIG.nearMissPoints;
    spawnFloatText(x, y - 30, `Close call! +${CONFIG.nearMissPoints}`, CONFIG.colors.floatClose);
    SFX.closeCall();
    haptic(15);
  }

  function fallIntoSoup() {
    const g = state.gecko;
    state.mode = "gameover";
    state.inputHeld = false;
    state.gameOverAt = performance.now();

    spawnParticles(g.x, CONFIG.soupY, CONFIG.colors.soup, 34, 60, 280, 330);
    addShake(9);
    SFX.soup();
    haptic([40, 30, 90]);

    const score = currentScore();
    state.isNewBest = score > state.bestScore;
    if (state.isNewBest) {
      state.bestScore = score;
      saveBest(score);
      setTimeout(SFX.newBest, CONFIG.gameOverCardDelay * 1000);
    }
  }

  function eatMoth(m) {
    state.chain = Math.min(CONFIG.maxChain, state.chain + 1);
    state.chainTimer = CONFIG.chainWindow;
    state.mothsEaten += 1;
    state.mothPoints += state.chain;
    spawnParticles(m.x, m.y, CONFIG.colors.mothWing, 5, 40, 150);
    spawnFloatText(m.x, m.y - 18, `+${state.chain}`);
    SFX.eat(state.chain);
    haptic(8);
  }

  // A bat knocks the gecko off its lantern and bounces it up — not fatal
  function hitBat(b) {
    const g = state.gecko;
    b.hit = true;
    releaseLantern(true);
    state.stunTime = CONFIG.batStunTime;
    g.vx = Math.max(260, g.vx * 0.6);
    g.vy = -380;
    spawnParticles(g.x, g.y, CONFIG.colors.bat, 12, 60, 200);
    addShake(8);
    SFX.bat();
    haptic([25, 30, 25]);
  }

  function resetGame() {
    state.mode = "ready";
    state.inputHeld = false;
    state.introJump = false;
    state.autoHold = false;
    state.hasSwungOnce = false;
    state.hintAlpha = 1;
    state.shakeTime = 0;
    state.shakePower = 0;
    state.distanceMeters = 0;
    state.swingsCount = 0;
    state.mothsEaten = 0;
    state.mothPoints = 0;
    state.bonusPoints = 0;
    state.perfects = 0;
    state.closeCalls = 0;
    state.chain = 0;
    state.chainTimer = 0;
    state.stunTime = 0;
    state.blepTime = 0;
    state.lastLanternId = null;
    state.isNewBest = false;
    state.particles = [];
    state.moths = [];
    state.bats = [];
    state.lanterns = [];
    state.nextLanternId = 1;

    // First safe lantern, up and ahead of the spoon
    const firstLantern = createLantern(CONFIG.startX + 95, 200, "red");
    state.lanterns.push(firstLantern);
    state.introLanternId = firstLantern.id;

    // Gecko waits on the spoon until the player starts
    const g = state.gecko;
    g.x = CONFIG.spoonX;
    g.y = CONFIG.spoonY - 20;
    g.vx = 0;
    g.vy = 0;
    g.attachedId = null;
    g.angle = -Math.PI / 2; // Sitting upright, looking at the lanterns

    state.cameraX = g.x - state.viewWidth * CONFIG.cameraLeadX;
    ensureLanternsAhead();
    state.targetLanternId = firstLantern.id;
  }

  function startRun() {
    const g = state.gecko;
    const lantern = state.lanterns.find((l) => l.id === state.introLanternId);

    // Ballistic hop whose peak lands just below-left of the first lantern
    const peakX = lantern.x + CONFIG.introCatchOffsetX;
    const peakY = lantern.y + CONFIG.introCatchOffsetY;
    const rise = Math.max(20, g.y - peakY);
    g.vy = -Math.sqrt(2 * CONFIG.gravity * rise);
    const timeToPeak = -g.vy / CONFIG.gravity;
    g.vx = (peakX - g.x) / timeToPeak;

    state.mode = "playing";
    state.introJump = true;
    spawnParticles(g.x, g.y + 10, CONFIG.colors.spoon, 6, 30, 110);
    SFX.jump();
    haptic(10);
  }

  function catchIntroLantern() {
    const g = state.gecko;
    const lantern = state.lanterns.find((l) => l.id === state.introLanternId);
    state.introJump = false;
    if (!lantern) return;

    attachToLantern(lantern, true);
    g.angularVel = Math.max(g.angularVel, CONFIG.introSwingSpeed);
    // If the start press was a quick tap, keep swinging until the next tap
    state.autoHold = !state.inputHeld;
    spawnParticles(lantern.x, lantern.y, CONFIG.colors.tongue, CONFIG.particleCountGrab, 50, 170);
    SFX.grab();
    haptic(12);
  }

  // Effects that keep animating after game over too (splash, shake, floating text)
  function updateEffects(dt) {
    state.time += dt;
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      state.shakePower = Math.max(0, state.shakePower - CONFIG.shakeDecay * dt);
    }
    updateParticles(dt);
  }

  function stepPhysics(dt) {
    if (state.mode !== "playing") return;

    updateEffects(dt);

    // Fade bottom hint after first swing
    if (state.hasSwungOnce && state.hintAlpha > 0) {
      state.hintAlpha = Math.max(0, state.hintAlpha - dt * 2.4);
    }

    state.stunTime = Math.max(0, state.stunTime - dt);
    state.blepTime = Math.max(0, state.blepTime - dt);
    state.chainTimer -= dt;
    if (state.chainTimer < 0) state.chain = 0;

    const g = state.gecko;

    // Update lantern timers (pale burnout & flash decay)
    for (let i = 0; i < state.lanterns.length; i++) {
      const l = state.lanterns[i];
      if (l.grabFlash > 0) l.grabFlash = Math.max(0, l.grabFlash - dt * 4);

      if (l.type === "pale" && l.grabbed && !l.burnedOut) {
        l.burnTimer += dt;
        if (l.burnTimer >= CONFIG.paleBurnTime) {
          l.burnedOut = true;
          spawnParticles(
            l.x,
            l.y,
            CONFIG.colors.lanternPale,
            CONFIG.particleCountBurn,
            70,
            220
          );
          addShake(CONFIG.shakeBurnout);
          SFX.burnout();
          haptic([20, 40, 20]);
          if (g.attachedId === l.id) {
            releaseLantern(true);
          }
        }
      }
    }

    // Update targeting highlight
    const bestTarget = findBestLanternInRange();
    state.targetLanternId = bestTarget ? bestTarget.id : null;

    // Input handling: intro hop auto-catches at its peak; otherwise hold grabs, release lets go
    if (state.introJump) {
      if (g.vy >= 0) catchIntroLantern();
    } else if (state.inputHeld) {
      if (g.attachedId === null && bestTarget && state.stunTime <= 0) {
        attachToLantern(bestTarget, false);
      }
    } else if (g.attachedId !== null && !state.autoHold) {
      releaseLantern(false);
    }

    // Gecko physics
    if (g.attachedId !== null) {
      const lantern = state.lanterns.find((l) => l.id === g.attachedId);
      if (!lantern || lantern.burnedOut) {
        releaseLantern(true);
      } else {
        // Smoothly reel rope toward valid length, preserving tangential speed
        if (g.ropeLength !== g.ropeTarget) {
          const prevLen = g.ropeLength;
          const step = CONFIG.ropeReelSpeed * dt;
          g.ropeLength += clamp(g.ropeTarget - prevLen, -step, step);
          g.angularVel *= prevLen / g.ropeLength;
        }

        // Pendulum angular acceleration: -(g / L) * sin(theta)
        let angularAcc = -(CONFIG.gravity / g.ropeLength) * Math.sin(g.ropeAngle);

        // Small forward speed boost when swinging forward
        if (g.angularVel > 0.15) {
          angularAcc += (CONFIG.swingForwardBoost / g.ropeLength) * 0.55;
        }

        g.angularVel += angularAcc * dt;
        g.angularVel *= CONFIG.swingAngularDamping;

        const maxOmega = CONFIG.maxSwingSpeed / g.ropeLength;
        g.angularVel = clamp(g.angularVel, -maxOmega, maxOmega);

        g.ropeAngle += g.angularVel * dt;

        // Update gecko world position from pendulum coordinates
        g.x = lantern.x + Math.sin(g.ropeAngle) * g.ropeLength;
        g.y = lantern.y + Math.cos(g.ropeAngle) * g.ropeLength;

        // Keep linear velocity mirrored for rendering tilt
        const tx = Math.cos(g.ropeAngle);
        const ty = -Math.sin(g.ropeAngle);
        g.vx = tx * g.angularVel * g.ropeLength;
        g.vy = ty * g.angularVel * g.ropeLength;

        // Head points up the tongue toward the lantern
        turnToward(g, Math.atan2(lantern.y - g.y, lantern.x - g.x), dt * 14);
      }
    } else {
      // Free-fall ballistic flight
      g.vy += CONFIG.gravity * dt;
      g.vx *= CONFIG.airDrag;
      g.vy *= CONFIG.airDrag;
      // Soft ceiling so big gold launches don't fly off forever
      if (g.y < CONFIG.ceilingY && g.vy < 0) g.vy *= 1 - 4 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;

      // Head leads along the flight path
      turnToward(g, Math.atan2(g.vy, g.vx), dt * 8);
    }

    // Camera smoothly leads forward
    const desiredCamX = g.x - state.viewWidth * CONFIG.cameraLeadX;
    state.cameraX += (desiredCamX - state.cameraX) * Math.min(1, dt * CONFIG.cameraSmooth);

    // Track distance traveled
    const meters = Math.floor(metersAt(g.x));
    if (meters > state.distanceMeters) state.distanceMeters = meters;

    // Spawn & clean up lanterns, moths and bats
    ensureLanternsAhead();
    pruneBehind();

    // Eat moths the gecko flies through
    state.moths = state.moths.filter((m) => {
      if (Math.hypot(m.x - g.x, m.y - g.y) > CONFIG.mothEatRadius) return true;
      eatMoth(m);
      return false;
    });

    // Bats bob up and down; touching one knocks the gecko loose, skimming past one pays
    for (const b of state.bats) {
      b.y = b.y0 + Math.sin(state.time * 2 + b.phase) * CONFIG.batBobRange;
      if (b.hit || b.passed) continue;
      const dist = Math.hypot(b.x - g.x, b.y - g.y);
      if (dist < CONFIG.batHitRadius) {
        hitBat(b);
        continue;
      }
      b.minDist = Math.min(b.minDist ?? Infinity, dist);
      if (g.x > b.x + CONFIG.batHitRadius) {
        b.passed = true;
        if (b.minDist < CONFIG.batHitRadius + CONFIG.batNearMargin) awardCloseCall(g.x, g.y);
      }
    }

    if (g.y > CONFIG.soupY) {
      fallIntoSoup();
    }
  }

  /* ======================================================================
   * 4. RENDERER — Strictly drawing code (reads state only)
   * ====================================================================== */
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;

    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    state.scale = h / CONFIG.worldHeight;
    state.viewHeight = CONFIG.worldHeight;
    state.viewWidth = w / state.scale;

    ctx.setTransform(dpr * state.scale, 0, 0, dpr * state.scale, 0, 0);
  }

  // Pre-rendered radial glow, drawn with drawImage instead of building a gradient every frame
  function makeGlowSprite(rgb, alpha) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return c;
  }

  const GLOW = {
    red: makeGlowSprite("255, 110, 70", 0.6),
    gold: makeGlowSprite("255, 214, 90", 0.6),
    pale: makeGlowSprite("213, 255, 242", 0.5),
    moon: makeGlowSprite("251, 241, 207", 0.3)
  };

  // Deterministic 0..1 noise so scenery stays identical while scrolling
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  // Calls draw(i, screenX) for every slot of a parallax layer that is on screen
  function forEachSlot(scrollFactor, slotWidth, draw) {
    const scroll = state.cameraX * scrollFactor;
    const first = Math.floor(scroll / slotWidth) - 1;
    const last = Math.ceil((scroll + state.viewWidth) / slotWidth) + 1;
    for (let i = first; i <= last; i++) {
      draw(i, i * slotWidth - scroll);
    }
  }

  function drawSkyAndMoon() {
    const w = state.viewWidth;
    const h = state.viewHeight;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, CONFIG.colors.skyTop);
    grad.addColorStop(0.55, CONFIG.colors.skyMid);
    grad.addColorStop(1, CONFIG.colors.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle twinkling stars
    for (let i = 0; i < state.stars.length; i++) {
      const s = state.stars[i];
      const twinkle = 0.45 + 0.55 * Math.sin(state.time * 2.1 + s.phase);
      ctx.fillStyle = `rgba(255, 241, 207, ${twinkle * 0.45})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Big cream moon with a soft halo and craters
    const moonX = w * 0.68;
    const moonY = h * 0.19;
    const moonR = Math.min(w * 0.19, 88);

    const glowR = moonR * 2.6;
    ctx.drawImage(GLOW.moon, moonX - glowR, moonY - glowR, glowR * 2, glowR * 2);

    ctx.fillStyle = CONFIG.colors.moon;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CONFIG.colors.moonCrater;
    const craters = [
      [-0.32, -0.28, 0.2],
      [0.3, 0.1, 0.26],
      [-0.12, 0.42, 0.14],
      [0.22, -0.45, 0.1]
    ];
    for (const [cx, cy, cr] of craters) {
      ctx.beginPath();
      ctx.arc(moonX + cx * moonR, moonY + cy * moonR, cr * moonR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Skyline of blocky buildings with randomly lit windows
  function drawCityLayer(scrollFactor, slotWidth, baseHeight, minH, maxH, color, windowColor, litChance, seed) {
    const h = state.viewHeight;
    forEachSlot(scrollFactor, slotWidth, (i, x) => {
      const bw = slotWidth * (0.72 + hash(i * 3.1 + seed) * 0.4);
      const bh = minH + hash(i + seed) * (maxH - minH);
      const top = h - baseHeight - bh;

      ctx.fillStyle = color;
      ctx.fillRect(x, top, bw, bh + baseHeight);

      ctx.fillStyle = windowColor;
      const cols = Math.floor((bw - 12) / 16);
      const rows = Math.floor((bh - 20) / 22);
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if (hash(i * 13.7 + c * 7.3 + r * 3.9 + seed) < litChance) {
            ctx.fillRect(x + 8 + c * 16, top + 14 + r * 22, 7, 9);
          }
        }
      }
    });
  }

  // Night-market stalls with peaked roofs in front of the skyline
  function drawStallRoofs() {
    const h = state.viewHeight;
    const slot = 118;
    forEachSlot(0.55, slot, (i, x) => {
      const bw = slot * (0.85 + hash(i * 5.3 + 41) * 0.3);
      const eave = h - 150 - hash(i + 77) * 50;
      const peak = 34 + hash(i * 2.2 + 9) * 22;

      ctx.fillStyle = CONFIG.colors.stallRoof;
      ctx.beginPath();
      ctx.moveTo(x - 10, eave + 6);
      ctx.quadraticCurveTo(x + bw * 0.3, eave - peak * 0.4, x + bw / 2, eave - peak);
      ctx.quadraticCurveTo(x + bw * 0.7, eave - peak * 0.4, x + bw + 10, eave + 6);
      ctx.lineTo(x + bw, h);
      ctx.lineTo(x, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = CONFIG.colors.stallWindow;
      for (let k = 0; k < 3; k++) {
        if (hash(i * 9.1 + k * 4.7) < 0.55) {
          ctx.fillRect(x + 14 + k * ((bw - 40) / 2), eave + 24 + (k % 2) * 26, 11, 11);
        }
      }
    });
  }

  function drawSoupPot(cx, h) {
    const rimY = h - 44;

    // Pot body (runs off the bottom of the screen)
    ctx.fillStyle = CONFIG.colors.pot;
    ctx.beginPath();
    ctx.moveTo(cx - 66, rimY);
    ctx.lineTo(cx - 56, h + 10);
    ctx.lineTo(cx + 56, h + 10);
    ctx.lineTo(cx + 66, rimY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = CONFIG.colors.potRim;
    ctx.beginPath();
    ctx.ellipse(cx, rimY, 68, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CONFIG.colors.soup;
    ctx.beginPath();
    ctx.ellipse(cx, rimY, 58, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CONFIG.colors.soupDark;
    ctx.beginPath();
    ctx.ellipse(cx + 10, rimY + 2, 26, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CONFIG.colors.garnish;
    ctx.beginPath();
    ctx.arc(cx - 18, rimY - 2, 3, 0, Math.PI * 2);
    ctx.arc(cx + 22, rimY - 3, 2.5, 0, Math.PI * 2);
    ctx.arc(cx - 2, rimY + 3, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Rising steam puffs
    if (reducedMotion) return;
    ctx.fillStyle = CONFIG.colors.steam;
    for (let k = 0; k < 3; k++) {
      const p = (state.time * 0.45 + k / 3) % 1;
      ctx.globalAlpha = 1 - p;
      ctx.beginPath();
      ctx.arc(cx - 14 + k * 14 + Math.sin(p * 6 + k) * 6, rimY - 8 - p * 70, 9 + p * 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawAwning(x, width, stripe, h) {
    const top = h - 84;
    const bottom = h - 54;
    const stripeW = 15;
    const count = Math.floor(width / stripeW);

    // Counter under the awning
    ctx.fillStyle = CONFIG.colors.counter;
    ctx.fillRect(x + 4, bottom, count * stripeW - 8, h - bottom);

    // Stripes with scalloped bottom edge
    for (let s = 0; s < count; s++) {
      const sx = x + s * stripeW;
      ctx.fillStyle = s % 2 === 0 ? stripe : CONFIG.colors.awningCream;
      ctx.beginPath();
      ctx.moveTo(sx, top);
      ctx.lineTo(sx + stripeW, top);
      ctx.lineTo(sx + stripeW, bottom);
      ctx.arc(sx + stripeW / 2, bottom, stripeW / 2, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Front row at street level: soup pots and striped awnings
  function drawStreetFront() {
    const h = state.viewHeight;
    const slot = 170;
    forEachSlot(1, slot, (i, x) => {
      const r = hash(i * 4.4 + 23);
      if (r < 0.34) {
        drawSoupPot(x + slot / 2, h);
      } else {
        drawAwning(x + 10, slot - 20, r < 0.67 ? CONFIG.colors.awningRed : CONFIG.colors.awningTeal, h);
      }
    });
  }

  // Where a lantern's string meets the overhead wire
  function wireAnchorY(l) {
    return CONFIG.wireY + hash(l.id * 1.7) * 30;
  }

  function lanternSway(l) {
    return reducedMotion ? 0 : Math.sin(state.time * 2.2 + l.swayPhase) * 2.2;
  }

  function drawMoths() {
    const left = state.cameraX - 40;
    const right = state.cameraX + state.viewWidth + 40;
    for (const m of state.moths) {
      if (m.x < left || m.x > right) continue;
      const x = m.x;
      const y = m.y + (reducedMotion ? 0 : Math.sin(state.time * 4 + m.phase) * 5);
      // Wing "flap" squashes the wings horizontally
      const f = reducedMotion ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(state.time * 14 + m.phase));

      ctx.fillStyle = CONFIG.colors.mothWing;
      ctx.beginPath();
      ctx.ellipse(x - 8 * f, y - 3, 10 * f, 8, 0.4, 0, Math.PI * 2);
      ctx.ellipse(x + 8 * f, y - 3, 10 * f, 8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = CONFIG.colors.mothWingLow;
      ctx.beginPath();
      ctx.ellipse(x - 6 * f, y + 5, 6 * f, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 6 * f, y + 5, 6 * f, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = CONFIG.colors.mothBody;
      ctx.beginPath();
      ctx.ellipse(x, y, 2.6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBats() {
    const left = state.cameraX - 70;
    const right = state.cameraX + state.viewWidth + 70;
    for (const b of state.bats) {
      if (b.x < left || b.x > right) continue;
      const x = b.x;
      const y = b.y || b.y0;
      const f = reducedMotion ? 0 : Math.sin(state.time * 13 + b.phase) * 18;

      ctx.fillStyle = CONFIG.colors.bat;
      ctx.globalAlpha = b.hit ? 0.55 : 1;
      // Scalloped wings, mirrored
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x, y - 6);
        ctx.quadraticCurveTo(x + s * 26, y - 26 - f, x + s * 54, y - 8 - f);
        ctx.quadraticCurveTo(x + s * 40, y - 4 - f / 2, x + s * 36, y + 10);
        ctx.quadraticCurveTo(x + s * 24, y + 2, x + s * 18, y + 14);
        ctx.quadraticCurveTo(x + s * 8, y + 4, x, y + 12);
        ctx.fill();
      }
      // Body and ears
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 8);
      ctx.lineTo(x - 9, y - 27);
      ctx.lineTo(x, y - 13);
      ctx.lineTo(x + 9, y - 27);
      ctx.lineTo(x + 12, y - 8);
      ctx.fill();
      // Eyes and fangs
      ctx.fillStyle = CONFIG.colors.batEye;
      ctx.beginPath();
      ctx.arc(x - 5, y - 4, 3.4, 0, Math.PI * 2);
      ctx.arc(x + 5, y - 4, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 5);
      ctx.lineTo(x - 2, y + 11);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x + 2, y + 11);
      ctx.lineTo(x + 4, y + 5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawWires() {
    const ls = state.lanterns;
    if (ls.length === 0) return;

    ctx.strokeStyle = CONFIG.colors.wire;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ls[0].x - 260, CONFIG.wireY - 12);
    let prevX = ls[0].x - 260;
    let prevY = CONFIG.wireY - 12;
    for (let i = 0; i < ls.length; i++) {
      const ax = ls[i].x;
      const ay = wireAnchorY(ls[i]);
      ctx.quadraticCurveTo((prevX + ax) / 2, Math.max(prevY, ay) + CONFIG.wireSag, ax, ay);
      prevX = ax;
      prevY = ay;
    }
    ctx.stroke();
  }

  function drawLantern(l) {
    const sway = lanternSway(l);
    const lx = l.x + sway;
    const ly = l.y;
    const r = l.radius;

    // String from the wire (left dangling once burned out)
    ctx.strokeStyle = CONFIG.colors.wire;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(l.x, wireAnchorY(l));
    ctx.lineTo(lx, l.burnedOut ? wireAnchorY(l) + 30 : ly - r * 1.05);
    ctx.stroke();

    if (l.burnedOut) return;

    const isTarget = l.id === state.targetLanternId && state.gecko.attachedId !== l.id;

    // Targeting highlight ring (always shows next lantern that will be grabbed)
    if (isTarget) {
      const pulse = 1 + 0.08 * Math.sin(state.time * 9);
      ctx.save();
      ctx.strokeStyle = CONFIG.colors.targetRing;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(lx, ly, (r + 15) * pulse, state.time * 1.8, state.time * 1.8 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Pale lantern burnout flicker
    let alpha = 1;
    let flickerScale = 1;
    if (l.type === "pale" && l.grabbed) {
      const remaining = Math.max(0, CONFIG.paleBurnTime - l.burnTimer);
      const urgency = 1 - remaining / CONFIG.paleBurnTime;
      if (remaining < CONFIG.paleWarnTime) {
        alpha = 0.45 + 0.55 * Math.sin(state.time * (28 + urgency * 30));
      } else {
        alpha = 0.8 + 0.2 * Math.sin(state.time * 18);
      }
      flickerScale = 1 - urgency * 0.14;
    }

    ctx.save();
    ctx.translate(lx, ly);
    ctx.globalAlpha = alpha;
    ctx.scale(flickerScale, flickerScale);

    let bodyColor = CONFIG.colors.lanternRed;
    let darkColor = CONFIG.colors.lanternRedDark;
    if (l.type === "gold") {
      bodyColor = CONFIG.colors.lanternGold;
      darkColor = CONFIG.colors.lanternGoldDark;
    } else if (l.type === "pale") {
      bodyColor = CONFIG.colors.lanternPale;
      darkColor = CONFIG.colors.lanternPaleDark;
    }

    // Soft glow from a cached sprite (much cheaper than a gradient per frame)
    const glowR = r * 2.6;
    ctx.globalAlpha = alpha * (0.75 + l.grabFlash * 0.25);
    ctx.drawImage(GLOW[l.type], -glowR, -glowR, glowR * 2, glowR * 2);
    ctx.globalAlpha = alpha;

    // Round paper body with ribs
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = darkColor;
    ctx.lineWidth = 1.4;
    for (const rx of [0.35, 0.7]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * rx, r * 0.88, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Caps and tassel
    ctx.fillStyle = CONFIG.colors.lanternCap;
    ctx.fillRect(-9, -r * 0.9 - 5, 18, 6);
    ctx.fillRect(-8, r * 0.9 - 1, 16, 5);
    ctx.strokeStyle = darkColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let t = -4; t <= 4; t += 4) {
      ctx.moveTo(t, r * 0.9 + 4);
      ctx.lineTo(t + Math.sin(state.time * 3 + l.swayPhase) * 1.5, r * 0.9 + 16);
    }
    ctx.stroke();

    // Pale countdown arc ring around lantern when grabbed
    if (l.type === "pale" && l.grabbed) {
      const pct = Math.max(0, 1 - l.burnTimer / CONFIG.paleBurnTime);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }

    // Gold sparkle dot
    if (l.type === "gold") {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath();
      ctx.arc(-7, -7, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawTongue() {
    const g = state.gecko;
    if (state.mode === "gameover") return;
    const headX = g.x + Math.cos(g.angle) * 24;
    const headY = g.y + Math.sin(g.angle) * 24;
    let tipX;
    let tipY;

    if (g.attachedId !== null) {
      const l = state.lanterns.find((item) => item.id === g.attachedId);
      if (!l || l.burnedOut) return;
      tipX = l.x + lanternSway(l);
      tipY = l.y + l.radius * 0.85;
    } else if (state.blepTime > 0) {
      // Missed grab: a quick flick up and forward that catches nothing
      const reach = 110 * Math.sin((state.blepTime / CONFIG.blepTime) * Math.PI);
      tipX = headX + Math.cos(-0.9) * reach;
      tipY = headY + Math.sin(-0.9) * reach;
    } else {
      return;
    }

    ctx.save();
    ctx.strokeStyle = CONFIG.colors.tongue;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(headX, headY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.tongue;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpoon() {
    const sx = CONFIG.spoonX;
    const sy = CONFIG.spoonY;
    const h = state.viewHeight;
    if (sx + 100 < state.cameraX) return; // Scrolled off screen

    ctx.save();

    // Bamboo pole with nodes
    ctx.fillStyle = CONFIG.colors.bamboo;
    ctx.fillRect(sx - 5, sy + 10, 10, h - sy);
    ctx.strokeStyle = CONFIG.colors.bambooDark;
    ctx.lineWidth = 2;
    for (let y = sy + 60; y < h; y += 70) {
      ctx.beginPath();
      ctx.moveTo(sx - 6, y);
      ctx.lineTo(sx + 6, y);
      ctx.stroke();
    }

    // Handle curving up and back, with blue glaze stripe
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx - 28, sy + 2);
    ctx.quadraticCurveTo(sx - 60, sy, sx - 82, sy - 18);
    ctx.strokeStyle = CONFIG.colors.spoon;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = CONFIG.colors.spoonStripe;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Bowl: outer underside, then inner hollow
    ctx.fillStyle = CONFIG.colors.spoon;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 36, 16, 0, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = CONFIG.colors.spoonShade;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 32, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.spoonStripe;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1, 34, 12, 0, 0.25, Math.PI - 0.25);
    ctx.stroke();

    ctx.restore();
  }

  // Top-down gecko: head points along +x, then the whole body is rotated to g.angle
  function drawGecko() {
    const g = state.gecko;
    if (state.mode === "gameover") return; // Gone into the soup
    const flying = state.mode === "playing" && g.attachedId === null;
    const bob = state.mode === "ready" ? Math.sin(state.time * 3) * 1.5 : 0;
    const wiggle = Math.sin(state.time * (flying ? 14 : 5));

    ctx.save();
    ctx.translate(g.x, g.y + bob);
    ctx.rotate(g.angle);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = CONFIG.colors.geckoBody;
    ctx.fillStyle = CONFIG.colors.geckoBody;

    // S-curved tail
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.bezierCurveTo(-26, 9 * wiggle, -34, -9 * wiggle, -48, 5 * wiggle);
    ctx.stroke();

    // Four splayed legs with toe pads (front legs reach forward, back legs backward)
    ctx.lineWidth = 4;
    for (const [hipX, dir] of [[7, 1], [-9, -1]]) {
      for (const side of [-1, 1]) {
        const step = wiggle * 3 * side * dir;
        const footX = hipX + dir * 9 + step;
        const footY = side * 20;
        ctx.beginPath();
        ctx.moveTo(hipX, side * 6);
        ctx.lineTo(hipX + dir * 2, side * 13);
        ctx.lineTo(footX, footY);
        ctx.stroke();
        for (let t = -1; t <= 1; t++) {
          ctx.beginPath();
          ctx.arc(footX + t * 3 * dir, footY + side * 2.5, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Body and head
    ctx.beginPath();
    ctx.ellipse(-2, 0, 16, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(15, 0, 10, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Orange spots down the back
    ctx.fillStyle = CONFIG.colors.geckoSpot;
    ctx.beginPath();
    ctx.arc(-11, -2.5, 2.8, 0, Math.PI * 2);
    ctx.arc(-4, 3, 3.2, 0, Math.PI * 2);
    ctx.arc(3, -3, 2.6, 0, Math.PI * 2);
    ctx.arc(-24, 2 * wiggle, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Bulging eyes on top of the head
    for (const side of [-1, 1]) {
      ctx.fillStyle = CONFIG.colors.geckoBody;
      ctx.beginPath();
      ctx.arc(18, side * 6.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = CONFIG.colors.eyePupil;
      ctx.beginPath();
      ctx.arc(19, side * 6.5, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(20, side * 6.5 - 1.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawParticles() {
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const a = Math.max(0, p.life / p.maxLife);
      if (p.text) {
        ctx.globalAlpha = Math.min(1, a * 2);
        ctx.fillStyle = p.color;
        ctx.font = '28px "Lilita One", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x, p.y);
        continue;
      }
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * a + 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    drawSkyAndMoon();
    drawCityLayer(0.12, 64, 150, 120, 300, CONFIG.colors.cityFar, CONFIG.colors.cityFarWindow, 0.3, 3);
    drawCityLayer(0.28, 82, 120, 90, 230, CONFIG.colors.cityNear, CONFIG.colors.cityNearWindow, 0.22, 19);
    drawStallRoofs();

    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTime > 0 && state.shakePower > 0) {
      shakeX = (Math.random() - 0.5) * 2 * state.shakePower;
      shakeY = (Math.random() - 0.5) * 2 * state.shakePower;
    }

    ctx.save();
    ctx.translate(-state.cameraX + shakeX, shakeY);
    drawWires();
    for (let i = 0; i < state.lanterns.length; i++) {
      drawLantern(state.lanterns[i]);
    }
    drawMoths();
    drawBats();
    drawSpoon();
    drawTongue();
    drawGecko();
    ctx.restore();

    // Street front sits in front of the gecko, so a fall disappears into the stalls
    drawStreetFront();

    // Particles and "+N" text go on top of everything, including the soup splash
    ctx.save();
    ctx.translate(-state.cameraX + shakeX, shakeY);
    drawParticles();
    ctx.restore();
  }

  /* ======================================================================
   * 5. UI — HTML overlay (HUD, buttons, screens) synced from state
   * ====================================================================== */
  const ui = {
    hud: document.getElementById("hud"),
    score: document.getElementById("hudScore"),
    scoreValue: document.getElementById("scoreValue"),
    scoreSub: document.getElementById("scoreSub"),
    pauseBtn: document.getElementById("pauseBtn"),
    soundBtn: document.getElementById("soundBtn"),
    hint: document.getElementById("hint"),
    screenStart: document.getElementById("screenStart"),
    screenPause: document.getElementById("screenPause"),
    screenOver: document.getElementById("screenOver"),
    overTitle: document.getElementById("overTitle"),
    overText: document.getElementById("overText"),
    overBest: document.getElementById("overBest"),
    againBtn: document.getElementById("againBtn"),
    startFoot: document.getElementById("startFoot")
  };

  function setText(el, text) {
    if (el.textContent !== text) el.textContent = text;
  }

  // Called every frame; only touches the DOM when something changed
  function syncUI() {
    const mode = state.mode;
    const best = state.bestScore;
    const sinceOver = (performance.now() - state.gameOverAt) / 1000;

    ui.screenStart.hidden = mode !== "ready";
    ui.screenPause.hidden = mode !== "paused";
    // Hold the game-over card back briefly so the soup splash is visible
    ui.screenOver.hidden = !(mode === "gameover" && sinceOver >= CONFIG.gameOverCardDelay);

    ui.score.hidden = mode === "ready";
    ui.hud.classList.toggle("is-dim", mode === "gameover");
    ui.pauseBtn.hidden = mode !== "playing";
    setText(ui.soundBtn, state.muted ? "Sound off" : "Sound on");
    ui.soundBtn.setAttribute("aria-pressed", String(!state.muted));

    setText(ui.scoreValue, String(currentScore()));
    const moths = `${state.mothsEaten} moth${state.mothsEaten === 1 ? "" : "s"}`;
    setText(ui.scoreSub, best > 0 ? `${moths}, best ${best}` : moths);
    setText(ui.startFoot, best > 0 ? `Touch, mouse or space bar. Best ${best}` : "Touch, mouse or space bar");

    const showHint = mode === "playing" && !state.introJump && state.hintAlpha > 0.02;
    ui.hint.hidden = !showHint;
    if (showHint) {
      ui.hint.style.opacity = state.hintAlpha.toFixed(2);
      setText(ui.hint, state.autoHold ? "Tap to let go" : "Hold to swing");
    }

    if (mode === "gameover") {
      setText(ui.overTitle, state.isNewBest ? "New best!" : "Soup’s on");
      setText(
        ui.overText,
        state.bonusPoints > 0
          ? `${currentScore()} points: ${state.distanceMeters} metres, ${moths} and ${state.bonusPoints} skill bonus.`
          : `${currentScore()} points: ${state.distanceMeters} metres and ${moths}.`
      );
      setText(ui.overBest, `Best ${best}`);
      ui.againBtn.classList.toggle("is-waiting", sinceOver < CONFIG.restartDelay);
    }
  }

  /* ======================================================================
   * 6. INPUT & AUTO-PAUSE
   * ====================================================================== */
  function handleInputDown(e) {
    if (e && e.cancelable) e.preventDefault();
    initAudio();

    if (state.mode === "gameover") {
      if (performance.now() - state.gameOverAt < CONFIG.restartDelay * 1000) return;
      resetGame(); // Falls through: the same tap starts the next run
    }
    if (state.mode === "paused") {
      // Resuming counts as a press, so holding grabs the next lantern right away
      state.mode = "playing";
      lastTimestamp = performance.now();
    } else if (state.mode === "ready") {
      startRun();
    } else if (state.mode === "playing" && state.gecko.attachedId === null &&
               state.targetLanternId === null && !state.introJump) {
      state.blepTime = CONFIG.blepTime; // Nothing in reach: show a missed flick
      SFX.blep();
    }
    state.autoHold = false;
    state.inputHeld = true;
  }

  function handleInputUp(e) {
    if (e && e.cancelable) e.preventDefault();
    state.inputHeld = false;
    state.autoHold = false;
  }

  // Anywhere on screen (canvas or overlay screens) counts as game input;
  // only the primary button, so right-click doesn't swing
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button === 0) handleInputDown(e);
    },
    { passive: false }
  );
  window.addEventListener("pointerup", handleInputUp, { passive: false });
  window.addEventListener("pointercancel", handleInputUp, { passive: false });
  window.addEventListener("contextmenu", (e) => e.preventDefault());

  const SWING_KEYS = ["Space", "ArrowUp", "Enter"];

  window.addEventListener("keydown", (e) => {
    // Let a focused HUD button (Pause / Sound) handle its own activation
    const onHudButton = e.target.closest && e.target.closest(".hud button");
    if (onHudButton && (e.code === "Space" || e.code === "Enter")) return;

    if (SWING_KEYS.includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) handleInputDown(e);
    } else if (e.code === "KeyP" || e.code === "Escape") {
      if (state.mode === "paused") {
        handleInputDown();
        handleInputUp();
      } else {
        pauseGame();
      }
    }
  });
  window.addEventListener("keyup", (e) => {
    if (SWING_KEYS.includes(e.code)) {
      e.preventDefault();
      handleInputUp(e);
    }
  });

  // Screen buttons: pointer taps already reach handleInputDown by bubbling,
  // so only keyboard activation (Enter, detail === 0) needs handling here
  document.querySelectorAll(".screen .btn-primary").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (e.detail !== 0) return;
      handleInputDown();
      handleInputUp();
    });
  });

  // HUD buttons must not also count as a swing input
  for (const btn of [ui.pauseBtn, ui.soundBtn]) {
    btn.addEventListener("pointerdown", (e) => e.stopPropagation());
  }
  ui.pauseBtn.addEventListener("click", () => pauseGame());
  ui.soundBtn.addEventListener("click", () => {
    initAudio();
    setMuted(!state.muted);
  });

  function pauseGame() {
    if (state.mode === "playing") {
      state.mode = "paused";
      state.inputHeld = false;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseGame();
  });
  window.addEventListener("blur", pauseGame);
  window.addEventListener("resize", resizeCanvas);

  /* ======================================================================
   * 7. FIXED-TIMESTEP LOOP (60 fps physics)
   * ====================================================================== */
  let lastTimestamp = 0;
  let accumulator = 0;

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const frameDt = Math.min((timestamp - lastTimestamp) / 1000, CONFIG.maxFrameDt);
    lastTimestamp = timestamp;

    if (state.mode === "playing") {
      accumulator += frameDt;
      while (accumulator >= CONFIG.fixedDt) {
        stepPhysics(CONFIG.fixedDt);
        accumulator -= CONFIG.fixedDt;
      }
    } else if (state.mode === "ready") {
      state.time += frameDt; // Keep idle animations alive on the start screen
    } else if (state.mode === "gameover") {
      updateEffects(frameDt); // Let the soup splash finish
    }

    render();
    syncUI();
    requestAnimationFrame(loop);
  }

  // Boot
  initBackground();
  state.bestScore = loadBest();
  state.muted = loadMuted();
  resizeCanvas();
  resetGame();
  requestAnimationFrame(loop);
})();
