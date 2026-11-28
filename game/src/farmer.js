// Gobble Dash — Thanksgiving Escape
// farmer.js — the farmer. He chases from the left edge, and the gap between
// him and the turkey is the game's real timer: stumble and he gains, gather
// corn or hide in hay and he loses ground. He has three moods: CHASE (he
// runs at you), SEARCH (he lost you in the hay and looks around, confused)
// and CORNER (he is close enough that the screen shakes and the alarm
// sounds). He never teleports and never stops: the pressure is always on.

import { FARMER_DANGER_GAP, PALETTE } from './config.js';

const FARMER_W = 62;
const FARMER_H = 96;

export function createFarmer() {
  const farmer = {
    gap: 55, // meters behind the turkey
    mood: 'chase', // 'chase' | 'search' | 'corner'
    searchTimer: 0,
    walkPhase: 0,
    shoutTimer: 0,
  };

  // Called every frame with the current stage drift and whether the turkey
  // is hidden. Returns nothing; the gap is the farmer's whole state.
  function update(dt, drift, turkeyHidden) {
    farmer.walkPhase += dt * 9;
    if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;

    if (turkeyHidden) {
      // He lost the scent: he stops, scratches his head, looks around.
      farmer.mood = 'search';
      farmer.searchTimer += dt;
      return;
    }
    if (farmer.searchTimer > 0) {
      farmer.searchTimer = 0;
      farmer.mood = 'chase';
    }
    farmer.gap -= drift * dt;
    farmer.mood = farmer.gap <= FARMER_DANGER_GAP ? 'corner' : 'chase';
  }

  function stumbleCatchup(meters) {
    farmer.gap = Math.max(0, farmer.gap - meters);
  }

  function loseGround(meters) {
    farmer.gap += meters;
  }

  function isCaught() {
    return farmer.gap <= 0;
  }

  function shout() {
    farmer.shoutTimer = 0.9;
  }

  function reset(startGap) {
    farmer.gap = startGap;
    farmer.mood = 'chase';
    farmer.searchTimer = 0;
    farmer.shoutTimer = 0;
  }

  // --- drawing -------------------------------------------------------------
  // He runs at the left edge, half in frame, so the player always feels him.
  function draw(ctx, groundY) {
    const bob = Math.abs(Math.sin(farmer.walkPhase)) * -4;
    const x = 6;
    const y = groundY - FARMER_H + bob;
    const legSwing = Math.sin(farmer.walkPhase) * 12;

    // Legs (overalls).
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 58);
    ctx.lineTo(x + 24 + legSwing, y + FARMER_H - 4);
    ctx.moveTo(x + 40, y + 58);
    ctx.lineTo(x + 40 - legSwing, y + FARMER_H - 4);
    ctx.stroke();
    // Body: red shirt, overall straps.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(x + 12, y + 30, 42, 32);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(x + 18, y + 30, 7, 26);
    ctx.fillRect(x + 42, y + 30, 7, 26);
    // Arms pumping; one hand holds the pitchfork.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 36);
    ctx.lineTo(x + 2, y + 52 - legSwing * 0.5);
    ctx.moveTo(x + 52, y + 36);
    ctx.lineTo(x + 60, y + 20 + legSwing * 0.4);
    ctx.stroke();
    // Pitchfork.
    ctx.strokeStyle = '#8a8f96';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 22);
    ctx.lineTo(x + 68, y - 16);
    ctx.moveTo(x + 62, y - 12);
    ctx.lineTo(x + 66, y - 22);
    ctx.moveTo(x + 70, y - 14);
    ctx.lineTo(x + 74, y - 24);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(x + 34, y + 18, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(x + 34, y + 8, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 22, y - 6, 24, 12);
    // Angry eyes and moustache.
    ctx.fillStyle = '#1c1210';
    ctx.fillRect(x + 27, y + 14, 4, 3);
    ctx.fillRect(x + 38, y + 14, 4, 3);
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(x + 28, y + 24, 13, 4);
    // Shout bubble when he spots the turkey after a hide.
    if (farmer.shoutTimer > 0) {
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#5b3a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x + 66, y - 34, 92, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5b3a1e';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('THERE YOU ARE!', x + 73, y - 18);
    }
  }

  return {
    farmer,
    update,
    stumbleCatchup,
    loseGround,
    isCaught,
    shout,
    reset,
    draw,
  };
}
