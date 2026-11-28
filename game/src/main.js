// Gobble Dash — Thanksgiving Escape
// main.js — bootstrap. Finds the canvas, wires input to the game, and starts
// the loop. Also exposes the game on window for screenshots and tests, and
// honours ?shot=title|play|end so a screenshot harness can open the game
// already in the state it wants to capture.

import { createGame } from './game.js';
import { createInput } from './input.js';
import { CANVAS_W, CANVAS_H } from './config.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const input = createInput(canvas);
const api = createGame(canvas, input);

// For screenshots and automated tests: window.__game lets a harness drive
// the game (start a run, force an end screen) without touching the code.
window.__game = api;

// ?shot=play jumps straight into a run with a few obstacles on screen;
// ?shot=end shows the caught screen; default is the title screen.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'play' || shot === 'end') {
  api.startRun();
  if (shot === 'end') {
    // A caught screen worth showing: a long run that ended near the kitchen.
    api.game.score = 1240;
    api.game.corn = 17;
    api.debug().world.distance = 847;
    api.endRun('caught');
  }
}

api.start();
