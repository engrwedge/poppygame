import { CAMERA_SMOOTHING } from "./constants.js";
import { clamp, randomRange } from "../utils/mathUtils.js";

export class Camera {
    constructor(viewportWidth, viewportHeight, worldWidth, worldHeight, anchorX = viewportWidth / 2, anchorY = viewportHeight / 2){
        this.viewportWidth = viewportWidth;
        this.viewportHeight = viewportHeight;
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
        this.anchorX = anchorX;
        this.anchorY = anchorY;

        this.x = 0;
        this.y = 0;
        this.shakeDuration = 0;
        this.shakeTimer = 0;
        this.shakeMagnitude = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
    }

    shake(magnitude, duration){
        if (magnitude >= this.shakeMagnitude){
            this.shakeMagnitude = magnitude;
            this.shakeDuration = duration;
            this.shakeTimer = duration;
        }
    }

    _resetShake(){
        this.shakeDuration = 0;
        this.shakeTimer = 0;
        this.shakeMagnitude = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
    }

    update(dt){
        if (this.shakeTimer <= 0) return;
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const strength = this.shakeMagnitude * (this.shakeTimer / this.shakeDuration);
        const rawX = randomRange(-strength, strength);
        const rawY = randomRange(-strength, strength);

        this.shakeOffsetX = rawX;
        this.shakeOffsetY = rawY;

        if (this.shakeTimer === 0){
            this._resetShake();
        }
    }

    snapTo(target){
        this.x = this._clampX(this._centerXFor(target));
        this.y = this._clampY(this._centerYFor(target));
        this._resetShake();
    }

    follow(target, dt){
        const t = 1 - Math.exp(-CAMERA_SMOOTHING * dt);

        const targetX = this._clampX(this._centerXFor(target));
        const targetY = this._clampY(this._centerYFor(target));

        this.x += (targetX - this.x) * t;
        this.y += (targetY - this.y) * t;

        this.x = this._clampX(this.x);
        this.y = this._clampY(this.y);
    }

    getViewBounds(){
        return {
            left: this.x,
            top: this.y,
            right: this.x + this.viewportWidth,
            bottom: this.y + this.viewportHeight,
        }
    }

    applyTransform(ctx){
        ctx.translate(-Math.floor(this.x + this.shakeOffsetX), -Math.floor(this.y + this.shakeOffsetY));
    }

    _centerXFor(target){
        return target.x + target.width / 2 - this.anchorX;
    }

    _centerYFor(target){
        return target.y + target.height / 2 - this.anchorY;
    }

    _clampX(x){
        const maxX = Math.max(0, this.worldWidth - this.viewportWidth);
        return clamp(x, 0, maxX);
    }

    _clampY(y){
        const maxY = Math.max(0, this.worldHeight - this.viewportHeight);
        return clamp(y, 0, maxY);
    }
}