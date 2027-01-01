import { readdirSync } from 'fs';
import { test, expect } from './support.js';

// Every demo and documentation page must start, and its controls must respond, without errors
const pages = readdirSync('.', { recursive: true })
    .map(file => file.replaceAll('\\', '/'))
    .filter(file => file.endsWith('.html') && !/^(node_modules|tests|coverage)\//.test(file));

test.describe('Pages', () => {
    for (const file of pages) {
        test(file, async ({ page, errors }) => {
            await page.goto('/' + file);
            await page.waitForTimeout(500);

            await page.evaluate(async () => {
                const { ControlRegistry } = await import('/src/core/ControlRegistry.js');
                for (const control of [...ControlRegistry.getAll()]) {
                    try {
                        if (control.getValue && control.get('max') !== undefined) {
                            const last = control.get('values')?.length - 1 || control.get('max');
                            [0, last].forEach(value => control.setValue(value));
                        } else if (control.items) {
                            control.items.forEach((item, index) => { control.activeIndex = index; control.onClick(); });
                        } else {
                            control.handleClick?.({ object: control.group });
                            control.handleClick?.({ object: control.group });
                        }
                    } catch (error) {
                        reportError(error);
                    }
                }
            });
            await page.waitForTimeout(300);
            expect(errors.filter(text => !text.includes('unicode-font-resolver'))).toEqual([]);
        });
    }
});
