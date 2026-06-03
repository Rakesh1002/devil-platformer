import { TILE_SIZE } from './constants.js';

function plat(x, y, w, h) {
  return { type: 'platform', x, y, w, h };
}

function spike(x, y, w, h, dir = 'up') {
  return { type: 'spike', x, y, w, h, dir };
}

function checkpoint(x, y) {
  return { type: 'checkpoint', x, y, w: 8, h: 40, active: false };
}

function goal(x, y) {
  return { type: 'goal', x, y, w: 24, h: 40 };
}

function fakeGoal(x, y) {
  return { type: 'fakeGoal', x, y, w: 24, h: 40, triggered: false };
}

function crumble(x, y, w, h, delay = 60) {
  return { type: 'crumble', x, y, w, h, delay, timer: 0, active: true, shaking: false };
}

function moving(x, y, w, h, dx, dy, speed = 1) {
  return { type: 'moving', x, y, w, h, ox: x, oy: y, dx, dy, speed, t: 0 };
}

function trigger(x, y, w, h, id) {
  return { type: 'trigger', x, y, w, h, id, fired: false };
}

function fallingSpike(x, y, w, h, triggerId) {
  return { type: 'fallingSpike', x, y, w, h, triggerId, vy: 0, falling: false, landed: false };
}

function hiddenBlock(x, y, w, h) {
  return { type: 'hidden', x, y, w, h };
}

function popupSpike(x, y, w, h, triggerId, dir = 'up') {
  return { type: 'popupSpike', x, y, w, h, triggerId, dir, extended: false, extendTimer: 0 };
}

export class Level {
  constructor() {
    this.width = 4800;
    this.height = 800;
    this.platforms = [];
    this.hazards = [];
    this.checkpoints = [];
    this.interactables = [];
    this.triggers = [];
    this.dynamic = [];
    this.particles = [];
    this.resetState();
    this.buildLevel();
  }

  resetState() {
    this.shake = 0;
    this.shakeTimer = 0;
    this.message = '';
    this.messageTimer = 0;
  }

  setMessage(text, duration = 120) {
    this.message = text;
    this.messageTimer = duration;
  }

  buildLevel() {
    const p = this.platforms;
    const h = this.hazards;
    const c = this.checkpoints;
    const i = this.interactables;
    const t = this.triggers;
    const d = this.dynamic;

    // ===================== ROOM 0: Spawn =====================
    // Floor
    p.push(plat(0, 500, 400, 40));
    p.push(plat(0, 0, 40, 600)); // left wall
    p.push(plat(0, 0, 400, 40)); // ceiling
    // Walls
    p.push(plat(360, 40, 40, 460));

    // First checkpoint right at spawn
    c.push(checkpoint(80, 460));

    // Deceptive gap with hidden spikes
    p.push(plat(450, 500, 200, 40));
    h.push(spike(450, 540, 200, 20));

    // Small tempting platform above gap - but spikes fall!
    p.push(plat(380, 360, 60, 20));
    d.push(fallingSpike(380, 40, 60, 32, 'ceiling1'));
    t.push(trigger(320, 500, 200, 40, 'ceiling1'));

    // ===================== ROOM 1: The Pit =====================
    p.push(plat(700, 500, 150, 40));
    // A crumble platform tempting the player over the next gap
    d.push(crumble(880, 400, 80, 20, 45));
    p.push(plat(1000, 500, 150, 40));
    // Spikes in the gap below
    h.push(spike(880, 540, 80, 20));

    c.push(checkpoint(720, 460));

    // ===================== ROOM 2: Fake Goal =====================
    // Floor leading to fake goal
    p.push(plat(1200, 500, 300, 40));
    i.push(fakeGoal(1300, 460));
    // Hidden popup spikes triggered by fake goal
    d.push(popupSpike(1200, 540, 300, 32, 'fakeGoal', 'up'));

    // Real path: go up
    p.push(plat(1550, 420, 100, 20));
    p.push(plat(1700, 340, 100, 20));
    p.push(plat(1850, 260, 150, 20));

    // Checkpoint on high route
    c.push(checkpoint(1900, 220));

    // ===================== ROOM 3: Conveyor Descent =====================
    // Moving platform going LEFT toward spikes (devil!)
    d.push(moving(2100, 260, 80, 20, 2100, 500, 1.5));
    // Spikes at the bottom
    h.push(spike(2100, 540, 200, 20));
    // Platform to jump to
    p.push(plat(2050, 500, 300, 40));

    // ===================== ROOM 4: Invisible Maze =====================
    p.push(plat(2400, 500, 100, 40));
    // Invisible blocks that only show when near
    d.push(hiddenBlock(2550, 400, 60, 60));
    d.push(hiddenBlock(2700, 350, 60, 60));
    d.push(hiddenBlock(2850, 300, 60, 60));
    d.push(hiddenBlock(2550, 250, 60, 60));
    d.push(hiddenBlock(2700, 200, 60, 60));

    // Spikes hidden among invisible blocks
    h.push(spike(2550, 460, 60, 40));
    h.push(spike(2700, 410, 60, 40));
    h.push(spike(2850, 360, 60, 40));

    // True platform at end
    p.push(plat(3000, 500, 200, 40));
    c.push(checkpoint(3050, 460));

    // ===================== ROOM 5: The Gauntlet =====================
    // Narrow corridor with ceiling spikes triggered by passing under
    p.push(plat(3250, 500, 200, 40));
    p.push(plat(3250, 0, 40, 300)); // left wall of gauntlet
    p.push(plat(3410, 0, 40, 300)); // right wall of gauntlet
    // Floor spikes
    h.push(spike(3290, 540, 160, 20));
    // Moving platform over spikes
    d.push(moving(3250, 440, 60, 20, 3450, 440, 2));

    // A "helpful" platform that pushes you into spikes
    d.push(moving(3500, 400, 80, 20, 3650, 400, 2));
    h.push(spike(3680, 540, 100, 20));
    p.push(plat(3650, 500, 200, 40));

    c.push(checkpoint(3700, 460));

    // ===================== ROOM 6: Final Traps =====================
    // A long jump with a crumble platform in the middle
    p.push(plat(3900, 500, 100, 40));
    d.push(crumble(4000, 380, 60, 20, 30));
    // But spikes wait below the crumble!
    h.push(spike(4000, 540, 60, 20));
    p.push(plat(4100, 320, 100, 40));

    // A fake safe zone with falling ceiling
    p.push(plat(4250, 320, 200, 40));
    d.push(fallingSpike(4250, 40, 200, 32, 'finalCeiling'));
    t.push(trigger(4250, 280, 200, 40, 'finalCeiling'));

    // ===================== ROOM 7: True Goal =====================
    p.push(plat(4500, 320, 200, 40));
    p.push(plat(4500, 0, 40, 320));
    p.push(plat(4660, 0, 40, 320));
    // One last spike trap before the goal
    h.push(spike(4540, 360, 80, 20));
    i.push(goal(4580, 280));

    // Ceiling for whole level
    for (let x = 0; x < this.width; x += 400) {
      if (x > 3200 && x < 3600) continue; // gap for gauntlet
      p.push(plat(x, -40, 400, 40));
    }

    // Bottom kill zone
    for (let x = 0; x < this.width; x += 200) {
      h.push(spike(x, 580, 200, 40));
    }
  }

