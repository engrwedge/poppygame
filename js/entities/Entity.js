import { PUSHBACK_DECAY, DEFAULT_INVINCIBILITY_DURATION } from "../core/constants.js";
import { AnimatorController } from "../utils/AnimatorController.js";

export class Entity {
    constructor(data){
        this.width = data.width;
        this.height = data.height;
        this.x = 0;
        this.y = 0;

        this.collisionRadius = data.collisionRadius;
        this.collisionOffsetY = data.collisionOffsetY ?? 0;
        this.groundOffsetY = data.groundOffsetY ?? this.height;

        this.maxHealth = data.maxHealth;
        this.collisionDamage = data.collisionDamage; // damage dealt on body-on-body hit
        this.speed = data.speed;

        this.invincible = false;
        this.invincibilityTimer = 0;
        this.invincibilityDuration = data.invincibilityDuration ?? DEFAULT_INVINCIBILITY_DURATION;

        this.pushbackForce = data.pushbackForce ?? 0;
        this.pushVx = 0;
        this.pushVy = 0;

        this._initialAnimState = data.animData.initialState;
        this.animator = new AnimatorController(data.animData);
    }

    reset(){
        this.health = this.maxHealth;
        this.invincible = false;
        this.invincibilityTimer = 0;
        this.pushVx = 0;
        this.pushVy = 0;
        this.animator.reset(this._initialAnimState);
    }

    _updatePushback(dt){
        if (this.pushVx !== 0 || this.pushVy !== 0){
            this.x += this.pushVx * dt;
            this.y += this.pushVy * dt;

            const speed = Math.sqrt(this.pushVx * this.pushVx + this.pushVy * this.pushVy);
            const decay = PUSHBACK_DECAY * dt;
            if (speed <= decay){
                this.pushVx = 0;
                this.pushVy = 0;
            } else {
                const ratio = (speed - decay) / speed;
                this.pushVx *= ratio;
                this.pushVy *= ratio;
            }
        }
    }

    _updateInvincibility(dt){
        if (this.invincible){
            this.invincibilityTimer -= dt;
            if (this.invincibilityTimer <=0){
                this.invincible = false;
                this.invincibilityTimer = 0;
            }
        }
    }

    applyPushback(dirX, dirY, force){
        this.pushVx = dirX * force;
        this.pushVy = dirY * force;
    }

    takeDamage(amount){
        if (this.invincible) return false;

        this.health = Math.max(0, this.health - amount);
        this.invincible = true;
        this.invincibilityTimer = this.invincibilityDuration;
        this.animator.play(this.health <= 0 ? "death" : "hit", { force: true });
        return true;
    }

    isDead(){
        return this.animator.is("death");
    }

    getCollisionCenter(){
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2 + this.collisionOffsetY,
        };
    }

    getGroundY(){
        return this.y + this.groundOffsetY;
    }
}