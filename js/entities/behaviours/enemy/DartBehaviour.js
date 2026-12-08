export class DartBehaviour {
    constructor(trailInterval = 0.1) {
        this.trailInterval = trailInterval;
        this.trailTimer = 0;
    }

    update(enemy, dt) {
        if (!enemy.active) return;

        const prevX = enemy.x;
        const prevY = enemy.y;

        // Moves straight down in standard screen coordinates
        enemy.y += enemy.speed * dt;
        enemy.animator?.play("move");

        const moveParticle = enemy.data?.particles?.move;
        const moved = enemy.x !== prevX || enemy.y !== prevY;

        if (moved && moveParticle?.type) {
            this.trailTimer += dt;
            if (this.trailTimer >= this.trailInterval) {
                this.trailTimer = 0;

                const offsetX = moveParticle.offsetX ?? 0;
                const offsetY = moveParticle.offsetY ?? -10; // negative moves up above enemy.y

                enemy.events?.emit("particle:spawn", {
                    type: moveParticle.type,
                    x: enemy.x + enemy.width / 2 + offsetX,
                    y: enemy.y + offsetY,
                    opts: {
                        count: moveParticle.count ?? 1,
                        color: enemy.data?.color,
                        groundY: enemy.getGroundY?.()
                    }
                });
            }
        } else {
            this.trailTimer = 0;
        }
    }

    reset() {
        this.trailTimer = 0;
    }
}