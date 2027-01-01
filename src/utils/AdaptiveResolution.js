/**
 * Draws fewer pixels when the device cannot keep up, so that a phone stays smooth.
 * Thirty frames decide, by their median: a single hitch (a shader being compiled, a picture arriving) changes nothing.
 */
export class AdaptiveResolution {
    /**
     * @param {THREE.WebGLRenderer} renderer
     * @param {number} [max=2] - Pixels per CSS pixel to start from. More than two cannot be told apart.
     */
    constructor(renderer, max = 2) {
        this.renderer = renderer;
        this.full = Math.min(window.devicePixelRatio, max);
        renderer.transmissionResolutionScale = 0.5; // Glass draws the scene a second time
        this.reset();
    }

    /** Back to full resolution, for example when a lighter scene takes over */
    reset() {
        this.times = [];
        if (this.renderer.getPixelRatio() !== this.full) this.renderer.setPixelRatio(this.full);
    }

    /** Call once per frame */
    update(now = performance.now()) {
        this.times.push(now);
        if (this.times.length <= 30) return;
        const gaps = this.times.slice(1).map((time, i) => time - this.times[i]).sort((a, b) => a - b);
        this.times = [];
        const ratio = this.renderer.getPixelRatio();
        if (gaps[15] > 24 && ratio > 1) this.renderer.setPixelRatio(Math.max(1, ratio * 0.75));
    }
}
