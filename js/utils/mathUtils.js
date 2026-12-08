//  Clamps `value` to the inclusive range [min, max]
export function clamp(value, min, max){
    return Math.max(min, Math.min(max, value));
}

// Returns a random number in [min, max]
export function randomRange(min, max){
    return min + Math.random() * (max-min);
}

// Returns angle in radians, [0, 2π]
export function randomAngle(){
    return Math.random() * Math.PI * 2;
}

// Multiplicative exponential decay toward 0, frame-rate independent
export function expDecay(value, rate, dt){
    return value * Math.exp(-rate * dt);
}