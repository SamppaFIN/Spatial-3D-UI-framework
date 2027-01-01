import { DOCS, items } from './catalogue.js';

const pages = new Map();

/** Reads a documentation page and prepares its text for this site: own styles, working links. */
export function loadDoc(id) {
    if (!pages.has(id)) {
        const loading = fetch(DOCS.find(doc => doc.id === id).page)
            .then(response => response.ok ? response.text() : Promise.reject(new Error(`HTTP ${response.status}`)))
            .then(html => prepare(id, html));
        loading.catch(() => pages.delete(id)); // Try again next time
        pages.set(id, loading);
    }
    return pages.get(id);
}

/** Every section of every page, in the form the search wants. */
export async function docSections() {
    const docs = await Promise.all(DOCS.map(async doc => ({ doc, ...await loadDoc(doc.id) })));
    return docs.flatMap(({ doc, sections }) => sections.map(section => ({
        type: 'docs',
        id: `${doc.id}/${section.id}`,
        title: section.title,
        kind: doc.title,
        text: section.text
    })));
}

function prepare(docId, html) {
    const page = new DOMParser().parseFromString(html, 'text/html');
    const content = page.querySelector('.doc-content, .docs-content');
    content.querySelectorAll('script, style').forEach(node => node.remove());
    content.querySelectorAll('[style]').forEach(node => node.removeAttribute('style'));
    content.querySelector('h1')?.remove(); // The view has its own title

    content.querySelectorAll('h2, h3, h4').forEach(heading => {
        heading.innerHTML = heading.innerHTML.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim();
    });
    const sections = [...content.querySelectorAll('h2')].map(heading => {
        const title = heading.textContent.replace(/\s+/g, ' ').trim();
        heading.id ||= title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        heading.tabIndex = -1;
        return { id: heading.id, title, text: (heading.closest('section') ?? heading.parentElement).textContent.replace(/\s+/g, ' ').trim() };
    });

    content.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (/^https?:/.test(href)) return;
        link.setAttribute('href', href.startsWith('#') ? `#/docs/${docId}/${href.slice(1)}` : siteAddress(docId, href));
    });
    return { html: content.innerHTML, sections };
}

/** Address of a link on a documentation page, inside the app when the app has the same content. */
function siteAddress(docId, href) {
    const base = 'https://site/showcase/';
    const url = new URL(href, `${base}docs/`);
    const path = url.pathname.replace('/showcase/', '');
    const doc = DOCS.find(({ page }) => page === path);
    const item = items.find(({ page }) => page === path);
    if (doc) return `#/docs/${doc.id}${url.hash.replace('#', '/')}`;
    if (item) return `#/item/${item.id}`;
    if (path === 'components/index.html') return '#/browse?type=component';
    if (path === 'demos/index.html') return '#/browse?type=demo';
    if (path === 'index.html') return url.hash || '#/';
    return new URL(href, new URL('docs/', document.baseURI)).href;
}
