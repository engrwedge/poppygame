export class StraightUpBehaviour {
    constructor(speed = null) {
        this.speed = speed;
    }

    update(projectile, dt) {
        if (!projectile.active) return;

        const speed = this.speed ?? projectile.speed ?? 400;
        projectile.vx = 0;
        projectile.vy = -speed;

        projectile.x += projectile.vx * dt;
        projectile.y += projectile.vy * dt;

        projectile.vx += projectile.gravity.x * dt;
        projectile.vy += projectile.gravity.y * dt;

        if (projectile.y <= 0) {
            projectile.active = false;
        }
    }
}