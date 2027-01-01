import { test, expect } from './support.js';
import { components } from '../showcase/app/catalogue.js';

// What a visitor with a phone needs: every component has a task, helper controls that are big enough and
// do what they say, and a 3D object that answers the finger without the page or the camera moving along.

const ready = page => page.waitForSelector('#stage:not(.is-loading):not(.has-failed)');
const ignorable = errors => errors.filter(text => !text.includes('unicode-font-resolver'));
const output = page => page.locator('#helpers output').first();

for (let i = 0; i < components.length; i += 4) {
    const part = components.slice(i, i + 4);
    test(`helper controls: ${part.map(({ title }) => title).join(', ')}`, async ({ page, errors, isMobile }) => {
        test.skip(!isMobile, 'Same controls as on a phone');
        test.setTimeout(90000);
        for (const { id, use } of part) {
            await page.goto(`/showcase/#/item/${id}`);
            await ready(page);
            await expect(page.locator('#use h2')).toHaveText(use.title);

            const helpers = page.locator('#helpers');
            await expect(helpers.locator('button, input').first()).toBeVisible();
            const small = await helpers.locator('button, input').evaluateAll(targets => targets
                .filter(target => target.offsetWidth < 44 || target.offsetHeight < 44).map(target => target.textContent || target.id));
            expect([id, small]).toEqual([id, []]);
            expect([id, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)]).toEqual([id, 0]);

            for (const range of await helpers.locator('.range').all()) {
                const before = await range.locator('output').textContent();
                const full = await range.locator('input').evaluate(({ value, max }) => value === max);
                await range.getByRole('button', { name: full ? /^Less/ : /^More/ }).tap();
                await expect(range.locator('output')).not.toHaveText(before);
            }
            for (const option of await helpers.locator('.choice button').all()) {
                await option.tap();
                await expect(option).toHaveAttribute('aria-pressed', 'true');
            }
            for (const button of await helpers.getByRole('switch').all()) {
                const before = await button.getAttribute('aria-checked');
                await button.tap();
                await expect(button).not.toHaveAttribute('aria-checked', before);
            }
            for (const button of await helpers.locator('> button:not([role])').all()) await button.tap();
            await page.waitForTimeout(200);
            expect([id, ...ignorable(errors)]).toEqual([id]);
        }
    });
}

