import { test, expect } from './support.js';

// Components in a real browser with the real three.js (the unit tests mock it)
test.describe('Components', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/tests/fixtures/components.html');
        await page.waitForFunction(() => window.ready);
    });

    test('every exported control can be created, updated, hovered and disposed', async ({ page, errors }) => {
        const failed = await page.evaluate(async () => {
            const failed = [];
            const { scene, camera, renderer } = scene3D;
            for (const [name, Control] of Object.entries(UI)) {
                if (!/3D$/.test(name) || ['BaseControl3D', 'Scene3D'].includes(name)) continue;
                try {
                    const control = new Control(scene, camera, [0, 0, 0], { renderer, label: name });
                    for (let i = 0; i < 3; i++) control.update?.(0.016);
                    control.onHoverChange?.(true);
                    await new Promise(requestAnimationFrame);
                    control.dispose();
                } catch (error) {
                    failed.push(`${name}: ${error.message}`);
                }
            }
            return failed;
        });
        expect(failed).toEqual([]);
        expect(errors).toEqual([]);
    });

    test('edit mode shows a gizmo that moves the control', async ({ page, errors }) => {
        await page.evaluate(() => {
            const { scene, camera, renderer } = scene3D;
            UI.ControlRegistry.setOrbitControls(scene3D.controls);
            window.button = new UI.Button3D(scene, camera, [0, 0, 0], { renderer, label: 'Move me' });
            updatables.push(button);
        });
        const gizmoVisible = () => page.evaluate(() => button.transformControls.getHelper().visible);
        expect(await gizmoVisible()).toBe(false);

        await page.evaluate(() => UI.ControlRegistry.setEditMode(true));
        expect(await gizmoVisible()).toBe(true);

        // Drag the X arrow
        const from = await page.evaluate(async () => {
            await new Promise(resolve => setTimeout(resolve, 300));
            // Same size formula as TransformControls; the arrow spans 0..0.5 of it
            const { fov, position } = scene3D.camera;
            const gizmoSize = position.length() * 1.9 * Math.tan(Math.PI * fov / 360) / 4;
            const point = new THREE.Vector3(gizmoSize * 0.4, 0, 0).project(scene3D.camera);
            return { x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight };
        });
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        await page.mouse.move(from.x + 60, from.y, { steps: 4 });
        expect(await page.evaluate(() => scene3D.controls.enabled)).toBe(false);
        await page.mouse.up();
        expect(await page.evaluate(() => button.group.position.x)).toBeGreaterThan(0.2);
        expect(await page.evaluate(() => scene3D.controls.enabled)).toBe(true);

        await page.evaluate(() => UI.ControlRegistry.setEditMode(false));
        expect(await gizmoVisible()).toBe(false);
        expect(errors).toEqual([]);
    });

    test('text input takes typed text', async ({ page, errors }) => {
        await page.evaluate(() => {
            const { scene, camera, renderer } = scene3D;
            window.input = new UI.TextInput3D(scene, camera, [0, 0, 0], { renderer, placeholder: 'Name' });
            updatables.push(input);
            input.focus();
        });
        await page.keyboard.type('Aurora');
        expect(await page.evaluate(() => input.getValue())).toBe('Aurora');
        expect(errors.filter(text => !text.includes('unicode-font-resolver'))).toEqual([]);
    });

    test('flow field attractors pull particles', async ({ page, errors }) => {
        const distances = await page.evaluate(async () => {
            const { scene, camera, renderer } = scene3D;
            const flow = new UI.FlowFieldController3D(scene, camera, [0, 0, 0], { renderer, particleCount: 1024 });
            const target = new THREE.Vector3(5, 0, 0);
            const meanDistance = () => {
                const rt = flow.gpuCompute.getCurrentRenderTarget(flow.positionVariable);
                const pixels = new Float32Array(rt.width * rt.height * 4);
                renderer.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, pixels);
                let sum = 0;
                for (let i = 0; i < pixels.length; i += 4) sum += target.distanceTo(new THREE.Vector3(...pixels.slice(i, i + 3)));
                return sum / (pixels.length / 4);
            };
            flow.update(0.05);
            const before = meanDistance();
            flow.addAttractor(target, 2);
            for (let i = 0; i < 60; i++) flow.update(0.05);
            return [before, meanDistance()];
        });
        expect(distances[1]).toBeLessThan(distances[0]);
        expect(errors).toEqual([]);
    });
});
