import { describe, it, expect } from 'vitest';
import { MarkdownRenderer } from '../../src/utils/MarkdownRenderer.js';

describe('MarkdownRenderer', () => {
    it('renders headings and escapes HTML', () => {
        const html = MarkdownRenderer.render('# Title\n\n## **75** BPM\n\n<b>raw</b> C# 9');
        expect(html).toContain('<strong style="font-size: 1.6em">Title</strong>');
        expect(html).toContain('<strong style="font-size: 1.4em"><strong>75</strong> BPM</strong>');
        expect(html).toContain('&lt;b&gt;raw&lt;/b&gt; C# 9');
    });
});
