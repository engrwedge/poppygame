import { GAME_WIDTH, GAME_HEIGHT, GRID_SIZE, GAME_STATES, WORLD_WIDTH, WORLD_HEIGHT, BG_SCROLL_SPEED } from "../core/constants.js";
import { backgroundData } from "../data/backgroundData.js";

const FLASH_MIN_ALPHA   = 0.1;
const FLASH_ALPHA_RANGE = 0.8;
const FLASH_SPEED       = 10;

const HEALTH_BAR_HEIGHT = 4;
const HEALTH_BAR_OFFSET = 6;
const HEALTH_BAR_BG     = "rgba(0, 0, 0, 0.6)";
const HEALTH_BAR_FILL   = "#ff5f6d";

const SHADOW_COLOR      = "rgba(0, 0, 0, 0.15)";
const SHADOW_SQUASH     = 0.5;
const PARTICLE_ELLIPSE_SQUASH = 0.5;

export class RenderSystem {
    constructor(canvas, imageManager){
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.imageManager = imageManager;
        this.bgScrollY = 0;
        this.applySettings();
    }

    applySettings(){
        this.ctx.imageSmoothingEnabled = false;
    }

    update(dt){
        this.bgScrollY = (this.bgScrollY + BG_SCROLL_SPEED * dt) % WORLD_HEIGHT;
    }

    resetBackground(){
        this.bgScrollY = 0;
    }

    render(state, player, enemies = [], particles = [], projectiles = [], debug = false, camera) {
        if (state === GAME_STATES.MENU) {
            this._renderMenuBackground();
        } else {
            this.ctx.fillStyle = "#0f3460";
            this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

            this.ctx.save();

            if (camera) camera.applyTransform(this.ctx);
            this._renderBackground();
            this._renderParticles(particles, "background");
            this._renderParticles(projectiles, "background");
            this._renderSortedEntities(player, enemies);
            this._renderParticles(particles, "foreground");
            this._renderParticles(projectiles, "foreground");
            if (debug) {
                this._renderGrid(camera);
                this._renderDebugOverlay(player, enemies);
            }
            this.ctx.restore();
        }
    }

    _renderPlayer(player){
        if (player.invincible && !player.animator.is("death")){
            this.ctx.globalAlpha = FLASH_MIN_ALPHA + FLASH_ALPHA_RANGE * Math.abs(Math.sin(player.invincibilityTimer * FLASH_SPEED));
        }

        const frame = player.animator.getCurrentFrame();
        const sheetImage = frame ? this.imageManager.get(frame.sheet) : null;
        const x = this._snap(player.x);
        const y = this._snap(player.y);

        if (frame && sheetImage){
            this.ctx.drawImage(
                sheetImage,
                frame.sx, frame.sy, frame.sw, frame.sh,
                x, y, player.width, player.height
            );
        } else {
            //  fallback
            this.ctx.fillStyle = "#1a1a2e";
            this.ctx.fillRect(x, y, player.width, player.height);
        }

        this.ctx.globalAlpha = 1;
    }

    _renderParticles(particles, layer){
        for (let i = 0; i < particles.length; i++){
            const p = particles[i];
            if (!p.active || p.layer !== layer) continue;
            if (p.fade){
                this.ctx.globalAlpha = 1 - p.age / p.lifetime;
            }

            switch(p.shape){
                case "circle":
                    this._drawCircleParticle(p);
                    break;
                case "image":
                    this._drawImageParticle(p);
                    break;
                case "ellipse":
                    this._drawEllipseParticle(p);
                    break;
                case "rectangle":
                default:
                    this._drawRectangleParticle(p);
                    break;
            }
            this.ctx.globalAlpha = 1;
        }
    }

