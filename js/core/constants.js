export const GAME_WIDTH = 540;
export const GAME_HEIGHT = 960;

export const WORLD_WIDTH = 540;
export const WORLD_HEIGHT = 960;
// Top visual buffer: visible to the camera, but off-limits for movement
export const PLAY_AREA_TOP = 0;

export const GRID_SIZE = 40;
export const ASPECT_RATIO = GAME_WIDTH / GAME_HEIGHT;
export const CANVAS_MARGIN = 0;
export const BG_SCROLL_SPEED = 140; // world px/sec

// Screen coordinates the camera locks onto (defaults to center)
export const CAMERA_ANCHOR_X = GAME_WIDTH / 2;
export const CAMERA_ANCHOR_Y = GAME_HEIGHT / 1.5;
export const CAMERA_SMOOTHING = 5;
export const CAMERA_SHAKE_MAGNITUDE = 10; // px
export const CAMERA_SHAKE_DURATION = 0.45; // seconds

export const GAME_STATES = {
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "gameOver",
    MISSION_COMPLETE: "missionComplete",
};

export const ENEMY_DESPAWN_MARGIN = 200;
export const ENEMY_SPAWN_MARGIN = 100;
export const ENEMY_SPAWN_INTERVAL = 0.5;
export const DEFAULT_INVINCIBILITY_DURATION = 1.5;
export const PUSHBACK_DECAY = 800;

export const PROJECTILE_DESPAWN_MARGIN = 200;
export const PROJECTILE_SPAWN_MARGIN = 100;
export const PROJECTILE_SPAWN_INTERVAL = 2;

export const ENEMY_POOL_SIZE = 20;
export const PARTICLE_POOL_SIZE = 200;
export const PROJECTILE_POOL_SIZE = 200;

export const EVENTS = {
    // Audio
    SOUND: "sound",
    // Game state
    GAME_START: "game:start",
    // GAME_PAUSE: "game:pause",
    GAME_RESUME: "game:resume",
    GAME_RETURN_TO_MENU: "game:returnToMenu",
    MISSION_COMPLETE: "mission:complete",
    // player
    PLAYER_DAMAGED: "player:damaged",
    PLAYER_DIED: "player:died",
    // enemy
    ENEMY_SPAWNED: "enemy:spawned",
    ENEMY_DAMAGED: "enemy:damaged",
    ENEMY_DIED: "enemy:died",
    ENEMY_KILLED_COUNT: "enemy:killedCount",
};