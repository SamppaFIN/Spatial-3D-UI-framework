import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Scene3D } from '../../src/core/Scene3D.js';
import { ControlRegistry } from '../../src/core/ControlRegistry.js';
import { scenes } from './scenes.js';

const MARGIN = 1.25; // Space around a scene, so that the name shows behind it
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** One WebGL canvas that shows one live component at a time. */
export class Stage {
    constructor(container) {
        this.container = container;
        this.scene3D = new Scene3D({ container });
        this.scene3D.scene.background = null; // The page's sky shows through
        const { controls, renderer } = this.scene3D;
        // Something for glass and metal to reflect
        this.scene3D.scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
        this.scene3D.scene.environmentIntensity = 0.45;
        controls.enableZoom = false; // The wheel scrolls the page
        controls.enablePan = false;
        controls.maxDistance = Infinity;
        this.scene3D._animateCameraReset = () => this.frame(); // A double tap returns to the scene's own view
        this.fixtures = new Set(this.scene3D.scene.children); // Lights
        this.item = null;
        this.entrance = 1;
        this.running = false;
        new ResizeObserver(() => {
            this.scene3D.onWindowResize();
            this.frame();
        }).observe(container);
    }

    /** Replaces what is on the stage. A newer call wins over one that is still loading. */
    async show(item) {
        if (this.item === item) return;
        this.item = item;
        this.clear();
        const module = await import(`../${item.src}`);
        if (this.item !== item) return;
        const { scene, camera, renderer } = this.scene3D;
        this.current = scenes[item.name];
        this.control = this.current.build({ THREE, scene, camera, renderer, ...module });
        this.entrance = reducedMotion.matches ? 1 : 0;
        this.frame();
    }

    clear() {
        const { scene } = this.scene3D;
        this.control?.dispose();
        this.control = this.current = null;
        // Whatever the scene added next to its component
        for (const object of scene.children.filter(child => !this.fixtures.has(child))) {
            scene.remove(object);
            object.traverse(({ geometry, material }) => {
                geometry?.dispose();
                [material].flat().forEach(part => part?.dispose());
            });
        }
        [...ControlRegistry.getAll()].forEach(control => ControlRegistry.unregister(control));
        document.body.style.cursor = '';
    }

    /** Places the camera so that the scene fits the free space. */
    frame() {
        if (!this.current) return;
        const { camera, controls } = this.scene3D;
        const { size: [width, height], from = [0, 0, 1], center = [0, 0, 0] } = this.current;
        const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distance = MARGIN * Math.max(height / 2 / slope, width / 2 / slope / camera.aspect);
        const { clientWidth, clientHeight } = this.container;
        camera.setViewOffset(clientWidth, clientHeight, 0, clientHeight * 0.05, clientWidth, clientHeight); // Level with the name
        controls.target.set(...center);
        camera.position.set(...from).setLength(distance * (1 + 0.25 * (1 - this.entrance) ** 3)).add(controls.target);
        controls.update();
    }

    start() {
        if (this.running) return;
        this.running = true;
        let last = performance.now();
        const loop = now => {
            if (!this.running) return;
            requestAnimationFrame(loop);
            const delta = Math.min((now - last) / 1000, 0.1);
            last = now;
            if (this.entrance < 1 && this.current) {
                this.entrance = Math.min(this.entrance + delta / 0.7, 1);
                this.frame();
            }
            if (this.control) {
                if (this.current.update) this.current.update(this.control, now / 1000, delta);
                else this.control.update(delta);
            }
            this.scene3D.render();
        };
        requestAnimationFrame(loop);
    }

    stop() {
        this.running = false;
    }
}
