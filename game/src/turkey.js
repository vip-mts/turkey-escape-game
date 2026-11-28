// Gobble Dash — Thanksgiving Escape
// turkey.js — the player: Tom the turkey. Owns his physics (run, jump,
// double jump, slide, dash, hide) and his drawing. The game loop asks him
// to update and draw; it never touches his velocity directly.

import {
  GRAVITY,
  JUMP_VELOCITY,
  DOUBLE_JUMP_VELOCITY,
  SLIDE_TIME,
  DASH_TIME,
  DASH_COOLDOWN,
  DASH_SPEED_BONUS,
  GROUND_Y,
  PALETTE,
} from './config.js';

const RUN_X = 190; // the turkey's fixed x on screen; the world scrolls past
const BODY_W = 64;
const BODY_H = 58;
const SLIDE_H = 34;

export function createTurkey() {
  const turkey = {
    x: RUN_X,
    y: GROUND_Y - BODY_H,
    vy: 0,
    w: BODY_W,
    h: BODY_H,
    grounded: true,
    jumpsUsed: 0,
    sliding: false,
    slideTimer: 0,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    hiding: false,
    hidden: false, // fully hidden inside a haystack
    runPhase: 0, // leg swing phase, drives the running animation
    squish: 0, // landing squash, decays to 0
    blink: 0,
  };

  function startJump() {
    if (turkey.grounded) {
      turkey.vy = JUMP_VELOCITY;
      turkey.grounded = false;
      turkey.jumpsUsed = 1;
      return 'jump';
    }
    if (turkey.jumpsUsed < 2) {
      turkey.vy = DOUBLE_JUMP_VELOCITY;
      turkey.jumpsUsed = 2;
      return 'double';
    }
    return null;
  }

  function startSlide() {
    if (!turkey.grounded || turkey.sliding) return false;
    turkey.sliding = true;
    turkey.slideTimer = SLIDE_TIME;
    turkey.h = SLIDE_H;
    turkey.y = GROUND_Y - SLIDE_H;
    return true;
  }

  function startDash() {
    if (turkey.dashCooldown > 0 || turkey.dashing) return false;
    turkey.dashing = true;
    turkey.dashTimer = DASH_TIME;
    turkey.dashCooldown = DASH_COOLDOWN;
    return true;
  }

  function startHide() {
    if (!turkey.grounded || turkey.hiding) return false;
    turkey.hiding = true;
    return true;
  }

  function update(dt, speed) {
    turkey.runPhase += dt * (speed / 28);
    if (turkey.squish > 0) turkey.squish = Math.max(0, turkey.squish - dt * 4);
    if (turkey.blink > 0) turkey.blink -= dt;
    if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;

    if (turkey.dashing) {
      turkey.dashTimer -= dt;
      if (turkey.dashTimer <= 0) turkey.dashing = false;
    }
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) {
        turkey.sliding = false;
        turkey.h = BODY_H;
        turkey.y = GROUND_Y - BODY_H;
      }
    }

    if (!turkey.grounded) {
      turkey.vy += GRAVITY * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= GROUND_Y - turkey.h) {
        turkey.y = GROUND_Y - turkey.h;
        turkey.vy = 0;
        turkey.grounded = true;
        turkey.jumpsUsed = 0;
        turkey.squish = 1;
      }
    }
  }

  // The collision box: smaller than the drawing, so near-misses feel fair.
  function hitbox() {
    const shrink = turkey.sliding ? 6 : 10;
    return {
      x: turkey.x + shrink,
      y: turkey.y + 8,
      w: turkey.w - shrink * 2,
      h: turkey.h - 10,
    };
  }

  function dashBonus() {
    return turkey.dashing ? DASH_SPEED_BONUS : 0;
  }

  function reset() {
    turkey.y = GROUND_Y - BODY_H;
    turkey.vy = 0;
    turkey.h = BODY_H;
    turkey.grounded = true;
    turkey.jumpsUsed = 0;
    turkey.sliding = false;
    turkey.dashing = false;
    turkey.dashCooldown = 0;
    turkey.hiding = false;
    turkey.hidden = false;
    turkey.squish = 0;
  }

  // --- drawing -------------------------------------------------------------
  function draw(ctx) {
    if (turkey.hidden) return; // tucked inside the haystack, invisible
    const squash = 1 - turkey.squish * 0.12;
    const stretch = 1 + turkey.squish * 0.1;
    ctx.save();
    ctx.translate(turkey.x + turkey.w / 2, turkey.y + turkey.h);
    ctx.scale(stretch, squash);
    ctx.translate(-turkey.w / 2, -turkey.h);

    if (turkey.sliding) {
      drawSliding(ctx);
    } else {
      drawRunning(ctx);
    }
    ctx.restore();

    if (turkey.dashing) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ffd94d';
      for (let i = 1; i <= 3; i++) {
        ctx.fillRect(turkey.x - i * 22, turkey.y + 12 + i * 6, 26, 8);
      }
      ctx.restore();
    }
  }

  function drawRunning(ctx) {
    const legSwing = turkey.grounded ? Math.sin(turkey.runPhase) * 10 : 6;
    const bob = turkey.grounded ? Math.abs(Math.sin(turkey.runPhase)) * -3 : 0;

    // Tail feathers fanned behind.
    ctx.fillStyle = PALETTE.turkeyTail;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(16, 26 + bob);
      ctx.rotate(i * 0.38);
      ctx.beginPath();
      ctx.ellipse(-8, -26, 7, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(34, 32 + bob, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(30, 34 + bob, 14, 11, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#e8a020';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(28, 52 + bob);
    ctx.lineTo(28 + legSwing, 58);
    ctx.moveTo(42, 52 + bob);
    ctx.lineTo(42 - legSwing, 58);
    ctx.stroke();
    // Neck and head.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(56, 14 + bob, 10, 13, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(63, 10 + bob);
    ctx.lineTo(74, 14 + bob);
    ctx.lineTo(63, 18 + bob);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(60, 22 + bob, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye (blinks now and then).
    ctx.fillStyle = '#1c1210';
    if (turkey.blink > 0) {
      ctx.fillRect(55, 10 + bob, 6, 1.5);
    } else {
      ctx.beginPath();
      ctx.arc(58, 11 + bob, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSliding(ctx) {
    // Low and long: beak first, tail up behind.
    ctx.fillStyle = PALETTE.turkeyTail;
    ctx.beginPath();
    ctx.ellipse(8, 12, 12, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(32, 20, 28, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(58, 16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(64, 13);
    ctx.lineTo(74, 16);
    ctx.lineTo(64, 19);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(59, 13, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    turkey,
    startJump,
    startSlide,
    startDash,
    startHide,
    update,
    hitbox,
    dashBonus,
    reset,
    draw,
  };
}