  update(player) {
    // Update triggers
    for (const tr of this.triggers) {
      if (tr.fired) continue;
      if (
        player.x < tr.x + tr.w &&
        player.x + player.w > tr.x &&
        player.y < tr.y + tr.h &&
        player.y + player.h > tr.y
      ) {
        tr.fired = true;
        this.fireTrigger(tr.id);
      }
    }

    // Update dynamic objects
    for (const obj of this.dynamic) {
      if (obj.type === 'fallingSpike') {
        if (obj.falling && !obj.landed) {
          obj.vy += 0.5;
          obj.y += obj.vy;
          // Check collision with platforms
          for (const plat of this.platforms) {
            if (
              obj.x < plat.x + plat.w &&
              obj.x + obj.w > plat.x &&
              obj.y < plat.y + plat.h &&
              obj.y + obj.h > plat.y
            ) {
              obj.y = plat.y - obj.h;
              obj.landed = true;
              obj.vy = 0;
              this.shake = 8;
              this.shakeTimer = 10;
              break;
            }
          }
        }
      } else if (obj.type === 'crumble') {
        if (obj.active && !obj.shaking) {
          // Check if player is standing on it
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
            this.addParticles(obj.x + obj.w / 2, obj.y + obj.h / 2, '#f80', 8);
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
          if (obj.extendTimer > 180) {
            obj.extended = false;
          }
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const part = this.particles[i];
      part.x += part.vx;
      part.y += part.vy;
      part.vy += 0.2;
      part.life--;
      if (part.life <= 0) {
        this.particles.splice(i, 1);
      }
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
    for (const obj of this.dynamic) {
      if (obj.type === 'fallingSpike' && obj.triggerId === id) {
        obj.falling = true;
      }
    }
    if (id === 'fakeGoal') {
      this.setMessage('TOO EASY', 120);
      this.shake = 12;
      this.shakeTimer = 20;
    }
  }

  activateFakeGoal() {
    for (const obj of this.dynamic) {
      if (obj.type === 'popupSpike' && obj.triggerId === 'fakeGoal') {
        obj.extended = true;
        obj.extendTimer = 0;
      }
    }
    this.shake = 10;
    this.shakeTimer = 15;
    this.setMessage('IT WAS A TRAP!', 120);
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
    for (const obj of this.dynamic) {
      if (obj.type === 'crumble' && obj.active) {
        solids.push(obj);
      } else if (obj.type === 'moving') {
        solids.push(obj);
      } else if (obj.type === 'hidden') {
        solids.push(obj);
      }
    }
    return solids;
  }

  getAllHazards() {
    const all = [...this.hazards];
    for (const obj of this.dynamic) {
      if (obj.type === 'fallingSpike') {
        all.push(obj);
      } else if (obj.type === 'popupSpike' && obj.extended) {
        all.push({ x: obj.x, y: obj.y, w: obj.w, h: obj.h, dir: obj.dir, type: 'spike' });
      }
    }
    return all;
  }

  getActiveCheckpoints() {
    return this.checkpoints;
  }

  getInteractables() {
    return this.interactables;
  }
}
