export const projectileData = {

    bullet: {
        width: 10,
        height: 10,
        speed: 300,
        lifetime: 10,
        collisionDamage: 1,
        collisionRadius: 10,
        collisionOffsetY: 0, // shifts the collision circle from sprite-center
        groundOffsetY: 10, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "straightUp",
        count: 1,
        color: "#000",
        shape: "image",
        image: "bullet"
    },
};