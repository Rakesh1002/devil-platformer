import {
  GRAVITY, PLAYER_W, PLAYER_H, JUMP_FORCE, MOVE_SPEED, MAX_FALL_SPEED,
  DASH_FORCE, DASH_DURATION, DASH_COOLDOWN,
  WALL_JUMP_FORCE_X, WALL_JUMP_FORCE_Y, WALL_SLIDE_SPEED,
  COYOTE_TIME, JUMP_BUFFER
} from './constants.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = PLAYER_W;
    this.h = PLAYER_H;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.facing = 1;
    this.dead = false;
    this.won = false;

    // Animation state
    this.animFrame = 0;
    this.animTimer = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.squashTimer = 0;

    // Dash
    this.dashing = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.canDash = true;

    // Wall jump
    this.onWall = false;
    this.wallDir = 0;
    this.wallSlideParticles = 0;

    // Coyote time & jump buffer
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    // Trail for dash
    this.trail = [];
  }

  update(input, level) {
    if (this.dead || this.won) return;

    // Update dash trail
    if (this.dashing) {
      this.trail.push({ x: this.x, y: this.y, life: 8 });
    }
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life--;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }

    // Dash logic
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.dashing) {
      this.dashTimer--;
      if (this.dashTimer <= 0) {
        this.dashing = false;
        this.vx *= 0.3;
      }
    }

    if (!this.dashing) {
      // Horizontal movement
      if (input.left) {
        this.vx -= 0.7;
        this.facing = -1;
      }
      if (input.right) {
        this.vx += 0.7;
        this.facing = 1;
      }

      // Friction
      const friction = this.grounded ? 0.82 : 0.95;
      this.vx *= friction;
      if (Math.abs(this.vx) < 0.1) this.vx = 0;
      this.vx = Math.max(-MOVE_SPEED, Math.min(MOVE_SPEED, this.vx));

      // Gravity
      this.vy += GRAVITY;

      // Wall slide
      if (this.onWall && !this.grounded && this.vy > 0) {
        this.vy = Math.min(this.vy, WALL_SLIDE_SPEED);
        this.wallSlideParticles++;
        if (this.wallSlideParticles > 5) {
          this.wallSlideParticles = 0;
          level.addParticles(
            this.x + (this.wallDir > 0 ? this.w : 0),
            this.y + this.h / 2,
            '#06d6a0',
            1
          );
        }
      }

      this.vy = Math.min(this.vy, MAX_FALL_SPEED);

      // Variable jump height
      if (!input.jump && this.vy < -3) {
        this.vy = -3;
      }
    }

    // Move X
    this.x += this.vx;
    const platX = this.resolveCollision(level.getAllSolidPlatforms(), true);

    // Check wall contact after X movement
    this.onWall = false;
    this.wallDir = 0;
    if (!this.grounded && platX) {
      const wallPlat = platX;
      if (this.vx > 0 && this.x + this.w >= wallPlat.x && this.x + this.w <= wallPlat.x + 10) {
        this.onWall = true;
        this.wallDir = 1;
      } else if (this.vx < 0 && this.x <= wallPlat.x + wallPlat.w && this.x >= wallPlat.x + wallPlat.w - 10) {
        this.onWall = true;
        this.wallDir = -1;
      }
    }

    // Move Y
    this.y += this.vy;
    const wasGrounded = this.grounded;
    this.grounded = false;
    this.resolveCollision(level.getAllSolidPlatforms(), false);

    // Coyote time
    if (wasGrounded && !this.grounded) {
      this.coyoteTimer = COYOTE_TIME;
    } else if (this.grounded) {
      this.coyoteTimer = 0;
      this.canDash = true;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer--;
    }

    // Jump buffer
    if (input.jumpPressed) {
      this.jumpBufferTimer = JUMP_BUFFER;
    } else if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer--;
    }

    // Animation
    this.animTimer++;
    if (this.animTimer > 6) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }

    // Squash and stretch decay
    if (this.squashTimer > 0) {
      this.squashTimer--;
      this.squashX += (1 - this.squashX) * 0.2;
      this.squashY += (1 - this.squashY) * 0.2;
    }

    // Boundary death
    if (this.y > 700) {
      this.die();
    }
  }

  resolveCollision(platforms, isX) {
    let hitPlat = null;
    for (const plat of platforms) {
      if (this.intersects(plat)) {
        hitPlat = plat;
        if (isX) {
          if (this.vx > 0) {
            this.x = plat.x - this.w;
          } else if (this.vx < 0) {
            this.x = plat.x + plat.w;
          }
          this.vx = 0;
        } else {
          if (this.vy > 0) {
            this.y = plat.y - this.h;
            this.grounded = true;
            if (!this.dashing) this.vy = 0;
            // Landing squash
            if (this.vy > 4) {
              this.squashX = 1.3;
              this.squashY = 0.7;
              this.squashTimer = 10;
            }
          } else if (this.vy < 0) {
            this.y = plat.y + plat.h;
            this.vy = 0;
          }
        }
      }
    }
    return hitPlat;
  }

  intersects(rect) {
    return (
      this.x < rect.x + rect.w &&
      this.x + this.w > rect.x &&
      this.y < rect.y + rect.h &&
      this.y + this.h > rect.y
    );
  }

  tryJump() {
    // Normal jump (grounded or coyote)
    if ((this.grounded || this.coyoteTimer > 0) && !this.dead && !this.won) {
      this.doJump();
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      return true;
    }
    // Wall jump
    if (this.onWall && !this.grounded && !this.dead && !this.won) {
      this.vx = -this.wallDir * WALL_JUMP_FORCE_X;
      this.vy = WALL_JUMP_FORCE_Y;
      this.facing = -this.wallDir;
      this.grounded = false;
      this.onWall = false;
      this.squashX = 0.7;
      this.squashY = 1.3;
      this.squashTimer = 10;
      this.jumpBufferTimer = 0;
      return true;
    }
    return false;
  }

  doJump() {
    this.vy = JUMP_FORCE;
    this.grounded = false;
    this.squashX = 0.7;
    this.squashY = 1.3;
    this.squashTimer = 10;
  }

  jump() {
    // Legacy: directly jump if possible
    if ((this.grounded || this.coyoteTimer > 0) && !this.dead && !this.won) {
      this.doJump();
      this.coyoteTimer = 0;
      return true;
    }
    return false;
  }

  dash() {
    if (this.dashCooldown > 0 || !this.canDash || this.dead || this.won) return false;
    this.dashing = true;
    this.dashTimer = DASH_DURATION;
    this.dashCooldown = DASH_COOLDOWN;
    this.canDash = false;
    this.vx = this.facing * DASH_FORCE;
    this.vy = 0;
    // Dash squash
    this.squashX = 1.4;
    this.squashY = 0.6;
    this.squashTimer = 15;
    return true;
  }

  die() {
    this.dead = true;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.dead = false;
    this.won = false;
    this.grounded = false;
    this.squashX = 1;
    this.squashY = 1;
    this.squashTimer = 0;
    this.dashing = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.canDash = true;
    this.onWall = false;
    this.wallDir = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.trail = [];
  }
}
