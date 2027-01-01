import { readdirSync } from 'fs';
import { test, expect } from './support.js';

// Every demo and documentation page must start without errors
const pages = readdirSync('.', { recursive: true })
    .map(file => file.replaceAll('\\', '/'))
    .filter(file => file.endsWith('.html') && !/^(node_modules|tests|coverage)\//.test(file));

test.describe('Pages', () => {
    for (const file of pages) {
        test(file, async ({ page, errors }) => {
            await page.goto('/' + file);
            await page.waitForTimeout(500);
            expect(errors.filter(text => !text.includes('unicode-font-resolver'))).toEqual([]);
        });
    }
});
