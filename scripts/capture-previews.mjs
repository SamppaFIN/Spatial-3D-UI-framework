// Takes the pictures of the browse page: showcase/previews/<id>.jpg, 480 × 300.
// Run `npm start` first, then: node scripts/capture-previews.mjs [id ...]   (no ids: all of them)
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { items, runnerOf } from '../showcase/app/catalogue.js';

const SITE = process.env.SITE ?? 'http://localhost:3002/showcase/';
const ids = process.argv.slice(2);
const queue = items.filter(({ id }) => !ids.length || ids.includes(id));

await mkdir('showcase/previews', { recursive: true });
const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']
});

async function work() {
    for (let item; (item = queue.shift());) {
        const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 0.5 });
        page.on('dialog', dialog => dialog.dismiss());
        try {
            if (item.live) {
                await page.goto(`${SITE}#/stage/${item.id}`);
                await page.addStyleTag({ content: '#view, #dock, .site-header, #stage-name { visibility: hidden } #stage { inset: 0 !important }' });
                await page.waitForSelector('#stage:not(.is-loading)', { timeout: 20000 });
                await page.mouse.move(470, 280);
            } else {
                await page.goto(new URL(runnerOf(item), SITE).href);
                await page.waitForTimeout(1500);
            }
            await page.waitForTimeout(1800);
            await page.screenshot({ path: `showcase/previews/${item.id}.jpg`, type: 'jpeg', quality: 78, timeout: 60000 });
        } catch (error) {
            console.error(`${item.id}: ${error.message.split('\n')[0]}`);
        }
        await page.close();
    }
}

await Promise.all([work(), work(), work()]);
await browser.close();
