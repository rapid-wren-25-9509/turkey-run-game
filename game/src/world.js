// Core game logic: Turkey, Farmer, Ovens, Knives, Corn, Pie, Particles, and Progress.
import { CORN, FARMER, FIELD, KNIFE, LEVEL, LIVES, OVEN, PIE, PLAYER, POOL_SIZE, WIN_DISTANCE } from './config.js';

export const KIND_KNIFE = 0;
export const KIND_CORN = 1;
export const KIND_OVEN = 2;
export const KIND_PIE = 3;

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_PIE = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_JUMP = 32;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const player = {
    x: 240,
    y: FIELD.groundY - PLAYER.height,
    vy: 0,
    width: PLAYER.width,
    height: PLAYER.height,
    isGrounded: true,
    invulnerable: 0,
    boostTimer: 0,
    animFrame: 0,
  };

  const farmer = {
    x: 40,
    y: FIELD.groundY - FARMER.height,
    width: FARMER.width,
    height: FARMER.height,
    distance: FARMER.baseDistance,
    animFrame: 0,
    lungeTimer: 0,
  };

  const items = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    items.push({ active: false, kind: KIND_KNIFE, x: 0, y: 0, width: 0, height: 0, speed: 0, vx: 0, vy: 0 });
  }

  const particles = [];
  for (let i = 0; i < 48; i++) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, color: '#fff', size: 4 });
  }

  const state = {
    player,
    farmer,
    items,
    particles,
    score: 0,
    lives: LIVES,
    distance: 0,
    level: 1,
    elapsed: 0,
    knifeTimer: 0,
    ovenTimer: 0,
    cornTimer: 0,
    pieTimer: 0,
    screenShake: 0,
  };

  function spawnParticle(x, y, color, count = 5, speedScale = 1) {
    let spawned = 0;
    for (let i = 0; i < particles.length && spawned < count; i++) {
      const p = particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        const angle = random() * Math.PI * 2;
        const speed = (60 + random() * 140) * speedScale;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 40;
        p.life = 0.4 + random() * 0.4;
        p.maxLife = p.life;
        p.color = color;
        p.size = 3 + random() * 5;
        spawned++;
      }
    }
  }

  function reset() {
    player.x = 260;
    player.y = FIELD.groundY - PLAYER.height;
    player.vy = 0;
    player.isGrounded = true;
    player.invulnerable = 0;
    player.boostTimer = 0;

    farmer.x = 40;
    farmer.y = FIELD.groundY - FARMER.height;
    farmer.distance = FARMER.baseDistance;
    farmer.lungeTimer = 0;

    for (const item of items) item.active = false;
    for (const p of particles) p.active = false;

    state.score = 0;
    state.lives = LIVES;
    state.distance = 0;
    state.level = 1;
    state.elapsed = 0;
    state.knifeTimer = KNIFE.interval;
    state.ovenTimer = OVEN.interval * 0.6;
    state.cornTimer = CORN.interval * 0.5;
    state.pieTimer = PIE.interval;
    state.screenShake = 0;
  }

  function freeItem() {
    for (let index = 0; index < items.length; index += 1) if (!items[index].active) return items[index];
    return null;
  }

  function spawnKnife() {
    const item = freeItem();
    if (item === null) return;
    item.active = true;
    item.kind = KIND_KNIFE;
    item.width = KNIFE.minWidth + random() * (KNIFE.maxWidth - KNIFE.minWidth);
    item.height = KNIFE.height;
    item.x = 120 + random() * (FIELD.width - 220);
    item.y = -item.height;
    item.speed = KNIFE.speed + KNIFE.speedPerLevel * (state.level - 1);
    item.vx = (random() - 0.5) * 40;
  }

  function spawnOven() {
    const item = freeItem();
    if (item === null) return;
    item.active = true;
    item.kind = KIND_OVEN;
    item.width = OVEN.width;
    item.height = OVEN.height;
    item.x = FIELD.width + 10;
    item.y = FIELD.groundY - OVEN.height;
    item.speed = OVEN.speed + (state.level - 1) * 20;
    item.vx = -item.speed;
  }

  function spawnCorn() {
    const item = freeItem();
    if (item === null) return;
    item.active = true;
    item.kind = KIND_CORN;
    item.width = CORN.size;
    item.height = CORN.size;
    item.x = FIELD.width + 10;
    item.y = FIELD.groundY - 90 - random() * 190;
    item.speed = CORN.speed;
    item.vx = -item.speed;
  }

  function spawnPie() {
    const item = freeItem();
    if (item === null) return;
    item.active = true;
    item.kind = KIND_PIE;
    item.width = PIE.size;
    item.height = PIE.size;
    item.x = FIELD.width + 10;
    item.y = FIELD.groundY - 120 - random() * 140;
    item.speed = PIE.speed;
    item.vx = -item.speed;
  }

  function step(dt, direction, doJump, harmless, doDash = false) {
    let events = 0;
    state.elapsed += dt;
    state.level = Math.min(LEVEL.max, 1 + Math.floor(state.elapsed / LEVEL.seconds));

    if (state.screenShake > 0) {
      state.screenShake = Math.max(0, state.screenShake - dt * 5);
    }

    // Distance progression
    const currentSpeed = player.boostTimer > 0 ? 32 : (doDash && player.isGrounded ? 24 : 18);
    if (!harmless) {
      state.distance += currentSpeed * dt;
      if (state.distance >= WIN_DISTANCE) {
        state.distance = WIN_DISTANCE;
        events |= EVENT_ESCAPED;
      }
    }

    // Player jump, fast-fall & gravity
    if (doJump && player.isGrounded && !harmless) {
      player.vy = PLAYER.jumpVelocity;
      player.isGrounded = false;
      events |= EVENT_JUMP;
      spawnParticle(player.x + player.width / 2, player.y + player.height, '#d2691e', 6);
    }

    const gravityScale = (!player.isGrounded && doDash) ? 2.4 : 1.0;
    player.vy += PLAYER.gravity * gravityScale * dt;
    player.y += player.vy * dt;

    if (player.y >= FIELD.groundY - player.height) {
      player.y = FIELD.groundY - player.height;
      player.vy = 0;
      player.isGrounded = true;
    }

    // Player Horizontal movement
    const speedMult = player.boostTimer > 0 ? 1.4 : (doDash ? 1.25 : 1.0);
    const actualSpeed = PLAYER.speed * speedMult;
    player.x = Math.min(FIELD.width - player.width - 50, Math.max(140, player.x + direction * actualSpeed * dt));

    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);
    if (player.boostTimer > 0) player.boostTimer = Math.max(0, player.boostTimer - dt);

    // Farmer Chase logic
    if (!harmless) {
      if (player.invulnerable > 0) {
        farmer.distance -= FARMER.catchRate * dt;
      } else {
        farmer.distance = Math.min(FARMER.maxDistance, farmer.distance + FARMER.recoverRate * dt);
      }

      if (farmer.distance <= 0) {
        farmer.distance = 0;
        events |= EVENT_CAUGHT;
      }

      // Smoothly position farmer visually behind the turkey based on farmer.distance
      const maxGap = Math.max(40, player.x - 20);
      const gap = (farmer.distance / FARMER.maxDistance) * Math.min(360, maxGap);
      farmer.x = Math.max(16, player.x - gap - farmer.width + 10);
    }

    // Timers & Spawning
    state.knifeTimer -= dt;
    if (state.knifeTimer <= 0) {
      spawnKnife();
      state.knifeTimer = Math.max(KNIFE.minInterval, KNIFE.interval - state.level * 0.04);
    }

    state.ovenTimer -= dt;
    if (state.ovenTimer <= 0) {
      spawnOven();
      state.ovenTimer = Math.max(OVEN.minInterval, OVEN.interval - state.level * 0.12);
    }

    state.cornTimer -= dt;
    if (state.cornTimer <= 0) {
      spawnCorn();
      state.cornTimer = CORN.interval + random() * 0.8;
    }

    state.pieTimer -= dt;
    if (state.pieTimer <= 0) {
      spawnPie();
      state.pieTimer = PIE.interval + random() * 2.0;
    }

    // Update Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) p.active = false;
    }

    // Update Items & Collisions
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!item.active) continue;

      if (item.kind === KIND_KNIFE) {
        item.y += item.speed * dt;
        item.x += (item.vx || 0) * dt;
        if (item.y > FIELD.groundY) {
          item.active = false;
          if (!harmless) state.score += KNIFE.dodgePoints;
          continue;
        }
      } else {
        item.x += item.vx * dt;
        if (item.x < -item.width) {
          item.active = false;
          continue;
        }
      }

      if (harmless || !overlaps(item, player)) continue;

      if (item.kind === KIND_CORN) {
        item.active = false;
        state.score += CORN.points;
        farmer.distance = Math.min(FARMER.maxDistance, farmer.distance + CORN.distanceBoost);
        spawnParticle(item.x + item.width / 2, item.y + item.height / 2, '#f1c40f', 8);
        events |= EVENT_CORN;
      } else if (item.kind === KIND_PIE) {
        item.active = false;
        state.score += PIE.points;
        player.boostTimer = PIE.boostDuration;
        spawnParticle(item.x + item.width / 2, item.y + item.height / 2, '#e67e22', 12);
        events |= EVENT_PIE;
      } else if (player.invulnerable === 0) {
        item.active = false;
        state.lives -= 1;
        player.invulnerable = PLAYER.invulnerable;
        farmer.distance = Math.max(4, farmer.distance - 8);
        state.screenShake = 1.0;
        spawnParticle(player.x + player.width / 2, player.y + player.height / 2, '#e74c3c', 16);
        events |= EVENT_HIT;
        if (state.lives === 0) {
          events |= EVENT_CAUGHT;
          break;
        }
      }
    }

    return events;
  }

  reset();
  return { state, reset, step };
}
