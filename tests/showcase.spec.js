import { test, expect } from './support.js';
import { items, byId } from '../showcase/app/catalogue.js';

const ready = page => page.waitForSelector('#stage:not(.is-loading):not(.has-failed)');
const ignorable = errors => errors.filter(text => !text.includes('unicode-font-resolver'));

test.describe('Site', () => {
    test('steps through live components without filling the history', async ({ page, errors }) => {
        await page.goto('/showcase/');
        await ready(page);
        await expect(page.locator('#stage-name')).toHaveText('Button');
        const entries = await page.evaluate(() => history.length);

        await page.getByRole('link', { name: 'Next component' }).click();
        await expect(page.locator('#stage-name')).toHaveText('Slider');
        await page.keyboard.press('ArrowRight');
        await expect(page.locator('#stage-name')).toHaveText('Toggle');
        await page.keyboard.press('ArrowLeft');
        await expect(page.locator('#stage-name')).toHaveText('Slider');
        expect(await page.evaluate(() => history.length)).toBe(entries);

        await page.getByRole('link', { name: 'See the code' }).click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Slider');
        await expect(page.locator('#usage')).toContainText('new Slider3D(');
        await expect(page.locator('#options')).toContainText('trackColor');
        expect(ignorable(errors)).toEqual([]);
    });

    test('suggests while typing, and the arrow keys choose', async ({ page, errors }) => {
        await page.goto('/showcase/');
        await page.keyboard.press('/');
        await page.keyboard.type('swit');
        await expect(page.getByRole('option').first()).toContainText('Toggle');
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('option').first()).toHaveAttribute('aria-selected', 'true');
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/#\/item\/toggle3d$/);
        expect(ignorable(errors)).toEqual([]);
    });

    test('filters as you type on the browse page, and finds documentation too', async ({ page, errors }) => {
        await page.goto('/showcase/#/browse');
        await expect(page.locator('#result-count')).toHaveText(`${items.length} results`);
        const search = page.getByRole('combobox', { name: /search/i });
        await search.fill('tooltip');
        await expect(page.locator('#results')).toContainText('Adding Tooltips');
        await expect(page).toHaveURL(/q=tooltip/);

        await search.fill('xyzzy');
        await expect(page.locator('#results')).toContainText('Nothing matches');
        await page.getByRole('link', { name: 'Show everything' }).click();
        await expect(page.locator('#result-count')).toHaveText(`${items.length} results`);
        await expect(search).toHaveValue('');
        expect(ignorable(errors)).toEqual([]);
    });

    test('narrows by kind and category, sorts, and comes back with the back button', async ({ page, errors }) => {
        await page.goto('/showcase/#/browse?type=component');
        await page.locator('#chips').getByRole('link', { name: 'Geometry' }).click();
        await expect(page.locator('#result-count')).toHaveText('5 results');
        await page.getByLabel('Sort').selectOption('name');
        await expect(page.locator('#results strong').first()).toHaveText('Gömböc');
        await page.locator('#results a').first().click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gömböc');
        await page.goBack();
        await expect(page.locator('#result-count')).toHaveText('5 results');
        await expect(page.getByLabel('Sort')).toHaveValue('name');
        expect(ignorable(errors)).toEqual([]);
    });

    test('shows the documentation and follows its links inside the site', async ({ page, errors }) => {
        await page.goto('/showcase/#/docs/getting-started/edit-mode');
        await expect(page.locator('#edit-mode')).toBeInViewport();
        await page.locator('#sections').getByRole('link', { name: 'Installation' }).click();
        await expect(page.locator('#installation')).toBeInViewport();
        await page.locator('.prose').getByRole('link', { name: 'API Reference' }).first().click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('API reference');
        expect(ignorable(errors)).toEqual([]);
    });

    test('runs a demo only when asked', async ({ page }) => {
        await page.goto('/showcase/#/item/template-demo');
        await expect(page.locator('iframe')).toHaveCount(0);
        await page.getByRole('button', { name: 'Run it here' }).click();
        await expect(page.frameLocator('iframe').locator('canvas').first()).toBeAttached();
    });

    test('typing into a 3D field keeps the page in place', async ({ page, isMobile }) => {
        test.skip(isMobile, 'Same path as on desktop');
        await page.goto('/showcase/#/item/textinput3d');
        await ready(page);
        await page.waitForTimeout(1000); // The camera settles
        const stage = await page.locator('#stage').boundingBox();
        await page.mouse.click(stage.x + stage.width / 2, stage.y + stage.height * 0.45);
        await expect.poll(() => page.evaluate(() => document.activeElement.tagName)).toBe('INPUT');
        await page.keyboard.type('a/b');
        expect(await page.evaluate(() => [document.activeElement.value, scrollY])).toEqual(['a/b', 0]);
    });

    test('remembers night mode', async ({ page }) => {
        await page.goto('/showcase/#/docs');
        await page.getByRole('button', { name: 'Night mode' }).click();
        await expect(page.locator('html')).toHaveClass(/night/);
        await page.reload();
        await expect(page.locator('html')).toHaveClass(/night/);
    });

    test('old addresses lead to the same content', async ({ page }) => {
        await page.goto('/showcase/components/index.html');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Components');
        await page.goto('/showcase/demos/index.html');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demos');
        await page.goto('/showcase/#features');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Docs');
        await page.goto('/showcase/#/item/nothing');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Not found');
    });

    test('fits the width of the screen', async ({ page }) => {
        for (const address of ['', '#/browse', '#/item/slider3d', '#/item/template-demo', '#/docs', '#/docs/api-reference']) {
            await page.goto(`/showcase/${address}`);
            await page.waitForTimeout(300);
            expect([address, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)]).toEqual([address, 0]);
        }
    });
});

// Each live scene has to start, run and give way to the next one without errors
const live = items.filter(item => item.live).map(item => item.id);
for (let i = 0; i < live.length; i += 8) {
    test(`live scenes ${i + 1}–${Math.min(i + 8, live.length)}`, async ({ page, errors, isMobile }) => {
        test.skip(isMobile, 'Same scenes as on desktop');
        for (const id of live.slice(i, i + 8)) {
            await page.goto(`/showcase/#/stage/${id}`);
            await expect(page.locator('#stage-name')).toHaveText(byId(id).title);
            await ready(page);
            await page.waitForTimeout(250);
            expect([id, ...ignorable(errors)]).toEqual([id]);
        }
    });
}
