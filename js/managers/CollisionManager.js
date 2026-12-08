import { EVENTS } from "../core/constants.js";

export class CollisionManager {
    constructor(collisionSystem, events){
        this.collisionSystem = collisionSystem;
        this.events = events;
    }

    update(player, enemies, projectiles = []){
        this.checkPlayerVsEnemies(player, enemies);
        this.checkProjectilesVsEnemies(projectiles, enemies);
    }

    checkPlayerVsEnemies(player, enemies){
        for (const enemy of enemies){
            if (!enemy.active) continue;
            if (enemy.animator.is("death") || enemy.animator.is("spawn")) continue;
            if (this.collisionSystem.checkCircleCircle(player, enemy)){

                const pc = player.getCollisionCenter();
                const ec = enemy.getCollisionCenter();
                const dx = pc.x - ec.x;
                const dy = pc.y - ec.y;
                // const dx = (player.x + player.width / 2) - (enemy.x + enemy.width / 2);
                // const dy = (player.y + player.height / 2) - (enemy.y + enemy.height / 2);
                const dist = Math.sqrt(dx * dx + dy * dy);
                const nx = dist > 0 ? dx / dist : 1;
                const ny = dist > 0 ? dy / dist : 0;
                
                const enemyDamageApplied = enemy.takeDamage(player.collisionDamage);
                if (enemyDamageApplied){
                    if (enemy.isDead()){
                        this.events.emit(EVENTS.ENEMY_DIED, enemy);
                    } else {
                        this.events.emit(EVENTS.ENEMY_DAMAGED, enemy);
                        if (enemy.data.pushbackTarget === 'enemy'){
                            enemy.applyPushback(-nx, -ny, enemy.pushbackForce);
                        }
                    }
                }

                /* if (enemyDamageApplied){
                    this.events.emit(EVENTS.ENEMY_DAMAGED, enemy);
                    if (enemy.isDead()){
                        this.events.emit(EVENTS.ENEMY_DIED, enemy);
                    // } else if (enemy.data.pushbackTarget === "enemy"){
                    //     enemy.applyPushback(-nx, -ny, enemy.data.pushbackForce);
                    // }
                    if (enemy.data.pushbackTarget === "enemy"){
                        enemy.applyPushback(-nx, -ny, enemy.data.pushbackForce);
                    }
                }  */

                const playerDamageApplied = player.takeDamage(enemy.collisionDamage);
                if (playerDamageApplied){
                    this.events.emit(EVENTS.PLAYER_DAMAGED, player.health, player.maxHealth);
                    if (player.isDead()){
                        this.events.emit(EVENTS.PLAYER_DIED);
                        return;
                    }
                    if (enemy.data.pushbackTarget === "player"){
                        player.applyPushback(nx, ny, player.pushbackForce);
                    }
                }
            }
        }
    }

    checkProjectilesVsEnemies(projectiles, enemies){
        for (const proj of projectiles){
            if (!proj.active) continue;

            for (const enemy of enemies){
                if (!enemy.active) continue;
                if (enemy.animator.is("death") || enemy.animator.is("spawn")) continue;

                if (this.collisionSystem.checkCircleCircle(proj, enemy)){
                    proj.active = false;

                    const damage = proj.collisionDamage ?? 1;
                    const enemyDamageApplied = enemy.takeDamage(damage);
                    if (enemyDamageApplied){
                        if (enemy.isDead()){
                            this.events.emit(EVENTS.ENEMY_DIED, enemy);
                        } else {
                            this.events.emit(EVENTS.ENEMY_DAMAGED, enemy);
                        }
                    }

                    break; // One projectile hits one enemy and is consumed
                }
            }
        }
    }
}