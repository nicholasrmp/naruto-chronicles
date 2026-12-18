/**
 * GameLoop.js - Loop principal do jogo com delta time e gerenciamento de estados
 * Beat'em Up 2.5D estilo MUGEN para navegador
 */

export class GameLoop {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Configurações de tempo
        this.targetFPS = options.targetFPS || 60;
        this.frameDuration = 1000 / this.targetFPS;
        this.lastTime = 0;
        this.accumulator = 0;
        this.deltaTime = 0;

        // Estado do jogo
        this.running = false;
        this.paused = false;
        this.currentState = null;
        this.states = new Map();

        // Callbacks
        this.onUpdate = null;
        this.onRender = null;

        // Bind do loop
        this._loop = this._loop.bind(this);
    }

    /**
     * Registra um estado do jogo (menu, gameplay, pause, etc)
     */
    registerState(name, state) {
        this.states.set(name, state);
    }

    /**
     * Muda para um estado específico
     */
    changeState(name) {
        if (this.currentState && this.currentState.exit) {
            this.currentState.exit();
        }

        this.currentState = this.states.get(name);

        if (this.currentState && this.currentState.enter) {
            this.currentState.enter();
        }
    }

    /**
     * Inicia o loop do jogo
     */
    start() {
        if (this.running) return;

        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this._loop);
    }

    /**
     * Para o loop do jogo
     */
    stop() {
        this.running = false;
    }

    /**
     * Pausa/despausa o jogo
     */
    togglePause() {
        this.paused = !this.paused;
    }

    /**
     * Loop interno com fixed timestep para física consistente
     */
    _loop(currentTime) {
        if (!this.running) return;

        const frameTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Limita frame time para evitar spiral of death
        const clampedFrameTime = Math.min(frameTime, 250);
        this.accumulator += clampedFrameTime;

        // Fixed timestep updates (física consistente)
        while (this.accumulator >= this.frameDuration) {
            if (!this.paused) {
                this._update(this.frameDuration / 1000);
            }
            this.accumulator -= this.frameDuration;
        }

        // Renderização interpolada
        this.deltaTime = this.accumulator / this.frameDuration;
        this._render(this.deltaTime);

        requestAnimationFrame(this._loop);
    }

    /**
     * Atualiza lógica do jogo
     */
    _update(dt) {
        if (this.currentState && this.currentState.update) {
            this.currentState.update(dt);
        }

        if (this.onUpdate) {
            this.onUpdate(dt);
        }
    }

    /**
     * Renderiza o jogo
     */
    _render(interpolation) {
        // Limpa canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.currentState && this.currentState.render) {
            this.currentState.render(this.ctx, interpolation);
        }

        if (this.onRender) {
            this.onRender(this.ctx, interpolation);
        }
    }

    /**
     * Redimensiona o canvas mantendo aspect ratio
     */
    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
    }
}