test.describe('Finger on the 3D object', () => {
    test.beforeEach(({ isMobile }) => test.skip(!isMobile, 'Needs a touch screen'));

    /** Where points of the scene are on the screen. `points` gets the component and returns them in its world. */
    const spots = (page, points) => page.evaluate(async source => {
        const { ControlRegistry } = await import('/src/core/ControlRegistry.js');
        const { Vector3 } = await import('three');
        const [control] = ControlRegistry.getAll();
        const box = document.querySelector('#stage canvas').getBoundingClientRect();
        return (0, eval)(source)(control).map(({ x, y, z = 0 }) => {
            const spot = new Vector3(x, y, z).project(control.camera);
            return { x: box.x + box.width * (spot.x + 1) / 2, y: box.y + box.height * (1 - spot.y) / 2 };
        });
    }, String(points));

    async function drag(page, [start, end]) {
        const session = await page.context().newCDPSession(page);
        const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
        await send('touchStart', [start]);
        for (let i = 1; i <= 8; i++) {
            await send('touchMove', [{ x: start.x + (end.x - start.x) * i / 8, y: start.y + (end.y - start.y) * i / 8 }]);
        }
        await send('touchEnd', []);
    }

    const turned = page => page.evaluate(async () => {
        const { ControlRegistry } = await import('/src/core/ControlRegistry.js');
        return Math.abs(ControlRegistry.orbitControls.getAzimuthalAngle()) > 0.01;
    });

    async function open(page, id) {
        await page.goto(`/showcase/#/item/${id}`);
        await ready(page);
        await page.waitForTimeout(1500); // The camera settles
    }

    for (const [id, ends] of [
        ['slider3d', () => [{ x: 0.5, y: -1.3 }, { x: 1.6, y: -1 }]],
        ['spatialscrubber3d', ({ trackCurve }) => [trackCurve.getPoint(0), trackCurve.getPoint(0.6)]],
        ['timeribbon3d', ({ ribbonPath }) => [ribbonPath.getPoint(0), ribbonPath.getPoint(0.15)]],
        ['kineticsculpture3d', () => [{ x: 0, y: 1 }, { x: 0, y: -1 }]],
        ['ikmanipulator3d', ({ handles }) => [handles[0].position, { x: 0.6, y: 2.4 }]]
    ]) {
        test(`${id} follows the finger, the camera and the page stay`, async ({ page, errors }) => {
            await open(page, id);
            const before = await output(page).textContent();
            await drag(page, await spots(page, ends));
            await expect(output(page)).not.toHaveText(before);
            expect(await turned(page)).toBe(false);
            expect(await page.evaluate(() => scrollY)).toBe(0);
            expect(ignorable(errors)).toEqual([]);
        });
    }

    test('a swipe beside the control scrolls the page', async ({ page }) => {
        await open(page, 'slider3d');
        await drag(page, [{ x: 200, y: 400 }, { x: 200, y: 150 }]);
        await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
    });

    test('a thread is drawn from one node to another', async ({ page }) => {
        await open(page, 'gestureloom3d');
        await drag(page, await spots(page, ({ nodes }) => [nodes[0].position, nodes[3].position]));
        await expect(page.locator('.use-status')).toHaveText('Motion → Lamp');
    });

    test('quick taps all count', async ({ page }) => {
        await open(page, 'toggle3d');
        const [{ x, y }] = await spots(page, () => [{ x: 0, y: -1.1 }]);
        const status = page.locator('.use-status');
        for (const state of ['off', 'on', 'off']) {
            await page.touchscreen.tap(x, y);
            await expect(status).toHaveText(`The lamp is ${state}`);
        }
    });

    test('a tap in the dark sends a pulse that finds things', async ({ page }) => {
        await open(page, 'echointeraction3d');
        const box = await page.locator('#stage').boundingBox();
        await page.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height * 0.5);
        await expect(page.locator('.use-status')).toContainText('Found');
    });
});

test('a phone on its side shows the object and its controls next to each other', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Phone layout');
    await page.setViewportSize({ width: 800, height: 360 });
    await page.goto('/showcase/#/stage/slider3d');
    await ready(page);
    const [stage, use] = await Promise.all(['#stage', '#use'].map(selector => page.locator(selector).boundingBox()));
    expect(use.x).toBeGreaterThanOrEqual(stage.x + stage.width);
    await expect(output(page)).toBeInViewport();
});

test.describe('Demo pages on a phone', () => {
    const withPanel = [
        ...['meissner-body', 'oloid-geometry', 'sphericon', 'reuleaux-triangle', 'gomboc'].map(name => `/showcase/demos/demo-${name}.html`),
        '/showcase/demos/component-playground.html', '/showcase/playground/index.html',
        '/demo-button-interactive.html', '/demo-ultimate-showcase.html', '/demo-button-features.html'
    ];

    for (const address of [...withPanel, '/showcase/demos/ghost-guide.html', '/showcase/demos/infinite-cv.html']) {
        test(`${address} fits, and its controls stay out of the way`, async ({ page, isMobile }) => {
            test.skip(!isMobile);
            await page.goto(address);
            await page.waitForTimeout(1000);
            expect(await page.evaluate(() => innerWidth - screen.width)).toBe(0); // A page that is too wide is zoomed out

            if (!withPanel.includes(address)) return;
            const panel = page.locator('.demo-controls');
            await expect(panel).not.toBeInViewport();
            await page.getByRole('button', { name: 'Toggle controls panel' }).click();
            await expect(panel).toBeInViewport();
            // The panel is what a finger meets, not the shade behind it
            await expect.poll(() => panel.evaluate(element => {
                const { top } = element.getBoundingClientRect();
                return element.contains(document.elementFromPoint(innerWidth / 2, top + 60));
            })).toBe(true);
        });
    }
});
