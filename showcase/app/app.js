import { items, components, demos, byId, categoriesOf, runnerOf, DOCS, TYPES } from './catalogue.js';
import { parseHash, browseHash } from './router.js';
import { search, plain, queryWords } from './search.js';
import { readOptions, usageOf } from './source.js';
import { loadDoc, docSections } from './docs.js';

const $ = selector => document.querySelector(selector);
const view = $('#view');
const stageBox = $('#stage');
const input = $('#search');
const suggestions = $('#suggestions');
const live = items.filter(item => item.live);
const GITHUB = 'https://github.com/SamppaFIN/Spatial-3D-UI-framework';

const escape = text => String(text).replace(/[&<>"']/g, char => `&#${char.charCodeAt()};`);
const icon = (name, attributes = '') => `<svg class="icon" aria-hidden="true" ${attributes}><use href="#icon-${name}"/></svg>`;
const count = (number, noun) => `${number} ${noun}${number === 1 ? '' : 's'}`;
const hrefOf = entry => entry.type === 'docs' ? `#/docs/${entry.id}` : `#/item/${entry.id}`;

/** Text with the searched words marked. */
function marked(text, query) {
    const wanted = queryWords(query);
    if (!wanted.length) return escape(text);
    return text.split(/([\p{L}\p{N}]+)/u)
        .map(part => wanted.some(word => plain(part).startsWith(word)) ? `<mark>${escape(part)}</mark>` : escape(part))
        .join('');
}

// ── Stage ──────────────────────────────────────────────────

let stage; // Created when the first live component is shown
let wanted; // The newest request. Loading takes time, and the visitor may have moved on.

async function onStage(item) {
    const panel = $('#helpers'); // Belongs to this view
    wanted = item;
    stageBox.hidden = !item;
    applyTheme();
    if (!item) return stage?.then(stage => stage.stop());

    $('#stage-name').textContent = item.title;
    fitName();
    stageBox.classList.add('is-loading');
    stageBox.classList.remove('has-failed');
    try {
        stage ??= import('./stage.js').then(({ Stage }) => new Stage($('#stage-canvas')));
        const ready = await stage;
        if (wanted !== item) return;
        ready.start();
        await ready.show(item);
        if (wanted === item && panel?.isConnected) ready.help(panel);
    } catch (error) {
        // No WebGL, or the library could not be loaded. The rest of the site works without it.
        console.error(error);
        stageBox.classList.add('has-failed');
    }
    if (wanted === item) stageBox.classList.remove('is-loading');
}

// The stage ends where the panel begins
const panelSize = new ResizeObserver(([{ target }]) => document.documentElement.style.setProperty('--panel', `${target.offsetHeight}px`));

/** The name fills the width of the stage, on one line or on two when the stage is narrow. */
function fitName() {
    const name = $('#stage-name');
    const { clientWidth: width, clientHeight: height } = stageBox;
    if (!width) return;
    name.style.whiteSpace = width < height ? 'normal' : 'nowrap';
    name.style.fontSize = '100px';
    name.style.width = 'min-content';
    const scale = Math.min(width * 0.94 / name.scrollWidth, height * 0.5 / name.scrollHeight);
    name.style.fontSize = `${Math.floor(100 * scale)}px`;
}
new ResizeObserver(fitName).observe(stageBox);
document.fonts.ready.then(fitName);

// ── Day and night ──────────────────────────────────────────

const prefersDark = matchMedia('(prefers-color-scheme: dark)');
const stored = key => { try { return localStorage.getItem(key); } catch { return null; } };
let theme = stored('spatial-ui-theme') ?? (prefersDark.matches ? 'night' : 'day');
let current; // Item on show

function applyTheme() {
    const needsNight = Boolean(wanted?.night);
    const night = theme === 'night' || needsNight;
    document.documentElement.classList.toggle('night', night);
    $('#theme').setAttribute('aria-pressed', night);
    $('#theme').disabled = needsNight && theme === 'day';
    $('#theme').title = needsNight ? 'This component is made of light and needs a dark background' : 'Night mode';
}

$('#theme').addEventListener('click', () => {
    theme = theme === 'night' ? 'day' : 'night';
    try { localStorage.setItem('spatial-ui-theme', theme); } catch { /* Private mode: holds until reload */ }
    applyTheme();
});

// ── Views ──────────────────────────────────────────────────

const views = {
    stage({ path: [id] }) {
        const item = live.find(item => item.id === id) ?? live[0];
        const index = live.indexOf(item);
        current = item;
        view.innerHTML = `
            <h1 class="sr-only">${escape(item.title)}</h1>
            <div class="stage-bar">
                ${usePanel(item)}
                <div class="stepper">
                    <a href="#/stage/${live.at(index - 1).id}" data-step aria-label="Previous component">${icon('left')}</a>
                    <span>${index + 1} / ${live.length}</span>
                    <a href="#/stage/${live[(index + 1) % live.length].id}" data-step aria-label="Next component">${icon('right')}</a>
                </div>
                <div class="actions">
                    <a class="button wide-only" href="#/docs/getting-started">Get started</a>
                    <a class="button primary" href="${hrefOf(item)}">See the code</a>
                </div>
            </div>`;
        return { title: id && item.title, item };
    },

    browse({ params }) {
        current = null;
        const type = params.type in TYPES ? params.type : '';
        view.innerHTML = `
            <div class="page browse">
                <h1 tabindex="-1">${type ? TYPES[type] : 'Everything'}</h1>
                <nav class="tabs" aria-label="Kind of content">${[['', 'All'], ...Object.entries(TYPES)]
        .map(([id, label]) => `<a href="${browseHash({ type: id, q: params.q })}" ${id === type ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
                <div class="chips" id="chips"></div>
                <div class="browse-bar">
                    <p id="result-count" role="status"></p>
                    <label>Sort <select id="sort">
                        <option value="">${params.q ? 'Best match' : 'Featured'}</option>
                        <option value="name">Name A–Z</option>
                        <option value="category">Category</option>
                    </select></label>
                </div>
                <ul class="rows" id="results"></ul>
            </div>`;
        $('#sort').value = params.sort === 'name' || params.sort === 'category' ? params.sort : '';
        $('#sort').addEventListener('change', ({ target }) => replace(browseHash({ ...route().params, sort: target.value })));
        showResults();
        return { title: type ? TYPES[type] : 'Browse' };
    },

    item({ path: [id] }) {
        const item = byId(id);
        if (!item) return views.missing();
        current = item;
        const group = items.filter(other => other.type === item.type && other.category === item.category);
        const at = group.indexOf(item);
        const siblings = [...group.slice(at + 1), ...group.slice(0, at)].slice(0, 8);
        const users = item.type === 'component' ? demos.filter(demo => demo.uses.includes(item.name)) : item.uses.map(name => components.find(component => component.name === name));
        view.innerHTML = `
            <article class="page item ${item.live ? 'beside-stage' : 'beside-runner'}">
                ${item.live ? usePanel(item) : runner(item)}
                <div class="item-text">
                    <p class="crumbs"><a href="${browseHash({ type: item.type })}">${TYPES[item.type]}</a> / <a href="${browseHash({ type: item.type, category: item.category })}">${escape(item.category)}</a></p>
                    <h1 tabindex="-1">${escape(item.title)}</h1>
                    <p class="kind">${escape(item.kind)}</p>
                    <div class="actions">
                        ${item.src ? `<button class="button primary" data-copy="import">${icon('copy')}<span>Copy import</span></button>` : ''}
                        ${runnerOf(item) ? `<a class="button ${item.src ? '' : 'primary'}" href="${runnerOf(item)}">Open full page</a>` : ''}
                        ${item.src ? `<a class="button" href="${GITHUB}/blob/main/${item.src.replace('../', '')}">Source</a>` : ''}
                    </div>
                    <p class="lead">${escape(item.text)}</p>
                    ${item.features ? `<ul class="features">${item.features.map(feature => `<li>${escape(feature)}</li>`).join('')}</ul>` : ''}
                    ${item.live ? `<h2>Code</h2><p class="hint">This is what runs on the stage.</p><div class="code"><button class="copy" data-copy="code">${icon('copy')}<span>Copy</span></button><pre tabindex="0"><code id="usage"></code></pre></div>` : ''}
                    ${item.src ? '<div id="options"></div>' : ''}
                    ${users.length ? `<h2>${item.type === 'demo' ? 'Built with' : 'Used in'}</h2>${links(users)}` : ''}
                    ${siblings.length ? `<h2>More in ${escape(item.category)}</h2>${links(siblings)}` : ''}
                </div>
            </article>`;
        $('#run')?.addEventListener('click', run);
        if (item.live) import('./scenes.js').then(({ scenes }) => { if (current === item) $('#usage').textContent = usageOf(item, scenes[item.name].build); }, console.error);
        if (item.src) showOptions(item);
        return { title: item.title, item: item.live ? item : null };
    },

    docs({ path: [id, section] }) {
        current = null;
        const doc = DOCS.find(doc => doc.id === id);
        if (id && !doc) return views.missing();
        if (!doc) {
            view.innerHTML = `
                <div class="page docs-home">
                    <h1 tabindex="-1">Docs</h1>
                    <p class="lead">Spatial UI 3D is a set of interface components for three.js: buttons, sliders, dialogs, charts and less ordinary things. It is plain JavaScript modules, so there is nothing to build.</p>
                    <ul class="rows">${DOCS.map(doc => `<li><a class="row" href="#/docs/${doc.id}"><span class="row-text"><strong>${doc.title}</strong><span>${doc.text}</span></span>${icon('right')}</a></li>`).join('')}</ul>
                    <h2>What you get</h2>
                    <dl class="facts">
                        <div><dt><a href="${browseHash({ type: 'component' })}">${components.length} components</a></dt><dd>Input, layout, display, data, effects and geometry.</dd></div>
                        <div><dt>One way to make them</dt><dd>Every control takes a scene, a camera, a position and its options.</dd></div>
                        <div><dt>Mouse, touch and keyboard</dt><dd>The scene finds the control under the pointer and passes the event on. <a href="#/docs/accessibility">What works for whom</a>.</dd></div>
                        <div><dt>Surroundings</dt><dd>Ready-made rooms: starfield, landscape and coordinate grid.</dd></div>
                        <div><dt><a href="${browseHash({ type: 'demo' })}">${demos.length} demos</a></dt><dd>From a starter page to dashboards, worlds and games.</dd></div>
                    </dl>
                </div>`;
            return { title: 'Docs' };
        }
        view.innerHTML = `
            <div class="page docs">
                <nav class="docs-nav" aria-label="Documentation">${DOCS.map(other => `
                    <a href="#/docs/${other.id}" ${other === doc ? 'aria-current="page"' : ''}>${other.title}</a>
                    ${other === doc ? '<div id="sections"></div>' : ''}`).join('')}
                </nav>
                <article class="prose"><h1 tabindex="-1">${doc.title}</h1><div id="doc"><p role="status">Loading…</p></div></article>
            </div>`;
        const body = $('#doc');
        loadDoc(id).then(({ html, sections }) => {
            if (!body.isConnected) return;
            body.innerHTML = html;
            body.querySelectorAll('pre').forEach(pre => { pre.tabIndex = 0; });
            $('#sections').innerHTML = sections.map(({ id: anchor, title }) => `<a href="#/docs/${id}/${anchor}">${escape(title)}</a>`).join('');
            if (section) showSection(section);
        }, () => { body.innerHTML = `<p>This page could not be loaded. <a href="${doc.page}">Open it directly</a>.</p>`; });
        return { title: doc.title };
    },

    missing() {
        current = null;
        view.innerHTML = `
            <div class="page">
                <h1 tabindex="-1">Not found</h1>
                <p class="lead">There is nothing at this address.</p>
                <div class="actions"><a class="button primary" href="#/browse">Browse everything</a></div>
            </div>`;
        return { title: 'Not found' };
    }
};

/** What to do with the component on the stage, and the helper controls for it. */
const usePanel = ({ use }) => `
    <section class="use" id="use" aria-label="Try it">
        <h2>${escape(use.title)}</h2>
        <p>${escape(use.task)}</p>
        <div class="helpers" id="helpers"></div>
    </section>`;

const links = entries => `<ul class="links">${entries.map(entry => `<li><a href="${hrefOf(entry)}">${escape(entry.title)}</a></li>`).join('')}</ul>`;
const preview = item => `previews/${item.id}.jpg`;

const runner = item => `
    <div class="runner" id="runner">
        <img src="${preview(item)}" alt="" width="960" height="600">
        <button class="button primary" id="run">${icon('play')}<span>Run it here</span></button>
    </div>`;

/** Demos are heavy, so they start only when asked. */
function run() {
    const frame = document.createElement('iframe');
    frame.src = runnerOf(current);
    frame.title = current.title;
    frame.allow = 'autoplay; fullscreen';
    $('#runner').replaceChildren(frame);
    frame.focus();
}

async function showOptions(item) {
    const response = await fetch(item.src);
    const options = response.ok ? readOptions(await response.text()) : [];
    if (current !== item || !options.length) return;
    $('#options').innerHTML = `
        <h2>Options</h2>
        <p class="hint">Names and defaults, read from the source.</p>
        <table><thead><tr><th>Option</th><th>Default</th></tr></thead>
        <tbody>${options.map(([name, value]) => `<tr><th scope="row">${name}</th><td>${value ? `<code>${escape(value)}</code>` : ''}</td></tr>`).join('')}</tbody></table>`;
}

function showSection(id) {
    const heading = document.getElementById(id);
    heading?.scrollIntoView();
    heading?.focus({ preventScroll: true });
    document.querySelectorAll('#sections a').forEach(link => link.toggleAttribute('aria-current', link.hash.endsWith(`/${id}`)));
}

// ── Browsing and search ────────────────────────────────────

let sections = []; // Documentation, read on the first search
let reading = false;

function loadSections() {
    if (reading) return;
    reading = true;
    docSections().then(found => {
        sections = found;
        if ($('#results')) showResults();
        if (!suggestions.hidden) suggest();
    }, console.error);
}

function showResults() {
    const { type, category, q = '', sort } = route().params;
    if (q || type === 'docs') loadSections();
    const docs = type === 'docs' || (!type && q) ? sections : [];
    const found = search([...items, ...docs].filter(entry => !(type in TYPES) || entry.type === type), q);

    const categories = categoriesOf(type).filter(name => !q || name === category || found.some(entry => entry.category === name));
    $('#chips').innerHTML = type === 'docs' || categories.length < 2 ? '' : ['', ...categories].map(name =>
        `<a href="${browseHash({ type, category: name, q, sort })}" ${name === (category ?? '') ? 'aria-current="true"' : ''}>${escape(name || 'All')}</a>`).join('');

    const shown = category ? found.filter(entry => entry.category === category) : found;
    if (sort) shown.sort((a, b) => (a[sort === 'name' ? 'title' : 'category'] ?? 'Docs').localeCompare(b[sort === 'name' ? 'title' : 'category'] ?? 'Docs'));
    $('#result-count').textContent = count(shown.length, 'result') + (q ? ` for “${q}”` : '');
    $('#results').innerHTML = shown.length ? shown.map(entry => `
        <li><a class="row" href="${hrefOf(entry)}">
            ${entry.type === 'docs' ? '' : `<img src="${preview(entry)}" alt="" width="480" height="300" loading="lazy" style="background:${entry.aura}">`}
            <span class="row-text"><strong>${marked(entry.title, q)}</strong><small>${marked(entry.kind, q)}</small><span>${marked(excerpt(entry, q), q)}</span></span>
            ${icon('right')}
        </a></li>`).join('') : `
        <li class="empty"><p>Nothing matches${q ? ` “${escape(q)}”` : ''}${type || category ? ' here' : ''}.</p>
            <a class="button" href="${type || category ? browseHash({ q }) : '#/browse'}">${type || category ? 'Search everywhere' : 'Show everything'}</a></li>`;
}

/** The part of a documentation section where the searched word is. */
function excerpt({ type, text }, query) {
    if (type !== 'docs') return text;
    const [word] = queryWords(query);
    const at = word ? plain(text).indexOf(word) : 0;
    const start = at > 60 ? text.lastIndexOf(' ', at - 40) + 1 : 0;
    return (start ? '… ' : '') + text.slice(start, start + 160) + (text.length > start + 160 ? ' …' : '');
}

let active = -1;

function suggest() {
    const query = input.value.trim();
    const found = query ? search([...items, ...sections], query) : [];
    active = -1;
    input.removeAttribute('aria-activedescendant');
    suggestions.hidden = !query || Boolean($('#results')); // The browse page shows the results itself
    input.setAttribute('aria-expanded', !suggestions.hidden);
    suggestions.innerHTML = found.slice(0, 6).map((entry, index) => `
        <a role="option" id="suggestion-${index}" tabindex="-1" aria-selected="false" href="${hrefOf(entry)}">
            <strong>${marked(entry.title, query)}</strong><span>${escape(entry.type === 'docs' ? `Docs: ${entry.kind}` : entry.kind)}</span>
        </a>`).join('') + (found.length > 6 || !found.length
        ? `<a role="option" id="suggestion-${Math.min(found.length, 6)}" tabindex="-1" aria-selected="false" href="${browseHash({ q: query })}">${found.length ? `All ${found.length} results` : `Nothing matches “${escape(query)}”`}</a>` : '');
}

input.addEventListener('focus', loadSections);
input.addEventListener('input', () => {
    if ($('#results')) replace(browseHash({ ...route().params, q: input.value.trim() }), false);
    suggest();
});
input.addEventListener('keydown', event => {
    const options = [...suggestions.children];
    if (event.key === 'Escape') {
        if (suggestions.hidden) input.blur();
        suggestions.hidden = true;
        input.setAttribute('aria-expanded', false);
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !suggestions.hidden && options.length) {
        event.preventDefault();
        options[active]?.setAttribute('aria-selected', false);
        active = (active + (event.key === 'ArrowDown' ? 1 : active < 0 ? 0 : -1) + options.length) % options.length;
        options[active].setAttribute('aria-selected', true);
        input.setAttribute('aria-activedescendant', options[active].id);
    }
});
$('#dock').addEventListener('submit', event => {
    event.preventDefault();
    const choice = suggestions.hidden ? null : suggestions.children[active];
    if (!$('#results') || choice) location.hash = choice?.hash ?? browseHash({ q: input.value.trim() });
    input.blur();
});
document.addEventListener('pointerdown', event => {
    if (!event.target.closest('#dock')) suggestions.hidden = true;
});
document.addEventListener('keydown', event => {
    const typing = event.target.closest?.('input, textarea, select, [contenteditable]');
    if ((event.key === '/' && !typing) || (event.key === 'k' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault();
        input.focus();
        input.select();
    } else if (!typing && !event.altKey && !event.ctrlKey && !event.metaKey && route().view === 'stage') {
        if (event.key === 'ArrowLeft') $('[data-step]').click();
        if (event.key === 'ArrowRight') document.querySelectorAll('[data-step]')[1].click();
    }
});

// ── Copying ────────────────────────────────────────────────

document.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy], .code-copy-btn');
    if (!button) return;
    const text = button.dataset.copy === 'import' ? `import { ${current.name} } from '${current.src.replace('../', './')}';`
        : button.parentElement.querySelector('pre')?.textContent ?? button.closest('.code-block').querySelector('pre').textContent;
    const label = button.querySelector('span') ?? button;
    const before = label.textContent;
    label.textContent = await navigator.clipboard.writeText(text).then(() => 'Copied', () => 'Copying failed');
    setTimeout(() => { label.textContent = before; }, 1500);
});

// ── Routing ────────────────────────────────────────────────

const route = () => parseHash(location.hash);
const scrolls = new Map(); // Where each address was left, for the back button
let shown;
let followed = true; // A link was followed. Otherwise the browser went back or forward.

function replace(hash, whole = true) {
    history.replaceState(null, '', hash);
    if (whole) render();
    else showResults();
}

function render() {
    const next = route();
    const before = shown && parseHash(shown);
    if (shown) scrolls.set(shown, scrollY);
    shown = location.hash;

    // Another section of the same page
    if (before && next.view === 'docs' && before.view === 'docs' && next.path[1] && before.path[0] === next.path[0] && $('#sections')?.children.length) {
        showSection(next.path[1]);
        return;
    }

    const refining = before?.view === 'browse' && next.view === 'browse';
    const { title, item } = (Object.hasOwn(views, next.view) ? views[next.view] : views.missing)(next);
    document.title = title ? `${title} – Spatial UI 3D` : 'Spatial UI 3D – interface components for three.js';
    document.body.dataset.view = next.view;
    document.documentElement.style.setProperty('--aura', current?.aura ?? '#b9c6ff');
    const panel = $('.stage-bar, .use');
    panelSize.disconnect();
    if (panel) panelSize.observe(panel);
    onStage(item);
    if (document.activeElement !== input) input.value = next.params.q ?? '';
    suggestions.hidden = true;
    document.querySelectorAll('.site-nav a[data-nav]').forEach(link => link.toggleAttribute('aria-current',
        link.dataset.nav === (next.view === 'docs' ? 'docs' : next.view === 'browse' ? next.params.type : current && next.view === 'item' ? current.type : '')));
    $('#dock-link').href = next.view === 'stage' ? '#/browse' : '#/';
    $('#dock-link').textContent = next.view === 'stage' ? 'Browse' : '3D stage';
    if (before && !refining && next.view !== 'stage') $('#view h1').focus({ preventScroll: true }); // Screen readers hear the new page
    if (!refining || !followed) scrollTo(0, followed ? 0 : scrolls.get(shown) ?? 0);
    followed = false;
}

document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    followed = true;
    if (link.dataset.step !== undefined) { // Stepping through the stage is one visit, not thirty
        event.preventDefault();
        const direction = link === $('[data-step]') ? 0 : 1;
        const hadFocus = link === document.activeElement;
        replace(link.hash);
        if (hadFocus) document.querySelectorAll('[data-step]')[direction].focus();
    } else if (link.closest('#suggestions')) {
        input.blur();
    }
});
$('.skip').addEventListener('click', event => {
    event.preventDefault(); // Its # is not an address of the site
    const heading = $('#view h1');
    heading.tabIndex = -1;
    heading.focus();
});
addEventListener('hashchange', render);
history.scrollRestoration = 'manual';
render();
