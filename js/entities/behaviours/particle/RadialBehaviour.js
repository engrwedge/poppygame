import { randomRange, randomAngle, expDecay } from "../../../utils/mathUtils.js";

const DEFAULT_WIGGLE = { amplitude: 0, frequency: 0 }; 
const VARIATION = { min: 0.8, max: 1.2, };
const FRICTION = 4;
const SLIDE_DURATION = 0.5;     // How long the initial slide lasts
const WIGGLE_RAMP_TIME = 2.5;   // Time it takes for the wiggle to build up

export class RadialBehaviour {
    constructor(wiggle = DEFAULT_WIGGLE){
        this.amplitude = wiggle.amplitude * randomRange(VARIATION.min, VARIATION.max);
        this.frequency = wiggle.frequency * randomRange(VARIATION.min, VARIATION.max);
        this.phase = randomAngle();
    }

    update(particle, dt){
        if (particle.age < SLIDE_DURATION){
            // Phase 1: Moving outward and slowing down
            particle.x += particle.vx * dt;
            particle.y += particle.vy * dt;
            particle.vx = expDecay(particle.vx, FRICTION, dt);
            particle.vy = expDecay(particle.vy, FRICTION, dt);
        } else {
            // Phase 2: Resting, gravity, and wiggle effect
            const restTime = particle.age - SLIDE_DURATION;
            particle.vx += particle.gravity.x * dt;
            particle.vy += particle.gravity.y * dt;
            particle.x += particle.vx * dt;
            particle.y += particle.vy * dt;
            if (!this.amplitude) return;

            const buildUpProgress = Math.min(restTime / WIGGLE_RAMP_TIME, 1);
            const angularFreq = this.frequency * Math.PI * 2;
            particle.x += this.amplitude * buildUpProgress * angularFreq * Math.cos(restTime * angularFreq + this.phase) * dt;
        }
    }
}