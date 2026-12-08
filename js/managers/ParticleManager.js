import { ObjectPooler } from "../utils/ObjectPooler.js";
import { Particle } from "../entities/Particle.js";
import { ParticleBehaviourFactory } from "../entities/behaviours/particle/ParticleBehaviourFactory.js";
import { particleData } from "../data/particleData.js";
import { EVENTS, PARTICLE_POOL_SIZE } from "../core/constants.js";
import { randomRange, randomAngle } from "../utils/mathUtils.js";

export class ParticleManager {
    constructor(events){
        this.particlePool = new ObjectPooler(() => new Particle(), PARTICLE_POOL_SIZE);
        this._registerEvents(events);
    }

    _registerEvents(events){
        events.on(EVENTS.ENEMY_SPAWNED, (enemy) => {
            const p = enemy.data.particles?.spawn;
            if (!p) return;
            this.spawnEffect(p.type, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, {count: p.count, groundY: enemy.getGroundY()});
        });
        events.on(EVENTS.ENEMY_DAMAGED, (enemy) => {
            const p = enemy.data.particles?.hit;
            if (!p) return;
            this.spawnEffect(p.type, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, {color: enemy.data.color, count: p.count, groundY: enemy.getGroundY()});
        });
        events.on(EVENTS.ENEMY_DIED, (enemy) => {
            const p = enemy.data.particles?.death;
            if (!p) return;
            this.spawnEffect(p.type, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, {color: enemy.data.color, count: p.count, groundY: enemy.getGroundY()});
        });
        events.on("particle:spawn", ({ type, x, y, opts } = {}) => {
            if (!type) return;
            this.spawnEffect(type, x, y, opts);
        });
    }

    spawnEffect(type, x, y, opts = {}){
        const data = particleData[type];
        if (!data){
            console.warn(`Unknown particle type: ${type}`);
            return;
        }
        const count = opts.count ?? data.count;
        const color = opts.color ?? data.color;

        for (let i = 0; i < count; i++){
            const p = this.particlePool.get();
            const angle = randomAngle();
            const speed = randomRange(data.speed.min, data.speed.max);
            const size = randomRange(data.size.min, data.size.max);

            p.active = true;
            p.x = x;
            p.y = y;
            p.vx = Math.cos(angle) * speed;
            p.vy = Math.sin(angle) * speed;
            p.lifetime = data.lifetime;
            p.age = 0;
            p.size = size;
            p.baseSize = size;
            p.color = color;
            p.fade = data.fade;
            p.shrink = data.shrink;
            p.gravity.x = data.gravity.x;
            p.gravity.y = data.gravity.y;
            p.shape = data.shape ?? "rectangle";
            p.layer = data.layer ?? "foreground";
            p.image = data.image ?? null;
            p.behaviour = ParticleBehaviourFactory.create(data.behaviourType, { originX: x, originY: y, wiggle: data.wiggle, groundY: opts.groundY });
        }
    }

    update(dt){
        this.particlePool.updateAll(dt);
    }

    reset(){
        this.particlePool.releaseAll();
    }

    getActiveParticles(){
        return this.particlePool.active;
    }
}