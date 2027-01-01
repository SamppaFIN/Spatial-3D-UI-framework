// Everything the site can show. Search, browsing, the stage and the item pages all read this list.
// Paths are relative to showcase/. `aura` is the colour the page takes while the item is on show.
// `night: true` marks items made of light, which only show up against a dark background.

const COMPONENTS = [
    // ── Input ──
    {
        name: 'Button3D', title: 'Button', category: 'Input', aura: '#ffb9ae', page: 'components/button3d.html',
        text: 'A push button with click feedback, hover states and three geometry modes.',
        features: ['Click and hover animation', 'Box, sphere and sacred geometry', 'Ripple, pulse and loading states', 'Tooltip and label'],
        tags: 'press click action cta submit ripple loading'
    },
    {
        name: 'Slider3D', title: 'Slider', category: 'Input', aura: '#a5b8ff', page: 'components/slider3d.html',
        text: 'A range slider you drag, for a number range or a fixed list of values.',
        features: ['Drag to change the value', 'Number range or value list', 'Value shown while dragging', 'Snaps to steps'],
        tags: 'range volume fader number input drag'
    },
    {
        name: 'Toggle3D', title: 'Toggle', category: 'Input', aura: '#8fd8d2', page: 'components/toggle3d.html',
        text: 'An on/off switch with a springy handle and its own colour for each state.',
        features: ['Spring-driven handle', 'Separate on and off colours', 'Glass track, metal handle', 'Click anywhere to switch'],
        tags: 'switch checkbox on off boolean'
    },
    {
        name: 'TextInput3D', title: 'Text input', category: 'Input', aura: '#c9b6f5', page: 'components/textinput3d.html',
        text: 'A text field that takes keyboard input, with focus state and placeholder text.',
        features: ['Real keyboard input and caret', 'Focus state', 'Placeholder and maximum length', 'onChange and onSubmit'],
        tags: 'field form typing keyboard password textbox'
    },
    {
        name: 'RadialMenu3D', title: 'Radial menu', category: 'Input', aura: '#ffc3cf', page: 'components/radialmenu3d.html',
        text: 'A circular menu that relies on muscle memory. Sectors rise towards you on hover.',
        features: ['Sectors rise on hover', 'Any number of items', 'Adjustable radius, hole and gap'],
        tags: 'pie menu circular wheel select options'
    },
    {
        name: 'TimeRibbon3D', title: 'Time ribbon', category: 'Input', aura: '#ffb8e6', page: 'components/timeribbon3d.html',
        text: 'A timeline wound into a spiral. Drag the handle along it to move through time.',
        features: ['Spiral path', 'Drag to scrub through time', 'Highlighted events'],
        tags: 'timeline history spiral scrub dates events'
    },
    {
        name: 'SpatialScrubber3D', title: 'Scrubber', category: 'Input', aura: '#a9dcf7', page: 'components/spatialscrubber3d.html',
        text: 'An animation timeline in space, with ghost frames that preview what comes next.',
        features: ['Drag the handle along any curve', 'Ghost frame previews', 'Snaps to keyframes'],
        tags: 'animation timeline keyframe video playback seek'
    },
    {
        name: 'KineticSculpture3D', title: 'Kinetic sculpture', category: 'Input', aura: '#ffcf9e', page: 'components/kineticsculpture3d.html',
        text: 'A living sphere that answers to gestures: squeeze, twist or stretch it to change a value.',
        features: ['Noise-driven surface', 'Squeeze, twist and stretch gestures', 'Each gesture drives its own value'],
        tags: 'gesture sphere morph volume knob organic'
    },
    {
        name: 'GestureLoom3D', title: 'Gesture loom', category: 'Input', aura: '#b7efd9', page: null,
        text: 'Draw connections between nodes by dragging from one to the next.',
        features: ['Drag to connect nodes', 'Pulses travel along connections', 'Limit on connections'],
        tags: 'connect nodes wires graph patch drag link'
    },
    {
        name: 'IKManipulator3D', title: 'IK arm', category: 'Input', aura: '#f6d58c', page: 'components/ikmanipulator3d.html',
        text: 'Pose a skeleton by its hand: drag the handle and the joints follow.',
        features: ['CCD and FABRIK solvers', 'Joint angle limits', 'Bones drawn while you drag'],
        tags: 'inverse kinematics robot skeleton bones pose rig animation'
    },
    {
        name: 'EchoInteraction3D', title: 'Echo', category: 'Input', aura: '#7fd6e6', page: 'components/echointeraction3d.html', night: true,
        text: 'Click to send out a pulse of light that reveals the objects it passes.',
        features: ['Expanding pulse', 'Lights up registered objects', 'Optional sound'],
        tags: 'ripple pulse sonar reveal discovery sound'
    },
    {
        name: 'HapticHorizon3D', title: 'Haptic horizon', category: 'Input', aura: '#86e0d5', page: 'components/haptichorizon3d.html', night: true,
        text: 'A line of light that wakes up as the pointer comes near, and can sing along.',
        features: ['Reacts to distance', 'Grows and glows', 'Optional sound that follows the pointer'],
        tags: 'proximity laser audio line cursor sound'
    },

    // ── Layout ──
    {
        name: 'Modal3D', title: 'Modal', category: 'Layout', aura: '#a8c9ff', page: 'components/modal3d.html',
        text: 'A dialog with a title bar, a close button and a dimmed backdrop.',
        features: ['Animated open and close', 'Close button and backdrop', 'HTML content', 'Draggable and resizable'],
        tags: 'dialog popup window overlay alert'
    },
    {
        name: 'Accordion3D', title: 'Accordion', category: 'Layout', aura: '#cfd3f2', page: 'components/accordion3d.html',
        text: 'Sections that fold open and closed, with Markdown content.',
        features: ['Several sections open at once', 'Markdown content', 'Animated folding'],
        tags: 'collapse expand sections faq fold list'
    },
    {
        name: 'MagneticCard3D', title: 'Magnetic card', category: 'Layout', aura: '#d9a9f2', page: 'components/magneticcard3d.html',
        text: 'A panel that leans towards the pointer, with layers that shift in depth.',
        features: ['Tilts towards the pointer', 'Spring physics', 'Parallax layers'],
        tags: 'tilt panel parallax hover physics'
    },
    {
        name: 'PortalCard3D', title: 'Portal card', category: 'Layout', aura: '#b39df0', page: 'components/portalcard3d.html',
        text: 'A card that is a window into another scene, with real parallax.',
        features: ['Shows any scene live', 'Parallax follows the camera', 'Framed like a window'],
        tags: 'window scene render target parallax frame'
    },
    {
        name: 'AIPortal3D', title: 'Portal', category: 'Layout', aura: '#8ea6ff', page: 'components/aiportal3d.html', night: true,
        text: 'A gateway between two scenes. It notices when the camera passes through.',
        features: ['Event horizon shader', 'Callback when the camera passes through', 'Cosmic, matrix and other themes'],
        tags: 'gateway teleport transition world shader'
    },
    {
        name: 'LiquidStateContainer3D', title: 'Liquid state', category: 'Layout', aura: '#8fd3ff', page: null,
        text: 'A container that wobbles like a drop of liquid. Viscosity and tension are yours to set.',
        features: ['Viscosity and surface tension', 'Reacts to hover', 'Ripples on click'],
        tags: 'fluid blob organic drop water wobble'
    },
    {
        name: 'LiquidContainer', title: 'Liquid container', category: 'Layout', aura: '#9ad7ef', page: 'demos/archive/liquid-demo.html', src: 'components',
        text: 'Child elements melt together like mercury when they come close to each other.',
        features: ['Metaball fusion', 'Works on any child objects', 'Shader-based'],
        tags: 'metaball gooey mercury merge fluid'
    },
    {
        name: 'PortalWindow', title: 'Portal window', category: 'Layout', aura: '#a7b0f7', page: 'demos/archive/portal-demo.html', src: 'components',
        text: 'A window to a hidden space, cut out with a stencil mask.',
        features: ['Stencil mask', 'True depth behind the frame'],
        tags: 'stencil mask impossible geometry dimension'
    },

    // ── Display ──
    {
        name: 'TextDisplay3D', title: 'Text display', category: 'Display', aura: '#f3d9a4', page: 'components/textdisplay3d.html',
        text: 'A read-only text panel that renders Markdown and scrolls.',
        features: ['Markdown', 'Scrolling content', 'Post-it, terminal and other styles', 'Content can change at any time'],
        tags: 'markdown label paragraph note panel post-it'
    },
    {
        name: 'VolumetricCard3D', title: 'Volumetric card', category: 'Display', aura: '#ffc59b', page: 'components/volumetriccard3d.html',
        text: 'A product card whose model grows out of the surface when you point at it.',
        features: ['Model rises on hover', 'Takes any mesh or group', 'Title and description'],
        tags: 'product card shop model pop-out'
    },
    {
        name: 'HaloCard3D', title: 'Halo card', category: 'Display', aura: '#9fe3c0', page: 'components/halocard3d.html',
        text: 'A small sign that follows an object and always faces the camera.',
        features: ['Follows its object', 'Always faces the camera', 'Gentle floating'],
        tags: 'billboard label annotation callout tooltip anchor'
    },
    {
        name: 'ChronoLens3D', title: 'Chrono lens', category: 'Display', aura: '#a8e6a1', page: null,
        text: 'A lens that shows what is behind it in another style, here as a wireframe.',
        features: ['Second view of the same scene', 'Follows the camera', 'Adjustable field of view'],
        tags: 'lens x-ray wireframe magnifier view'
    },

    // ── Data ──
    {
        name: 'Chart3D', title: 'Chart', category: 'Data', aura: '#9fd0ff', page: 'components/chart3d.html',
        text: 'Line, bar, pie and doughnut charts on a panel in space, drawn with Chart.js.',
        features: ['Line, bar, pie and doughnut', 'Chart.js data format', 'Data can change at any time'],
        tags: 'graph line bar pie doughnut chart.js statistics dashboard'
    },
    {
        name: 'NetworkGraph3D', title: 'Network graph', category: 'Data', aura: '#8fb8ff', page: 'components/networkgraph3d.html', night: true,
        text: 'A graph that arranges itself with forces. Fast enough for hundreds of nodes.',
        features: ['Force-directed layout', 'Instanced rendering', 'Hundreds of nodes'],
        tags: 'nodes links force directed relations graph'
    },
    {
        name: 'HoloMap3D', title: 'Holo map', category: 'Data', aura: '#7fd4f2', page: 'components/holomap3d.html', night: true,
        text: 'A holographic globe with markers placed by latitude and longitude.',
        features: ['Markers by coordinates', 'Scan lines and glow', 'Drag to spin'],
        tags: 'globe earth world map geography hologram markers'
    },
    {
        name: 'DataVolume3D', title: 'Data volume', category: 'Data', aura: '#9aa8ff', page: 'components/datavolume3d.html', night: true,
        text: 'A cloud of measurements you can slice and filter by density.',
        features: ['Tens of thousands of points', 'Slice along X, Y and Z', 'Density threshold'],
        tags: 'volume voxel point cloud scan medical density slice'
    },

    // ── Effects & AI ──
    {
        name: 'FlowFieldController3D', title: 'Flow field', category: 'Effects & AI', aura: '#86c8ff', page: 'components/flowfieldcontroller3d.html', night: true,
        text: 'Thousands of particles carried by a vector field, calculated on the graphics card.',
        features: ['Vortex, wave and turbulence presets', 'Attractors and repulsors', 'Runs on the GPU'],
        tags: 'particles wind gpgpu vector vortex simulation'
    },
    {
        name: 'AIChatBot3D', title: 'Chat bot', category: 'Effects & AI', aura: '#f2b5e0', page: null, live: false, demo: 'component-playground',
        text: 'A chat panel in space. Bring your own API key.',
        features: ['Conversation on a panel', 'Starting messages', 'Uses your own API key'],
        tags: 'assistant chat ai conversation llm'
    },
    {
        name: 'SemanticGhost', title: 'Semantic ghost', category: 'Effects & AI', aura: '#f0b8d8', page: 'demos/ghost-demo.html', src: 'ai', night: true,
        text: 'A companion that drifts after you, scans what you look at and offers help.',
        features: ['Follows where you look', 'Scans objects', 'Two personalities'],
        tags: 'assistant avatar drone guide help ai'
    },

    // ── Geometry ──
    {
        name: 'Oloid3D', title: 'Oloid', category: 'Geometry', aura: '#8adfd0', page: 'demos/demo-oloid-geometry.html',
        text: 'The hull around two circles that stand at right angles. Discovered in 1929.',
        features: ['Glass, metal and neon', 'Turns by itself', 'Wireframe'],
        tags: 'sacred geometry shape solid mathematics'
    },
    {
        name: 'Sphericon3D', title: 'Sphericon', category: 'Geometry', aura: '#9ccbee', page: 'demos/demo-sphericon.html',
        text: 'A double cone, cut and rejoined a quarter turn off. It wobbles as it rolls.',
        features: ['Wobble animation', 'Adjustable height and radius', 'Four materials'],
        tags: 'sacred geometry shape bicone mathematics'
    },
    {
        name: 'ReuleauxTriangle3D', title: 'Reuleaux', category: 'Geometry', aura: '#ffb3c6', page: 'demos/demo-reuleaux-triangle.html',
        text: 'A triangle with the same width in every direction. Its shape can drill square holes.',
        features: ['Flat and revolved forms', 'Shows its constant width', 'Four materials'],
        tags: 'sacred geometry shape triangle constant width mathematics'
    },
    {
        name: 'Gomboc3D', title: 'Gömböc', category: 'Geometry', aura: '#f7cf7f', page: 'demos/demo-gomboc.html',
        text: 'A body with one stable and one unstable balance point, so it rights itself. Found in 2006.',
        features: ['Self-righting animation', 'Shows its balance points', 'Four materials'],
        tags: 'sacred geometry shape balance mathematics gomboc'
    },
    {
        name: 'MeissnerBody3D', title: 'Meissner body', category: 'Geometry', aura: '#f3b0d3', page: 'demos/demo-meissner-body.html',
        text: 'A solid with the same width in every direction, made by rounding a Reuleaux tetrahedron.',
        features: ['Two variants', 'Shows its constant width', 'Four materials'],
        tags: 'sacred geometry shape tetrahedron constant width mathematics'
    }
];

