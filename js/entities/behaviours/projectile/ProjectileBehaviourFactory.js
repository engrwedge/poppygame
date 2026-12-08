import { StraightUpBehaviour } from "./StraightUpBehaviour.js";

export class ProjectileBehaviourFactory {
    static create(behaviourType, options = {}) {
        switch (behaviourType) {
            case "straightUp":
            case "straight":
                return new StraightUpBehaviour(options.speed);
            default:
                console.warn(`Unknown behaviour type: ${behaviourType}`);
                return new StraightUpBehaviour(options.speed);
        }
    }
}