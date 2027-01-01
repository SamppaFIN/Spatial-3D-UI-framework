import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdaptiveResolution } from '../../../src/utils/AdaptiveResolution.js';

describe('AdaptiveResolution', () => {
    let renderer, resolution, now;

    function frames(count, ms) {
        for (let i = 0; i < count; i++) resolution.update(now += ms);
    }

    beforeEach(() => {
        vi.stubGlobal('devicePixelRatio', 3);
        let ratio = 1;
        renderer = { getPixelRatio: () => ratio, setPixelRatio: value => { ratio = value; } };
        resolution = new AdaptiveResolution(renderer);
        now = 0;
    });

    it('starts at no more than two pixels per CSS pixel', () => {
        expect(renderer.getPixelRatio()).toBe(2);
    });

    it('stays sharp while the device keeps up', () => {
        frames(200, 16);
        expect(renderer.getPixelRatio()).toBe(2);
    });

    it('is not misled by a single hitch', () => {
        frames(15, 16);
        frames(1, 900);
        frames(100, 16);
        expect(renderer.getPixelRatio()).toBe(2);
    });

    it('draws fewer pixels on a slow device, but never fewer than one per CSS pixel', () => {
        frames(31, 40);
        expect(renderer.getPixelRatio()).toBe(1.5);
        frames(300, 40);
        expect(renderer.getPixelRatio()).toBe(1);
    });

    it('goes back to full resolution on reset', () => {
        frames(300, 40);
        resolution.reset();
        expect(renderer.getPixelRatio()).toBe(2);
    });
});
