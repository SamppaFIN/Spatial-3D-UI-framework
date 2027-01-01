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

// Scene3D forwards pointer events to the controls; in a SpatialEnvironment they listen themselves
for (const stage of ['Scene3D', 'SpatialEnvironment']) {
    test.describe(`Pointer events in ${stage}`, () => {
        // Screen position of a world point
        const screen = (page, x, y) => page.evaluate(([x, y]) => {
            const point = new THREE.Vector3(x, y, 0).project(scene3D.camera);
            return [(point.x + 1) / 2 * innerWidth, (1 - point.y) / 2 * innerHeight];
        }, [x, y]);

        test.beforeEach(async ({ page }) => {
            await page.goto(`/tests/fixtures/components.html?stage=${stage}`);
            await page.waitForFunction(() => window.ready);
            await page.evaluate(() => { window.calls = []; });
        });

        test('a click runs onClick once', async ({ page, errors, isMobile }) => {
            let count = 0;
            for (const name of ['Button3D', 'Oloid3D', 'Toggle3D']) {
                await page.evaluate((name) => {
                    const { scene, camera, renderer } = scene3D;
                    window.control = new UI[name](scene, camera, [0, 0, 0], { renderer, onClick: control => calls.push(`${name} ${control.isOn}`) });
                    updatables.splice(0, 1, control);
                }, name);
                const [x, y] = await screen(page, 0, 0);
                await (isMobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
                await expect.poll(() => page.evaluate(() => calls.length)).toBeGreaterThan(count);
                await page.waitForTimeout(300); // Time for a second call to show up
                count = await page.evaluate(() => calls.length);
                await page.evaluate(() => control.dispose());
            }
            expect(await page.evaluate(() => calls)).toEqual(['Button3D undefined', 'Oloid3D undefined', 'Toggle3D true']);
            expect(errors).toEqual([]);
        });

        test('a slider follows a drag', async ({ page, errors, isMobile }) => {
            test.skip(isMobile, 'Playwright has no touch drag');
            await page.evaluate(() => {
                const { scene, camera, renderer } = scene3D;
                updatables.push(new UI.Slider3D(scene, camera, [0, 0, 0], {
                    renderer, min: 0, max: 100, value: 50,
                    onChange: (slider, value) => calls.push(value),
                    onChangeEnd: (slider, value) => calls.push(`end ${value}`)
                }));
            });
            await page.mouse.move(...await screen(page, 0, 0));
            await page.mouse.down();
            await page.mouse.move(...await screen(page, 1, 0), { steps: 4 });
            await page.mouse.move(...await screen(page, 1, 2)); // The drag continues outside the slider
            await page.mouse.up();
            await page.mouse.move(...await screen(page, -1, 0));
            const calls = await page.evaluate(() => window.calls);
            expect(calls.at(-2)).toBeGreaterThan(65);
            expect(calls.at(-1)).toBe(`end ${calls.at(-2)}`);
            expect(errors).toEqual([]);
        });

        test('a modal closes from its button and does not block controls while closed', async ({ page, errors, isMobile }) => {
            test.skip(isMobile, 'Same path as the click test');
            await page.evaluate(() => {
                const { scene, camera, renderer } = scene3D;
                window.modal = new UI.Modal3D(scene, camera, [0, 0, 1], { renderer, width: 3, height: 2, isOpen: true });
                const button = new UI.Button3D(scene, camera, [0, 0, 0], { renderer, onClick: () => calls.push('behind') });
                updatables.push(modal, button);
            });
            await page.waitForTimeout(300);
            const close = await page.evaluate(() => {
                const point = modal.closeButtonMesh.getWorldPosition(new THREE.Vector3()).project(scene3D.camera);
                return [(point.x + 1) / 2 * innerWidth, (1 - point.y) / 2 * innerHeight];
            });
            await page.mouse.click(...close);
            await expect.poll(() => page.evaluate(() => modal.isOpen)).toBe(false);
            await page.waitForFunction(() => !modal.modalMesh.visible);

            await page.mouse.click(...await screen(page, 0, 0));
            await expect.poll(() => page.evaluate(() => calls)).toEqual(['behind']);
            expect(errors).toEqual([]);
        });

        test('a text input takes typed text after a click', async ({ page, errors, isMobile }) => {
            test.skip(isMobile, 'Same path as the click test');
            await page.evaluate(() => {
                const { scene, camera, renderer } = scene3D;
                window.input = new UI.TextInput3D(scene, camera, [0, 0, 0], { renderer, placeholder: 'Name', maxLength: 6 });
                updatables.push(input);
            });
            await page.mouse.click(...await screen(page, 0, 0));
            await expect.poll(() => page.evaluate(() => input.isFocused)).toBe(true);
            await page.keyboard.type('Aurora 3D');
            expect(await page.evaluate(() => input.getValue())).toBe('Aurora');
            expect(errors.filter(text => !text.includes('unicode-font-resolver'))).toEqual([]);
        });
    });
}
