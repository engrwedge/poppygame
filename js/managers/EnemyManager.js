import { enemyData } from "../data/enemyData.js";
import { Enemy } from "../entities/Enemy.js";
import { ObjectPooler } from "../utils/ObjectPooler.js";
import { EnemyBehaviourFactory } from "../entities/behaviours/enemy/EnemyBehaviourFactory.js";
import { ENEMY_POOL_SIZE, ENEMY_DESPAWN_MARGIN, EVENTS } from "../core/constants.js";

export class EnemyManager {
    constructor(events){
        this.pools = {};
        this.events = events;

        // create a pool for each enemy type
        for (const type in enemyData){
            this.pools[type] = new ObjectPooler(() => {
                const data = enemyData[type];
                const behaviour = EnemyBehaviourFactory.create(data.behaviourType);
                const enemy = new Enemy(data, behaviour);
                enemy.events = this.events;
                return enemy;
            }, ENEMY_POOL_SIZE);
        }
        /* this.pool = new ObjectPooler(() => {
            const data = enemyData.drifter;
            const behaviour = BehaviourFactory.create(data.behaviourType);
            return new Enemy(data, behaviour);
        }, ENEMY_POOL_SIZE); */
    }

    spawn(type, x, y){
        const pool = this.pools[type];
        if (!pool){
            console.warn(`Unknown enemy type: ${type}`);
            return null;
        }
        const enemy = pool.get();
        enemy.events = this.events;
        enemy.spawn(x, y);
        this.events.emit(EVENTS.ENEMY_SPAWNED, enemy);
        return enemy;
    }

    getActiveEnemies(){
        const enemies = [];
        for (const type in this.pools){
            enemies.push(...this.pools[type].active);
        }
        return enemies;
    }

    update(dt, player, camera){
        for (const type in this.pools){
            this.pools[type].updateAll(dt, player);
        }
        this._despawnOutsideView(camera);
    }

    reset(){
        for (const type in this.pools){
            this.pools[type].releaseAll();
        }
    }

    _despawnOutsideView(camera){
        const view = camera.getViewBounds();
        const left = view.left - ENEMY_DESPAWN_MARGIN;
        const right = view.right + ENEMY_DESPAWN_MARGIN;
        const top = view.top - ENEMY_DESPAWN_MARGIN;
        const bottom = view.bottom + ENEMY_DESPAWN_MARGIN;

        for (const type in this.pools){
            const pool = this.pools[type];

            for (let i = pool.active.length - 1; i >= 0; i--){
                const enemy = pool.active[i];

                if (
                    enemy.x + enemy.width < left ||
                    enemy.x > right ||
                    enemy.y + enemy.height < top ||
                    enemy.y > bottom
                ){
                    pool.release(enemy);
                }
            }
        }
    }
}