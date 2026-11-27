// Screenshot scene staging for ?shot=start|play|end|caught|escaped
import { STEP, WIN_DISTANCE } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED, KIND_KNIFE, KIND_OVEN } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 3;
const PLAY_SECONDS = 8.5;
const END_LIMIT_SECONDS = 400;

function autopilot(state) {
  const player = state.player;

  // Jump if an oven is close ahead
  for (let i = 0; i < state.items.length; i++) {
    const item = state.items[i];
    if (item.active && item.kind === KIND_OVEN) {
      if (item.x > player.x - 10 && item.x < player.x + 190 && player.isGrounded) {
        return { dir: 1, jump: true };
      }
    }
  }

  // Dodge falling knives with wider lookahead
  let dir = 0;
  for (let i = 0; i < state.items.length; i++) {
    const item = state.items[i];
    if (item.active && item.kind === KIND_KNIFE) {
      if (item.y > player.y - 220 && item.y < player.y + player.height && Math.abs((item.x + item.width / 2) - (player.x + player.width / 2)) < 90) {
        dir = (item.x + item.width / 2) > (player.x + player.width / 2) ? -1 : 1;
        break;
      }
    }
  }

  if (dir === 0 && player.x < 300) dir = 1;
  if (dir === 0 && player.x > 650) dir = -1;

  return { dir, jump: false };
}

export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end' && name !== 'caught' && name !== 'escaped') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, 0, false, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }

  if (name === 'play') {
    for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) {
      const auto = autopilot(world.state);
      world.step(STEP, auto.dir, auto.jump, false);
    }
    return { screen: SCREEN_PLAY, best: world.state.score };
  }

  // End scene: 'end' or 'escaped' aims to escape, 'caught' lets hazards catch the turkey
  const wantCaught = name === 'caught';
  for (let index = 0; index < END_LIMIT_SECONDS / STEP; index += 1) {
    if (wantCaught) {
      const events = world.step(STEP, 0, false, false);
      if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) break;
    } else {
      const auto = autopilot(world.state);
      const events = world.step(STEP, auto.dir, auto.jump, false);
      if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) break;
    }
  }

  const screen = world.state.distance >= WIN_DISTANCE ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  return { screen, best: world.state.score };
}
