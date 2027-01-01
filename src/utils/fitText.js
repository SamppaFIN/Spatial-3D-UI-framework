/**
 * Sets the font of a canvas so that the text fills the height it is given, but never runs out of its width.
 * @param {CanvasRenderingContext2D} context
 * @param {string} text
 * @param {number} size - Wanted size in pixels
 * @param {number} maxWidth
 * @param {string} [family='Arial']
 */
export function fitText(context, text, size, maxWidth, family = 'Arial') {
    context.font = `bold ${size}px ${family}`;
    const { width } = context.measureText(text);
    if (width > maxWidth) context.font = `bold ${Math.floor(size * maxWidth / width)}px ${family}`;
}
