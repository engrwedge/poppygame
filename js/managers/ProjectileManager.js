import { ObjectPooler } from '../utils/ObjectPooler.js';
import { Projectile } from '../entities/Projectile.js';
import { ProjectileBehaviourFactory } from '../entities/behaviours/projectile/ProjectileBehaviourFactory.js';
import { projectileData } from '../data/projectileData.js';
import { EVENTS, PROJECTILE_POOL_SIZE } from '../core/constants.js';

export class ProjectileManager {
    constructor(events){
        this.projectilePool = new ObjectPooler(() => new Projectile(), PROJECTILE_POOL_SIZE);
        this._registerEvents(events);
    }

    update(dt){
        this.projectilePool.updateAll(dt);
    }
    
    spawnEffect(type, x, y, opts = {}) {
        const data = projectileData[type];
        if (!data) {
            console.warn(`Unknown projectile type: ${type}`);
            return;
        }
        const count = opts.count ?? data.count;
        const color = opts.color ?? data.color;
        const speed = opts.speed ?? data.speed;

        for (let i = 0; i < count; i++) {
            const p = this.projectilePool.get();

            p.active = true;
            p.x = x;
            p.y = y;
            p.vx = 0;
            p.vy = -speed;
            p.speed = speed;
            p.width = data.width ?? p.size;
            p.height = data.height ?? p.size;
            p.collisionDamage = data.collisionDamage ?? 1;
            p.collisionRadius = data.collisionRadius ?? 10;
            p.collisionOffsetY = data.collisionOffsetY ?? 0;
            p.groundOffsetY = data.groundOffsetY ?? 0;
            p.lifetime = opts.lifetime ?? data.lifetime ?? 2;
            p.age = 0;
            p.size = data.size ?? data.width ?? 4;
            p.baseSize = p.size;
            p.color = color;
            p.fade = data.fade ?? false;
            p.shrink = data.shrink ?? false;
            p.gravity.x = data.gravity?.x ?? 0;
            p.gravity.y = data.gravity?.y ?? 0;
            p.shape = data.shape ?? 'rectangle';
            p.layer = data.layer ?? 'foreground';
            p.image = data.image ?? null;
            p.behaviour = ProjectileBehaviourFactory.create(data.behaviourType, {
                originX: x,
                originY: y,
                speed
            });
        }
    }
    
    reset(){
        this.projectilePool.releaseAll();
    }

    getActiveProjectiles(){
        return this.projectilePool.active;
    }

    _registerEvents(events) {
    events.on("projectile:spawn", ({ type, x, y, opts }) => {
        this.spawnEffect(type, x, y, opts);
    });
}
}