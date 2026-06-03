import { CANVAS_W, CANVAS_H, COLORS, PLAYER_W, PLAYER_H } from './constants.js';
import { isAudioEnabled } from './audio.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    this.transitionAlpha = 0;
    this.transitionDir = 0; // 1 = fade in, -1 = fade out
  }

  clear(color = COLORS.bg) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // ===================== LOADING SCREEN =====================
  drawLoading(progress) {
    this.clear();
    const ctx = this.ctx;

    // Title
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LEVEL DEVIL', CANVAS_W / 2, CANVAS_H / 2 - 60);

    // Subtitle
    ctx.fillStyle = COLORS.textDark;
    ctx.font = '18px monospace';
    ctx.fillText('A precision platformer of betrayal', CANVAS_W / 2, CANVAS_H / 2 - 20);

    // Progress bar background
    const barW = 300;
    const barH = 12;
    const barX = (CANVAS_W - barW) / 2;
    const barY = CANVAS_H / 2 + 40;
    ctx.fillStyle = '#222';
    ctx.fillRect(barX, barY, barW, barH);

    // Progress bar fill
    ctx.fillStyle = COLORS.player;
    ctx.fillRect(barX, barY, barW * progress, barH);

    // Progress text
    ctx.fillStyle = COLORS.text;
    ctx.font = '14px monospace';
    ctx.fillText(`${Math.floor(progress * 100)}%`, CANVAS_W / 2, barY + 30);

    // Animated dots
    const dots = '.'.repeat(Math.floor(Date.now() / 500) % 4);
    ctx.fillStyle = COLORS.textDark;
    ctx.font = '14px monospace';
    ctx.fillText(`Loading${dots}`, CANVAS_W / 2, barY + 55);

    ctx.textAlign = 'left';
  }

  // ===================== TITLE SCREEN =====================
  drawTitle(time) {
    this.clear();
    const ctx = this.ctx;

    // Glitchy background effect
    ctx.fillStyle = `rgba(230, 57, 70, ${0.03 + Math.sin(time * 0.002) * 0.02})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Random glitch lines
    if (Math.random() < 0.1) {
      ctx.fillStyle = 'rgba(255, 0, 0, 0.1)';
      const y = Math.random() * CANVAS_H;
      ctx.fillRect(0, y, CANVAS_W, 2 + Math.random() * 4);
    }

    // Main title with glow
    ctx.textAlign = 'center';
    ctx.shadowColor = COLORS.spike;
    ctx.shadowBlur = 20;
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 64px monospace';
    ctx.fillText('LEVEL', CANVAS_W / 2, CANVAS_H / 2 - 40);
    ctx.fillStyle = COLORS.spike;
    ctx.fillText('DEVIL', CANVAS_W / 2, CANVAS_H / 2 + 30);
    ctx.shadowBlur = 0;

    // Subtitle
    ctx.fillStyle = COLORS.textDark;
    ctx.font = '16px monospace';
    ctx.fillText('Click or press SPACE to start', CANVAS_W / 2, CANVAS_H / 2 + 100);

    // Warning
    const blink = Math.sin(time * 0.005) > 0;
    if (blink) {
      ctx.fillStyle = COLORS.spike;
      ctx.font = '12px monospace';
      ctx.fillText('WARNING: This game will frustrate you.', CANVAS_W / 2, CANVAS_H - 40);
    }

    // Draw a small animated devil character
    this.drawTitleCharacter(CANVAS_W / 2, CANVAS_H / 2 + 160, time);

    ctx.textAlign = 'left';
  }

  drawTitleCharacter(x, y, time) {
    const ctx = this.ctx;
    const bob = Math.sin(time * 0.003) * 5;

    // Body
    ctx.fillStyle = COLORS.player;
    ctx.fillRect(x - 12, y + bob, 24, 30);

    // Eyes
    ctx.fillStyle = COLORS.playerEye;
    ctx.fillRect(x - 6, y + bob + 8, 4, 4);
    ctx.fillRect(x + 2, y + bob + 8, 4, 4);

    // Horns
    ctx.fillStyle = COLORS.spike;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + bob);
    ctx.lineTo(x - 14, y + bob - 10);
    ctx.lineTo(x - 4, y + bob);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 10, y + bob);
    ctx.lineTo(x + 14, y + bob - 10);
    ctx.lineTo(x + 4, y + bob);
    ctx.fill();

    // Tail
    ctx.strokeStyle = COLORS.spike;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + bob + 20);
    ctx.quadraticCurveTo(x + 22, y + bob + 15, x + 20, y + bob + 5);
    ctx.stroke();
    // Tail spike
    ctx.fillStyle = COLORS.spike;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + bob + 5);
    ctx.lineTo(x + 24, y + bob + 2);
    ctx.lineTo(x + 22, y + bob + 10);
    ctx.fill();
  }

  // ===================== LEVEL SELECT SCREEN =====================
  drawLevelSelect(doors, progress, selectedDoor, selectedLevel, time) {
    this.clear();
    const ctx = this.ctx;

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 36px monospace';
    ctx.fillText('SELECT LEVEL', CANVAS_W / 2, 60);

    // Draw doors
    const doorY = 150;
    const doorW = 160;
    const doorH = 200;
    const spacing = 40;
    const totalWidth = doors.length * doorW + (doors.length - 1) * spacing;
    const startX = (CANVAS_W - totalWidth) / 2;

    for (let i = 0; i < doors.length; i++) {
      const door = doors[i];
      const dx = startX + i * (doorW + spacing);
      const isSelected = i === selectedDoor;
      const isUnlocked = i === 0 || progress.doorsCompleted.includes(doors[i - 1].id);

      // Door glow if selected
      if (isSelected) {
        ctx.shadowColor = door.color;
        ctx.shadowBlur = 20 + Math.sin(time * 0.005) * 10;
      }

      // Door frame
      ctx.strokeStyle = isUnlocked ? door.color : '#333';
      ctx.lineWidth = isSelected ? 4 : 2;
      ctx.strokeRect(dx, doorY, doorW, doorH);

      // Door interior
      ctx.fillStyle = isUnlocked ? hexToRgba(door.color, 0.15) : 'rgba(30,30,30,0.5)';
      ctx.fillRect(dx, doorY, doorW, doorH);

      ctx.shadowBlur = 0;

      // Door name
      ctx.fillStyle = isUnlocked ? COLORS.text : '#555';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(door.name, dx + doorW / 2, doorY + 30);

      // Level dots
      const dotY = doorY + 70;
      const dotSpacing = 28;
      const dotsStartX = dx + (doorW - (door.levels.length - 1) * dotSpacing) / 2;
      for (let j = 0; j < door.levels.length; j++) {
        const levelId = door.levels[j];
        const dotX = dotsStartX + j * dotSpacing;
        const completed = progress.completedLevels.includes(levelId);
        const isCurrent = selectedLevel === levelId;

        ctx.beginPath();
        ctx.arc(dotX, dotY, isCurrent ? 10 : 8, 0, Math.PI * 2);
        ctx.fillStyle = completed ? COLORS.player : (isCurrent ? door.color : '#444');
        if (!isUnlocked) ctx.fillStyle = '#222';
        ctx.fill();

        if (completed) {
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Level number
        ctx.fillStyle = completed ? '#000' : COLORS.text;
        ctx.font = '10px monospace';
        ctx.fillText(levelId, dotX, dotY + 3);
      }

      // Lock icon if locked
      if (!isUnlocked) {
        ctx.fillStyle = '#555';
        ctx.font = 'bold 24px monospace';
        ctx.fillText('🔒', dx + doorW / 2, doorY + doorH / 2 + 8);
      }
    }

    // Instructions
    ctx.fillStyle = COLORS.textDark;
    ctx.font = '14px monospace';
    ctx.fillText('ARROWS: Select  |  SPACE: Play  |  ESC: Back', CANVAS_W / 2, CANVAS_H - 40);

    ctx.textAlign = 'left';
  }

  // ===================== GAMEPLAY =====================
  drawGame(level, player, ghostStack = [], elapsedTime = 0) {
    const ctx = this.ctx;
    ctx.save();

    // Screen shake
    let shakeX = 0, shakeY = 0;
    if (level.shake > 0) {
      shakeX = (Math.random() - 0.5) * level.shake * 2;
      shakeY = (Math.random() - 0.5) * level.shake * 2;
    }

    ctx.translate(shakeX, shakeY);

    // Background
    this.clear();

    // Ghost stack (past attempts)
    for (let g = 0; g < ghostStack.length; g++) {
      const ghost = ghostStack[g];
      const alpha = 0.08 + (g / ghostStack.length) * 0.12;
      const hue = 160 + (g * 25) % 120;
      ctx.strokeStyle = `hsla(${hue}, 70%, 60%, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < ghost.length; i += 2) {
        const pos = ghost[i];
        if (i === 0) ctx.moveTo(pos.x + PLAYER_W / 2, pos.y + PLAYER_H / 2);
        else ctx.lineTo(pos.x + PLAYER_W / 2, pos.y + PLAYER_H / 2);
      }
      ctx.stroke();
    }

    // Subtle grid
    ctx.strokeStyle = '#1a1a24';
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_H);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }

    // Platforms
    for (const p of level.platforms) {
      ctx.fillStyle = COLORS.platform;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = COLORS.platformEdge;
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      // Top highlight
      ctx.fillStyle = COLORS.platformHighlight;
      ctx.fillRect(p.x, p.y, p.w, 3);
    }

    // Dynamic objects
    for (const obj of level.dynamics) {
      if (obj.type === 'crumble') {
        if (!obj.active) continue;
        const shakeOffset = obj.shaking ? (Math.random() - 0.5) * 3 : 0;
        ctx.fillStyle = obj.shaking ? COLORS.crumbleShake : COLORS.crumble;
        ctx.fillRect(obj.x + shakeOffset, obj.y + shakeOffset, obj.w, obj.h);
        if (obj.shaking) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', obj.x + obj.w / 2, obj.y + obj.h / 2 + 5);
          ctx.textAlign = 'left';
        }
      } else if (obj.type === 'moving') {
        ctx.fillStyle = COLORS.moving;
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = COLORS.movingLight;
        ctx.lineWidth = 2;
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
      } else if (obj.type === 'hidden') {
        const dist = Math.hypot(
          (obj.x + obj.w / 2) - (player.x + player.w / 2),
          (obj.y + obj.h / 2) - (player.y + player.h / 2)
        );
        if (dist < 100) {
          const alpha = Math.max(0, 1 - dist / 100);
          ctx.fillStyle = `rgba(42,42,53,${alpha * 0.5})`;
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
          ctx.strokeStyle = `rgba(100,100,120,${alpha * 0.5})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        }
      } else if (obj.type === 'fallingSpike') {
        this.drawSpike(ctx, obj.x, obj.y, obj.w, obj.h, 'down');
      } else if (obj.type === 'popupSpike' && obj.extended) {
        this.drawSpike(ctx, obj.x, obj.y, obj.w, obj.h, obj.dir);
      } else if (obj.type === 'coin') {
        if (obj.collected) continue;
        const bob = Math.sin(Date.now() * 0.005 + obj.x) * 3;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(obj.x + obj.w / 2, obj.y + obj.h / 2 + bob, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffb703';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Inner shine
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(obj.x + obj.w / 2 - 2, obj.y + obj.h / 2 + bob - 2, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (obj.type === 'fallingBlock') {
        if (obj.opacity <= 0) continue;
        ctx.save();
        ctx.globalAlpha = obj.opacity;
        ctx.fillStyle = COLORS.platform;
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        ctx.strokeStyle = COLORS.platformEdge;
        ctx.lineWidth = 2;
        ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        ctx.fillStyle = COLORS.platformHighlight;
        ctx.fillRect(obj.x, obj.y, obj.w, 3);
        if (obj.falling) {
          ctx.fillStyle = 'rgba(255,0,0,0.5)';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', obj.x + obj.w / 2, obj.y + obj.h / 2 + 4);
          ctx.textAlign = 'left';
        }
        ctx.restore();
      }
    }

    // Hazards
    for (const s of level.hazards) {
      this.drawSpike(ctx, s.x, s.y, s.w, s.h, s.dir || 'up');
    }

    // Interactables (goals)
    for (const item of level.interactables) {
      if (item.type === 'goal' || item.type === 'movingGoal') {
        this.drawDoor(ctx, item, true);
      } else if (item.type === 'fakeGoal') {
        this.drawDoor(ctx, item, false);
      }
    }

    // Particles
    for (const part of level.particles) {
      ctx.globalAlpha = part.life / 30;
      ctx.fillStyle = part.color;
      ctx.fillRect(part.x - part.size / 2, part.y - part.size / 2, part.size, part.size);
    }
    ctx.globalAlpha = 1;

    // Dash trail
    for (const t of player.trail) {
      ctx.globalAlpha = t.life / 8 * 0.4;
      ctx.fillStyle = COLORS.player;
      ctx.fillRect(t.x, t.y, player.w, player.h);
    }
    ctx.globalAlpha = 1;

    // Player
    if (!player.dead) {
      this.drawPlayer(ctx, player);
    }

    ctx.restore();

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(10, 10, 130, 30);
    ctx.fillStyle = COLORS.text;
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Deaths: ${window.gameDeaths || 0}`, 20, 30);

    // Level name + timer
    const seconds = Math.floor(elapsedTime / 1000);
    const ms = Math.floor((elapsedTime % 1000) / 10);
    const timerStr = `${seconds}.${ms.toString().padStart(2, '0')}s`;
    ctx.textAlign = 'right';
    ctx.fillText(`Level ${window.gameLevel || 1}  ${timerStr}`, CANVAS_W - 20, 30);
    ctx.textAlign = 'left';

    // Ghost stack count
    if (ghostStack.length > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(10, 45, 80, 24);
      ctx.fillStyle = '#8be9fd';
      ctx.font = '12px monospace';
      ctx.fillText(`Ghosts: ${ghostStack.length}`, 20, 62);
    }

    // Coins
    const totalCoins = window.gameCoinsTotal || 0;
    if (totalCoins > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(10, ghostStack.length > 0 ? 72 : 45, 100, 24);
      ctx.fillStyle = '#ffd166';
      ctx.font = '12px monospace';
      ctx.fillText(`Coins: ${window.gameCoins || 0}/${totalCoins}`, 20, ghostStack.length > 0 ? 89 : 62);
    }

    // Dash cooldown indicator
    if (player.dashCooldown > 0) {
      const ratio = 1 - player.dashCooldown / 40;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(10, 74, 80, 8);
      ctx.fillStyle = '#06d6a0';
      ctx.fillRect(10, 74, 80 * ratio, 8);
    } else if (!player.canDash) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(10, 74, 80, 8);
      ctx.fillStyle = '#06d6a0';
      ctx.fillRect(10, 74, 80, 8);
    }

    // Mute indicator
    if (!isAudioEnabled()) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(CANVAS_W - 70, 40, 60, 22);
      ctx.fillStyle = COLORS.spike;
      ctx.font = '12px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('MUTED', CANVAS_W - 20, 55);
      ctx.textAlign = 'left';
    }

    // Hint
    if (level.hints.length > 0 && level.showHint) {
      const hint = level.hints[level.hintIndex];
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      const hintW = ctx.measureText(hint).width + 30;
      ctx.fillRect((CANVAS_W - hintW) / 2, CANVAS_H - 50, hintW, 30);
      ctx.fillStyle = COLORS.textDark;
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hint, CANVAS_W / 2, CANVAS_H - 30);
      ctx.textAlign = 'left';
    }

    // Message overlay
    if (level.message) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, CANVAS_H / 2 - 40, CANVAS_W, 80);
      ctx.fillStyle = COLORS.spike;
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(level.message, CANVAS_W / 2, CANVAS_H / 2 + 10);
      ctx.textAlign = 'left';
    }

    // Death flash
    if (player.dead) {
      ctx.fillStyle = `rgba(230, 57, 70, ${0.3})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  drawPlayer(ctx, player) {
    const x = player.x + player.w / 2;
    const y = player.y + player.h;
    const w = player.w * player.squashX;
    const h = player.h * player.squashY;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(player.facing, 1);

    // Shadow
    ctx.fillStyle = COLORS.shadow;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.6, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = COLORS.player;
    ctx.fillRect(-w / 2, -h, w, h);

    // Body highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(-w / 2, -h, w * 0.4, h);

    // Horns
    ctx.fillStyle = COLORS.spike;
    ctx.beginPath();
    ctx.moveTo(-w * 0.35, -h);
    ctx.lineTo(-w * 0.5, -h - 10);
    ctx.lineTo(-w * 0.15, -h);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.35, -h);
    ctx.lineTo(w * 0.5, -h - 10);
    ctx.lineTo(w * 0.15, -h);
    ctx.fill();

    // Eyes
    const eyeY = -h + 10;
    const eyeX = w * 0.15;
    const eyeSize = 5;

    ctx.fillStyle = COLORS.playerEye;
    ctx.fillRect(-eyeX - eyeSize, eyeY, eyeSize, eyeSize);
    ctx.fillRect(eyeX, eyeY, eyeSize, eyeSize);

    // Pupils
    ctx.fillStyle = '#000';
    const pupilOff = player.vx !== 0 ? (player.vx > 0 ? 1 : -1) : 0;
    ctx.fillRect(-eyeX - eyeSize + 2 + pupilOff, eyeY + 2, 3, 3);
    ctx.fillRect(eyeX + 2 + pupilOff, eyeY + 2, 3, 3);

    // Legs (if moving)
    if (Math.abs(player.vx) > 0.5 && player.grounded) {
      const legOffset = Math.sin(player.animFrame * Math.PI / 2) * 4;
      ctx.fillStyle = COLORS.playerDark;
      ctx.fillRect(-w * 0.3 + legOffset, -4, 6, 6);
      ctx.fillRect(w * 0.1 - legOffset, -4, 6, 6);
    }

    // Tail
    ctx.strokeStyle = COLORS.spike;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.4, -h * 0.5);
    const tailWave = Math.sin(Date.now() * 0.01) * 5;
    ctx.quadraticCurveTo(w * 0.7, -h * 0.6 + tailWave, w * 0.8, -h * 0.3 + tailWave);
    ctx.stroke();

    ctx.restore();
  }

  drawDoor(ctx, door, isReal) {
    const x = door.x;
    const y = door.y;
    const w = door.w;
    const h = door.h;

    // Frame
    ctx.strokeStyle = isReal ? COLORS.goal : COLORS.fakeGoal;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    // Door interior
    ctx.fillStyle = isReal ? 'rgba(17,138,178,0.2)' : 'rgba(247,37,133,0.2)';
    ctx.fillRect(x, y, w, h);

    // Door handle
    ctx.fillStyle = isReal ? COLORS.goalLight : COLORS.fakeGoalDark;
    ctx.beginPath();
    ctx.arc(x + w - 8, y + h / 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // Glow effect for real door
    if (isReal) {
      ctx.shadowColor = COLORS.goalLight;
      ctx.shadowBlur = 15;
      ctx.strokeRect(x, y, w, h);
      ctx.shadowBlur = 0;
    }

    // Door label
    ctx.fillStyle = isReal ? COLORS.goalLight : COLORS.fakeGoal;
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(isReal ? 'EXIT' : 'EXIT', x + w / 2, y + 15);
    ctx.textAlign = 'left';
  }

  drawSpike(ctx, x, y, w, h, dir) {
    ctx.fillStyle = COLORS.spike;
    const spikes = Math.max(1, Math.floor(w / 16));

    if (dir === 'up' || dir === 'down') {
      const spikeW = w / spikes;
      for (let i = 0; i < spikes; i++) {
        ctx.beginPath();
        const sx = x + i * spikeW;
        if (dir === 'up') {
          ctx.moveTo(sx, y + h);
          ctx.lineTo(sx + spikeW / 2, y);
          ctx.lineTo(sx + spikeW, y + h);
        } else {
          ctx.moveTo(sx, y);
          ctx.lineTo(sx + spikeW / 2, y + h);
          ctx.lineTo(sx + spikeW, y);
        }
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const spikeH = h / spikes;
      for (let i = 0; i < spikes; i++) {
        ctx.beginPath();
        const sy = y + i * spikeH;
        if (dir === 'left') {
          ctx.moveTo(x + w, sy);
          ctx.lineTo(x, sy + spikeH / 2);
          ctx.lineTo(x + w, sy + spikeH);
        } else {
          ctx.moveTo(x, sy);
          ctx.lineTo(x + w, sy + spikeH / 2);
          ctx.lineTo(x, sy + spikeH);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // ===================== LEVEL COMPLETE =====================
  drawLevelComplete(levelId, deathCount, coinsCollected, coinsTotal, time) {
    this.clear();
    const ctx = this.ctx;

    ctx.textAlign = 'center';

    // Title
    ctx.fillStyle = COLORS.player;
    ctx.font = 'bold 48px monospace';
    ctx.fillText('LEVEL COMPLETE!', CANVAS_W / 2, CANVAS_H / 2 - 80);

    // Stats
    ctx.fillStyle = COLORS.text;
    ctx.font = '20px monospace';
    ctx.fillText(`Level ${levelId}`, CANVAS_W / 2, CANVAS_H / 2 - 20);
    ctx.fillText(`Deaths: ${deathCount}`, CANVAS_W / 2, CANVAS_H / 2 + 15);
    if (coinsTotal > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.fillText(`Coins: ${coinsCollected}/${coinsTotal}`, CANVAS_W / 2, CANVAS_H / 2 + 50);
    }

    // Prompt
    const blink = Math.sin(time * 0.005) > 0;
    if (blink) {
      ctx.fillStyle = COLORS.textDark;
      ctx.font = '16px monospace';
      ctx.fillText('Press SPACE to continue', CANVAS_W / 2, CANVAS_H / 2 + 100);
    }

    ctx.textAlign = 'left';
  }

  // ===================== TRANSITIONS =====================
  updateTransition() {
    if (this.transitionDir === 1) {
      this.transitionAlpha += 0.05;
      if (this.transitionAlpha >= 1) {
        this.transitionAlpha = 1;
        this.transitionDir = 0;
        return 'complete';
      }
    } else if (this.transitionDir === -1) {
      this.transitionAlpha -= 0.05;
      if (this.transitionAlpha <= 0) {
        this.transitionAlpha = 0;
        this.transitionDir = 0;
        return 'complete';
      }
    }
    return 'running';
  }

  startFadeIn() {
    this.transitionAlpha = 1;
    this.transitionDir = -1;
  }

  startFadeOut() {
    this.transitionAlpha = 0;
    this.transitionDir = 1;
  }

  // ===================== TRANSITION OVERLAY =====================
  drawTransitionOverlay() {
    if (this.transitionAlpha > 0) {
      const ctx = this.ctx;
      ctx.fillStyle = `rgba(0,0,0,${this.transitionAlpha})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  // ===================== FULLSCREEN OVERLAY =====================
  drawFullscreenPrompt() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 24px monospace';
    ctx.fillText('Press F for Fullscreen', CANVAS_W / 2, CANVAS_H / 2);
    ctx.textAlign = 'left';
  }
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
