import { playerData } from "../data/playerData.js";
import { enemyData } from "../data/enemyData.js";
import { particleData } from "../data/particleData.js";
import { projectileData } from "../data/projectileData.js";
import { backgroundData } from "../data/backgroundData.js";

export class ImageManager {
    constructor(){
        this.images = {}; 
    }

    _load(name, path){
        return new Promise((resolve) => {
            const img = new Image();
            
            this.images[name] = { img, loaded:false };
            
            img.onload = () => {
                this.images[name].loaded = true;
                // console.log(`[DEV] Image loaded: ${name}`);
                resolve();
            };
            
            img.onerror = () => {
                console.warn(`Image failed: ${name} (will use fallback)`);
                resolve();
            }

            img.src = path;
        })
    }
    
    get(name){
        return this.images[name]?.loaded ? this.images[name].img : null;
    }

    async loadAll(){
        const imageEntries = [
            ...Object.values(enemyData).flatMap(e => e.animData.sheets.map(sheet => ({ name: sheet, path: `./images/${sheet}.png` }))),
            ...playerData.animData.sheets.map(sheet => ({ name: sheet, path: `./images/${sheet}.png` })),
            ...Object.values(particleData).filter(p => p.shape === "image" && p.image).map(p => ({ name: p.image, path: `./images/${p.image}.png` })),
            ...Object.values(projectileData).filter(p => p.shape === "image" && p.image).map(p => ({ name: p.image, path: `./images/${p.image}.png` })),
            {name: backgroundData.gameBackground, path: `./images/${backgroundData.gameBackground}.png`},
            {name: backgroundData.menuBackground, path: `./images/${backgroundData.menuBackground}.png`},
            { name: "heart", path: "./images/heart.png" },
            { name: "heart_white", path: "./images/heart_white.png" },
            { name: "heart_empty", path: "./images/heart_empty.png" },
        ];

        await Promise.all(imageEntries.map(({ name, path }) => this._load(name, path)));
        // TODO: remove before shipping
        const DEBUG_LOAD_DELAY = 1000;
        await new Promise(resolve => setTimeout(resolve, DEBUG_LOAD_DELAY));
    }
}