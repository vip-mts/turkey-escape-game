// Gobble Dash — Thanksgiving Escape
// world.js — the world the turkey runs through: obstacles to dodge, food to
// grab, haystacks to hide in, and the three stages from farmyard to kitchen.
// It spawns things ahead of the turkey, moves them left at the world speed,
// and tells the game what the turkey touched. All art is drawn here too,
// with plain canvas shapes — no image files anywhere in the game.

import { GROUND_Y, STAGES, PALETTE } from './config.js';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// One obstacle. kind decides its shape, its hitbox and how to beat it:
// fence / haybale / pumpkin — jump it. branch — slide under it.
// knife — time the jump between swings. oven — jump it, it burns on touch.
function makeObstacle(kind, x) {
  const base = { kind, x, passed: false, wobble: rand(0, Math.PI * 2) };
  switch (kind) {
    case 'fence':
      return { ...base, y: GROUND_Y - 52, w: 46, h: 52, hint: 'JUMP!' };
    case 'haybale':
      return { ...base, y: GROUND_Y - 46, w: 56, h: 46, hint: 'JUMP!' };
    case 'pumpkin':
      return { ...base, y: GROUND_Y - 40, w: 44, h: 40, hint: 'JUMP!' };
    case 'branch':
      return { ...base, y: GROUND_Y - 96, w: 58, h: 34, hint: 'SLIDE!' };
    case 'knife':
      return { ...base, y: GROUND_Y - 150, w: 30, h: 150, hint: 'TIME IT!' };
    case 'oven':
      return { ...base, y: GROUND_Y - 78, w: 74, h: 78, hint: 'JUMP!' };
    default:
      return { ...base, y: GROUND_Y - 52, w: 46, h: 52, hint: 'JUMP!' };
  }
}

function makePickup(kind, x, y) {
  return { kind, x, y, w: 30, h: 30, taken: false, bob: rand(0, Math.PI * 2) };
}

