import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { items, components, demos, byId, runnerOf, DOCS } from '../../showcase/app/catalogue.js';
import { scenes } from '../../showcase/app/scenes.js';
import { usecases } from '../../showcase/app/usecases.js';
import { search, isTypo, words } from '../../showcase/app/search.js';
import { parseHash, browseHash } from '../../showcase/app/router.js';
import { readOptions, usageOf } from '../../showcase/app/source.js';

const file = path => `showcase/${path}`;
const read = path => readFileSync(file(path), 'utf8');

describe('catalogue', () => {
    it('gives every item its own id', () => {
        expect(new Set(items.map(item => item.id)).size).toBe(items.length);
    });

    it('points at files that exist', () => {
        const paths = [...items.flatMap(item => [item.page, item.src]), ...DOCS.map(doc => doc.page)].filter(Boolean);
        expect(paths.filter(path => !existsSync(file(path)))).toEqual([]);
        expect(items.filter(item => !existsSync(file(`previews/${item.id}.jpg`))).map(item => item.id)).toEqual([]);
    });

    it('leaves no page out', () => {
        const lists = ['index.html', 'components/index.html', 'demos/index.html', 'demos/archive/index.html', 'demos/narrative-demos.html'];
        const pages = [
            ...readdirSync('showcase', { recursive: true }).map(path => path.replaceAll('\\', '/')),
            ...readdirSync('.').map(name => `../${name}`).filter(path => path !== '../index.html')
        ].filter(path => path.endsWith('.html') && !lists.includes(path));
        const listed = [...items, ...DOCS].map(({ page }) => page);
        expect(pages.filter(page => !listed.includes(page))).toEqual([]);
    });

    it('has every control of the library', () => {
        const controls = readdirSync('src/controls').filter(name => name.endsWith('3D.js')).map(name => name.slice(0, -3));
        expect(controls.filter(name => !byId(name.toLowerCase()))).toEqual([]);
    });

    it('has a live scene, or a page to run, for every item', () => {
        expect(items.filter(item => item.live).map(item => item.name)).toEqual(expect.arrayContaining(Object.keys(scenes)));
        expect(items.filter(item => item.live ? !scenes[item.name] : !runnerOf(item))).toEqual([]);
    });

    it('knows which components a demo uses', () => {
        for (const demo of demos) {
            const page = read(demo.page);
            const used = components.map(({ name }) => name).filter(name => new RegExp(`new (?:\\w+\\.)?${name}\\(`).test(page));
            expect([demo.id, ...demo.uses].sort()).toEqual([demo.id, ...used].sort());
        }
    });
});

describe('search', () => {
    const first = query => search(items, query)[0]?.id;

    it('finds by name, by class name and by other words for the same thing', () => {
        expect(first('slider')).toBe('slider3d');
        expect(first('Slider3D')).toBe('slider3d');
        expect(first('sliders')).toBe('slider3d');
        expect(first('switch')).toBe('toggle3d');
        expect(first('globe earth')).toBe('holomap3d');
    });

    it('ignores case and accents', () => {
        expect(first('GOMBOC')).toBe('gomboc3d');
        expect(first('Gömböc')).toBe('gomboc3d');
    });

    it('needs every word', () => {
        const ids = search(items, 'chart dashboard').map(item => item.id);
        expect(ids).toContain('3d-dashboard');
        expect(ids).not.toContain('slider3d');
        expect(search(items, 'slider xyzzy')).toEqual([]);
    });

    it('forgives a typing mistake only when nothing matches as written', () => {
        expect(first('slidre')).toBe('slider3d');
        expect(search(items, 'chart').map(item => item.id)).not.toContain('aichatbot3d');
    });

    it('returns everything in the original order for an empty query', () => {
        expect(search(items, '  ')).toEqual(items);
    });

    it('splits class names and recognises near misses', () => {
        expect(words('AIPortal3D')).toEqual(expect.arrayContaining(['ai', 'portal3d', 'aiportal3d']));
        expect(['tooggle', 'togle', 'toglge', 'toggla'].every(word => isTypo(word, 'toggle'))).toBe(true);
        expect(isTypo('tgl', 'toggle')).toBe(false);
    });
});

describe('addresses', () => {
    it('reads view, path and parameters', () => {
        expect(parseHash('')).toEqual({ view: 'stage', path: [], params: {} });
        expect(parseHash('#/item/slider3d')).toEqual({ view: 'item', path: ['slider3d'], params: {} });
        expect(parseHash('#/browse?type=demo&q=a%20b')).toEqual({ view: 'browse', path: [], params: { type: 'demo', q: 'a b' } });
        expect(parseHash('#/item/100%')).toEqual({ view: 'item', path: ['100%'], params: {} });
    });

    it('writes what it reads and leaves empty values out', () => {
        expect(browseHash({ q: 'effects & ai', type: '', sort: undefined })).toBe('#/browse?q=effects+%26+ai');
        expect(parseHash(browseHash({ q: 'effects & ai' })).params).toEqual({ q: 'effects & ai' });
        expect(browseHash()).toBe('#/browse');
    });

    it('still understands the anchors of the old landing page', () => {
        expect(parseHash('#components').params.type).toBe('component');
        expect(parseHash('#features').view).toBe('docs');
    });
});

describe('use cases', () => {
    it('gives every component a task of its own', () => {
        expect(Object.keys(usecases).sort()).toEqual(components.map(item => item.name).sort());
        for (const [name, use] of Object.entries(usecases)) {
            expect(use.title, name).toBeTruthy();
            expect(use.task, name).toBeTruthy();
            expect(use.setup, name).toBeTypeOf('function');
        }
        expect(new Set(Object.values(usecases).map(use => use.title)).size).toBe(components.length);
    });

    it('can be searched for', () => {
        for (const item of components) {
            expect(search(items, usecases[item.name].title).slice(0, 5).map(hit => (hit.item ?? hit).name), item.name).toContain(item.name);
        }
    });
});

describe('source', () => {
    it('reads options and defaults', () => {
        const options = Object.fromEntries(readOptions(`
            const defaults = {
                radius: 5, // metres
                markers: []
            };
            this.width = config.width || 4.0;
            this.value = config.value !== undefined ? config.value : (config.min || 0);
            this.turns = config.turns !== false;
            this.label = config.label;
            this.renderer = config.renderer || null;
        `));
        expect(options).toEqual({ radius: '5', markers: '[]', width: '4.0', value: 'min || 0', turns: 'true', label: '' });
    });

    it('finds options in every component with a live scene', () => {
        const configured = components.filter(item => /constructor\([^)]*\bconfig\b/.test(read(item.src)));
        expect(configured.length).toBeGreaterThan(30);
        expect(configured.filter(item => !readOptions(read(item.src)).length).map(item => item.name)).toEqual([]);
    });

    it('shows the code of a scene with its imports', () => {
        const code = usageOf(byId('slider3d'), scenes.Slider3D.build);
        expect(code).toContain("import { Slider3D } from './src/controls/Slider3D.js';");
        expect(code).toContain("import * as THREE from 'three';");
        expect(code).toMatch(/\nconst slider = new Slider3D\(scene, camera, \[.*\], \{\n    renderer,/);
        expect(code).not.toMatch(/^return/m);
    });

    it('shows code that can be run, for every component', () => {
        for (const item of components) {
            const code = usageOf(item, scenes[item.name].build);
            const body = code.replace(/^import .*$/gm, '');
            expect(() => new Function(body), `${item.name}:\n${code}`).not.toThrow();
            expect(/\bTHREE\./.test(body), item.name).toBe(code.includes("from 'three'"));
        }
    });
});
