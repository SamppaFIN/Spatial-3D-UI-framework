// Helper controls: ordinary buttons, sliders and switches beside the stage. They drive the component
// through its own methods, and follow it when it is used directly in 3D.

export const action = (label, run) => ({ kind: 'action', label, run });
export const range = (label, options) => ({ kind: 'range', label, step: 1, format: String, ...options });
export const choice = (label, options, get, set) => ({ kind: 'choice', label, options, get, set });
export const toggle = (label, get, set) => ({ kind: 'toggle', label, get, set });
export const text = (label, options) => ({ kind: 'text', label, ...options });

function element(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) {
        if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
        else if (value === true) node.setAttribute(name, '');
        else if (value !== false) node.setAttribute(name, value);
    }
    node.append(...children);
    return node;
}

let ids = 0;

// Each maker returns the element and a function that brings it up to date
const makers = {
    action: ({ label, run }) => [element('button', { type: 'button', class: 'button', onclick: run }, label), () => {}],

    toggle({ label, get, set }) {
        const button = element('button', { type: 'button', class: 'button switch', role: 'switch', onclick: () => set(!get()) }, element('i', { 'aria-hidden': 'true' }), label);
        return [button, () => button.setAttribute('aria-checked', Boolean(get()))];
    },

    choice({ label, options, get, set }) {
        const buttons = options.map(([value, name]) => element('button', { type: 'button', class: 'button', onclick: () => set(value) }, name));
        return [element('div', { class: 'choice', role: 'group', 'aria-label': label }, ...buttons), () => {
            const value = get();
            buttons.forEach((button, i) => button.setAttribute('aria-pressed', options[i][0] === value));
        }];
    },

    range({ label, min, max, step, format, get, set }) {
        const id = `helper-${ids++}`;
        const bounded = value => Math.min(max, Math.max(min, value));
        const input = element('input', { id, type: 'range', min, max, step, oninput: () => set(Number(input.value)) });
        const value = element('output', { for: id });
        // The side buttons move a tenth of the way, or one step if that is more
        const stride = Math.max(step, Math.round((max - min) / 10 / step) * step);
        const nudge = (sign, name) => element('button', { type: 'button', class: 'nudge', 'aria-label': `${name}: ${label}`, onclick: () => set(bounded(get() + sign * stride)) }, sign < 0 ? '−' : '+');
        return [element('div', { class: 'range' }, element('label', { for: id }, label), value, nudge(-1, 'Less'), input, nudge(1, 'More')), () => {
            const now = get();
            if (Number(input.value) !== now) input.value = now;
            const shown = format(now);
            if (value.textContent !== shown) {
                value.textContent = shown;
                input.setAttribute('aria-valuetext', shown);
            }
            input.style.setProperty('--at', `${(bounded(now) - min) / (max - min) * 100}%`);
        }];
    },

    text({ label, maxLength, placeholder = '', get, set }) {
        const id = `helper-${ids++}`;
        const input = element('input', { id, type: 'text', maxlength: maxLength, placeholder, autocomplete: 'off', oninput: () => set(input.value) });
        return [element('div', { class: 'text' }, element('label', { for: id }, label), input), () => {
            if (input.value !== get()) input.value = get();
        }];
    }
};

/**
 * Fills the panel with a use case's helper controls.
 * @returns {Function} Call it often: it brings the panel up to date with the component
 */
export function showHelpers(panel, { helpers = [], status }) {
    const made = helpers.map(helper => makers[helper.kind](helper));
    const result = element('p', { class: 'use-status', role: 'status' });
    panel.replaceChildren(...made.map(([node]) => node), ...(status ? [result] : []));
    const sync = () => {
        made.forEach(([, sync]) => sync());
        const line = status?.() ?? '';
        if (result.textContent !== line) result.textContent = line;
    };
    panel.oninput = panel.onclick = sync; // At once, not at the next round
    return sync;
}
