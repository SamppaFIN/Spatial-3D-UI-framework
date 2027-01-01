import * as THREE from 'three';
import { Text } from 'troika-three-text';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Scene3D } from '../../src/core/Scene3D.js';
import { ControlRegistry } from '../../src/core/ControlRegistry.js';
import { scenes } from './scenes.js';
import { showHelpers } from './helpers.js';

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
        this.raycaster = new THREE.Raycaster();
        this.item = null;
        this.entrance = 1;
        this.zoom = 1;
        this.running = false;
        this.listen(this.scene3D.canvas);
        new ResizeObserver(() => {
            this.scene3D.onWindowResize();
            this.frame(this.view); // A visitor who has looked round keeps the view
            this.scene3D.render(); // Resizing empties the canvas
        }).observe(container);
    }

    /** Passes the pointer to use cases that follow it, or that want to know where a tap was. */
    listen(canvas) {
        const pointer = event => this.use?.pointer?.(this.pointAt(event), event.pointerType !== 'mouse' || event.buttons === 1);
        canvas.addEventListener('pointerdown', pointer);
        canvas.addEventListener('pointermove', pointer);
        canvas.addEventListener('click', event => this.use?.tap?.(this.pointAt(event)));
    }

    /** The point under the pointer, on the plane through the middle of the scene that faces the camera. */
    pointAt({ clientX, clientY }) {
        const { camera, controls, canvas } = this.scene3D;
        const { left, top, width, height } = canvas.getBoundingClientRect();
        const { ray } = this.raycaster;
        this.raycaster.setFromCamera(new THREE.Vector2((clientX - left) / width * 2 - 1, 1 - (clientY - top) / height * 2), camera);
        const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()), controls.target);
        return ray.intersectPlane(plane, new THREE.Vector3());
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
        this.control = this.current.build({ THREE, Text, scene, camera, renderer, ...module });
        this.control.doubleClickDelay = 0; // Every tap counts, however fast they come
        this.entrance = reducedMotion.matches ? 1 : 0;
        this.zoom = 1;
        this.frame();
        this.use = item.use.setup(this.control, this, THREE);
        this.scene3D.resolution.reset();
    }

    /** Puts the helper controls of the current use case into the panel. */
    help(panel) {
        this.sync = showHelpers(panel, this.use);
        this.sync();
    }

    clear() {
        const { scene } = this.scene3D;
        this.control?.dispose?.();
        this.control = this.current = this.use = this.sync = null;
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

    /** Direction from the scene to the camera. */
    get view() {
        const { camera, controls } = this.scene3D;
        return camera.position.clone().sub(controls.target).toArray();
    }

    /** How far to the side of the scene's own view the camera is, in radians. */
    get side() {
        const [x, , z] = this.current.from ?? [0, 0, 1];
        const angle = this.scene3D.controls.getAzimuthalAngle() - Math.atan2(x, z);
        return Math.atan2(Math.sin(angle), Math.cos(angle));
    }

    turn(side) {
        this.entrance = 1;
        this.frame(new THREE.Vector3(...this.current.from ?? [0, 0, 1]).applyAxisAngle(THREE.Object3D.DEFAULT_UP, side).toArray());
    }

    /** Places the camera so that the scene fits the free space. */
    frame(from = this.current?.from ?? [0, 0, 1]) {
        if (!this.current) return;
        const { camera, controls } = this.scene3D;
        const { size: [width, height], center = [0, 0, 0] } = this.current;
        const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distance = MARGIN * Math.max(height / 2 / slope, width / 2 / slope / camera.aspect);
        const { clientWidth, clientHeight } = this.container;
        camera.setViewOffset(clientWidth, clientHeight, 0, clientHeight * 0.05, clientWidth, clientHeight); // Level with the name
        controls.target.set(...center);
        camera.position.set(...from).setLength(this.zoom * distance * (1 + 0.25 * (1 - this.entrance) ** 3)).add(controls.target);
        controls.update();
    }

    start() {
        if (this.running) return;
        this.running = true;
        let last = performance.now();
        let synced = 0;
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
                this.use?.update?.(delta);
                if (now - synced > 100) {
                    synced = now;
                    this.sync?.();
                }
            }
            this.scene3D.render();
        };
        requestAnimationFrame(loop);
    }

    stop() {
        this.running = false;
    }
}
