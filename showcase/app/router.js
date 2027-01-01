// The address after # decides what is shown. GitHub Pages serves one index.html, so the path cannot be used.

// Anchors of the old landing page. Other pages and old bookmarks still use them.
const OLD_ANCHORS = {
    features: '#/docs',
    docs: '#/docs',
    'quick-start': '#/docs/getting-started/quick-start',
    components: '#/browse?type=component',
    demos: '#/browse?type=demo'
};

/**
 * '#/browse?q=slider' → { view: 'browse', path: [], params: { q: 'slider' } }
 */
export function parseHash(hash) {
    const [path, query = ''] = (OLD_ANCHORS[hash.slice(1)] ?? hash).replace(/^#\/?/, '').split('?');
    const [view, ...rest] = path.split('/').filter(Boolean).map(decode);
    return { view: view ?? 'stage', path: rest, params: Object.fromEntries(new URLSearchParams(query)) };
}

/** Address of the browse page. Empty values are left out. */
export function browseHash(params = {}) {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value)).toString();
    return '#/browse' + (query && '?' + query);
}

function decode(part) {
    try {
        return decodeURIComponent(part);
    } catch {
        return part; // A stray % in a hand-typed address
    }
}
