export const enemyData = {
    seeker: {
        width: 64,
        height: 64,
        speed: 250,
        maxHealth: 1,
        invincibilityDuration: 0.5,
        collisionDamage: 1,
        collisionRadius: 14,
        collisionOffsetY: 8, // shifts the collision circle from sprite-center
        groundOffsetY: 50, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "seek",
        color: "#000",
        pushbackForce: 580,
        pushbackTarget: "enemy",
        sounds: {
            hit:    "enemy_seeker_hit",
            death:  "enemy_seeker_death",
        },
        particles: {
            hit:    {type: "sparks", count: 10 },
            death:  {type: "implosion", count: 5 },
        },
        animData: {
            sheets:     ["enemy_seeker_sheet3"],
            frameWidth: 64,
            frameHeight: 64,
            initialState: "move",
            states: {
                // idle:   {row: 0, frameCount: 8, frameInterval: 0.15, startFrame: 0, loop: true },
                move:   {row: 1, frameCount: 3,  frameInterval: 0.03, startFrame: 0, loop: true },
                hit:    {row: 1, frameCount: 3,  frameInterval: 0.15, startFrame: 0, loop: false, locked: true, next: "move" },
                death:  {row: 0, frameCount: 3, frameInterval: 0.15, startFrame: 0, loop: false, locked: true },
            }
        }
    },
    darter: {
        width: 85,
        height: 128,
        speed: 500,
        maxHealth: 2,
        invincibilityDuration: 0.3,
        collisionDamage: 1,
        collisionRadius: 20,
        collisionOffsetY: 25, // shifts the collision circle from sprite-center
        groundOffsetY: 80, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "dart",
        color: "#ffffff",
        pushbackForce: 580,
        pushbackTarget: "enemy",
        sounds: {
            hit:    "enemy_darter_hit",
            death:  "enemy_darter_death",
        },
        particles: {
            hit:    {type: "sparks", count: 10 },
            death:  {type: "smoke2", count: 25 },
            move:   {type: "smoke", count: 5 },
        },
        animData: {
            sheets:     ["enemy_darter_sheet2"],
            frameWidth: 85,
            frameHeight: 128,
            initialState: "move",
            states: {
                // idle:   {row: 0, frameCount: 8, frameInterval: 0.15, startFrame: 0, loop: true },
                move:   {row: 1, frameCount: 11,  frameInterval: 0.04, startFrame: 0, loop: true },
                // hit:    {row: 0, frameCount: 11,  frameInterval: 0.15, startFrame: 0, loop: false, locked: true, next: "move" },
                death:  {row: 0, frameCount: 5,  frameInterval: 0.15, startFrame: 0, loop: false, locked: true },
            }
        }
    },
    /* drifter: {
        width: 64,
        height: 48,
        speed: 30,
        maxHealth: 3,
        invincibilityDuration: 0.5,
        collisionDamage: 1,
        collisionRadius: 20,
        collisionOffsetY: 5, // shifts the collision circle from sprite-center
        groundOffsetY: 45, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "drift",
        color: "#ff4444",
        // pushbackForce: 0,
        pushbackTarget: "player",
        sounds: {
            hit:    "enemy_drifter_hit",
            death:  "enemy_drifter_death",
        },
        particles: {
            hit:    {type: "puddle", count: 6 },
            death:  {type: "smoke", count: 35 },
        },
        animData: {
            sheets:     ["enemy_drifter_sheet", "enemy_drifter_sheet2", "enemy_drifter_sheet3", "enemy_drifter_sheet4"],
            frameWidth: 64,
            frameHeight: 48,
            initialState: "idle",
            states: {
                idle:   {row: 0, frameCount: 8, frameInterval: 0.15, startFrame: 0, loop: true },
                move:   {row: 1, frameCount: 6, frameInterval: 0.15, startFrame: 0, loop: true },
                hit:    {row: 2, frameCount: 6, frameInterval: 0.15, startFrame: 0, loop: false, locked: true, next: "idle" },
                death:  {row: 3, frameCount: 8, frameInterval: 0.10, startFrame: 0, loop: false, locked: true },
            }
        }
    }, */
    /* seeker: {
        width: 64,
        height: 64,
        speed: 60,
        maxHealth: 2,
        invincibilityDuration: 0.5,
        collisionDamage: 1,
        collisionRadius: 14,
        collisionOffsetY: 5, // shifts the collision circle from sprite-center
        groundOffsetY: 58, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "seek",
        color: "#000",
        pushbackForce: 580,
        pushbackTarget: "enemy",
        sounds: {
            hit:    "enemy_seeker_hit",
            death:  "enemy_seeker_death",
        },
        particles: {
            hit:    {type: "sparks", count: 10 },
            death:  {type: "implosion", count: 17 },
        },
        animData: {
            sheets:     ["enemy_seeker_sheet", "enemy_seeker_sheet2"],
            frameWidth: 64,
            frameHeight: 64,
            initialState: "move",
            states: {
                // idle:   {row: 0, frameCount: 8, frameInterval: 0.15, startFrame: 0, loop: true },
                move:   {row: 0, frameCount: 9,  frameInterval: 0.15, startFrame: 0, loop: true },
                hit:    {row: 1, frameCount: 7,  frameInterval: 0.15, startFrame: 0, loop: false, locked: true, next: "move" },
                death:  {row: 2, frameCount: 11, frameInterval: 0.10, startFrame: 0, loop: false, locked: true },
            }
        }
    }, */
    /* burrower: {
        width: 96,
        height: 96,
        speed: 35,
        maxHealth: 3,
        invincibilityDuration: 0.5,
        collisionDamage: 1,
        collisionRadius: 30,
        collisionOffsetY: 15, // shifts the collision circle from sprite-center
        groundOffsetY: 85, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "drift",
        color: "#000",
        // pushbackForce: 0,
        pushbackTarget: "player",
        spawnInView: true,
        sounds: {
            spawn:  "enemy_burrower_spawn",
            hit:    "enemy_burrower_hit",
            death:  "enemy_burrower_death",
        },
        particles: {
            spawn:  {type: "puddle", count: 20 },
            hit:    {type: "smoke", count: 10 },
            death:  {type: "puddle", count: 40 },
        },
        animData: {
            sheets:     ["enemy_burrower_sheet"],
            frameWidth: 96,
            frameHeight: 96,
            initialState: "spawn",
            states: {
                spawn:  {row: 3, frameCount: 16,  frameInterval: 0.12, startFrame: 0, loop: false, locked: true, next: "idle" },
                idle:   {row: 5, frameCount: 15,  frameInterval: 0.08, startFrame: 0, loop: true },
                move:   {row: 0, frameCount: 7,   frameInterval: 0.15, startFrame: 0, loop: true },
                hit:    {row: 1, frameCount: 11,  frameInterval: 0.10, startFrame: 0, loop: false, locked: true, next: "idle" },
                death:  {row: 4, frameCount: 14,  frameInterval: 0.10, startFrame: 0, loop: false, locked: true },
            }
        }
    }, */
    /* darter: {
        width: 96,
        height: 96,
        speed: 400,
        maxHealth: 2,
        invincibilityDuration: 0.5,
        collisionDamage: 1,
        collisionRadius: 20,
        collisionOffsetY: 5, // shifts the collision circle from sprite-center
        groundOffsetY: 90, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "drift",
        color: "#48a10c",
        pushbackForce: 400,
        pushbackTarget: "enemy",
        sounds: {
            hit:    "enemy_darter_hit",
            death:  "enemy_darter_death",
        },
        particles: {
            hit:    {type: "smoke", count: 15 },
            death:  {type: "puddle", count: 25 },
        },
        animData: {
            sheets:     ["enemy_darter_sheet"],
            frameWidth: 96,
            frameHeight: 96,
            initialState: "idle",
            states: {
                idle:   {row: 1, frameCount: 14,  frameInterval: 0.10, startFrame: 0, loop: true },
                move:   {row: 0, frameCount: 12,  frameInterval: 0.05, startFrame: 0, loop: true },
                hit:    {row: 2, frameCount: 14,  frameInterval: 0.10, startFrame: 0, loop: false, locked: true, next: "idle" },
                death:  {row: 3, frameCount: 16,  frameInterval: 0.10, startFrame: 0, loop: false, locked: true },
            }
        }
    }, */
    /* crawler: {
        width: 96,
        height: 96,
        speed: 15,
        maxHealth: 5,
        invincibilityDuration: 1.5,
        collisionDamage: 1,
        collisionRadius: 20,
        collisionOffsetY: 20, // shifts the collision circle from sprite-center
        groundOffsetY: 80, // vertical anchor point used for shadow + draw-order sorting
        behaviourType: "seek",
        color: "#010101",
        // pushbackForce: 0,
        pushbackTarget: "player",
        sounds: {
            hit:    "enemy_crawler_hit",
            death:  "enemy_crawler_death",
        },
        particles: {
            hit:    {type: "puddle", count: 15 },
            death:  {type: "puddle", count: 25 },
        },
        animData: {
            sheets:     ["enemy_crawler_sheet", "enemy_crawler_sheet2", "enemy_crawler_sheet3", "enemy_crawler_sheet4"],
            frameWidth: 96,
            frameHeight: 96,
            initialState: "move",
            states: {
                idle:   {row: 1, frameCount: 6,  frameInterval: 0.06, startFrame: 0, loop: true },
                move:   {row: 0, frameCount: 9,  frameInterval: 0.15, startFrame: 0, loop: true },
                hit:    {row: 2, frameCount: 13, frameInterval: 0.15, startFrame: 0, loop: false, locked: true, next: "move" },
                death:  {row: 3, frameCount: 14, frameInterval: 0.10, startFrame: 0, loop: false, locked: true },
            }
        }
    }, */
};