const DEMOS = [
    // ── Start here ──
    ['component-playground', 'demos/component-playground.html', 'Component playground', 'All controls in one place', 'Start here', '#a5b8ff', 'Every control in the library, arranged in five areas you can walk through.'],
    ['component-creator', 'playground/index.html', 'Component creator', 'Visual editor', 'Start here', '#8fd8d2', 'Pick a component, change its settings with sliders and colours, and see the result at once.'],
    ['template-demo', 'demos/template-demo.html', 'Starter template', 'Clean slate', 'Start here', '#cfd3f2', 'A scene, a camera and one interaction. Copy this page to begin your own.'],
    ['ultimate-showcase', '../demo-ultimate-showcase.html', 'Ultimate showcase', 'Features side by side', 'Start here', '#ffb8e6', 'Buttons, sliders, modals and text with every added feature switched on.'],
    ['theme-gallery', '../demo-theme-gallery.html', 'Theme gallery', 'Colour themes', 'Start here', '#ffcf9e', 'The same controls in every built-in theme.'],

    // ── Dashboards ──
    ['3d-dashboard', '../demo-3d-dashboard.html', 'Data dashboard', 'Business analytics', 'Dashboards', '#9fd0ff', 'Charts, filters and key figures arranged in space.'],
    ['healthcare-monitor', '../demo-healthcare-monitor.html', 'Healthcare monitor', 'Patient monitoring', 'Dashboards', '#9fe3c0', 'Vital signs, alarms and medication for one patient.'],
    ['smart-home', '../demo-smart-home.html', 'Smart home', 'Home automation', 'Dashboards', '#f6d58c', 'Lights, heating and security on one control panel.'],
    ['bio-monitor', '../demo-bio-monitor.html', 'Bio monitor', 'Medical imaging', 'Dashboards', '#86e0d5', 'Organs, vital signs and scan data shown with depth.'],
    ['city-flow', '../demo-city-flow.html', 'City flow', 'Urban data', 'Dashboards', '#8fb8ff', 'Wind and traffic as particles streaming between buildings. Sliders set speed and density.'],
    ['logistic-globe', '../demo-logistic-globe.html', 'Logistic globe', 'Supply chain', 'Dashboards', '#8fd3ff', 'Shipping routes and fuel reserves around a globe.'],
    ['chronos-navigator', '../demo-chronos-navigator.html', 'Chronos navigator', 'History explorer', 'Dashboards', '#b7efd9', 'A spiral timeline for history that does not run in a straight line.'],
    ['neural-builder', '../demo-neural-builder.html', 'Neural builder', 'Model designer', 'Dashboards', '#b39df0', 'Wire up a neural network by dragging connections between its nodes.'],
    ['security-vault', '../demo-security-vault.html', 'Security vault', 'Combination lock', 'Dashboards', '#f7bfa6', 'Enter a code on a dial that feels like a real lock.'],
    ['spatial-mixer', '../demo-spatial-mixer.html', 'Spatial mixer', 'Audio mixing', 'Dashboards', '#ffc3cf', 'Large floating faders and an echo you can see.'],
    ['ai-powered', '../demo-ai-powered.html', 'AI control centre', 'Text generation', 'Dashboards', '#d9a9f2', 'Text generation, completion and charts driven by an AI service.'],

    // ── Worlds ──
    ['curator-desk', 'demos/curator-desk.html', 'The curator’s desk', 'Precision workstation', 'Worlds', '#ffcf9e', 'A workspace around a kinetic sculpture, with tool cards that lean towards you.'],
    ['infinite-gallery', 'demos/infinite-gallery.html', 'Infinite gallery', 'Content exploration', 'Worlds', '#a8c9ff', 'Look all around and step through portals, guided by a timeline and a radial menu.'],
    ['neural-architect', 'demos/neural-architect.html', 'Neural architect', 'Flow state', 'Worlds', '#7fd6e6', 'An empty world that your own echo reveals.'],
    ['ghost-guide', 'demos/ghost-guide.html', 'Ghost guide', 'Guided tour', 'Worlds', '#f0b8d8', 'A semantic ghost takes you from control to control and explains them.'],
    ['starship-bridge', 'demos/starship-bridge.html', 'Starship bridge', 'Command deck', 'Worlds', '#9aa8ff', 'Tactical map, fleet status and helm controls of the USS Aurora.'],
    ['space-station-control', 'demos/space-station-control.html', 'Space station control', 'Command centre', 'Worlds', '#a5b8ff', 'Run Aurora-7, a deep space station in orbit around Neptune.'],
    ['virtual-museum', 'demos/virtual-museum.html', 'Virtual museum', 'Art gallery', 'Worlds', '#f3d9a4', 'Floating artworks and interactive exhibits.'],
    ['underwater-lab', 'demos/underwater-lab.html', 'Underwater lab', 'Marine research', 'Worlds', '#7fd4f2', 'Operate a research station 3,200 metres below the surface.'],
    ['cyberpunk-terminal', 'demos/cyberpunk-terminal.html', 'Cyberpunk terminal', 'Hacker interface', 'Worlds', '#f2b5e0', 'Break through firewalls in Neo-Tokyo, 2077.'],
    ['magic-workshop', 'demos/magic-workshop.html', 'Magic workshop', 'Spell crafting', 'Worlds', '#d9a9f2', 'Mix elements in Merlin’s workshop and cast the result.'],
    ['time-traveler', 'demos/time-traveler.html', 'Time traveler', 'Temporal navigation', 'Worlds', '#b7efd9', 'Jump between eras and keep paradoxes from forming.'],
    ['alien-communication', 'demos/alien-communication.html', 'Alien communication', 'First contact', 'Worlds', '#a8e6a1', 'A relay for calling, and translating, other civilisations.'],
    ['virtual-concert', 'demos/virtual-concert.html', 'Virtual concert', 'Live music', 'Worlds', '#ffb8e6', 'Mix the sound and run the lights at a live show.'],
    ['quantum-lab', 'demos/quantum-lab.html', 'Quantum lab', 'Quantum computing', 'Worlds', '#8ea6ff', 'Operate a computer with 1,024 qubits.'],
    ['medical-bay-2050', 'demos/medical-bay-2050.html', 'Medical bay 2050', 'Patient monitoring', 'Worlds', '#9fe3c0', 'Patient care in a hospital of the future.'],
    ['forest-ranger-station', 'demos/forest-ranger-station.html', 'Forest ranger station', 'Wildlife monitoring', 'Worlds', '#b5dd9b', 'Follow animals and conditions in a protected forest.'],
    ['industrial-control-room', 'demos/industrial-control-room.html', 'Industrial control room', 'Production oversight', 'Worlds', '#ffc59b', 'Oversee an automated plant.'],
    ['dream-architect', 'demos/dream-architect.html', 'Dream architect', 'Dream design', 'Worlds', '#c9b6f5', 'Design dream worlds where physics is optional.'],
    ['mars-2100', 'demos/demo-mars-2100.html', 'Mars 2100', 'Terraforming command', 'Worlds', '#f7b59a', 'Pass through a portal from orbit to the surface and make the planet habitable.'],
    ['cyber-racer', 'demos/demo-cyber-racer.html', 'Cyber-racer HUD', 'High speed interface', 'Worlds', '#86e0d5', 'A speed tunnel with a track map and G-force readout.'],
    ['galactic-deck', 'demos/demo-galactic-deck.html', 'Galactic holo-deck', 'Stellar navigation', 'Worlds', '#9aa8ff', 'Five thousand stars, trade routes and a warp drive.'],
    ['crystal-archives', 'demos/demo-crystal-archives.html', 'Crystal archives', 'Refraction', 'Worlds', '#bfe6f2', 'Artifacts held inside refracting crystals.'],
    ['quantum-core', 'demos/demo-quantum-core.html', 'Quantum core', 'Reactor control', 'Worlds', '#8fd3ff', 'Keep a reactor stable by slowing down time.'],
    ['bio-abyss', 'demos/demo-bio-abyss.html', 'Bioluminescent abyss', 'Organic interface', 'Worlds', '#7fd6e6', 'Jellyfish-like containers drifting in the deep sea.'],
    ['zen-garden', '../demo-zen-garden.html', 'Zen garden', 'Calm interface', 'Worlds', '#b5dd9b', 'Liquid shapes that react to a touch. Hover to disturb, click to ripple.'],
    ['multiverse-nexus', '../demo-multiverse-nexus.html', 'Multiverse nexus', 'Second sight', 'Worlds', '#a8e6a1', 'A lens that shows the same place in another reality.'],
    ['neural-symphony', '../demo-neural-symphony.html', 'Neural symphony', 'Musical loom', 'Worlds', '#f2b5e0', 'Draw connections and hear them play.'],
    ['infinite-storyboard', '../demo-infinite-storyboard.html', 'The infinite story', 'Interactive story', 'Worlds', '#ffc3cf', 'How Factory Infinite 2.0 came to be, told through 25 years of architecture work.'],
    ['infinite-cv', 'demos/infinite-cv.html', 'Infinite CV', 'Interactive biography', 'Worlds', '#a8c9ff', 'Career milestones on a timeline, skills as a network and projects as holograms.'],
    ['unseen-fi-3d', 'demos/unseen-fi-3d.html', 'UnSeen Technologies', 'Company site in 3D', 'Worlds', '#cfd3f2', 'A company website turned into a space you can move in.'],

    // ── Games ──
    ['cosmic-blockade', 'demos/cosmic-blockade.html', 'Cosmic blockade', 'Arcade game', 'Games', '#ff9fb2', 'Protect the core. The slider is your paddle and the buttons are targets.'],
    ['olloid-journey', '../demo-olloid-journey.html', 'Olloid’s journey', 'Roguelike', 'Games', '#f6d58c', 'Move with WASD and find the golden gömböc.'],

    // ── Geometry ──
    ['narrative-gallery', 'demos/narrative-gallery.html', 'Geometric paradoxes', 'Guided journey', 'Geometry', '#f3b0d3', 'A cinematic tour of the sphericon, the Reuleaux triangle, the gömböc and the Meissner body.'],
    ['oloid-geometry', 'demos/demo-oloid-geometry.html', 'Oloid up close', 'Geometric sculpture', 'Geometry', '#8adfd0', 'Change the material and the turning speed of an oloid.'],
    ['sphericon', 'demos/demo-sphericon.html', 'Sphericon up close', 'Wobbling bicone', 'Geometry', '#9ccbee', 'See how the cut changes the way it rolls.'],
    ['reuleaux-triangle', 'demos/demo-reuleaux-triangle.html', 'Reuleaux up close', 'Constant width', 'Geometry', '#ffb3c6', 'Measure the same width from every direction.'],
    ['gomboc', 'demos/demo-gomboc.html', 'Gömböc up close', 'Self-righting body', 'Geometry', '#f7cf7f', 'Tip it over and watch it find its feet.'],
    ['meissner-body', 'demos/demo-meissner-body.html', 'Meissner body up close', 'Constant width in 3D', 'Geometry', '#f3b0d3', 'Compare the two variants.'],

    // ── Feature tests ──
    ['button-features', '../demo-button-features.html', 'Button features', 'Ripple, pulse, lock, loading', 'Feature tests', '#8fd8d2', 'Each button effect on its own.'],
    ['button-interactive', '../demo-button-interactive.html', 'Button editor', 'Live settings', 'Feature tests', '#8fd8d2', 'Change a button’s settings and copy the code.'],
    ['enhanced-button', '../demo-enhanced-button.html', 'Button icons and gradients', 'Icons, loading, gradients', 'Feature tests', '#8fd8d2', 'Icons, a loading spinner and gradient colours.'],
    ['camera-focus-test', '../demo-camera-focus-test.html', 'Camera focus', 'Double-click to focus', 'Feature tests', '#ffc59b', 'Double-click a card and the camera moves to it.'],
    ['polish-playground', '../demo-polish-playground.html', 'Shapes and materials', 'Geometry and material factories', 'Feature tests', '#cfd3f2', 'What GeometryFactory and MaterialFactory can make.'],

    // ── Archive ──
    ['cv-space-station', 'demos/archive/cv_space_station.html', 'The journey', 'First version of the CV', 'Archive', '#a8c9ff', 'A career told as a walk through a space station.'],
    ['ai-portal-world', 'demos/archive/ai_portal_world.html', 'Portal world', 'First Mars portal', 'Archive', '#f7b59a', 'The first experiment with walking through a portal.'],
    ['dashboard-room', 'demos/archive/dashboard_room.html', 'Orbital defense', 'Room', 'Archive', '#9fd0ff', 'A command room with charts and switches.'],
    ['data-room', 'demos/archive/data_room.html', 'Site 19', 'Room', 'Archive', '#cfd3f2', 'An access terminal with classified files.'],
    ['hospital-room', 'demos/archive/hospital_room.html', 'Pod 09', 'Room', 'Archive', '#9fe3c0', 'A cryo-sleep pod and its vital signs.'],
    ['knowledge-room', 'demos/archive/knowledge_room.html', 'Xenobiology lab', 'Room', 'Archive', '#b5dd9b', 'Research notes in folding sections.'],
    ['living-room', 'demos/archive/living_room.html', 'Apartment 404', 'Room', 'Archive', '#ffc3cf', 'Lights and climate in a Neo-Tokyo loft.'],
    ['spatial-layout', 'demos/archive/spatial-layout-demo.html', 'Layout and zones', 'Reference grid', 'Archive', '#b39df0', 'A starfield and a coordinate grid for placing things in space.']
];

