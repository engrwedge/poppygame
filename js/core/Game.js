import { GAME_WIDTH, GAME_HEIGHT, ASPECT_RATIO, CANVAS_MARGIN, GAME_STATES, EVENTS, WORLD_WIDTH, WORLD_HEIGHT, CAMERA_ANCHOR_X, CAMERA_ANCHOR_Y, CAMERA_SHAKE_MAGNITUDE, CAMERA_SHAKE_DURATION } from "./constants.js";
import { EventEmitter } from "./EventEmitter.js";
import { RenderSystem } from "../systems/RenderSystem.js";
import { Player } from "../entities/Player.js";
import { ImageManager } from "../managers/ImageManager.js";
import { AudioManager } from "../managers/AudioManager.js";
import { UIManager } from "../managers/UIManager.js";
import { EnemyManager } from "../managers/EnemyManager.js";
import { EnemySpawner } from "../managers/EnemySpawner.js";
import { CollisionSystem } from "../systems/CollisionSystem.js";
import { CollisionManager } from "../managers/CollisionManager.js";
import { missionData } from "../data/missionData.js";
import { ParticleManager } from "../managers/ParticleManager.js";
import { ProjectileManager } from "../managers/ProjectileManager.js";
import { Camera } from "./Camera.js";

// Keys whose default browser action (scrolling) we suppress
const PREVENT_DEFAULT_KEYS = new Set(["arrowup", "arrowdown", "arrowleft", "arrowright", " "]);

export class Game {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.events = new EventEmitter();

        this.imageManager = new ImageManager();
        this.uiManager = new UIManager(this.events, this.imageManager);
        this.audioManager = new AudioManager(this.events);
        this.particleManager = new ParticleManager(this.events);
        this.hasPlayerMoved = false;
        this.enemyManager = new EnemyManager(this.events);
        this.enemySpawner = new EnemySpawner(this.enemyManager);

        this.renderSystem = new RenderSystem(this.canvas, this.imageManager);
        this.collisionSystem = new CollisionSystem();
        this.collisionManager = new CollisionManager(this.collisionSystem, this.events);
        this.projectileManager = new ProjectileManager(this.events);
        this.player = new Player(this.events);
        this.camera = new Camera(GAME_WIDTH, GAME_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT, CAMERA_ANCHOR_X, CAMERA_ANCHOR_Y);
        this.keys = {};
        this.resetJoystick = null;
        this.lastTime = 0;
        this.time = 0;
        this.missionBriefingEndsAt = null;
        this.state = GAME_STATES.MENU;
        this.debug = false;

        this.enemiesKilled = 0;
        this.missionCompleted = false;

