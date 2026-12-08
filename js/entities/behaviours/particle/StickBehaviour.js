import { randomRange } from "../../../utils/mathUtils.js";

const UPWARD_SPREAD = Math.PI / 3;  // half-angle cone around straight up, in radians (±60°)
const GROUND_SCATTER = 25;          // px of random vertical scatter around groundY, per particle

export class StickBehaviour {
    constructor(groundY){
        this.stickY = groundY + randomRange(-GROUND_SCATTER, GROUND_SCATTER);
        this.launched = false;
        this.stuck = false;
    }

    update(particle, dt){
        if (this.stuck) return;

        if (!this.launched){
            this.launched = true;
            const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
            const angle = -Math.PI / 2 + randomRange(-UPWARD_SPREAD, UPWARD_SPREAD);
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed;
        }

        particle.vx += particle.gravity.x * dt;
        particle.vy += particle.gravity.y * dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;

        // vy >= 0 (falling) guards against sticking during the initial upward launch in case stickY ever lands above the spawn point
        if (particle.vy >= 0 && particle.y >= this.stickY) {
            particle.y = this.stickY;
            particle.vx = 0;
            particle.vy = 0;
            this.stuck = true;
        }
    }
}