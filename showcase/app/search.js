// Search over catalogue items and documentation sections. Every word of the query has to match something.

const WEIGHTS = { title: 10, name: 10, tags: 6, kind: 5, category: 4, uses: 3, useTitle: 3, features: 2, text: 2 };
const FORGIVING = ['title', 'name', 'tags', 'kind']; // Fields where a typing mistake is forgiven

/** Lower case without accents: 'Gömböc' → 'gomboc'. */
export const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** 'AIPortal3D' → ['ai', 'portal3d', 'aiportal3d'] */
export function words(text) {
    const split = text.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
    return [...new Set(`${split} ${text}`.split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(plain))];
}

/** The words to look for. A plural also finds the singular: 'Sliders' → ['slider'] */
export const queryWords = query => plain(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
    .map(word => word.length > 3 ? word.replace(/([^s])s$/, '$1') : word);

const cache = new WeakMap();

function indexOf(entry) {
    if (!cache.has(entry)) {
        cache.set(entry, Object.keys(WEIGHTS)
            .filter(field => entry[field]?.length)
            .map(field => ({ field, words: words([entry[field]].flat().join(' ')) })));
    }
    return cache.get(entry);
}

/** One letter wrong, missing, extra or swapped. Short words have to be right. */
export function isTypo(a, b) {
    if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const rest = (x, y) => a.slice(i + x) === b.slice(i + y);
    return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}

function scoreWord(index, query, forgive) {
    let best = 0;
    for (const { field, words } of index) {
        for (const word of words) {
            const match = word === query ? 1
                : word.startsWith(query) ? 0.8
                    : query.length > 2 && word.includes(query) ? 0.4
                        : forgive && FORGIVING.includes(field) && isTypo(query, word) ? 0.3 : 0;
            best = Math.max(best, match * WEIGHTS[field]);
        }
    }
    return best;
}

/** Best match first. Equal matches keep their original order. An empty query matches everything. */
export function search(entries, query) {
    const wanted = queryWords(query);
    if (!wanted.length) return [...entries];
    const found = rank(entries, wanted);
    return found.length ? found : rank(entries, wanted, true); // Typing mistakes count only when nothing else matches
}

function rank(entries, wanted, forgive) {
    return entries
        .map(entry => {
            const scores = wanted.map(word => scoreWord(indexOf(entry), word, forgive));
            return { entry, score: scores.includes(0) ? 0 : scores.reduce((sum, score) => sum + score) };
        })
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ entry }) => entry);
}