export function createWorld() {
  const world = {
    obstacles: [],
    pickups: [],
    haystacks: [],
    clouds: [],
    spawnTimer: 1.0,
    distance: 0, // meters run so far
    stageIndex: 0,
    groundOffset: 0, // scrolls the ground texture
    time: 0,
  };

  for (let i = 0; i < 5; i++) {
    world.clouds.push({ x: rand(0, 960), y: rand(30, 130), s: rand(0.6, 1.3), v: rand(6, 16) });
  }

  function stage() {
    return STAGES[world.stageIndex];
  }

  function updateStage() {
    for (let i = 0; i < STAGES.length; i++) {
      if (world.distance >= STAGES[i].from && world.distance < STAGES[i].to) {
        if (i !== world.stageIndex) {
          world.stageIndex = i;
          return STAGES[i]; // the game announces a new stage
        }
        break;
      }
    }
    return null;
  }

  function spawnPattern() {
    const st = stage();
    const kind = pick(st.kinds);
    const x = 1000;
    world.obstacles.push(makeObstacle(kind, x));
    // A haystack to hide in shows up now and then, always alone.
    if (Math.random() < 0.22) {
      world.haystacks.push({ x: x + rand(180, 320), y: GROUND_Y - 64, w: 78, h: 64 });
    }
    // Corn trails arc over low obstacles; a feather floats high sometimes.
    if (kind === 'fence' || kind === 'haybale' || kind === 'pumpkin') {
      for (let i = 0; i < 3; i++) {
        world.pickups.push(makePickup('corn', x + 8 + i * 26, GROUND_Y - 120 - Math.abs(i - 1) * 26));
      }
    } else if (Math.random() < 0.3) {
      world.pickups.push(makePickup('corn', x + rand(-40, 60), GROUND_Y - rand(90, 170)));
    }
    if (Math.random() < 0.12) {
      world.pickups.push(makePickup('feather', x + rand(0, 120), GROUND_Y - rand(150, 210)));
    }
    if (Math.random() < 0.08) {
      world.pickups.push(makePickup('pie', x + rand(0, 120), GROUND_Y - rand(90, 150)));
    }
  }

  function update(dt, speed) {
    world.time += dt;
    world.groundOffset = (world.groundOffset + speed * dt) % 48;
    world.distance += speed * dt * 0.055;

    const st = stage();
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnPattern();
      world.spawnTimer = rand(st.spawnEvery[0], st.spawnEvery[1]);
    }

    const dx = speed * dt;
    for (const o of world.obstacles) o.x -= dx;
    for (const p of world.pickups) {
      p.x -= dx;
      p.bob += dt * 4;
    }
    for (const h of world.haystacks) h.x -= dx;
    for (const c of world.clouds) {
      c.x -= c.v * dt;
      if (c.x < -120) {
        c.x = 1000;
        c.y = rand(30, 130);
      }
    }
    world.obstacles = world.obstacles.filter((o) => o.x > -120);
    world.pickups = world.pickups.filter((p) => p.x > -60 && !p.taken);
    world.haystacks = world.haystacks.filter((h) => h.x > -120);
  }

  function reset() {
    world.obstacles = [];
    world.pickups = [];
    world.haystacks = [];
    world.spawnTimer = 1.1;
    world.distance = 0;
    world.stageIndex = 0;
    world.time = 0;
  }

  // --- hitboxes ------------------------------------------------------------
  // Knives swing: their blade sweeps an arc, so the hitbox moves with it.
  function obstacleHitbox(o) {
    if (o.kind === 'knife') {
      const swing = Math.sin(world.time * 3.2 + o.wobble) * 0.9;
      const tipX = o.x + Math.sin(swing) * 120;
      const tipY = o.y + 150 - Math.cos(swing) * 120;
      return {
        x: Math.min(o.x, tipX) - 8,
        y: Math.min(o.y, tipY) - 8,
        w: Math.abs(tipX - o.x) + 16,
        h: Math.abs(tipY - o.y) + 16,
      };
    }
    if (o.kind === 'branch') {
      return { x: o.x + 4, y: o.y + 10, w: o.w - 8, h: o.h - 12 };
    }
    return { x: o.x + 6, y: o.y + 6, w: o.w - 12, h: o.h - 6 };
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // --- drawing -------------------------------------------------------------
  function drawBackground(ctx, stageDef) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stageDef.sky[0]);
    sky.addColorStop(0.6, stageDef.sky[1]);
    sky.addColorStop(1, stageDef.sky[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, GROUND_Y);
    // Sun.
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(830, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 242, 176, 0.35)';
    ctx.beginPath();
    ctx.arc(830, 74, 52, 0, Math.PI * 2);
    ctx.fill();
    // Clouds.
    ctx.fillStyle = 'rgba(255, 248, 230, 0.9)';
    for (const c of world.clouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 46 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 30 * c.s, c.y + 6, 32 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant hills and a barn silhouette on the horizon.
    ctx.fillStyle = 'rgba(122, 74, 33, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(240, GROUND_Y - 90, 480, GROUND_Y - 20);
    ctx.quadraticCurveTo(720, GROUND_Y - 100, 960, GROUND_Y - 30);
    ctx.lineTo(960, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Ground.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, GROUND_Y, 960, 540 - GROUND_Y);
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, GROUND_Y, 960, 10);
    ctx.fillStyle = PALETTE.grass;
    for (let x = -world.groundOffset; x < 960; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x + 8, GROUND_Y - 12);
      ctx.lineTo(x + 16, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawHaystack(ctx, h) {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(h.x, h.y + h.h);
    ctx.quadraticCurveTo(h.x + h.w / 2, h.y - 18, h.x + h.w, h.y + h.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b98f2e';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(h.x + (h.w * i) / 4, h.y + h.h - 6);
      ctx.quadraticCurveTo(h.x + (h.w * i) / 4 - 6, h.y + h.h / 2, h.x + (h.w * i) / 4, h.y + 8);
      ctx.stroke();
    }
  }

  function drawObstacle(ctx, o) {
    switch (o.kind) {
      case 'fence': {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(o.x, o.y + 8, 6, o.h - 8);
        ctx.fillRect(o.x + o.w - 6, o.y + 8, 6, o.h - 8);
        ctx.fillStyle = '#a06a35';
        ctx.fillRect(o.x - 4, o.y + 12, o.w + 8, 8);
        ctx.fillRect(o.x - 4, o.y + 30, o.w + 8, 8);
        break;
      }
      case 'haybale': {
        ctx.fillStyle = PALETTE.hay;
        ctx.beginPath();
        ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b98f2e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 15, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'pumpkin': {
        const cx = o.x + o.w / 2;
        const cy = o.y + o.h / 2;
        ctx.fillStyle = PALETTE.pumpkin;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 22, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c25e14';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx - 8, cy, 8, 18, 0, 0, Math.PI);
        ctx.ellipse(cx + 8, cy, 8, 18, 0, 0, Math.PI);
        ctx.stroke();
        ctx.fillStyle = '#4a7a2a';
        ctx.fillRect(cx - 3, cy - 24, 6, 10);
        // Grumpy face: this pumpkin is in the way on purpose.
        ctx.fillStyle = '#3a1c05';
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy - 6);
        ctx.lineTo(cx - 4, cy - 2);
        ctx.lineTo(cx - 12, cy + 2);
        ctx.closePath();
        ctx.moveTo(cx + 12, cy - 6);
        ctx.lineTo(cx + 4, cy - 2);
        ctx.lineTo(cx + 12, cy + 2);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'branch': {
        ctx.strokeStyle = '#6e4520';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(o.x - 6, o.y + 26);
        ctx.lineTo(o.x + o.w + 6, o.y + 10);
        ctx.stroke();
        ctx.fillStyle = '#c25e14';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.ellipse(o.x + 8 + i * 14, o.y + 8 + (i % 2) * 8, 9, 6, 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'knife': {
        const swing = Math.sin(world.time * 3.2 + o.wobble) * 0.9;
        const px = o.x + 15;
        const py = o.y;
        const tipX = px + Math.sin(swing) * 120;
        const tipY = py + 150 - Math.cos(swing) * 120;
        // Rope from above.
        ctx.strokeStyle = '#5b3a1e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, o.y - 20);
        ctx.lineTo(px, py);
        ctx.stroke();
        // Blade.
        ctx.strokeStyle = PALETTE.knifeBlade;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
        // Handle.
        ctx.fillStyle = PALETTE.knifeHandle;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'oven': {
        ctx.fillStyle = PALETTE.ovenBody;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = '#2c2c33';
        ctx.fillRect(o.x + 8, o.y + 12, o.w - 16, 30);
        const flicker = 0.6 + Math.sin(world.time * 9 + o.wobble) * 0.25;
        ctx.fillStyle = PALETTE.ovenGlow;
        ctx.globalAlpha = flicker;
        ctx.beginPath();
        ctx.moveTo(o.x + 16, o.y + 38);
        ctx.quadraticCurveTo(o.x + 22, o.y + 18, o.x + 30, o.y + 38);
        ctx.quadraticCurveTo(o.x + 40, o.y + 20, o.x + 48, o.y + 38);
        ctx.quadraticCurveTo(o.x + 56, o.y + 22, o.x + 60, o.y + 38);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#cfd6dd';
        ctx.fillRect(o.x + 10, o.y + 52, o.w - 20, 6);
        break;
      }
      default:
        break;
    }
  }

  function drawPickup(ctx, p) {
    const bobY = Math.sin(p.bob) * 4;
    const x = p.x + 15;
    const y = p.y + 15 + bobY;
    if (p.kind === 'corn') {
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(x, y, 11, 15, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 8);
      ctx.lineTo(x + 6, y + 8);
      ctx.moveTo(x + 6, y - 8);
      ctx.lineTo(x - 6, y + 8);
      ctx.stroke();
      ctx.fillStyle = '#4a7a2a';
      ctx.beginPath();
      ctx.ellipse(x, y - 16, 7, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'feather') {
      ctx.fillStyle = PALETTE.featherGold;
      ctx.beginPath();
      ctx.ellipse(x, y, 8, 16, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b98f2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 14);
      ctx.lineTo(x + 4, y - 14);
      ctx.stroke();
    } else {
      // Pumpkin pie slice.
      ctx.fillStyle = PALETTE.pie;
      ctx.beginPath();
      ctx.moveTo(x - 12, y + 8);
      ctx.lineTo(x + 12, y + 8);
      ctx.lineTo(x, y - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f5c542';
      ctx.fillRect(x - 12, y + 8, 24, 4);
    }
  }

  function drawHint(ctx, o) {
    if (o.x < 300 || o.x > 900) return;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(o.hint, o.x + o.w / 2, o.y - 12);
    ctx.restore();
  }

  return {
    world,
    stage,
    updateStage,
    update,
    reset,
    obstacleHitbox,
    boxesOverlap,
    drawBackground,
    drawHaystack,
    drawObstacle,
    drawPickup,
    drawHint,
  };
}
