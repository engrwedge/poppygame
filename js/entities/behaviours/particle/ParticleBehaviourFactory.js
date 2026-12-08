import { ImplosionBehaviour } from "./ImplosionBehaviour.js";
import { RadialBehaviour } from "./RadialBehaviour.js";
import { StickBehaviour } from "./StickBehaviour.js";

export class ParticleBehaviourFactory {
    static create(behaviourType, opts = {}){
        switch(behaviourType){
            case "radial":
                return new RadialBehaviour(opts.wiggle);
            case "implosion":
                return new ImplosionBehaviour(opts.originX, opts.originY);
            case "stick":
                return new StickBehaviour(opts.groundY);
            default:
                console.warn(`Unknown particle behaviour type: ${behaviourType}`);
                return new RadialBehaviour(opts.wiggle);
        }
    }
}