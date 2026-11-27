// Comprehensive Renderer: Canvas Graphics, Parallax Backgrounds, HUD & Panels.
import { FIELD, FONT, LIVES, PALETTE, STAGES, WIN_DISTANCE } from './config.js';
import { KIND_CORN, KIND_KNIFE, KIND_OVEN, KIND_PIE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const PANEL = { width: 740, top: 120, line: 36, bottom: 80 };

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('SCORE: ');
  const distLabel = cachedLabel('DIST: ');
  const bestLabel = cachedLabel('BEST: ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align = 'center', weight = 'bold') {
    const key = `${weight} ${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function getStage(dist) {
    if (dist < STAGES[0].endDist) return STAGES[0];
    if (dist < STAGES[1].endDist) return STAGES[1];
    return STAGES[2];
  }

  /** Parallax Background rendering based on distance */
  function drawBackground(dist) {
    const stage = getStage(dist);
    const grad = context.createLinearGradient(0, 0, 0, FIELD.groundY);
    grad.addColorStop(0, stage.bgTop);
    grad.addColorStop(1, stage.bgBottom);
    context.fillStyle = grad;
    context.fillRect(0, 0, FIELD.width, FIELD.groundY);

    // Harvest moon / sun glow
    context.fillStyle = 'rgba(243, 156, 18, 0.14)';
    context.beginPath();
    context.arc(FIELD.width - 180, 140, 70, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(241, 196, 15, 0.25)';
    context.beginPath();
    context.arc(FIELD.width - 180, 140, 44, 0, Math.PI * 2);
    context.fill();

    // Parallax elements
    const offset = (dist * 10) % 300;
    context.fillStyle = stage.accent;
    context.globalAlpha = 0.16;
    for (let x = -offset; x < FIELD.width + 300; x += 300) {
      if (dist < 350) {
        context.fillRect(x, FIELD.groundY - 140, 120, 140);
        context.beginPath();
        context.moveTo(x - 20, FIELD.groundY - 140);
        context.lineTo(x + 60, FIELD.groundY - 210);
        context.lineTo(x + 140, FIELD.groundY - 140);
        context.fill();
      } else if (dist < 700) {
        context.fillRect(x, 64, 80, 200);
        context.fillRect(x + 160, 64, 80, 200);
      } else {
        context.beginPath();
        context.moveTo(x + 60, FIELD.groundY - 260);
        context.lineTo(x, FIELD.groundY);
        context.lineTo(x + 120, FIELD.groundY);
        context.fill();
      }
    }
    context.globalAlpha = 1.0;

    // Ground
    context.fillStyle = stage.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = PALETTE.groundAccent;
    context.fillRect(0, FIELD.groundY, FIELD.width, 12);
  }

  /** The Animated Turkey */
  function drawTurkey(player, elapsed) {
    const cx = player.x + player.width / 2;
    const base = player.y + player.height;
    const runCycle = Math.sin(elapsed * 18);

    if (player.boostTimer > 0) {
      context.fillStyle = 'rgba(241, 196, 15, 0.35)';
      context.beginPath();
      context.arc(cx, base - 25, 45, 0, Math.PI * 2);
      context.fill();
    }

    const tailColors = [PALETTE.playerFeather1, PALETTE.playerFeather2, PALETTE.playerFeather3];
    for (let i = 0; i < 3; i++) {
      context.fillStyle = tailColors[i];
      context.beginPath();
      context.arc(cx - 15, base - 30, 36 - i * 6, Math.PI * 0.7, Math.PI * 1.8);
      context.fill();
    }

    context.strokeStyle = PALETTE.playerBeak;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(cx - 8, base - 10);
    context.lineTo(cx - 8 + runCycle * 10, base);
    context.moveTo(cx + 8, base - 10);
    context.lineTo(cx + 8 - runCycle * 10, base);
    context.stroke();

    context.fillStyle = PALETTE.playerBody;
    context.beginPath();
    context.ellipse(cx, base - 26, 28, 22, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = PALETTE.playerFeather1;
    context.beginPath();
    context.ellipse(cx - 5, base - 26, 16, 10, runCycle * 0.3, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = PALETTE.playerHead;
    context.beginPath();
    context.arc(cx + 18, base - 44, 13, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = PALETTE.playerBeak;
    context.beginPath();
    context.moveTo(cx + 28, base - 48);
    context.lineTo(cx + 40, base - 42);
    context.lineTo(cx + 28, base - 38);
    context.fill();

    context.fillStyle = PALETTE.playerWattle;
    context.beginPath();
    context.ellipse(cx + 26, base - 36, 5, 10, 0.2, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#ffffff';
    context.beginPath();
    context.arc(cx + 22, base - 47, 4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#000000';
    context.beginPath();
    context.arc(cx + 23, base - 47, 2, 0, Math.PI * 2);
    context.fill();
  }

  /** The Chasing Farmer Barnaby */
  function drawFarmer(farmer, elapsed) {
    const cx = farmer.x + farmer.width / 2;
    const base = farmer.y + farmer.height;
    const runCycle = Math.cos(elapsed * 16);

    context.strokeStyle = '#1b2a47';
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(cx - 10, base - 20);
    context.lineTo(cx - 10 + runCycle * 12, base);
    context.moveTo(cx + 10, base - 20);
    context.lineTo(cx + 10 - runCycle * 12, base);
    context.stroke();

    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(cx - 20, base - 60, 40, 42);
    context.fillStyle = '#c0392b';
    context.fillRect(cx - 18, base - 68, 36, 12);

    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(cx, base - 76, 16, 0, Math.PI * 2);
    context.fill();

    // Angry eyes & brow
    context.fillStyle = '#000';
    context.fillRect(cx + 4, base - 79, 4, 4);
    context.strokeStyle = '#5c3a21';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cx + 2, base - 83);
    context.lineTo(cx + 10, base - 80);
    context.stroke();

    // Straw Hat
    context.fillStyle = PALETTE.farmerHat;
    context.fillRect(cx - 28, base - 90, 56, 6);
    context.fillRect(cx - 18, base - 104, 36, 16);

    // Pitchfork
    context.strokeStyle = '#8b5a2b';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(cx + 15, base - 30);
    context.lineTo(cx + 40, base - 78);
    context.stroke();

    context.strokeStyle = '#bdc3c7';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cx + 34, base - 82);
    context.lineTo(cx + 46, base - 74);
    context.moveTo(cx + 34, base - 82);
    context.lineTo(cx + 42, base - 94);
    context.moveTo(cx + 40, base - 78);
    context.lineTo(cx + 48, base - 90);
    context.moveTo(cx + 46, base - 74);
    context.lineTo(cx + 54, base - 86);
    context.stroke();
  }

  /** Hazardous Blazing Oven */
  function drawOven(item, elapsed) {
    // Chimney
    context.fillStyle = '#34495e';
    context.fillRect(item.x + item.width - 24, item.y - 16, 14, 16);

    // Oven body
    context.fillStyle = PALETTE.ovenBody;
    context.fillRect(item.x, item.y, item.width, item.height);

    // Top burners glow
    context.fillStyle = '#e74c3c';
    context.fillRect(item.x + 12, item.y - 4, 22, 4);
    context.fillRect(item.x + 42, item.y - 4, 22, 4);

    // Glowing Flame Window
    context.fillStyle = PALETTE.ovenFlame;
    context.fillRect(item.x + 12, item.y + 20, item.width - 24, item.height - 34);

    // Animated inner flames
    const flicker = Math.sin(elapsed * 20 + item.x) * 4;
    context.fillStyle = '#e74c3c';
    context.beginPath();
    context.moveTo(item.x + 16, item.y + item.height - 14);
    context.lineTo(item.x + item.width / 2, item.y + 26 + flicker);
    context.lineTo(item.x + item.width - 16, item.y + item.height - 14);
    context.fill();

    context.fillStyle = PALETTE.ovenGrate;
    for (let y = item.y + 24; y < item.y + item.height - 18; y += 10) {
      context.fillRect(item.x + 12, y, item.width - 24, 3);
    }

    context.strokeStyle = '#7f8c8d';
    context.lineWidth = 4;
    context.strokeRect(item.x + 8, item.y + 16, item.width - 16, item.height - 26);
  }

  /** Falling Knife */
  function drawKnife(item) {
    const handleHeight = item.height * 0.35;
    context.fillStyle = PALETTE.knifeHandle;
    context.fillRect(item.x + item.width * 0.4, item.y, item.width * 0.2, handleHeight);
    context.fillStyle = PALETTE.knife;
    context.beginPath();
    context.moveTo(item.x, item.y + handleHeight);
    context.lineTo(item.x + item.width, item.y + handleHeight);
    context.lineTo(item.x + item.width / 2, item.y + item.height);
    context.closePath();
    context.fill();
  }

  /** Golden Corn Cob */
  function drawCorn(item) {
    const cx = item.x + item.width / 2;
    const cy = item.y + item.height / 2;

    context.fillStyle = PALETTE.cornLeaf;
    context.beginPath();
    context.ellipse(cx - 6, cy + 6, 8, 14, -0.4, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = PALETTE.corn;
    context.beginPath();
    context.ellipse(cx, cy, 10, 16, 0, 0, Math.PI * 2);
    context.fill();
  }

  /** Super Pumpkin Pie */
  function drawPie(item) {
    const cx = item.x + item.width / 2;
    const cy = item.y + item.height / 2;

    context.fillStyle = PALETTE.pieCrust;
    context.beginPath();
    context.arc(cx, cy, 16, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = PALETTE.pieFilling;
    context.beginPath();
    context.arc(cx, cy, 12, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#ffffff';
    context.beginPath();
    context.arc(cx, cy - 2, 5, 0, Math.PI * 2);
    context.fill();
  }

  /** HUD Rendering */
  function drawHud(state) {
    context.textBaseline = 'top';

    context.fillStyle = 'rgba(15, 17, 26, 0.8)';
    context.fillRect(0, 0, FIELD.width, 64);

    text(scoreLabel(state.score), 28, 18, 26, PALETTE.gold, 'left');

    const stage = getStage(state.distance);
    text(`${stage.name.toUpperCase()} — ${Math.floor(state.distance)}m / ${WIN_DISTANCE}m`, FIELD.width / 2, 10, 22, PALETTE.text, 'center');

    const barW = 360;
    const barX = (FIELD.width - barW) / 2;
    context.fillStyle = '#2c3e50';
    context.fillRect(barX, 40, barW, 12);
    context.fillStyle = PALETTE.green;
    context.fillRect(barX, 40, (state.distance / WIN_DISTANCE) * barW, 12);

    // Farmer gap indicator
    const farmerDist = Math.round(state.farmer.distance);
    const farmerColor = farmerDist <= 15 ? PALETTE.red : (farmerDist <= 25 ? PALETTE.gold : PALETTE.muted);
    text(`FARMER: ${farmerDist}m`, FIELD.width - 260, 18, 22, farmerColor, 'right');

    // Lives
    text('LIVES:', FIELD.width - 135, 18, 22, PALETTE.muted, 'right');
    for (let l = 0; l < LIVES; l++) {
      context.fillStyle = l < state.lives ? PALETTE.playerFeather2 : '#444';
      context.beginPath();
      context.arc(FIELD.width - 115 + l * 28, 28, 10, 0, Math.PI * 2);
      context.fill();
      if (l < state.lives) {
        context.strokeStyle = PALETTE.gold;
        context.lineWidth = 2;
        context.stroke();
      }
    }

    // Farmer Warning Banner
    if (farmerDist <= 22) {
      context.fillStyle = farmerDist <= 12 ? 'rgba(231, 76, 60, 0.9)' : 'rgba(230, 126, 34, 0.85)';
      context.fillRect(20, FIELD.height - 42, 240, 28);
      text('FARMER CLOSING IN!', 140, FIELD.height - 36, 16, '#ffffff', 'center');
    }
  }

  function drawPanel(title, lines, prompt, isWin = false) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;

    context.fillStyle = 'rgba(30, 34, 45, 0.94)';
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = isWin ? PALETTE.green : PALETTE.panelBorder;
    context.lineWidth = 4;
    context.strokeRect(x, y, PANEL.width, height);

    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 68, 38, isWin ? PALETTE.green : PALETTE.gold, 'center');

    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 20, PALETTE.text, 'center', 'normal');
    }

    text(prompt, FIELD.width / 2, y + height - 32, 22, PALETTE.gold, 'center');
  }

  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);

    let shakeX = 0;
    let shakeY = 0;
    if (state.screenShake > 0) {
      shakeX = (Math.random() - 0.5) * 16 * state.screenShake;
      shakeY = (Math.random() - 0.5) * 16 * state.screenShake;
    }

    context.setTransform(view.scale, 0, 0, view.scale, view.x + shakeX, view.y + shakeY);

    drawBackground(state.distance);

    const items = state.items;
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!item.active) continue;
      if (item.kind === KIND_CORN) drawCorn(item);
      else if (item.kind === KIND_PIE) drawPie(item);
      else if (item.kind === KIND_OVEN) drawOven(item, state.elapsed);
      else drawKnife(item);
    }

    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      if (!p.active) continue;
      context.fillStyle = p.color;
      context.globalAlpha = p.life / p.maxLife;
      context.beginPath();
      context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1.0;

    drawFarmer(state.farmer, state.elapsed);
    const isBlinkOff = state.player.invulnerable > 0 && Math.floor(state.player.invulnerable * 12) % 2 === 0;
    if (isBlinkOff) context.globalAlpha = 0.55;
    drawTurkey(state.player, state.elapsed);
    context.globalAlpha = 1.0;

    if (screen === SCREEN_TITLE) {
      drawPanel(
        'TURKEY ESCAPE: THANKSGIVING RUN',
        [
          'Outrun Farmer Barnaby for 1,000m to Freedom Forest!',
          'Dodge falling carving knives and jump over blazing ovens.',
          'MOVE: ← → / A D  |  JUMP: ↑ / W / SPACE  |  FAST-FALL: ↓ / S',
          'Collect Golden Corn (+Score & Gap) and Pumpkin Pie (+Boost)',
          bestLabel(best),
        ],
        'PRESS SPACE OR CLICK TO START'
      );
      return;
    }

    drawHud(state);

    if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['Take a breather! Farmer Barnaby is waiting.'], 'PRESS P TO RESUME');
    } else if (screen === SCREEN_CAUGHT) {
      drawPanel(
        'TURKEY CAUGHT!',
        [
          'Oh no! Farmer Barnaby caught you for Thanksgiving Dinner!',
          scoreLabel(state.score),
          distLabel(Math.floor(state.distance) + 'm'),
          bestLabel(best),
        ],
        'PRESS SPACE OR CLICK TO TRY AGAIN'
      );
    } else if (screen === SCREEN_ESCAPED) {
      drawPanel(
        'FREEDOM! YOU ESCAPED!',
        [
          'Hooray! You reached Freedom Forest safely!',
          scoreLabel(state.score),
          distLabel('1000m REACHED!'),
          bestLabel(best),
        ],
        'PRESS SPACE OR CLICK TO RUN AGAIN',
        true
      );
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
