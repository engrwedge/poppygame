import { PLAY_AREA_TOP } from "../core/constants.js";
import { Entity } from "./Entity.js";

export class Enemy extends Entity {
    constructor(data, behaviour){
        super(data);
        this.data = data;
        this.behaviour = behaviour;
        this.active = false;
        this.facingLeft = false;
    }

    spawn(x, y){
        this.reset();
        this.x = x;
        this.y = y;
        this.active = true;
    }

    reset(){
        super.reset();
        this.active = false;
        this.facingLeft = false;
        if (this.behaviour.reset){
            this.behaviour.reset();
        }
    }

    update(dt, player){
        if (!this.active) return;

        this._updatePushback(dt);
        this._updateInvincibility(dt);

        if (this.animator.is("death")){
            this.animator.update(dt);
            if (this.animator.finished) this.active = false;
            return;
        }
        if (!this.animator.is("hit") && !this.animator.is("spawn")){
            const oldX = this.x;
            this.behaviour.update(this, dt, player);
            if (this.x !== oldX) this.facingLeft = this.x < oldX;
        }
        this._clampToPlayAreaTop();
        this.animator.update(dt);
    }

    _clampToPlayAreaTop(){
        // Not a full-bounds clamp: world edges are handled by despawn distance, not position (see EnemyManager)
        this.y = Math.max(PLAY_AREA_TOP, this.y);
    }
}