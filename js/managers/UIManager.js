import { EVENTS } from "../core/constants.js";
import { missionData } from "../data/missionData.js";
import { controlsData } from "../data/controlsData.js";
import { clamp } from "../utils/mathUtils.js";

const PANEL_IDS = ['mainMenu', 'pauseMenu', 'loadingScreen', 'gameOverMenu', 'missionCompleteMenu'];

export class UIManager {
    constructor(events, imageManager) {
        this.events = events;
        this.imageManager = imageManager;

        // HUD
        this.hudEl = document.getElementById("hud");
        this.timerEl = document.getElementById("timer");
        this.killCounterEl = document.getElementById("killCounter");
        this.healthBarFillEl = document.getElementById("healthBarFill");
        this.missionBriefingEl = document.getElementById("missionBriefing");

        // UI panels
        this.panels = new Map(PANEL_IDS.map(id => [id, document.getElementById(id)]));
        /* this.mainMenuEl = document.getElementById("mainMenu");
        this.pauseMenuEl = document.getElementById("pauseMenu");
        this.loadingScreenEl = document.getElementById("loadingScreen");
        this.gameOverMenuEl = document.getElementById("gameOverMenu");
        this.missionCompleteMenuEl = document.getElementById("missionCompleteMenu"); */

        // Buttons
        /* this.playBtnEl = document.getElementById("playBtn");
        this.resumeBtnEl = document.getElementById("resumeBtn");
        this.quitBtnEl = document.getElementById("quitBtn");
        this.playAgainBtnEl = document.getElementById("playAgainBtn");
        this.quitFromGameOverBtnEl = document.getElementById("quitFromGameOverBtn"); */
        this._renderControlsLists();
        this._setupEventListeners();
    }

    _setupEventListeners(){
        document.querySelectorAll("[data-action='start']").forEach(btn => btn.addEventListener("click", () => this.events.emit(EVENTS.GAME_START)));
        document.querySelectorAll("[data-action='resume']").forEach(btn => btn.addEventListener("click", () => this.events.emit(EVENTS.GAME_RESUME)));
        document.querySelectorAll("[data-action='returnToMenu']").forEach(btn => btn.addEventListener("click", () => this.events.emit(EVENTS.GAME_RETURN_TO_MENU)));
        this.events.on(EVENTS.ENEMY_KILLED_COUNT, (count) => this.updateKillCounter(count));

        document.querySelectorAll("[data-action]").forEach(btn => btn.addEventListener("mouseenter", () => this.events.emit(EVENTS.SOUND, "button_hover")));

        /* this.playBtnEl?.addEventListener("click", () => this.events.emit(EVENTS.GAME_START));
        this.resumeBtnEl?.addEventListener("click", () => this.events.emit(EVENTS.GAME_RESUME));
        this.quitBtnEl?.addEventListener("click", () => this.events.emit(EVENTS.GAME_RETURN_TO_MENU));
        this.playAgainBtnEl?.addEventListener("click", () => this.events.emit(EVENTS.GAME_START));
        this.quitFromGameOverBtnEl?.addEventListener("click", () => this.events.emit(EVENTS.GAME_RETURN_TO_MENU));

        [this.playBtnEl, this.resumeBtnEl, this.quitBtnEl, this.playAgainBtnEl, this.quitFromGameOverBtnEl].forEach(btn => {
            btn?.addEventListener("mouseenter", () => this.events.emit(EVENTS.SOUND, "button_hover")); }) */    
    }

    hideAllPanels(){
        this.panels.forEach(panel => panel?.classList.remove("active"));
    }

    showPanel(panelId){
        this.hideAllPanels();
        const panel = this.panels.get(panelId);
        if (!panel){
            console.warn(`[UIManager] Unknown panel "${panelId}"`);
            return;
        }
        panel.classList.add("active");
    }

    showHUD(){
        if (this.hudEl) this.hudEl.style.display = "block";
    }

    hideHUD(){
        if (this.hudEl) this.hudEl.style.display = "none";
        this.hideMissionBriefing();
    }

    updateTimer(time){
        // console.log(`Time: ${time}`);
        if (!this.timerEl) return;
        const mins = Math.floor(time/60);
        const secs = Math.floor(time%60);
        this.timerEl.textContent = `${mins}:${String(secs).padStart(2, "0")}`;
    }

    /* updateHealthBar(health, maxHealth){
        if (!this.healthBarFillEl) return;
        const pct = clamp(health / maxHealth, 0, 1);
        this.healthBarFillEl.style.setProperty("--health-pct", pct);
    } */

    updateHealthBar(health, maxHealth) {
        const container = document.getElementById("healthBarContainer");
        if (!container) return;

        const fullSrc = this.imageManager?.get("heart")?.src || "./images/heart.png";
        const emptySrc = this.imageManager?.get("heart_empty")?.src || "./images/heart_empty.png";
        const whiteSrc = this.imageManager?.get("heart_white")?.src || "./images/heart_white.png";

        const safeMax = Math.max(0, Math.floor(maxHealth));
        const safeHealth = Math.max(0, Math.min(safeMax, Math.floor(health)));

        if (container.children.length !== safeMax) {
            container.innerHTML = "";

            for (let i = 0; i < safeMax; i++) {
                const heart = document.createElement("div");
                heart.className = "heart filled";

                const baseImg = document.createElement("img");
                baseImg.className = "heart-base";
                baseImg.src = fullSrc;
                baseImg.alt = "";
                baseImg.draggable = false;

                const flashImg = document.createElement("img");
                flashImg.className = "heart-flash";
                flashImg.src = whiteSrc;
                flashImg.alt = "";
                flashImg.draggable = false;

                heart.appendChild(baseImg);
                heart.appendChild(flashImg);
                container.appendChild(heart);
            }
        }

        Array.from(container.children).forEach((heart, index) => {
            const isFilled = index < safeHealth;
            const baseImg = heart.querySelector(".heart-base");
            const flashImg = heart.querySelector(".heart-flash");

            heart.classList.toggle("filled", isFilled);
            heart.classList.toggle("empty", !isFilled);

            if (baseImg) {
                const nextSrc = isFilled ? fullSrc : emptySrc;
                if (baseImg.src !== nextSrc) {
                    baseImg.src = nextSrc;
                }
            }

            if (flashImg && flashImg.src !== whiteSrc) {
                flashImg.src = whiteSrc;
            }
        });
    }

    showMissionBriefing(){
        if (!this.missionBriefingEl) return;
        this.missionBriefingEl.textContent = this._buildMissionBriefingText();
        this.missionBriefingEl.classList.add("visible");
    }

    hideMissionBriefing(){
        this.missionBriefingEl.classList.remove("visible");
    }

    _buildMissionBriefingText(){
        return `Destroy ${missionData.killCount} enemies or Survive for ${missionData.surviveTime} seconds\n\nMove to begin!`;
    }

    updateKillCounter(count){
        if (!this.killCounterEl) return;
        this.killCounterEl.textContent = `${count} / ${missionData.killCount}`;
    }

    _renderControlsLists(){
        const html = controlsData.map(c => `<div>${c.key} - ${c.label}</div>`).join("");
        document.querySelectorAll("[data-controls-list]").forEach(e1 => {e1.innerHTML = html;})
    }
}