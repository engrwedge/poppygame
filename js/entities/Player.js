import { WORLD_WIDTH, WORLD_HEIGHT, PLAY_AREA_TOP } from "../core/constants.js";
import { playerData } from "../data/playerData.js";
import { clamp } from "../utils/mathUtils.js";
import { Entity } from "./Entity.js";

export class Player extends Entity{
    constructor(events){
        super(playerData);
        this.events = events;
        this._recenter();
        // Multipliers (for upgrades)
        this.speedMultiplier = 1;
        this.fireCooldown = 0;
        this.fireInterval = 0.25;
    }

    reset(){
        super.reset();
        this._recenter();
        this.speed = playerData.speed;
        this.speedMultiplier = 1;
        this.fireCooldown = 0;
    }

    _recenter(){
        this.x =(WORLD_WIDTH - this.width) / 2;
        this.y = (WORLD_HEIGHT - this.height) / 1.2;
    }

    update(dt, keys){
        this._updatePushback(dt);
        this._updateInvincibility(dt);

        if (this.fireCooldown > 0) {
            this.fireCooldown = Math.max(0, this.fireCooldown - dt);
        }

        if (!this.animator.is("death") && !this.animator.is("hit")){
            let dx = 0, dy = 0;  
            if(keys['w'] || keys['arrowup']) dy -= 1;
            if(keys['s'] || keys['arrowdown']) dy += 1;
            if(keys['a'] || keys['arrowleft']) dx -= 1;
            if(keys['d'] || keys['arrowright']) dx += 1;
    
            // Normalize diagonal movement
            if (dx || dy){
                const len = Math.sqrt(dx * dx + dy * dy);
                dx /= len;
                dy /= len;
    
                this.x += dx * this.speed * this.speedMultiplier * dt;
                this.y += dy * this.speed * this.speedMultiplier * dt;
            }

            if (/* keys[" "] &&  */this.fireCooldown <= 0) {
                this.events?.emit("projectile:spawn", {
                    type: "bullet",
                    x: this.x + this.width / 2,
                    y: this.y + this.height / 1000
                });
                this.fireCooldown = this.fireInterval;
            }

            let intent;
            if      (keys["a"] || keys["arrowleft"])  intent = "moveLeft";
            else if (keys["d"] || keys["arrowright"]) intent = "moveRight";
            else if (keys["w"] || keys["arrowup"])    intent = "moveUp";
            else if (keys["s"] || keys["arrowdown"])  intent = "moveDown";
            else                                      intent = "idle";
            this.animator.play(intent);
        }            
        this.animator.update(dt);
        this._clampToBounds();
    }

    _clampToBounds(){
        this.x = clamp(this.x, 0, WORLD_WIDTH - this.width);
        this.y = clamp(this.y, PLAY_AREA_TOP, WORLD_HEIGHT - this.height);
    }

    isDeathFinished(){
        return this.animator.is("death") && this.animator.finished;
    }
}