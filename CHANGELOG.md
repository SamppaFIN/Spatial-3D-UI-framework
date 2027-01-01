# 📋 Changelog

All notable changes to the Spatial UI 3D Framework will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.3.0] - 2027-01-01

### Changed
- A click is answered at once instead of after the 300 ms in which a double click could follow. `click` therefore also fires for the first of two clicks. `doubleClickDelay = 0` turns double clicks off.
- `Scene3D` and `SpatialEnvironment` draw fewer pixels when the device cannot keep up (`AdaptiveResolution`), and glass draws its background at half resolution
- While a finger or the mouse drags a `Slider3D`, `SpatialScrubber3D`, `TimeRibbon3D`, `KineticSculpture3D`, `IKManipulator3D`, `GestureLoom3D` or `MagneticCard3D`, the camera and the page stay where they are
- `LiquidContainer` blurs in a small picture of its own: smooth edges, the right colours and much less work
- Demo pages with a settings panel show the model first on a phone; the panel slides in from below

### Added
- Showcase: every component has a use case with helper controls (sliders with − and +, choices, switches) that work with a finger, a mouse, the keyboard and a screen reader
- Showcase: live scenes for `LiquidContainer`, `PortalWindow`, `SemanticGhost` and `AIChatBot3D`
- `KineticSculpture3D.setVolume()` and `setTime()`; dragging the sculpture changes its volume, dragging a `TimeRibbon3D` scrubs it
- `SpatialScrubber3D`: pressing anywhere on the track moves the handle there
- `Accordion3D` item option `contentFontSize`
- Value labels in `Chart3D`
- Browser tests for using everything on a phone

### Fixed
- Touch drags start where the finger came down, so small handles are caught
- Turning the camera no longer clicks the control under the pointer
- `Modal3D` ignored taps during its animation, and its title could not be read
- `SemanticGhost.guideTo()` did not guide
- `Oloid3D` and `Sphericon3D` are closed bodies of the right shape
- `Chart3D` pies with a background colour given as text were black
- Titles of `Accordion3D` and `RadialMenu3D` are large enough for a phone
- Nine demo pages had no viewport setting, and three were wider than a phone's screen
- The controls of the Gömböc page could not be used

## [2.2.0] - 2027-01-01

### Changed
- The showcase is one single-page site: a stage with live components, a browse page, item pages and the documentation
- `showcase/components/` and `showcase/demos/` lead to the browse page; every component and demo page keeps its address

### Added
- Search over components, demos and documentation, with suggestions while typing (`/` or Ctrl+K)
- Filters by kind and category, sorting, and an address for every view
- Item pages with a live scene, its code and the options read from the source
- Night mode, which follows the system until chosen
- `scripts/capture-previews.mjs` takes the pictures for the browse page

### Fixed
- `Accordion3D` titles are no longer stretched sideways
- Typing into a `TextInput3D` on a long page no longer scrolls to the end of the page

## [2.1.0] - 2027-01-01

### Changed
- Three.js 0.160 → 0.188 and troika-three-text 0.54 in the library and on all pages
- `AIService` uses current OpenAI, Anthropic and Ollama models and APIs
- `RadialMenu3D` `onSelect` also gets the item's index
- CI runs on Node.js 22 and 24
- USAGE.md rewritten to match the actual API

### Added
- `Slider3D`: `getValue()` and `onChangeEnd`
- `Modal3D.setTitle()` and `setContent()`, `TimeRibbon3D.setTime()`, `AIPortal3D.setTheme()`, `HapticHorizon3D.pulse()`, `NetworkGraph3D.refresh()`, `FlowFieldController3D.setFlowSpeed()`
- Headings in `MarkdownRenderer`
- Browser tests for every page, every component and pointer input

### Fixed
- Sliders can be dragged and modals and text inputs clicked in `Scene3D`, also by touch
- Taps click controls in `SpatialEnvironment`
- `Slider3D` calls `onChange`; `Toggle3D` callbacks see the new state; `onClick` runs only once per click
- Edit mode works with the current `TransformControls`
- `Button3D` label (`showMeshLabel: true`) is no longer flattened, and `setLabel()` replaces the old text
- `TextInput3D` honours `maxLength`
- Hover glow of the mathematical bodies, and the `FlowFieldController3D` shader
- Pages that called missing methods, used wrong config keys or never updated their controls
- Broken internal links

## [1.1.0] - 2026-02-16

### 📚 Documentation Overhaul

#### Added
- **Comprehensive LLM Takeover Guide** in README.md — complete instructions for AI agents to understand, use, and extend the framework
  - Full architecture tree with file descriptions
  - BaseControl3D lifecycle documentation
  - Complete component reference table (35 controls)
  - Step-by-step new component creation guide
  - Import map and full page template
  - 10 critical rules for LLMs
  - Debugging cheatsheet
  - Reading priority list
- **4 New Mathematical Body Components** since v1.0
  - Gömböc3D - Self-righting shape
  - MeissnerBody3D - Meissner body of constant width
  - Sphericon3D - Sphericon rolling geometry
  - ReuleauxTriangle3D - Reuleaux triangle body
- **5 New Experimental Components** since v1.0
  - ChronoLens3D - Temporal lens
  - LiquidStateContainer3D - Liquid simulation
  - GestureLoom3D - Gesture weaving
  - AIChatBot3D - AI chatbot component
  - Oloid3D - Oloid geometric sculpture

#### Changed
- Updated CONTRIBUTING.md with correct port (3002) and BaseControl3D patterns
- Updated LLM_GUIDE.md to reference comprehensive README guide
- Updated component count from 25 to 26+ across documentation

---

## [1.0.0] - 2026-01-22

### 🎉 Initial Release

#### Added
- **25 Interactive 3D Components** across 5 categories
  - 6 Basic Controls (Button3D, Toggle3D, Slider3D, TextInput3D, TextDisplay3D, Modal3D)
  - 7 Cards & Displays (VolumetricCard3D, HaloCard3D, PortalCard3D, MagneticCard3D, AIPortal3D, Accordion3D, RadialMenu3D)
  - 4 Data Visualization (Chart3D, DataVolume3D, NetworkGraph3D, HoloMap3D)
  - 5 Advanced Interactions (EchoInteraction3D, HapticHorizon3D, KineticSculpture3D, IKManipulator3D, FlowFieldController3D)
  - 2 Experimental (SpatialScrubber3D, TimeRibbon3D)

- **10 Narrative Demos** showcasing components in themed contexts:
  - 🚀 Space Station Control Center
  - 🏛️ Virtual Museum Gallery
  - 🌊 Underwater Research Lab
  - ⚡ Cyberpunk Hacker Terminal
  - ✨ Magic Spell Workshop
  - ⏰ Time Traveler's Dashboard
  - 👽 Alien Communication Hub
  - 🎸 Virtual Concert Stage
  - ⚛️ Quantum Computer Lab
  - 💭 Dream Architect Studio

- **Component Playground** - Interactive showcase of all 25 controls in one demo
- **Comprehensive Documentation**
  - Getting Started Guide
  - API Reference
  - Architecture Overview
  - Accessibility Guide
  - Usage Guide
  - Contributing Guidelines

- **GitHub Pages Deployment** - Live showcase website
- **Core Systems**
  - Scene3D - 3D scene management
  - Camera controls with smooth transitions
  - Event handling system
  - Shader effects library

#### Technical Details
- Built with Three.js v0.160.0
- ES6 module architecture
- Zero build step required
- WebGL-based rendering
- Responsive design support

---

**Copyright © 2026 Aurra & Infinite**
