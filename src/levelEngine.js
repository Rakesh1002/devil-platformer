import { CANVAS_H } from './constants.js';

// Level runtime engine - handles level state updates
export class LevelEngine {
  constructor(levelData) {
    this.platforms = [...(levelData.platforms || [])];
    this.hazards = [...(levelData.hazards || [])];
    this.checkpoints = [...(levelData.checkpoints || [])];
    this.triggers = [...(levelData.triggers || [])];
    this.dynamics = [...(levelData.dynamics || [])];
    this.interactables = [...(levelData.interactables || [])];
    this.coins = [...(levelData.coins || [])];
    this.particles = [];
    this.shake = 0;
    this.shakeTimer = 0;
    this.message = '';
    this.messageTimer = 0;
    this.hints = levelData.hints || [];
    this.hintIndex = 0;
    this.hintTimer = 0;
    this.showHint = true;
  }

  update(player) {
    // Update triggers
    for (const tr of this.triggers) {
      if (tr.fired) continue;
      if (rectOverlap(player, tr)) {
        tr.fired = true;
        this.fireTrigger(tr.id);
      }
    }

    // Update dynamic objects
    for (const obj of this.dynamics) {
      if (obj.type === 'fallingSpike') {
        if (!obj.falling && obj.delay > 0 && obj.delayTimer > 0) {
          obj.delayTimer--;
          if (obj.delayTimer <= 0) {
            obj.falling = true;
          }
        }
        if (obj.falling && !obj.landed) {
          obj.vy += 0.5;
          obj.y += obj.vy;
          for (const plat of this.platforms) {
            if (rectOverlap(obj, plat)) {
              obj.y = plat.y - obj.h;
              obj.landed = true;
              obj.vy = 0;
              this.shake = 8;
              this.shakeTimer = 12;
              break;
            }
          }
        }
      } else if (obj.type === 'crumble') {
        if (obj.active && !obj.shaking) {
          if (
            player.grounded &&
            player.x + player.w > obj.x &&
            player.x < obj.x + obj.w &&
            Math.abs(player.y + player.h - obj.y) < 4
          ) {
            obj.shaking = true;
          }
        }
        if (obj.shaking) {
          obj.timer++;
          if (obj.timer > obj.delay) {
            obj.active = false;
            this.addParticles(obj.x + obj.w / 2, obj.y + obj.h / 2, '#fb8500', 10);
            this.shake = 5;
            this.shakeTimer = 8;
          }
        }
      } else if (obj.type === 'moving') {
        obj.t += obj.speed * 0.01;
        const phase = Math.sin(obj.t);
        obj.x = obj.ox + (obj.dx - obj.ox) * 0.5 * (phase + 1);
        obj.y = obj.oy + (obj.dy - obj.oy) * 0.5 * (phase + 1);
      } else if (obj.type === 'popupSpike') {
        if (obj.extended) {
          obj.extendTimer++;
          if (obj.extendTimer > 180) obj.extended = false;
        }
      } else if (obj.type === 'fallingBlock') {
        // Start falling if stepped on (no triggerId) or if triggered
        if (!obj.falling && !obj.triggerId && obj.y < CANVAS_H + 50) {
          if (
            player.grounded &&
            player.x + player.w > obj.x &&
            player.x < obj.x + obj.w &&
            Math.abs(player.y + player.h - obj.y) < 4
          ) {
            obj.falling = true;
          }
        }
        if (obj.falling && obj.y < CANVAS_H + 50) {
          obj.vy += 0.8;
          obj.y += obj.vy;
          obj.opacity = Math.max(0, 1 - (obj.y - obj.oy) / 200);
        }
      }
    }

    // Update coins
    for (const c of this.coins) {
      if (!c.collected && rectOverlap(player, c)) {
        c.collected = true;
        this.addParticles(c.x + c.w / 2, c.y + c.h / 2, '#ffd166', 8);
      }
    }

    // Update hint rotation
    if (this.hints.length > 0) {
      this.hintTimer++;
      if (this.hintTimer > 300) {
        this.hintTimer = 0;
        this.hintIndex = (this.hintIndex + 1) % this.hints.length;
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Shake decay
    if (this.shakeTimer > 0) {
      this.shakeTimer--;
      if (this.shakeTimer <= 0) this.shake = 0;
    }
    if (this.messageTimer > 0) {
      this.messageTimer--;
      if (this.messageTimer <= 0) this.message = '';
    }
  }

  fireTrigger(id) {
    for (const obj of this.dynamics) {
      if (obj.type === 'fallingSpike' && obj.triggerId === id) {
        if (obj.delay > 0) {
          obj.delayTimer = obj.delay;
        } else {
          obj.falling = true;
        }
      }
      if (obj.type === 'fallingBlock' && obj.triggerId === id) {
        obj.falling = true;
      }
    }
    if (id === 'fakeGoal') {
      this.setMessage('TOO EASY', 90);
      this.shake = 12;
      this.shakeTimer = 20;
    }
  }

  activateFakeGoal() {
    for (const obj of this.dynamics) {
      if (obj.type === 'popupSpike' && obj.triggerId === 'fakeGoal') {
        obj.extended = true;
        obj.extendTimer = 0;
      }
    }
    this.shake = 10;
    this.shakeTimer = 15;
    this.setMessage('IT WAS A TRAP!', 90);
  }

  setMessage(text, duration = 120) {
    this.message = text;
    this.messageTimer = duration;
  }

  addParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 30 + Math.random() * 20,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  getAllSolidPlatforms() {
    const solids = [...this.platforms];
    for (const obj of this.dynamics) {
      if (obj.type === 'crumble' && obj.active) solids.push(obj);
      else if (obj.type === 'moving') solids.push(obj);
      else if (obj.type === 'hidden') solids.push(obj);
      else if (obj.type === 'fallingBlock' && obj.y < obj.oy + 60) solids.push(obj);
    }
    return solids;
  }

  getAllHazards() {
    const all = [...this.hazards];
    for (const obj of this.dynamics) {
      if (obj.type === 'fallingSpike') all.push(obj);
      else if (obj.type === 'popupSpike' && obj.extended) {
        all.push({ x: obj.x, y: obj.y, w: obj.w, h: obj.h, dir: obj.dir, type: 'spike' });
      }
    }
    return all;
  }

  getGoals() {
    return this.interactables;
  }

  getCoins() {
    return this.coins;
  }
}

function rectOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}
