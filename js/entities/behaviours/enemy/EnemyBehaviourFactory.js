import { SeekBehaviour } from "./SeekBehaviour.js";
import { DriftBehaviour } from "./DriftBehaviour.js";
import { DartBehaviour } from "./DartBehaviour.js";

export class EnemyBehaviourFactory {
    static create(behaviourType){
        switch(behaviourType){
            case "seek":
                return new SeekBehaviour();
            case "drift":
                return new DriftBehaviour();
            case "dart":
                return new DartBehaviour();
            default:
                console.warn(`Unknown behaviour type: ${behaviourType}`);
                return new SeekBehaviour(); // fallback
        }
    }
}