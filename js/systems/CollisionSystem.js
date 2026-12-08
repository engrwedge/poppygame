export class CollisionSystem {
    checkCircleCircle(a,b){
        const ac = a.getCollisionCenter();
        const bc = b.getCollisionCenter();

        /* const ax = a.x + a.width / 2;
        const ay = a.y + a.height / 2;

        const bx = b.x + b.width / 2;
        const by = b.y + b.height / 2; */

        const dx = ac.x - bc.x;
        const dy = ac.y - bc.y;
        const distSq = dx * dx + dy * dy;

        const radSum = a.collisionRadius + b.collisionRadius;

        return distSq < radSum * radSum;
    }
}