// What the item pages show about a component comes from its real source, so it cannot go out of date.

/**
 * Options and default values, read from the component's source file.
 * @returns {Array<[string, string]>} [name, default], where the default is '' if there is none
 */
export function readOptions(source) {
    const options = new Map();
    const add = (name, value = '') => {
        if (!options.get(name)) options.set(name, value.trim());
    };
    // const defaults = { radius: 5, ... }
    const defaults = source.match(/const defaults = \{([\s\S]*?)\n\s*\};/)?.[1] ?? '';
    for (const [, name, value] of defaults.matchAll(/^\s*(\w+): (.*?),?\s*(?:\/\/.*)?$/gm)) add(name, value);
    // config.width || 4.0, config.isOpen !== undefined ? config.isOpen : false, config.autoRotate !== false
    for (const [, name, rest] of source.matchAll(/\bconfig\.(\w+)([^\n]*)/g)) {
        const value = rest.match(/^ (?:\|\||\?\?) ([^\n]*)/)?.[1] ?? rest.match(/^ !== undefined \? [\w.]+ : ([^\n]*)/)?.[1];
        if (value) add(name, firstExpression(value));
        else if (/^ !== false/.test(rest)) add(name, 'true');
        else if (/^ === true/.test(rest)) add(name, 'false');
        else add(name);
    }
    options.delete('renderer'); // Comes from Scene3D
    return [...options]
        .map(([name, value]) => [name, value.replace(/^\((.*)\)$/, '$1').replaceAll('config.', '')])
        .filter(([, value]) => !value.startsWith('this.'));
}

/** Cuts at the comma, semicolon or bracket that ends the expression. */
function firstExpression(text) {
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
        if ('([{'.includes(text[i])) depth++;
        else if (')]}'.includes(text[i]) && --depth < 0) return text.slice(0, i);
        else if (',;'.includes(text[i]) && !depth) return text.slice(0, i);
    }
    return depth ? '' : text; // Continues on the next line
}

/** The code of a live scene as an example: its imports and the body of its function. */
export function usageOf(item, scene) {
    const code = scene.toString();
    const lines = code.slice(code.indexOf('{', code.indexOf(')')) + 1, code.lastIndexOf('}')).replace(/^\n|\s+$/g, '').split('\n');
    const indent = Math.min(...lines.filter(line => line.trim()).map(line => line.search(/\S/)));
    return [
        ...(code.includes('THREE.') ? ["import * as THREE from 'three';"] : []),
        "import { Scene3D } from './src/core/Scene3D.js';",
        ...(code.includes('new Text(') ? ["import { Text } from 'troika-three-text';"] : []),
        `import { ${item.name} } from '${item.src.replace('../', './')}';`,
        '',
        "const { scene, camera, renderer } = new Scene3D(document.querySelector('canvas'));",
        '',
        ...lines.map(line => line.slice(indent)).filter(line => !/^return\b/.test(line))
    ].join('\n').trim();
}