    _drawRectangleParticle(p){
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    _drawCircleParticle(p){
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
    }

    _drawEllipseParticle(p){
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.ellipse(p.x, p.y, p.size / 2, p.size / 2 * PARTICLE_ELLIPSE_SQUASH, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    _drawImageParticle(p){
        const img = p.image ? this.imageManager.get(p.image) : null;
        if (img){
            const x = this._snap(p.x - p.size / 2);
            const y = this._snap(p.y - p.size / 2);
            this.ctx.drawImage(img, x, y, p.size, p.size);
        }else {
            this._drawRectangleParticle(p);
        }
    }

    _renderSortedEntities(player, enemies){
        const drawOrder = [player, ...enemies.filter(e => e.active)];
        drawOrder.sort((a, b) => a.getGroundY() - b.getGroundY());
        for (const entity of drawOrder){
            this._renderShadow(entity);
            if (entity === player){
                this._renderPlayer(player);
            }else {
                this._renderEnemy(entity);
            }
        }
    }

    _renderEnemy(enemy){
        const frame = enemy.animator.getCurrentFrame();
        const sheetImage = frame ? this.imageManager.get(frame.sheet) : null;
        const x = this._snap(enemy.x);
        const y = this._snap(enemy.y);
        if (enemy.invincible && !enemy.animator.is("death")){
        this.ctx.globalAlpha = FLASH_MIN_ALPHA + FLASH_ALPHA_RANGE * Math.abs(Math.sin(enemy.invincibilityTimer * FLASH_SPEED));
        }
        if (frame && sheetImage){
            this.ctx.save();
            if (enemy.facingLeft){
                this.ctx.translate(x + enemy.width, y);
                this.ctx.scale(-1, 1);
                this.ctx.drawImage(sheetImage, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, enemy.width, enemy.height);
            }else {
                this.ctx.drawImage(sheetImage, frame.sx, frame.sy, frame.sw, frame.sh, x, y, enemy.width, enemy.height);
            }
            this.ctx.restore();               
        } else {
            // fallback
            this.ctx.fillStyle = enemy.data.color;
            this.ctx.fillRect(x, y, enemy.width, enemy.height);
        }
        this.ctx.globalAlpha = 1;
        if (enemy.health < enemy.maxHealth && !enemy.animator.is("death")){
            this._renderEnemyHealthBar(enemy);
        }
    }

    _renderEnemyHealthBar(enemy){
        const percent = enemy.health / enemy.maxHealth;
        const x = this._snap(enemy.x);
        const y = this._snap(enemy.y - HEALTH_BAR_OFFSET - HEALTH_BAR_HEIGHT);
        const w = enemy.width;

        this.ctx.fillStyle = HEALTH_BAR_BG;
        this.ctx.fillRect(x, y, w, HEALTH_BAR_HEIGHT);

        this.ctx.fillStyle = HEALTH_BAR_FILL;
        this.ctx.fillRect(x, y, Math.ceil(w * percent), HEALTH_BAR_HEIGHT);
    }

    _renderGrid(camera){
        this.ctx.strokeStyle = "rgba(255,255,255,0.2)";
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();

        const view = camera.getViewBounds();

        const startX = Math.floor(view.left / GRID_SIZE) * GRID_SIZE;
        const startY = Math.floor(view.top / GRID_SIZE) * GRID_SIZE;

        for (let x = startX; x < view.right; x += GRID_SIZE){
            this.ctx.moveTo(x, view.top);
            this.ctx.lineTo(x, view.bottom);
        }
        for (let y = startY; y < view.bottom; y += GRID_SIZE){
            this.ctx.moveTo(view.left, y);
            this.ctx.lineTo(view.right, y);
        }
        this.ctx.stroke();
    }

    _renderDebugOverlay(player, enemies){
        this.ctx.save();
        this.ctx.lineWidth = 2;

        this.ctx.strokeStyle = "green";
        this._debugDrawCollisionCircle(player);
        for (const enemy of enemies){
            if (enemy.active) this._debugDrawCollisionCircle(enemy);
        }

        this.ctx.strokeStyle = "yellow";
        this._debugDrawGroundLine(player);
        for (const enemy of enemies){
            if (enemy.active) this._debugDrawGroundLine(enemy);
        }

        this.ctx.restore();
    }

    _debugDrawCollisionCircle(entity){
        const c = entity.getCollisionCenter();
        const r = entity.collisionRadius;
        this.ctx.beginPath();
        this.ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
        this.ctx.stroke();
    }

    _debugDrawGroundLine(entity){
        const y = entity.getGroundY();
        this.ctx.beginPath();
        this.ctx.moveTo(entity.x, y);
        this.ctx.lineTo(entity.x + entity.width, y);
        this.ctx.stroke();
    }

    _renderBackground(){
        const image = this.imageManager.get(backgroundData.gameBackground);
        if (image){
            const offset = this._snap(this.bgScrollY);
            this.ctx.drawImage(image, 0, offset - WORLD_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT);
            this.ctx.drawImage(image, 0, offset, WORLD_WIDTH, WORLD_HEIGHT);
        } else {
            this.ctx.fillStyle = "#0f3460";
            this.ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        }
    }

    _renderMenuBackground(){
        const image = this.imageManager.get(backgroundData.menuBackground);
        if (image){
            this.ctx.drawImage(image, 0, 0, GAME_WIDTH, GAME_HEIGHT);
        } else {
            this.ctx.fillStyle = "#0f3460";
            this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        }
    }

    _renderShadow(entity){
        const x = this._snap(entity.x + entity.width / 2);
        const y = this._snap(entity.getGroundY());
        const rx = entity.collisionRadius;

        this.ctx.fillStyle = SHADOW_COLOR;
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, rx, rx * SHADOW_SQUASH, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    _snap(value){
        return Math.floor(value);
    }
}