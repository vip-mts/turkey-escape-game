// Gobble Dash — Thanksgiving Escape
// game.js — the game itself: the state machine (title → playing → caught /
// escaped), the loop, collisions, scoring and the farmer pressure. It owns
// the turkey, the farmer and the world, and asks each to update and draw.
// Nothing in here draws a sprite; that is the other files' job.

import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  BASE_SPEED,
  MAX_SPEED,
  SPEED_RAMP_METERS,
  ESCAPE_DISTANCE,
  START_LIVES,
  CORN_SCORE,
  FEATHER_SCORE,
  PIE_SCORE,
  HIDE_FARMER_PUSHBACK,
  CORN_FARMER_PUSHBACK,
  DASH_COOLDOWN,
  FARMER_START_GAP,
  FARMER_STUMBLE_CATCHUP,
  FARMER_IDLE_DRIFT,
  FARMER_DANGER_GAP,
} from './config.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createWorld } from './world.js';
import { drawHud, drawTitle, drawEnd, drawStageToast, drawPaused } from './render.js';
import * as sfx from './audio.js';

export function createGame(canvas, input) {
  const ctx = canvas.getContext('2d');
  const turkeyApi = createTurkey();
  const farmerApi = createFarmer();
  const worldApi = createWorld();
  const T = turkeyApi.turkey;
  const F = farmerApi.farmer;
  const W = worldApi.world;

  const game = {
    state: 'title', // 'title' | 'playing' | 'caught' | 'escaped'
    score: 0,
    lives: START_LIVES,
    corn: 0,
    best: 0,
    paused: false,
    stageToast: '',
    stageToastTimer: 0,
    alarmCooldown: 0,
    hideHold: 0, // seconds the turkey has been hiding
    endResult: null,
    shake: 0,
    time: 0,
  };

  function speed() {
    const ramp = Math.min(1, W.distance / SPEED_RAMP_METERS);
    return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * ramp + turkeyApi.dashBonus();
  }

  function startRun() {
    turkeyApi.reset();
    farmerApi.reset(FARMER_START_GAP);
    worldApi.reset();
    game.score = 0;
    game.lives = START_LIVES;
    game.corn = 0;
    game.state = 'playing';
    game.stageToast = 'The Farmyard — RUN!';
    game.stageToastTimer = 2.2;
    game.endResult = null;
    game.shake = 0;
    sfx.playGobble();
  }

  function endRun(result) {
    game.state = result;
    game.endResult = {
      result,
      score: game.score,
      distance: W.distance,
      corn: game.corn,
    };
    if (game.score > game.best) game.best = game.score;
    if (result === 'escaped') sfx.playEscaped();
    else sfx.playCaught();
  }

  function stumble() {
    game.lives -= 1;
    farmerApi.stumbleCatchup(FARMER_STUMBLE_CATCHUP);
    game.shake = 0.5;
    sfx.playHit();
    if (game.lives <= 0) {
      endRun('caught');
    }
  }

  // --- per-frame update ----------------------------------------------------
  function update(dt) {
    game.time += dt;
    if (game.alarmCooldown > 0) game.alarmCooldown -= dt;
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);

    if (game.state === 'title') {
      if (input.jumpRequested() || input.restartRequested()) {
        sfx.unlockAudio();
        sfx.playClick();
        startRun();
      }
      return;
    }

    if (game.state === 'caught' || game.state === 'escaped') {
      if (input.restartRequested() || input.consumePointerJump()) {
        sfx.playClick();
        input.clearPresses();
        startRun();
      }
      return;
    }

    // Playing.
    if (input.muteRequested()) {
      const m = sfx.toggleMute();
      void m;
    }
    if (input.consumePressed('KeyP')) {
      game.paused = !game.paused;
      input.clearPresses();
      return;
    }
    if (game.paused) return;

    const spd = speed();
    const newStage = worldApi.updateStage();
    if (newStage) {
      game.stageToast = `${newStage.name} — it gets harder!`;
      game.stageToastTimer = 2.2;
      sfx.playGobble();
    }
    if (game.stageToastTimer > 0) game.stageToastTimer -= dt;

    // Player actions.
    if (input.jumpRequested()) {
      const jump = turkeyApi.startJump();
      if (jump === 'jump') sfx.playJump();
      else if (jump === 'double') sfx.playDoubleJump();
    }
    if (input.slideHeld() && !T.sliding) {
      if (turkeyApi.startSlide()) sfx.playSlide();
    }
    if (input.dashRequested()) {
      if (turkeyApi.startDash()) sfx.playDash();
    }

    // Hiding: only works while overlapping a haystack, and only while the
    // player holds still (no jump). The farmer searches, then gives up some
    // ground when the turkey pops back out.
    const hay = W.haystacks.find(
      (h) => T.x + T.w > h.x + 6 && T.x < h.x + h.w - 6,
    );
    if (input.hideRequested() && hay && T.grounded) {
      if (turkeyApi.startHide()) {
        T.hidden = true;
        game.hideHold = 0;
        sfx.playSlide();
      }
    }
    if (T.hidden) {
      game.hideHold += dt;
      if (input.jumpRequested() || game.hideHold > 2.5) {
        T.hidden = false;
        T.hiding = false;
        farmerApi.loseGround(HIDE_FARMER_PUSHBACK);
        farmerApi.shout();
        sfx.playGobble();
      }
    }

    turkeyApi.update(dt, spd);
    farmerApi.update(dt, FARMER_IDLE_DRIFT + worldApi.stage().farmerDrift * 0.4, T.hidden);
    worldApi.update(dt, spd);

    // The farmer's alarm when he is close.
    if (F.gap <= FARMER_DANGER_GAP && game.alarmCooldown <= 0) {
      sfx.playAlarm();
      game.alarmCooldown = 1.4;
    }

    // Collisions with obstacles.
    const tb = turkeyApi.hitbox();
    for (const o of W.obstacles) {
      if (o.passed) continue;
      if (o.x + o.w < T.x) {
        o.passed = true;
        game.score += 5; // cleared it: small reward for every dodge
        continue;
      }
      if (T.hidden) continue;
      if (worldApi.boxesOverlap(tb, worldApi.obstacleHitbox(o))) {
        o.passed = true;
        stumble();
        if (game.state !== 'playing') return;
      }
    }

    // Pickups.
    for (const p of W.pickups) {
      if (p.taken) continue;
      const pb = { x: p.x, y: p.y, w: p.w, h: p.h };
      if (worldApi.boxesOverlap(tb, pb)) {
        p.taken = true;
        if (p.kind === 'corn') {
          game.score += CORN_SCORE;
          game.corn += 1;
          farmerApi.loseGround(CORN_FARMER_PUSHBACK);
          sfx.playCorn();
        } else if (p.kind === 'feather') {
          game.score += FEATHER_SCORE;
          farmerApi.loseGround(CORN_FARMER_PUSHBACK * 2);
          sfx.playFeather();
        } else {
          game.score += PIE_SCORE;
          game.lives = Math.min(3, game.lives + 1);
          sfx.playPie();
        }
      }
    }

    // Caught or escaped?
    if (farmerApi.isCaught()) {
      endRun('caught');
      return;
    }
    if (W.distance >= ESCAPE_DISTANCE) {
      endRun('escaped');
    }
  }

  // --- drawing -------------------------------------------------------------
  function draw() {
    ctx.save();
    if (game.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 8 * game.shake, (Math.random() - 0.5) * 8 * game.shake);
    }
    const stageDef = worldApi.stage();
    worldApi.drawBackground(ctx, stageDef);

    for (const h of W.haystacks) worldApi.drawHaystack(ctx, h);
    for (const o of W.obstacles) {
      worldApi.drawObstacle(ctx, o);
      if (game.state === 'playing') worldApi.drawHint(ctx, o);
    }
    for (const p of W.pickups) worldApi.drawPickup(ctx, p);

    farmerApi.draw(ctx, GROUND_Y);
    turkeyApi.draw(ctx);

    if (game.state === 'playing') {
      drawHud(ctx, {
        score: game.score,
        distance: W.distance,
        lives: game.lives,
        dashFrac: T.dashCooldown > 0 ? 1 - T.dashCooldown / DASH_COOLDOWN : 1,
        farmerGap: F.gap,
        stageName: stageDef.name,
        muted: sfx.isMuted(),
      });
      drawStageToast(ctx, game.stageToast, Math.min(1, game.stageToastTimer));
      if (game.paused) drawPaused(ctx);
    } else if (game.state === 'title') {
      drawTitle(ctx, game.best);
    } else {
      drawEnd(ctx, game.endResult);
    }
    ctx.restore();
  }

  // --- main loop -----------------------------------------------------------
  let last = 0;
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    requestAnimationFrame(frame);
  }

  // Exposed for screenshots and tests: lets a harness set the state.
  function debug() {
    return { game, turkey: T, farmer: F, world: W, startRun, endRun };
  }

  return { game, start, update, draw, startRun, endRun, debug };
}
