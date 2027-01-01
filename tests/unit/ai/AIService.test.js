import { describe, it, expect, vi, afterEach } from 'vitest';
import { AIService } from '../../../src/ai/AIService.js';

const mockFetch = (body, ok = true) => {
    const fetch = vi.fn().mockResolvedValue({ ok, statusText: 'Error', json: async () => body });
    vi.stubGlobal('fetch', fetch);
    return fetch;
};

describe('AIService', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('uses chat completions for OpenAI', async () => {
        const fetch = mockFetch({ choices: [{ message: { content: 'Hi' } }] });
        const service = new AIService({ apiKey: 'key' });

        expect(await service.generateText('Hello')).toBe('Hi');
        const [url, request] = fetch.mock.calls[0];
        expect(url).toBe('https://api.openai.com/v1/chat/completions');
        expect(request.headers.Authorization).toBe('Bearer key');
        expect(JSON.parse(request.body)).not.toHaveProperty('temperature');
    });

    it('uses the Messages API for Anthropic', async () => {
        const fetch = mockFetch({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Hi' }] });
        const service = new AIService({ provider: 'anthropic', apiKey: 'key' });

        expect(await service.generateText('Hello', { systemPrompt: 'Be brief' })).toBe('Hi');
        const [url, request] = fetch.mock.calls[0];
        expect(url).toBe('https://api.anthropic.com/v1/messages');
        expect(request.headers['x-api-key']).toBe('key');
        expect(JSON.parse(request.body)).toMatchObject({ system: 'Be brief', messages: [{ role: 'user', content: 'Hello' }] });
    });

    it('reports an unreachable service as unavailable', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => { });
        mockFetch({}, false);
        expect(await new AIService().isAvailable()).toBe(false);
    });
});
