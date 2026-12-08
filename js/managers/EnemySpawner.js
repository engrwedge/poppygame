import { ENEMY_SPAWN_INTERVAL, ENEMY_SPAWN_MARGIN, PLAY_AREA_TOP } from "../core/constants.js";
import { enemyData } from "../data/enemyData.js";
import { randomRange } from "../utils/mathUtils.js";

export class EnemySpawner {
    constructor(enemyManager){
        this.enemyManager = enemyManager;
        this.spawnTimer = 0;
        this.spawnInterval = ENEMY_SPAWN_INTERVAL;
        // Cache enemy types from data
        this.enemyTypes = [];
        for (const type in enemyData){
            this.enemyTypes.push(type);
        }
    }
    update(dt, camera){
        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval){
            this._spawnWave(camera);
            this.spawnTimer -= this.spawnInterval;
        }
    }
    _spawnWave(camera){
        // choose random enemy type
        const type = this.enemyTypes[Math.floor(Math.random() * this.enemyTypes.length)];
        const data = enemyData[type];
        const view = camera.getViewBounds();

        // enforce PLAY_AREA_TOP constraint on the upper bound of the view
        // const validTop = Math.max(view.top, PLAY_AREA_TOP);

        if (data.spawnInView){
            // inset by width/height so the whole sprite lands inside the view, not just its top-left corner
            const x = randomRange(view.left, view.right - data.width);
            const y = randomRange(view.top, view.bottom - data.height);
            this.enemyManager.spawn(type, x, y);
            return;
        }
        
        // disable top-edge spawning entirely if the camera top is out of bounds
        /* const canSpawnTop = (view.top - ENEMY_SPAWN_MARGIN) >= PLAY_AREA_TOP;
        const availableEdges = canSpawnTop ? [0, 1, 2, 3] : [1, 2, 3];

        // spawn it at random edge
        const edge = availableEdges[Math.floor(Math.random() * availableEdges.length)];
        let x, y;

        switch(edge){
            case 0: // top
                x = randomRange(view.left, view.right);
                y = view.top - ENEMY_SPAWN_MARGIN;
                break;
            case 1: // right
            case 3: // left
                x = edge === 1 ? view.right + ENEMY_SPAWN_MARGIN : view.left - ENEMY_SPAWN_MARGIN;
                y = randomRange(validTop, view.bottom);
                break;
            case 2: // bottom
                x = randomRange(view.left, view.right);
                y = view.bottom + ENEMY_SPAWN_MARGIN;
                break;
        } */
        const x = randomRange(view.left, view.right);
        const y = view.top - ENEMY_SPAWN_MARGIN;
        this.enemyManager.spawn(type, x, y);
    }
    reset(){
        this.spawnTimer = 0;
    }
}