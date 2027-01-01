# 📖 Spatial UI 3D - Usage Guide

## Table of Contents

1. [Installation](#installation)
2. [Basic Setup](#basic-setup)
3. [Component Usage](#component-usage)
4. [Advanced Features](#advanced-features)
5. [LLM Guide](./docs/LLM_GUIDE.md)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)

## Installation

```bash
git clone https://github.com/SamppaFIN/Spatial-3D-UI-framework.git
cd Spatial-3D-UI-framework
npm install
npm start
```

There is no build step: the browser loads the ES modules in `src/` directly and gets Three.js from a CDN through an import map.

## Basic Setup

### 1. Create HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Spatial UI App</title>
    <style>
        body { margin: 0; overflow: hidden; }
        canvas { display: block; }
    </style>
</head>
<body>
    <script type="importmap">
    {
        "imports": {
            "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
            "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/",
            "troika-three-text": "https://cdn.jsdelivr.net/npm/troika-three-text@0.54.0/dist/troika-three-text.esm.js",
            "troika-three-utils": "https://cdn.jsdelivr.net/npm/troika-three-utils@0.54.0/dist/troika-three-utils.esm.js",
            "troika-worker-utils": "https://cdn.jsdelivr.net/npm/troika-worker-utils@0.54.0/dist/troika-worker-utils.esm.js",
            "webgl-sdf-generator": "https://cdn.jsdelivr.net/npm/webgl-sdf-generator@1.1.1/dist/webgl-sdf-generator.mjs",
            "bidi-js": "https://cdn.jsdelivr.net/npm/bidi-js@1.0.3/dist/bidi.mjs"
        }
    }
    </script>
    <script type="module" src="app.js"></script>
</body>
</html>
```

The last five entries are needed only by `TextInput3D`.

### 2. Initialize Scene (app.js)

```javascript
import { Scene3D } from './src/core/Scene3D.js';

// Creates a canvas in the container. An existing canvas works too: new Scene3D(canvas)
const scene3D = new Scene3D({ container: document.body, cameraPosition: [0, 0, 8] });
const scene = scene3D.getScene();
const camera = scene3D.getCamera();
const renderer = scene3D.getRenderer();

const controls = []; // Everything that needs update() on each frame

function animate() {
    requestAnimationFrame(animate);
    controls.forEach(control => control.update());
    scene3D.render();
}
animate();
```

`Scene3D` also sets up lights, OrbitControls and window resizing. `SpatialEnvironment` is the alternative with a starfield, a grid and WASD movement:

```javascript
import { SpatialEnvironment } from './src/environments/SpatialEnvironment.js';

const env = new SpatialEnvironment(document.body, { cameraPos: [0, 1.6, 4] });
env.init();
env.start(); // Runs its own animation loop; add controls to env.updatables
```

## Component Usage

Every control has the same constructor and adds itself to the scene:

```javascript
new Control3D(scene, camera, [x, y, z], config)
```

Pass `renderer` in the config and call `update()` on every frame (above: push the control to `controls`).

### Basic Controls

#### Button3D

```javascript
import { Button3D } from './src/controls/Button3D.js';

const button = new Button3D(scene, camera, [0, 2, 0], {
    renderer,
    label: 'Click Me!',
    showMeshLabel: true, // Draw the label on the button
    width: 2,
    height: 0.6,
    onClick: () => console.log('Button clicked!')
});
controls.push(button);
```

A click is reported after the double-click delay (0.5 s), because a double click opens the control's 2D settings panel.

#### Toggle3D

```javascript
import { Toggle3D } from './src/controls/Toggle3D.js';

const toggle = new Toggle3D(scene, camera, [-3, 2, 0], {
    renderer,
    isOn: false,
    onClick: (control) => console.log('Toggle state:', control.isOn)
});
controls.push(toggle);
```

#### Slider3D

```javascript
import { Slider3D } from './src/controls/Slider3D.js';

const slider = new Slider3D(scene, camera, [0, 1, 0], {
    renderer,
    min: 0,
    max: 100,
    step: 5,
    value: 50,
    onChange: (control, value) => console.log('Slider value:', value),
    onChangeEnd: (control, value) => console.log('Released at:', value)
});
controls.push(slider);

slider.setValue(75);
console.log(slider.getValue());
```

Give `values: ['Low', 'Medium', 'High']` for named steps; the callbacks then get the index as a third argument.

#### TextInput3D

```javascript
import { TextInput3D } from './src/controls/TextInput3D.js';

const input = new TextInput3D(scene, camera, [3, 2, 0], {
    renderer,
    placeholder: 'Your name',
    maxLength: 20,
    onSubmit: (control, value) => console.log('Submitted:', value)
});
controls.push(input);
```

### Cards & Displays

#### VolumetricCard3D

```javascript
import { VolumetricCard3D } from './src/controls/VolumetricCard3D.js';

const card = new VolumetricCard3D(scene, camera, [4, -1, 0], {
    renderer,
    title: 'Holographic Display',
    description: 'A card with depth and glow effects.',
    width: 2,
    height: 2.5
});
controls.push(card);
```

#### RadialMenu3D

```javascript
import { RadialMenu3D } from './src/controls/RadialMenu3D.js';

const menu = new RadialMenu3D(scene, camera, [-4, -1, 0], {
    renderer,
    items: [
        { label: 'Home', icon: '🏠', action: () => console.log('Home') },
        { label: 'Settings', icon: '⚙️', color: 0x4488ff },
        { label: 'Charts', icon: '📊' }
    ],
    onSelect: (item, index) => console.log(index, item.label)
});
controls.push(menu);
```

### Data Visualization

#### Chart3D

```javascript
import { Chart3D } from './src/controls/Chart3D.js';

const chart = new Chart3D(scene, camera, [0, -1, 0], {
    renderer,
    chartType: 'bar', // 'line', 'bar' or 'pie'
    data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr'],
        datasets: [{ label: 'Visitors', data: [65, 78, 90, 81], borderColor: '#00ffff' }]
    }
});
controls.push(chart);

chart.updateChart({ labels: ['May', 'Jun'], datasets: [{ data: [95, 102] }] });
```

#### NetworkGraph3D

```javascript
import { NetworkGraph3D } from './src/controls/NetworkGraph3D.js';

const graph = new NetworkGraph3D(scene, camera, [0, -4, 0], {
    renderer,
    nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
    links: [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
        { source: 'C', target: 'A' }
    ]
});
controls.push(graph);
```

### Advanced Interactions

#### KineticSculpture3D

```javascript
import { KineticSculpture3D } from './src/controls/KineticSculpture3D.js';

const sculpture = new KineticSculpture3D(scene, camera, [0, 4, 0], {
    renderer,
    radius: 1,
    noiseStrength: 0.3
});
controls.push(sculpture);
```

The full list of controls and their properties is in [Component Specs](./docs/COMPONENT_SPECS.md).

## Advanced Features

### Camera Control

```javascript
// OrbitControls instance, for example to limit zooming
scene3D.getControls().maxDistance = 20;

// Fly the camera to a control
button.focusCamera();
```

Double-clicking empty space returns the camera to its starting position. Double-clicking a control flies the camera to it and opens its details; the first click still counts as a click. Turn double clicks off for a control that is meant to be tapped quickly:

```javascript
button.doubleClickDelay = 0;
```

### Event Handling

```javascript
button.on('click', () => console.log('Clicked!'));
button.on('hover', () => console.log('Hovering!'));
button.on('hover-leave', () => console.log('Hover ended'));
button.on('change', ({ key, value }) => console.log(key, 'is now', value));
```

### State

```javascript
button.set('label', 'New text');
console.log(button.get('label'));
```

### AI Providers

```javascript
import { AIService } from './src/ai/AIService.js';

const ai = new AIService({ provider: 'local' }); // Ollama on this computer
ai.isAvailable().then(available => console.log('AI available:', available));
```

`provider` is `'openai'`, `'anthropic'` or `'local'`. The first two need an `apiKey`. A key in browser code is visible to everyone who opens the page, so use one only on your own computer.

## Best Practices

### Memory Management

```javascript
// Remove a control when it is no longer needed
controls.splice(controls.indexOf(button), 1);
button.dispose();
```

### Accessibility

The controls are drawn on a canvas, so screen readers and the Tab key do not reach them. Offer important actions as normal HTML elements too, as the showcase does in `showcase/app/usecases.js`; see the [Accessibility Guide](https://samppafin.github.io/Spatial-3D-UI-framework/showcase/docs/accessibility.html).

## Troubleshooting

### Components Not Rendering

- Pass `scene` and `camera` as the first two constructor arguments and the position as an array.
- Check that the camera sees the control: `console.log(camera.position, button.group.position)`.

### Components Do Not Animate

Call `control.update()` on every frame.

### Import Errors

```javascript
import { Button3D } from './src/controls/Button3D.js'; // ✓ named import, relative path, .js extension
```

`Failed to resolve module specifier "three"` means that the page has no import map, or that the map comes after a module script.

## Examples

- **[Component Playground](https://samppafin.github.io/Spatial-3D-UI-framework/showcase/demos/component-playground.html)** - Every component on one page
- **[Narrative Demos](https://samppafin.github.io/Spatial-3D-UI-framework/showcase/demos/narrative-demos.html)** - Themed experiences
- **[API Documentation](https://samppafin.github.io/Spatial-3D-UI-framework/showcase/docs/api-reference.html)** - Complete API reference

## Support

For issues, questions, or contributions:
- **GitHub Issues**: [Report a bug](https://github.com/SamppaFIN/Spatial-3D-UI-framework/issues)
- **Documentation**: [Full docs](https://samppafin.github.io/Spatial-3D-UI-framework/showcase/#/docs)

---

**Copyright © 2026 Aurra & Infinite**
