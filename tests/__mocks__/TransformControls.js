/**
 * Mock for three/addons/controls/TransformControls.js
 */
import { vi } from 'vitest';
import { Object3D } from '../__mocks__/three.js';

export class TransformControls {
    constructor(camera, domElement) {
        this.object = undefined;
        this._helper = new Object3D();
        this.enabled = false;
        this.camera = camera;
        this.domElement = domElement;
    }
    getHelper() { return this._helper; }
    attach(object) { this.object = object; return this; }
    detach() { this.object = undefined; return this; }
    dispose() { }
    setMode() { }
    setSpace() { }
    setSize() { }
    addEventListener(event, cb) { this[`_on_${event}`] = cb; }
    removeEventListener() { }
    update() { }
}