// Library components each demo creates (tests/unit/showcase compares this with the pages)
const USES = {
    'component-playground': 'AIChatBot3D AIPortal3D Accordion3D Button3D Chart3D ChronoLens3D DataVolume3D EchoInteraction3D FlowFieldController3D GestureLoom3D HaloCard3D HapticHorizon3D HoloMap3D IKManipulator3D KineticSculpture3D LiquidStateContainer3D MagneticCard3D Modal3D NetworkGraph3D PortalCard3D RadialMenu3D SemanticGhost Slider3D SpatialScrubber3D TextDisplay3D TextInput3D TimeRibbon3D Toggle3D VolumetricCard3D',
    'component-creator': 'Button3D Slider3D TextDisplay3D Toggle3D',
    'template-demo': 'Button3D TextDisplay3D',
    'ultimate-showcase': 'Button3D Modal3D Slider3D TextDisplay3D TextInput3D Toggle3D',
    'theme-gallery': 'Button3D Modal3D Slider3D Toggle3D',
    '3d-dashboard': 'Accordion3D Button3D Chart3D Modal3D Slider3D TextDisplay3D Toggle3D',
    'healthcare-monitor': 'Accordion3D Button3D Chart3D Modal3D Slider3D TextDisplay3D Toggle3D',
    'smart-home': 'Accordion3D Chart3D Modal3D Slider3D TextDisplay3D Toggle3D',
    'bio-monitor': 'Chart3D DataVolume3D HoloMap3D',
    'city-flow': 'FlowFieldController3D Slider3D',
    'logistic-globe': 'Accordion3D HoloMap3D LiquidStateContainer3D',
    'chronos-navigator': 'ChronoLens3D TimeRibbon3D',
    'neural-builder': 'AIPortal3D GestureLoom3D NetworkGraph3D',
    'security-vault': 'RadialMenu3D VolumetricCard3D',
    'spatial-mixer': 'Button3D EchoInteraction3D Slider3D',
    'ai-powered': 'Button3D Chart3D TextDisplay3D TextInput3D',
    'curator-desk': 'Accordion3D Button3D KineticSculpture3D MagneticCard3D Modal3D SpatialScrubber3D TextDisplay3D',
    'infinite-gallery': 'AIPortal3D Button3D RadialMenu3D SpatialScrubber3D',
    'neural-architect': 'Button3D EchoInteraction3D HaloCard3D Slider3D TimeRibbon3D VolumetricCard3D',
    'ghost-guide': 'Button3D MagneticCard3D SemanticGhost Slider3D',
    'starship-bridge': 'Button3D Chart3D HapticHorizon3D HoloMap3D SemanticGhost Slider3D Toggle3D',
    'space-station-control': 'Button3D ChronoLens3D NetworkGraph3D SemanticGhost Slider3D Toggle3D',
    'virtual-museum': 'PortalCard3D SemanticGhost Slider3D SpatialScrubber3D',
    'underwater-lab': 'EchoInteraction3D HoloMap3D MagneticCard3D SemanticGhost Slider3D Toggle3D',
    'cyberpunk-terminal': 'Button3D SemanticGhost Slider3D Toggle3D',
    'magic-workshop': 'Accordion3D SemanticGhost Slider3D Toggle3D',
    'time-traveler': 'AIPortal3D MagneticCard3D SemanticGhost Slider3D TimeRibbon3D',
    'alien-communication': 'Button3D EchoInteraction3D SemanticGhost Slider3D Toggle3D',
    'virtual-concert': 'KineticSculpture3D RadialMenu3D SemanticGhost Slider3D',
    'quantum-lab': 'Button3D DataVolume3D SemanticGhost Slider3D Toggle3D',
    'medical-bay-2050': 'Chart3D DataVolume3D IKManipulator3D MagneticCard3D SemanticGhost Slider3D Toggle3D',
    'forest-ranger-station': 'Chart3D FlowFieldController3D MagneticCard3D SemanticGhost Slider3D Toggle3D',
    'industrial-control-room': 'Chart3D GestureLoom3D SemanticGhost Slider3D Toggle3D',
    'dream-architect': 'AIPortal3D KineticSculpture3D MagneticCard3D SemanticGhost Slider3D',
    'mars-2100': 'AIPortal3D Button3D Chart3D Slider3D Toggle3D',
    'cyber-racer': 'Button3D DataVolume3D HoloMap3D',
    'galactic-deck': 'NetworkGraph3D RadialMenu3D SpatialScrubber3D',
    'crystal-archives': 'Button3D EchoInteraction3D Modal3D VolumetricCard3D',
    'quantum-core': 'Button3D DataVolume3D SpatialScrubber3D',
    'bio-abyss': 'LiquidStateContainer3D TextDisplay3D',
    'zen-garden': 'LiquidStateContainer3D',
    'multiverse-nexus': 'ChronoLens3D',
    'neural-symphony': 'GestureLoom3D',
    'infinite-storyboard': 'DataVolume3D NetworkGraph3D SpatialScrubber3D VolumetricCard3D',
    'narrative-gallery': 'Gomboc3D MeissnerBody3D ReuleauxTriangle3D Sphericon3D',
    'oloid-geometry': 'Oloid3D',
    'sphericon': 'Sphericon3D',
    'reuleaux-triangle': 'ReuleauxTriangle3D',
    'gomboc': 'Gomboc3D',
    'meissner-body': 'MeissnerBody3D',
    'button-features': 'Button3D',
    'button-interactive': 'Button3D',
    'enhanced-button': 'Button3D',
    'camera-focus-test': 'VolumetricCard3D',
    'cv-space-station': 'AIPortal3D Accordion3D Button3D Chart3D HaloCard3D MagneticCard3D Modal3D PortalCard3D RadialMenu3D Slider3D TextDisplay3D TextInput3D TimeRibbon3D Toggle3D VolumetricCard3D',
    'ai-portal-world': 'AIPortal3D',
    'dashboard-room': 'Button3D Chart3D Toggle3D',
    'data-room': 'Modal3D',
    'hospital-room': 'Button3D Chart3D TextDisplay3D',
    'knowledge-room': 'Accordion3D TextDisplay3D',
    'living-room': 'Button3D Slider3D Toggle3D',
    'spatial-layout': 'LiquidContainer PortalWindow SemanticGhost'
};

