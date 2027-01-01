import { test as base, expect } from '@playwright/test';

// Serves the CDN modules from node_modules: tests need no network and use the locked versions.
// `errors` collects page errors and console errors, including WebGL shader errors.
export const test = base.extend({
    errors: async ({ page }, use) => {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', msg => {
            const { url } = msg.location();
            if (msg.type() === 'error' && !url.endsWith('favicon.ico')) errors.push(`${msg.text()} (${url})`);
        });
        await use(errors);
    },
    page: async ({ page }, use) => {
        await page.route(url => url.hostname !== 'localhost', route => {
            const npm = new URL(route.request().url()).pathname.match(/^\/npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.+)$/);
            return npm
                ? route.fulfill({ path: `node_modules/${npm[1]}/${npm[2]}`, headers: { 'access-control-allow-origin': '*' } })
                : route.fulfill({ contentType: 'text/css', body: '' }); // fonts etc.
        });
        await use(page);
    }
});

export { expect };