        this.init();
    }

    async init() {
        try {
            await Promise.all([
                this.imageManager.loadAll(),
                this.audioManager.loadAll()
            ]);
        } catch (err) {
            console.error("Asset load error:", err);
        }

        // Game state events
        this.events.on(EVENTS.GAME_START, () => this.startGame());
        this.events.on(EVENTS.GAME_PAUSE, () => this.pauseGame());
        this.events.on(EVENTS.GAME_RESUME, () => this.resumeGame());
        this.events.on(EVENTS.GAME_RETURN_TO_MENU, () => this.returnToMenu());
        this.events.on(EVENTS.MISSION_COMPLETE, () => this.missionComplete());

        // Player related events
        this.events.on(EVENTS.PLAYER_DAMAGED, (health, maxHealth) => {
            if (!this.player.isDead()) {
                this.events.emit(EVENTS.SOUND, "player_hurt");
            }
            this.camera.shake(CAMERA_SHAKE_MAGNITUDE, CAMERA_SHAKE_DURATION);
            this.uiManager.updateHealthBar(health, maxHealth);
        });
        this.events.on(EVENTS.PLAYER_DIED, () => {
            this.events.emit(EVENTS.SOUND, "game_over");
        });
        this.events.on(EVENTS.ENEMY_DIED, () => {
            this.enemiesKilled++;
            this.events.emit(EVENTS.ENEMY_KILLED_COUNT, this.enemiesKilled);
        });

        this.uiManager.showPanel("mainMenu");

        const handleResize = () => {
            this.resizeCanvas();
            this.syncJoystickVisibility();
        };

        this.resizeCanvas();
        this.syncJoystickVisibility();
        window.addEventListener("resize", handleResize);
        window.visualViewport?.addEventListener("resize", handleResize);

        this.setupInput();
        this.setupVirtualJoystick();

        // Start the game loop
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    gameLoop(timestamp) {
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        if (this.state === GAME_STATES.PLAYING) {
            if (this.missionBriefingEndsAt !== null && this.time >= this.missionBriefingEndsAt) {
                this.uiManager.hideMissionBriefing();
                this.missionBriefingEndsAt = null;
            }
        }

        const activeEnemies = this.enemyManager.getActiveEnemies();
        const activeProjectiles = this.projectileManager.getActiveProjectiles();
        this.update(dt, activeEnemies, activeProjectiles);
        this.checkMissionConditions();
        this.renderSystem.render(this.state, this.player, activeEnemies, this.particleManager.getActiveParticles(), this.projectileManager.getActiveProjectiles(), this.debug, this.camera);
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(dt, activeEnemies, activeProjectiles = []) {
        if (this.state !== GAME_STATES.PLAYING) return;

        this.renderSystem.update(dt);

        const prevX = this.player.x;
        const prevY = this.player.y;

        this.player.update(dt, this.keys);

        if (!this.hasPlayerMoved && (this.player.x !== prevX || this.player.y !== prevY)) {
            this.hasPlayerMoved = true;
            this.missionBriefingEndsAt = null;
            this.uiManager.hideMissionBriefing();
        }

        if (this.hasPlayerMoved) {
            this.time += dt;
            this.uiManager.updateTimer(this.time);
        }

        this.camera.follow(this.player, dt);
        this.camera.update(dt);
        this.particleManager.update(dt);
        this.enemyManager.update(dt, this.player, this.camera);
        this.projectileManager.update(dt);

        if (this.player.isDead()) {
            if (this.player.isDeathFinished()) this.gameOver();
            return;
        }

        if (this.hasPlayerMoved) {
            this.enemySpawner.update(dt, this.camera);
        }

        this.collisionManager.update(this.player, activeEnemies, activeProjectiles);
    }

    setupInput() {
        window.addEventListener("keydown", (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = true;

            // Stop arrow keys scrolling the host page
            if (PREVENT_DEFAULT_KEYS.has(key)) e.preventDefault();

            // Esc or P toggles pause
            if ((key === "escape" || key === "p") && !e.repeat) {
                if (this.state === GAME_STATES.PLAYING) {
                    this.pauseGame();
                } else if (this.state === GAME_STATES.PAUSED) {
                    this.resumeGame();
                }
            }

            // "`" toggles debug mode
            if (e.key === "`" && !e.repeat) {
                this.debug = !this.debug;
                document.body.classList.toggle("show-joystick", this.debug);
            }
        });

        window.addEventListener("keyup", (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        // Clear all keys when context menu opens
        window.addEventListener("contextmenu", () => {
            this.keys = {};
        });

        // Clear all keys when window loses focus
        window.addEventListener("blur", () => {
            this.keys = {};
        });
    }

    setupVirtualJoystick() {
        const stick = document.getElementById("virtualJoystick");
        const knob = document.getElementById("joystickKnob");
        if (!stick || !knob) return;

        const DEADZONE = 0.25;
        let activePointerId = null;

        const clearStickKeys = () => {
            this.keys["arrowleft"] = false;
            this.keys["arrowright"] = false;
            this.keys["arrowup"] = false;
            this.keys["arrowdown"] = false;
        };

        const resetStick = () => {
            activePointerId = null;
            knob.style.transform = "translate(-50%, -50%)";
            clearStickKeys();
        };

        const updateStick = (clientX, clientY) => {
            const rect = stick.getBoundingClientRect();
            const maxRadius = rect.width * 0.42;
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            let dx = clientX - centerX;
            let dy = clientY - centerY;
            const dist = Math.hypot(dx, dy);

            if (dist > maxRadius && dist > 0) {
                dx = (dx / dist) * maxRadius;
                dy = (dy / dist) * maxRadius;
            }

            knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

            const normX = maxRadius > 0 ? dx / maxRadius : 0;
            const normY = maxRadius > 0 ? dy / maxRadius : 0;

            this.keys["arrowleft"] = normX < -DEADZONE;
            this.keys["arrowright"] = normX > DEADZONE;
            this.keys["arrowup"] = normY < -DEADZONE;
            this.keys["arrowdown"] = normY > DEADZONE;
        };

        stick.addEventListener("pointerdown", (e) => {
            if (this.state !== GAME_STATES.PLAYING) return;
            e.preventDefault();
            activePointerId = e.pointerId;
            stick.setPointerCapture(e.pointerId);
            updateStick(e.clientX, e.clientY);
        });

        stick.addEventListener("pointermove", (e) => {
            if (e.pointerId !== activePointerId) return;
            e.preventDefault();
            updateStick(e.clientX, e.clientY);
        });

        stick.addEventListener("pointerup", (e) => {
            if (e.pointerId === activePointerId) {
                resetStick();
            }
        });

        stick.addEventListener("pointercancel", (e) => {
            if (e.pointerId === activePointerId) {
                resetStick();
            }
        });

        this.resetJoystick = resetStick;
    }

    startGame() {
        this.renderSystem.resetBackground();
        this.events.emit(EVENTS.SOUND, "button_click");
        this.state = GAME_STATES.PLAYING;
        this.uiManager.hideAllPanels();
        this.keys = {};
        this.resetJoystick?.();
        this.time = 0;
        this.hasPlayerMoved = false;
        this.uiManager.updateTimer(this.time);
        this.enemiesKilled = 0;
        this.missionCompleted = false;
        this.debug = false;
        document.body.classList.remove("show-joystick");
        this.uiManager.showHUD();
        this.uiManager.showMissionBriefing();
        this.missionBriefingEndsAt = this.time + missionData.briefingDuration;

        this.player.reset();
        this.camera.snapTo(this.player);
        this.enemyManager.reset();
        this.enemySpawner.reset();
        this.particleManager.reset();
        this.projectileManager.reset();

        this.uiManager.updateHealthBar(this.player.health, this.player.maxHealth);
        this.uiManager.updateKillCounter(this.enemiesKilled);
        this.lastTime = performance.now();
    }

    pauseGame() {
        this.state = GAME_STATES.PAUSED;
        this.resetJoystick?.();
        this.events.emit(EVENTS.SOUND, "pause");
        this.uiManager.showPanel("pauseMenu");
    }

    resumeGame() {
        this.state = GAME_STATES.PLAYING;
        this.uiManager.hideAllPanels();
        this.events.emit(EVENTS.SOUND, "unpause");
    }

    returnToMenu() {
        this.events.emit(EVENTS.SOUND, "button_click");
        this.state = GAME_STATES.MENU;
        this.resetJoystick?.();
        this.uiManager.hideHUD();
        this.uiManager.showPanel("mainMenu");
    }

    gameOver() {
        this.state = GAME_STATES.GAME_OVER;
        this.resetJoystick?.();
        this.uiManager.hideHUD();
        this.uiManager.showPanel("gameOverMenu");
    }

    resizeCanvas() {
        const viewportWidth = window.visualViewport ? window.visualViewport.width : window.innerWidth;
        const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

        const availableWidth = Math.max(1, viewportWidth - CANVAS_MARGIN * 2);
        const availableHeight = Math.max(1, viewportHeight - CANVAS_MARGIN * 2);

        let w, h;
        if (isTouchDevice) {
            w = availableWidth;
            h = availableHeight;
        } else if (availableWidth / availableHeight > ASPECT_RATIO) {
            h = availableHeight;
            w = h * ASPECT_RATIO;
        } else {
            w = availableWidth;
            h = w / ASPECT_RATIO;
        }

        this.canvas.width = GAME_WIDTH;
        this.canvas.height = GAME_HEIGHT;

        this.canvas.style.width = w + "px";
        this.canvas.style.height = h + "px";
        this.canvas.style.margin = `${CANVAS_MARGIN}px`;

        const hud = document.getElementById("hud");
        if (hud) {
            const container = this.canvas.parentElement;
            const canvasRect = this.canvas.getBoundingClientRect();
            const containerRect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };

            hud.style.width = w + "px";
            hud.style.height = h + "px";
            hud.style.left = (canvasRect.left - containerRect.left) + "px";
            hud.style.top = (canvasRect.top - containerRect.top) + "px";
            hud.style.setProperty("--hud-scale", (w / GAME_WIDTH).toFixed(4));
        }

        this.renderSystem.applySettings();
    }

    checkMissionConditions() {
        if (this.state !== GAME_STATES.PLAYING) return;
        if (this.missionCompleted) return;
        if (this.player.isDead()) return;
        if (this.enemiesKilled >= missionData.killCount || this.time >= missionData.surviveTime) {
            this.missionCompleted = true;
            this.events.emit(EVENTS.MISSION_COMPLETE);
        }
    }

    missionComplete() {
        this.state = GAME_STATES.MISSION_COMPLETE;
        this.resetJoystick?.();
        this.uiManager.hideHUD();
        this.uiManager.showPanel("missionCompleteMenu");
        this.events.emit(EVENTS.SOUND, "mission_complete");
    }

    syncJoystickVisibility() {
        const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
        document.body.classList.toggle("is-touch", isTouchDevice);
    }
}