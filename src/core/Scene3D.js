import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getHTMLOverlay } from '../utils/HTMLOverlay.js';
import { ControlRegistry } from './ControlRegistry.js';
import { AdaptiveResolution } from '../utils/AdaptiveResolution.js';

export class Scene3D {
    /**
     * @param {HTMLCanvasElement|Object} target - Canvas to render to, or options for creating one
     * @param {HTMLElement} [target.container=document.body] - Element the new canvas is added to
     * @param {number[]} [target.cameraPosition=[0, 5, 10]] - Initial camera position
     */
    constructor(target) {
        if (target instanceof HTMLCanvasElement) {
            this.canvas = target;
        } else {
            this.canvas = document.createElement('canvas');
            this.canvas.style.display = 'block';
            (target.container || document.body).appendChild(this.canvas);
        }
        this.cameraPosition = target.cameraPosition || [0, 5, 10];
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.htmlOverlay = null;
        this._raycaster = new THREE.Raycaster();
        this._pointer = new THREE.Vector2();

        this.init();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0f);

        const container = this.canvas.parentElement || document.body;
        const { width, height } = this._getViewportSize(container);

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            55,
            width / height,
            0.1,
            1000
        );
        this.camera.position.set(...this.cameraPosition);
        this.camera.lookAt(0, 0, 0);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
            stencil: true // For PortalWindow
        });
        this.renderer.setSize(width, height);
        this.resolution = new AdaptiveResolution(this.renderer);

        // Enable shadows
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFShadowMap;

        // Create OrbitControls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 0.1;
        this.controls.maxDistance = 50;
        this.controls.enablePan = true;

        // ── Touch Optimizations ──
        this._setupTouchSupport();

        // Initialize HTML overlay system
        this.htmlOverlay = getHTMLOverlay();
        this.htmlOverlay.init(container);
        this.htmlOverlay.setSize(width, height);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
        directionalLight.position.set(10, 10, 5);
        this.scene.add(directionalLight);

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());

        // Auto-register with ControlRegistry (DX improvement: no manual call needed)
        ControlRegistry.setOrbitControls(this.controls);
        ControlRegistry.setRenderer(this.renderer);
    }

    /**
     * Size of the area to render to. A full-page scene (canvas directly in body) fills the window.
     * @private
     */
    _getViewportSize(container) {
        if (container === document.body) {
            return { width: window.innerWidth, height: window.innerHeight };
        }
        return {
            width: container.clientWidth || window.innerWidth,
            height: container.clientHeight || 500
        };
    }

    onWindowResize() {
        const container = this.canvas.parentElement || document.body;
        const { width, height } = this._getViewportSize(container);

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);

        if (this.htmlOverlay) {
            this.htmlOverlay.setSize(width, height);
        }
    }

    // ── Touch Support ──

    /**
     * Configure touch-optimized OrbitControls + double-tap reset + touch hover.
     * @private
     */
    _setupTouchSupport() {
        const canvas = this.renderer.domElement;

        // 1. CSS: prevent browser gestures on the 3D canvas
        canvas.style.touchAction = 'none';

        // 2. OrbitControls touch mapping (Three.js defaults are correct,
        //    but we make them explicit for clarity and future-proofing)
        this.controls.touches = {
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN
        };

        // 3. Double-tap → reset camera to default position
        let lastTapTime = 0;
        const defaultPos = this.camera.position.clone();
        const defaultTarget = new THREE.Vector3(0, 0, 0);
        const DOUBLE_TAP_DELAY = 300; // ms

        canvas.addEventListener('touchend', (e) => {
            // Only trigger for single-finger taps (not pinch/swipe)
            if (e.changedTouches.length !== 1) return;

            if (this._controlAt(e.changedTouches[0])) return; // The control handles its own double tap

            const now = Date.now();
            if (now - lastTapTime < DOUBLE_TAP_DELAY) {
                // Double tap detected — reset camera
                e.preventDefault();
                this._animateCameraReset(defaultPos, defaultTarget);
                this._pulseCanvasBorder();
                lastTapTime = 0;
            } else {
                lastTapTime = now;
            }
        }, { passive: false });

        // Also support double-click on desktop for consistency
        canvas.addEventListener('dblclick', (e) => {
            if (this._controlAt(e)) return; // The control focuses the camera on itself
            this._animateCameraReset(defaultPos, defaultTarget);
            this._pulseCanvasBorder();
        });

        // 4. Centralized pointer events — replaces per-control window listeners.
        //    One raycaster, one set of listeners, dispatches to matching control.
        this._bindPointerEvents(canvas);

        // 5. Flag: signal to BaseControl3D that centralized raycaster is active.
        //    This prevents per-control window listeners from being registered.
        if (!this._centralizedFlagSet) {
            ControlRegistry._centralizedRaycaster = true;
            this._centralizedFlagSet = true;
        }
    }

    /**
     * Smoothly animate camera back to a target position + lookAt.
     * @private
     */
    _animateCameraReset(targetPos, targetLookAt, duration = 600) {
        const startPos = this.camera.position.clone();
        const startTarget = this.controls.target.clone();
        const startTime = performance.now();

        const animate = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1.0);
            // Ease-out cubic
            const ease = 1 - Math.pow(1 - t, 3);

            this.camera.position.lerpVectors(startPos, targetPos, ease);
            this.controls.target.lerpVectors(startTarget, targetLookAt, ease);

            if (t < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    /**
     * Brief pulsing glow on the canvas border (visual feedback for reset).
     * @private
     */
    _pulseCanvasBorder() {
        const canvas = this.renderer.domElement;
        canvas.style.transition = 'box-shadow 0.15s ease-out';
        canvas.style.boxShadow = 'inset 0 0 60px rgba(78, 205, 196, 0.4)';
        setTimeout(() => {
            canvas.style.boxShadow = 'inset 0 0 0px rgba(78, 205, 196, 0)';
            setTimeout(() => {
                canvas.style.transition = '';
                canvas.style.boxShadow = '';
            }, 150);
        }, 150);
    }

    /**
     * Centralized pointer handling: one raycast finds the nearest visible control,
     * and the event is forwarded to that control's own handlers.
     * @private
     */
    _bindPointerEvents(canvas) {
        let hovered = null;
        let pressed = null;
        let touched = null; // Control under a finger that has not moved yet, and where the finger is
        let start = null; // Where the pointer went down

        const leave = (e) => {
            hovered.onMouseMove(e);
            if (hovered.isHovered) { // Still under the pointer, but behind another control
                hovered.isHovered = false;
                hovered.onHoverLeave();
                hovered.onHoverChange(false);
            }
            hovered = null;
        };

        const move = (e) => {
            // A pressed control keeps the pointer until release (slider drag)
            const control = pressed || this._controlAt(e);
            if (hovered && hovered !== control) leave(e);
            hovered = control;
            if (hovered) hovered.onMouseMove(e);
        };

        const press = (e, control) => {
            pressed = control;
            if (pressed) pressed.onMouseDown(e);
        };

        const release = (e) => {
            if (pressed) pressed.onMouseUp(e);
            pressed = null;
        };

        // OrbitControls starts turning the camera on pointerdown, so a dragged control has to be noticed before it
        canvas.addEventListener('pointerdown', (e) => {
            start = { x: e.clientX, y: e.clientY };
            if (!this.controls.enabled || !this._controlAt(e)?.usesDrag) return;
            this.controls.enabled = false;
            const free = () => {
                this.controls.enabled = true;
                window.removeEventListener('pointerup', free);
                window.removeEventListener('pointercancel', free);
            };
            window.addEventListener('pointerup', free);
            window.addEventListener('pointercancel', free);
        }, { capture: true });

        canvas.addEventListener('mousemove', move);
        canvas.addEventListener('mousedown', (e) => press(e, this._controlAt(e)));
        window.addEventListener('mouseup', release);
        canvas.addEventListener('click', (e) => {
            if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) return; // The end of a drag
            this._controlAt(e)?.onMouseClick(e);
        });

        // Touch: only drags are handled here, the browser turns taps into the mouse events above
        const toPointer = ({ clientX, clientY }) => ({ clientX, clientY, target: canvas });

        canvas.addEventListener('touchstart', (e) => {
            const control = e.touches.length === 1 ? this._controlAt(e.touches[0]) : null;
            touched = control && { control, pointer: toPointer(e.touches[0]) };
        }, { passive: true });

        canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length !== 1) return; // Not for pinch
            const pointer = toPointer(e.touches[0]);
            if (touched?.control.usesDrag && e.cancelable) e.preventDefault(); // The page must not scroll meanwhile
            if (touched && !pressed) press(touched.pointer, touched.control); // Where the finger came down, not where it is now
            move(pointer);
        }, { passive: false });

        canvas.addEventListener('touchend', (e) => {
            const pointer = toPointer(e.changedTouches[0]);
            release(pointer);
            if (hovered) leave(pointer);
            touched = null;
        });
    }

    /**
     * Find the nearest visible control under a mouse event or touch.
     * @private
     */
    _controlAt({ clientX, clientY }) {
        const rect = this.canvas.getBoundingClientRect();
        this._pointer.set(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1
        );
        this._raycaster.setFromCamera(this._pointer, this.camera);

        const isVisible = (object) => !object || (object.visible && isVisible(object.parent));
        const controls = ControlRegistry.getAll();
        const hit = this._raycaster
            .intersectObjects(controls.filter(c => c.group && c.onMouseMove).map(c => c.group), true)
            .find(({ object }) => !object.isPoints && isVisible(object)); // Particles do not catch clicks

        return hit ? this._findControlByMesh(hit.object, controls) : null;
    }

    /**
     * Walk up the object hierarchy to find the parent control.
     * @private
     */
    _findControlByMesh(obj, allControls) {
        let current = obj;
        while (current) {
            for (const ctrl of allControls) {
                if (ctrl.mesh === current || ctrl.group === current) return ctrl;
            }
            current = current.parent;
        }
        return null;
    }

    setBackgroundColor(color) {
        if (this.scene) {
            this.scene.background = new THREE.Color(color);
        }
    }

    render() {
        this.resolution.update();
        this.controls.update();
        this.renderer.render(this.scene, this.camera);

        if (this.htmlOverlay) {
            this.htmlOverlay.render(this.camera);
        }
    }

    getScene() { return this.scene; }
    getCamera() { return this.camera; }
    getRenderer() { return this.renderer; }
    getControls() { return this.controls; }
}