export const DOCS = [
    { id: 'getting-started', title: 'Getting started', page: 'docs/getting-started.html', text: 'Install the library and build your first component.' },
    { id: 'api-reference', title: 'API reference', page: 'docs/api-reference.html', text: 'Classes, options and methods.' },
    { id: 'architecture', title: 'Architecture', page: 'docs/architecture.html', text: 'How the library is put together.' },
    { id: 'accessibility', title: 'Accessibility', page: 'docs/accessibility.html', text: 'What works today, and what does not yet.' }
];

export const TYPES = { component: 'Components', demo: 'Demos', docs: 'Docs' };

export const items = [
    ...COMPONENTS.map(item => ({
        type: 'component',
        id: item.name.toLowerCase(),
        kind: item.name,
        ...item,
        src: `../src/${item.src || 'controls'}/${item.name}.js`,
        // Components outside controls/ need a page of their own around them, so they have no live stage
        live: item.live ?? !item.src
    })),
    ...DEMOS.map(([id, page, title, kind, category, aura, text]) => ({
        type: 'demo', id, page, title, kind, category, aura, text,
        uses: USES[id]?.split(' ') ?? [],
        live: false
    }))
];

export const components = items.filter(item => item.type === 'component');
export const demos = items.filter(item => item.type === 'demo');
export const byId = id => items.find(item => item.id === id);

/** Categories of a type, or of everything, in catalogue order. */
export const categoriesOf = type => [...new Set(items.filter(item => !type || item.type === type).map(item => item.category))];

/** Page that runs the item outside the stage: a demo itself, or the demo that stands in for a component. */
export const runnerOf = item => item.page ?? byId(item.demo)?.page;
