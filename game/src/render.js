// Gobble Dash — Thanksgiving Escape
// render.js — everything drawn on top of the world: the HUD (score, distance,
// lives, dash meter, farmer alarm, stage banner) and the full screens
// (title, caught, escaped). Canvas text only, system font, no web fonts.

import { CANVAS_W, CANVAS_H, GROUND_Y, PALETTE, ESCAPE_DISTANCE } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hudBg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

export function drawHud(ctx, state) {
  const { score, distance, lives, dashFrac, farmerGap, stageName, muted } = state;
  ctx.textBaseline = 'middle';

  // Top-left: score and distance.
  panel(ctx, 14, 12, 250, 64);
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`SCORE ${score}`, 28, 34);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(distance)} m / ${ESCAPE_DISTANCE} m to the forest`, 28, 58);

  // Top-right: lives as hearts, dash meter, mute state.
  panel(ctx, CANVAS_W - 264, 12, 250, 64);
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px system-ui, sans-serif';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < lives ? '♥ ' : '♡ ';
  ctx.fillStyle = lives === 1 ? '#ff7b6b' : PALETTE.hudText;
  ctx.fillText(hearts.trim(), CANVAS_W - 28, 32);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(muted ? 'MUTED (M)' : 'DASH READY', CANVAS_W - 28, 58);
  ctx.fillStyle = dashFrac >= 1 ? '#ffd94d' : '#8a8f96';
  ctx.fillRect(CANVAS_W - 148, 66, 120 * Math.min(1, dashFrac), 5);

  // Stage banner, centre-top.
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(`— ${stageName} —`, CANVAS_W / 2, 30);

  // Farmer alarm: a red bar that grows as he closes in.
  const danger = farmerGap < 18;
  const barW = 220;
  const barX = (CANVAS_W - barW) / 2;
  const barY = CANVAS_H - 26;
  ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
  ctx.beginPath();
  ctx.roundRect(barX - 8, barY - 8, barW + 16, 24, 8);
  ctx.fill();
  const closeness = 1 - Math.max(0, Math.min(1, farmerGap / 55));
  ctx.fillStyle = danger ? '#ff4d3d' : '#e8a020';
  ctx.fillRect(barX, barY, barW * closeness, 8);
  ctx.fillStyle = danger ? '#ff8a7a' : PALETTE.hudText;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(
    danger ? '⚠ THE FARMER IS RIGHT BEHIND YOU!' : 'FARMER',
    CANVAS_W / 2,
    barY - 16,
  );
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(30, 14, 4, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('GOBBLE DASH', CANVAS_W / 2, 120);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('— Thanksgiving Escape —', CANVAS_W / 2, 164);

  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('Tom the turkey is on the menu tonight. Run for the forest!', CANVAS_W / 2, 210);
  ctx.fillText('Jump the fences, slide under branches, dash past the knives.', CANVAS_W / 2, 236);
  ctx.fillText('Hide in a haystack when the farmer gets too close.', CANVAS_W / 2, 262);

  panel(ctx, CANVAS_W / 2 - 260, 292, 520, 108);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('SPACE / CLICK — jump (twice for a double jump)', CANVAS_W / 2, 314);
  ctx.fillText('↓ — slide        SHIFT — dash        H — hide in hay', CANVAS_W / 2, 342);
  ctx.fillText('M — mute        R — restart', CANVAS_W / 2, 370);

  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('▶ PRESS SPACE OR CLICK TO RUN', CANVAS_W / 2, 436);
  if (best > 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(`Best escape so far: ${best} points`, CANVAS_W / 2, 470);
  }
}

export function drawEnd(ctx, result) {
  const escaped = result === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.5)' : 'rgba(60, 10, 5, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = escaped ? '#b8f5a0' : '#ff8a7a';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_W / 2, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(
    escaped
      ? 'Tom made it to the forest. No turkey dinner tonight!'
      : 'The farmer got Tom... but there is always next Thanksgiving.',
    CANVAS_W / 2,
    200,
  );

  panel(ctx, CANVAS_W / 2 - 200, 240, 400, 120);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`Score: ${result.score}`, CANVAS_W / 2, 272);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`Distance: ${Math.floor(result.distance)} m`, CANVAS_W / 2, 306);
  ctx.fillText(`Corn collected: ${result.corn}`, CANVAS_W / 2, 334);

  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', CANVAS_W / 2, 420);
}

export function drawStageToast(ctx, text, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(text, CANVAS_W / 2, 130);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(30, 14, 4, 0.5)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('PAUSED', CANVAS_W / 2, CANVAS_H / 2 - 10);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Press P to keep running', CANVAS_W / 2, CANVAS_H / 2 + 30);
}
