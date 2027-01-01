// What each component is good for: one small task, and the helper controls for doing it without
// aiming in 3D. `setup(control, stage, THREE)` runs when the component comes on stage. It may return
//   helpers  controls for the panel (see helpers.js), at most three rows on a phone
//   status   () => text that tells how things stand
//   update   (delta) => void, runs every frame
//   pointer  (point, pressed) => void, the pointer in the plane of the component
//   tap      (point) => void, a tap that hit no component
import { action, range, choice, toggle, text } from './helpers.js';

const degrees = value => `${Math.round(value)}°`;
const radians = value => value * Math.PI / 180;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lower = value => value[0].toLowerCase() + value.slice(1);

/** Looks at the scene from the side. */
const look = (stage, max = 50) => range('Look from the side', {
    min: -max, max, step: 1, format: degrees, get: () => Math.round(stage.side / Math.PI * 180), set: value => stage.turn(radians(value))
});

/** The controls that the geometric shapes share. */
const shape = solid => ({
    speed: range('Spin', { min: 0, max: 100, step: 5, format: value => value ? `${value} %` : 'Still', get: () => Math.round(solid.get('rotationSpeed') / 0.05 * 100), set: value => solid.set('rotationSpeed', value / 100 * 0.05) }),
    material: choice('Material', [['glossy', 'Glossy'], ['metal', 'Metal'], ['glass', 'Glass']], () => solid.get('materialType'), value => solid.set('materialType', value)),
    wireframe: toggle('Show the mesh', () => solid.wireframe, () => solid.toggleWireframe())
});

export const usecases = {
    // ── Input ──
    Button3D: {
        title: 'Order a coffee',
        task: 'Press the button. It shows that it is working, and then that it is done.',
        setup: button => ({
            helpers: [
                action('Press it', () => button.handleClick({})),
                action('Start over', () => button.loading || button.set('label', 'Order coffee'))
            ],
            status: () => button.get('label') === 'Order coffee' ? 'No order yet' : button.get('label')
        })
    },
    Slider3D: {
        title: 'Warm up a room',
        task: 'Drag the handle, or use the buttons for half a degree at a time.',
        setup: slider => ({
            helpers: [range('Temperature', { min: 15, max: 25, step: 0.5, format: value => `${value.toFixed(1)} °C`, get: () => slider.getValue(), set: value => slider.setValue(value) })]
        })
    },
    Toggle3D: {
        title: 'Switch on a lamp',
        task: 'Tap the switch. The light follows at once.',
        setup: lamp => ({
            helpers: [toggle('Lamp', () => lamp.isOn, () => lamp.handleClick({}))],
            status: () => lamp.isOn ? 'The lamp is on' : 'The lamp is off'
        })
    },
    TextInput3D: {
        title: 'Fill in a name badge',
        task: 'Tap the field and type. The keyboard of the phone opens by itself.',
        setup: input => ({
            helpers: [text('Name', { maxLength: 16, get: () => input.getValue(), set: value => input.setValue(value) })],
            status: () => `${input.getValue().length} of 16 characters`
        })
    },
    RadialMenu3D: {
        title: 'Pick a paint',
        task: 'Every choice is equally close to the thumb. The ball in the middle takes the colour.',
        setup: menu => ({
            helpers: [choice('Paint', menu.items.map(({ label }) => [label, label]), () => menu.get('picked'), label => {
                menu.activeIndex = menu.items.findIndex(item => item.label === label);
                menu.updateVisuals();
                menu.onClick();
            })],
            status: () => menu.get('picked') ? `Painting in ${lower(menu.get('picked'))}` : 'Nothing picked yet'
        })
    },
    TimeRibbon3D: {
        title: 'Step through the history of web graphics',
        task: 'Drag along the ribbon, or jump from one event to the next.',
        setup(ribbon) {
            const years = ribbon.timeline.map(({ time }) => time);
            const jump = time => time !== undefined && ribbon.scrubToTime(time, 500);
            const year = () => Math.round(ribbon.currentTime);
            return {
                helpers: [
                    range('Year', { min: years[0], max: years.at(-1), get: year, set: value => ribbon.scrubToPosition(ribbon.mapTimeToRibbon(value)) }),
                    action('Earlier event', () => jump(years.findLast(time => time < year()))),
                    action('Later event', () => jump(years.find(time => time > year())))
                ],
                status() {
                    const { time, label } = ribbon.timeline.findLast(({ time }) => time <= year());
                    return `${time}: ${label}`;
                }
            };
        }
    },
    SpatialScrubber3D: {
        title: 'Check an animation frame by frame',
        task: 'Press anywhere on the track and drag. The handle catches on the key frames.',
        setup(scrubber) {
            let playing = false;
            return {
                helpers: [
                    range('Time', { min: 0, max: 4, step: 0.05, format: value => `${value.toFixed(2)} s`, get: () => Math.round(scrubber.getValue() * 80) / 20, set: value => { playing = false; scrubber.setValue(value / 4); } }),
                    toggle('Play', () => playing, value => { playing = value; }),
                    action('Next key frame', () => { playing = false; scrubber.setValue(scrubber.keyframes.find(frame => frame > scrubber.getValue() + 0.01) ?? 0); })
                ],
                update(delta) {
                    if (scrubber.isDragging) playing = false;
                    if (playing) scrubber.setValue((scrubber.getValue() + delta / 4) % 1);
                }
            };
        }
    },
    KineticSculpture3D: {
        title: 'Squeeze the music louder',
        task: 'Drag down to squeeze the shape and raise the volume. Drag sideways to move in the song.',
        setup: sculpture => ({
            helpers: [
                range('Volume', { min: 0, max: 100, format: value => `${value} %`, get: () => sculpture.get('volume') ?? 0, set: value => sculpture.setVolume(value) }),
                range('Place in the song', { min: 0, max: 100, format: value => `${value} %`, get: () => sculpture.get('time') ?? 0, set: value => sculpture.setTime(value) })
            ]
        })
    },
    GestureLoom3D: {
        title: 'Wire up a smart home',
        task: 'Drag a thread from what happens on the left to what it starts on the right.',
        setup(loom) {
            const node = name => loom.nodes.find(({ userData }) => userData.name === name);
            const thread = (from, to) => loom.connections.find(connection => connection.from === node(from) && connection.to === node(to) || connection.from === node(to) && connection.to === node(from));
            const wire = (label, from, to) => toggle(label, () => Boolean(thread(from, to)), value => {
                if (value) return loom.createConnection(node(from), node(to));
                const old = thread(from, to);
                old.line.removeFromParent();
                loom.connections.splice(loom.connections.indexOf(old), 1);
            });
            return {
                helpers: [wire('Motion lights the lamp', 'Motion', 'Lamp'), wire('Door sounds the alarm', 'Door', 'Alarm'), wire('Cold starts the heater', 'Cold', 'Heater')],
                status: () => loom.connections.length ? loom.connections.map(({ from, to }) => `${from.userData.name} → ${to.userData.name}`).join(', ') : 'No threads yet'
            };
        }
    },
    IKManipulator3D: {
        title: 'Pick fruit with a robot arm',
        task: 'Drag the hand. Shoulder, elbow and wrist find their own angles.',
        setup(arm, stage, THREE) {
            const hand = arm.handles[0].position;
            let goal = null;
            const reach = (x, y) => arm.setTarget(0, new THREE.Vector3(x, y, 0));
            const held = () => Object.keys(arm.things).find(name => Math.hypot(hand.x - arm.things[name][1], hand.y - arm.things[name][2]) < 0.35);
            return {
                helpers: [
                    choice('Reach for', Object.keys(arm.things).map(name => [name, name]), () => goal ?? held(), name => { goal = name; }),
                    range('Across', { min: -3, max: 3, step: 0.1, format: value => value.toFixed(1), get: () => Math.round(hand.x * 10) / 10, set: value => { goal = null; reach(value, hand.y); } }),
                    range('Up', { min: 0, max: 3.6, step: 0.1, format: value => value.toFixed(1), get: () => Math.round(hand.y * 10) / 10, set: value => { goal = null; reach(hand.x, value); } })
                ],
                status: () => held() ? `Holding the ${lower(held())}` : 'The hand is empty',
                update(delta) {
                    if (arm.isDragging) goal = null;
                    if (!goal) return;
                    const [, x, y] = arm.things[goal];
                    const step = Math.min(1, delta * 6);
                    reach(hand.x + (x - hand.x) * step, hand.y + (y - hand.y) * step);
                    if (Math.hypot(x - hand.x, y - hand.y) < 0.02) goal = null;
                }
            };
        }
    },
    EchoInteraction3D: {
        title: 'Find things in the dark',
        task: 'Tap anywhere to send out a pulse. It lights up what it passes.',
        setup(echo, stage, THREE) {
            const send = point => echo.triggerPulse(point ?? new THREE.Vector3(0, 0, 0));
            return {
                helpers: [action('Send a pulse', () => send()), action('Forget them', () => echo.found.clear())],
                status: () => echo.found.size ? `Found ${echo.found.size} of 5: ${[...echo.found].join(', ').toLowerCase()}` : 'Nothing found yet',
                tap: send
            };
        }
    },
    HapticHorizon3D: {
        title: 'Play the line like an instrument',
        task: 'Move a finger along the line for the pitch and towards it for the volume.',
        setup(line, stage, THREE) {
            const finger = new THREE.Vector3(0, 1.5, 0);
            const move = (x, y) => line.updateCursorPosition(finger.set(x, y, 0));
            move(finger.x, finger.y);
            const pitch = () => Math.round(220 + 660 * (finger.x + 5.5) / 11);
            return {
                helpers: [
                    range('Pitch', { min: 220, max: 880, step: 10, format: value => `${value} Hz`, get: () => Math.round(pitch() / 10) * 10, set: value => move((value - 220) / 660 * 11 - 5.5, finger.y) }),
                    range('Closeness', { min: 0, max: 100, format: value => `${value} %`, get: () => Math.round(line.currentProximity * 100), set: value => move(finger.x, 4 - value / 25) }),
                    toggle('Sound', () => line.audioEnabled, value => { line.setAudioEnabled(value); move(finger.x, finger.y); })
                ],
                pointer: ({ x, y }) => move(clamp(x, -5.5, 5.5), y)
            };
        }
    },

    // ── Layout ──
    Modal3D: {
        title: 'Ask before leaving',
        task: 'The dialog stays in front until it gets an answer. The red corner closes it.',
        setup(modal) {
            const answer = text => {
                if (modal.isOpen) modal.close();
                modal.set('answer', text);
            };
            return {
                helpers: [action('Save', () => answer('Saved')), action('Throw away', () => answer('Changes thrown away')), action('Ask again', () => { modal.open(); modal.set('answer', null); })],
                status: () => modal.get('answer') ?? 'Waiting for an answer'
            };
        }
    },
    Accordion3D: {
        title: 'Find an answer about returns',
        task: 'Tap a question to open it. Several can be open at once.',
        setup(accordion) {
            const plain = content => content.replaceAll('*', '');
            return {
                helpers: accordion.items.map(({ title }, i) => toggle(title, () => accordion.isItemOpen(i), () => accordion.toggleItem(i))),
                status: () => accordion.items.filter((item, i) => accordion.isItemOpen(i)).map(({ content }) => plain(content)).join(' ') || 'All closed'
            };
        }
    },
    MagneticCard3D: {
        title: 'Turn a collector’s card in the light',
        task: 'Move a finger over the card. It leans after it, and its layers shift.',
        setup(card, stage, THREE) {
            const tilt = { x: 0, y: 0 };
            const lean = () => {
                card.targetRotation.setFromEuler(new THREE.Euler(radians(tilt.x), radians(tilt.y), 0));
                card.targetParallax.set(-tilt.y / 150, tilt.x / 150, 0);
            };
            const side = (label, axis) => range(label, { min: -40, max: 40, format: degrees, get: () => tilt[axis], set: value => { tilt[axis] = value; lean(); } });
            return {
                helpers: [side('Lean sideways', 'y'), side('Lean back and forth', 'x')],
                pointer: () => { tilt.x = tilt.y = 0; } // The card follows the finger by itself
            };
        }
    },
    PortalCard3D: {
        title: 'Peek into the next room',
        task: 'The card is a window. Look from the side and you see round the corner.',
        setup(card, stage) {
            const moods = { night: 0x2a1454, day: 0xbfe3ff };
            let mood = 'night';
            return {
                helpers: [look(stage), choice('Light in the room', [['night', 'Night'], ['day', 'Day']], () => mood, value => {
                    mood = value;
                    card.portalScene.background.set(moods[value]);
                })]
            };
        }
    },
    AIPortal3D: {
        title: 'Travel to another world',
        task: 'Choose where to go and step through. The portal notices when you cross it.',
        setup(portal, stage) {
            let world = 'cosmic';
            let trip = null; // Seconds since it began
            return {
                helpers: [
                    choice('World', [['cosmic', 'Cosmic'], ['cyber', 'Cyber'], ['energy', 'Energy'], ['void', 'Void']], () => world, value => { world = value; portal.setTheme(value); }),
                    action('Step through', () => { trip ??= 0; })
                ],
                status: () => portal.get('trips') ? `Trips so far: ${portal.get('trips')}` : 'Not crossed yet',
                update(delta) {
                    if (trip === null) return;
                    trip += delta;
                    const there = Math.min(trip / 1.2, 1);
                    stage.zoom = trip < 1.5 ? 1 - 0.97 * there ** 2 : 1;
                    if (trip >= 1.5) trip = null;
                    stage.frame();
                }
            };
        }
    },
    LiquidStateContainer3D: {
        title: 'Show what an assistant is doing',
        task: 'Calm, alert or busy: the mood can be read from across the room. Tap to poke it.',
        setup(drop) {
            const moods = { resting: [0x1c86e8, 0.25], listening: [0x12a37f, 0.6], thinking: [0x8b5cf6, 1.1] };
            let mood = 'resting';
            const show = value => {
                mood = value;
                const [color, tension] = moods[value];
                drop.tension = tension;
                drop.mesh.material.uniforms.uColor.value.set(color);
                drop.mesh.material.uniforms.uTension.value = tension;
            };
            show(mood);
            return {
                helpers: [
                    choice('The assistant is', [['resting', 'Resting'], ['listening', 'Listening'], ['thinking', 'Thinking']], () => mood, show),
                    action('Poke it', () => drop.onClick())
                ]
            };
        }
    },
    LiquidContainer: {
        title: 'Bring two drops together',
        task: 'They reach for each other before they touch. Good for showing what belongs together.',
        setup(liquid) {
            const [left, right] = liquid.drops;
            const gap = () => Math.round((right.position.x - left.position.x) * 50);
            return {
                helpers: [range('Distance', { min: 0, max: 150, get: gap, set: value => { right.position.x = value / 100; left.position.x = -value / 100; } })],
                status: () => gap() < 65 ? 'One drop' : gap() < 78 ? 'Almost together' : 'Two drops'
            };
        }
    },
    PortalWindow: {
        title: 'Look through a window',
        task: 'The columns exist only behind the glass. Move to the side to see past the first one.',
        setup: (portal, stage) => ({ helpers: [look(stage, 40)] })
    },

    // ── Display ──
    TextDisplay3D: {
        title: 'Read a museum label in your language',
        task: 'The panel takes Markdown, and its text can change at any time.',
        setup(label) {
            const texts = {
                en: label.content,
                fi: '# Pronssikello\n\nValettu vuonna **1692** sataman kirkkoon.\n\n- Paino 410 kg\n- Sävel: A',
                sv: '# Bronsklocka\n\nGjuten **1692** för hamnkyrkan.\n\n- Vikt 410 kg\n- Ton: A'
            };
            let language = 'en';
            return {
                helpers: [choice('Language', [['en', 'English'], ['fi', 'Suomi'], ['sv', 'Svenska']], () => language, value => {
                    language = value;
                    label.setContent(texts[value]);
                })]
            };
        }
    },
    VolumetricCard3D: {
        title: 'Look at a product in a shop',
        task: 'Tap the card and the robot steps out of it. Tap beside it to put it back.',
        setup(card, stage) {
            return {
                helpers: [toggle('Lift it out', () => card.isHovered, value => { card.isHovered = value; }), look(stage)],
                status: () => card.isHovered ? 'The robot is out' : 'The robot is in its card'
            };
        }
    },
    HaloCard3D: {
        title: 'Keep a name next to a moving planet',
        task: 'Move the planet. Its label follows, and always faces you.',
        setup(card) {
            const planet = card.anchorObject;
            let angle = 0;
            let moving = false;
            const place = value => {
                angle = (value + 360) % 360;
                planet.position.set(Math.sin(radians(angle)) * 1.3, 0, Math.cos(radians(angle)) * 1.3 - 1.3);
            };
            return {
                helpers: [
                    range('Place on its orbit', { min: 0, max: 359, format: degrees, get: () => Math.round(angle) % 360, set: value => { moving = false; place(value); } }),
                    toggle('Keep it moving', () => moving, value => { moving = value; })
                ],
                update(delta) { if (moving) place(angle + delta * 50); }
            };
        }
    },
    ChronoLens3D: {
        title: 'Inspect how a model is built',
        task: 'Move the lens over the model with a finger. It shows the mesh under the surface.',
        setup(lens) {
            const { position } = lens.group;
            const axis = (label, name, max) => range(label, { min: -max, max, step: 0.1, format: value => value.toFixed(1), get: () => Math.round(position[name] * 10) / 10, set: value => { position[name] = value; } });
            lens.usesDrag = true;
            return {
                helpers: [axis('Across', 'x', 1.5), axis('Up and down', 'y', 1.2)],
                pointer(point, pressed) {
                    if (!pressed) return;
                    position.x = clamp(point.x, -1.5, 1.5);
                    position.y = clamp(point.y, -1.2, 1.2);
                }
            };
        }
    },

    // ── Data ──
    Chart3D: {
        title: 'Compare two years of visitors',
        task: 'Change the year or the kind of chart. The busiest month is told in words, too.',
        setup(chart) {
            let year = '2026';
            return {
                helpers: [
                    choice('Year', [['2025', '2025'], ['2026', '2026']], () => year, value => { year = value; chart.updateChart(chart.years[value]); }),
                    choice('Kind', [['bar', 'Bars'], ['line', 'Line'], ['pie', 'Pie']], () => chart.chartType, value => chart.updateChart(null, value))
                ],
                status() {
                    const { labels, datasets: [{ data }] } = chart.years[year];
                    const most = Math.max(...data);
                    return `Busiest: ${labels[data.indexOf(most)]}, ${most} visitors`;
                }
            };
        }
    },
    NetworkGraph3D: {
        title: 'See who holds a network together',
        task: 'Make the best connected people bigger, or pull the whole net apart.',
        setup(graph) {
            const links = graph.nodes.map(({ id }) => graph.links.filter(({ source, target }) => source === id || target === id).length);
            let sized = false;
            return {
                helpers: [
                    toggle('Size by connections', () => sized, value => {
                        sized = value;
                        graph.nodes.forEach((node, i) => { node.val = sized ? links[i] * 0.7 : 1; });
                        graph.updateNodeVisuals();
                    }),
                    toggle('Hold still', () => !graph.enablePhysics, value => { graph.enablePhysics = !value; }),
                    range('Spread', { min: 10, max: 34, get: () => graph.linkDistance, set: value => { graph.linkDistance = value; graph.enablePhysics = true; } })
                ],
                status: () => `${graph.nodes.length} people, ${graph.links.length} connections, most for one: ${Math.max(...links)}`
            };
        }
    },
    HoloMap3D: {
        title: 'Find a city on the globe',
        task: 'Choose a city and the globe turns to it. Drag to look around.',
        setup(globe) {
            const cities = globe.markerGroup.children.map(({ userData, position }) => ({ name: userData.name, angle: -Math.atan2(position.x, position.z) }));
            let goal = null;
            return {
                helpers: [
                    choice('City', cities.map(({ name }) => [name, name]), () => goal?.name, name => { goal = cities.find(city => city.name === name); globe.autoRotate = false; }),
                    toggle('Keep turning', () => globe.autoRotate, value => { globe.autoRotate = value; goal = null; })
                ],
                status: () => goal ? `${goal.name} is in front` : 'No city chosen',
                update(delta) {
                    if (!goal) return;
                    const { rotation } = globe.globeGroup;
                    const turn = Math.PI * 2;
                    const way = ((goal.angle - rotation.y) % turn + turn * 1.5) % turn - turn / 2; // The shorter way round
                    rotation.y += way * Math.min(1, delta * 5);
                }
            };
        }
    },
    DataVolume3D: {
        title: 'Slice through a scan',
        task: 'Cut the block open and leave out the thin parts to see what is inside.',
        setup: volume => ({
            helpers: [
                range('Cut', { min: 10, max: 100, step: 5, format: value => `${value} %`, get: () => Math.round(volume.sliceZ * 100), set: value => volume.setSlice('z', value / 100) }),
                range('Leave out below', { min: 0, max: 90, step: 5, format: value => `${value} %`, get: () => Math.round(volume.threshold * 100), set: value => volume.setThreshold(value / 100) })
            ]
        })
    },

    // ── Effects & AI ──
    FlowFieldController3D: {
        title: 'Try out winds',
        task: 'Choose how the air moves and how fast, and put a magnet in its way.',
        setup: (flow, stage, THREE) => ({
            helpers: [
                choice('Wind', [['vortex', 'Whirl'], ['wave', 'Waves'], ['turbulence', 'Gusts']], () => flow.preset, value => flow.setPreset(value)),
                range('Speed', { min: 0, max: 300, step: 10, format: value => value ? `${value} %` : 'Still', get: () => Math.round(flow.flowSpeed * 100), set: value => flow.setFlowSpeed(value / 100) }),
                toggle('Magnet', () => flow.attractors.length > 0, value => value ? flow.addAttractor(new THREE.Vector3(2.5, 1.5, 0), 2) : flow.removeAttractor(0))
            ]
        })
    },
    AIChatBot3D: {
        title: 'Ask the guide',
        task: 'The answers here are samples. With an API key the same bot asks a language model.',
        setup(bot) {
            const answers = {
                'Opening hours?': 'We are open from ten to six, every day but Monday.',
                'Where is the café?': 'On the second floor, next to the lift.',
                'Is it free?': 'For everyone under 18. Others pay twelve euros.'
            };
            let wait = 0;
            let question = null;
            return {
                helpers: Object.keys(answers).map(name => action(name, () => {
                    if (bot.isTyping) return;
                    question = name;
                    bot.messages.push({ role: 'user', content: name });
                    bot.isTyping = true;
                    wait = 0.9;
                })),
                status: () => bot.isTyping ? 'Thinking…' : bot.messages.at(-1).content,
                update(delta) {
                    if (!bot.isTyping || (wait -= delta) > 0) return;
                    bot.isTyping = false;
                    bot.messages.push({ role: 'assistant', content: answers[question] });
                }
            };
        }
    },
    SemanticGhost: {
        title: 'Take a guided tour',
        task: 'The guide flies to what you ask about and tells you what it is.',
        setup(ghost) {
            const go = name => {
                const { mesh, text } = ghost.exhibits.find(exhibit => exhibit.name === name);
                ghost.guideTo(mesh, text);
            };
            const at = () => ghost.exhibits.find(({ mesh }) => mesh === ghost.targetObject);
            go('Ball');
            return {
                helpers: [
                    choice('Show me the', ghost.exhibits.map(({ name }) => [name, name]), () => at()?.name, go),
                    choice('Guide', [['aurora', 'Aurora'], ['infinite', 'Infinite']], () => Object.keys(ghost.personas).find(key => ghost.personas[key] === ghost.currentPersona), key => ghost.setPersona(key))
                ],
                status: () => at() ? `${at().name}: ${lower(at().text)}` : ''
            };
        }
    },

    // ── Geometry ──
    Oloid3D: {
        title: 'Watch a shape that tumbles as it rolls',
        task: 'Its whole surface touches the floor in turn. That is why it is also used for stirring water.',
        setup: solid => ({ helpers: Object.values(shape(solid)) })
    },
    Sphericon3D: {
        title: 'Follow one surface all the way round',
        task: 'Two cones cut in half and joined with a quarter turn. What were four surfaces is now one.',
        setup: solid => ({ helpers: Object.values(shape(solid)) })
    },
    ReuleauxTriangle3D: {
        title: 'Drill a square hole',
        task: 'The triangle touches all four sides of the square the whole time it turns.',
        setup(triangle, stage, THREE) {
            const points = triangle.group.children.find(({ isMesh }) => isMesh).geometry.attributes.position;
            const corner = new THREE.Vector3();
            let angle = 0;
            let drilling = true;
            const turn = value => {
                angle = value % 360;
                const { rotation, position } = triangle.group;
                rotation.z = radians(angle);
                // The middle of the triangle wanders, so that it stays inside the hole
                const low = new THREE.Vector2(Infinity, Infinity);
                const high = new THREE.Vector2(-Infinity, -Infinity);
                for (let i = 0; i < points.count; i++) {
                    corner.fromBufferAttribute(points, i).applyEuler(rotation);
                    low.min(corner);
                    high.max(corner);
                }
                position.x = -(low.x + high.x) / 2;
                position.y = -(low.y + high.y) / 2;
            };
            turn(0);
            return {
                helpers: [
                    range('Turn', { min: 0, max: 359, format: degrees, get: () => Math.round(angle) % 360, set: value => { drilling = false; turn(value); } }),
                    toggle('Keep drilling', () => drilling, value => { drilling = value; })
                ],
                update(delta) { if (drilling) turn(angle + delta * 60); }
            };
        }
    },
    Gomboc3D: {
        title: 'Tip over something that always gets up',
        task: 'A Gömböc has only one stable resting point and returns to it without any weight inside.',
        setup: solid => ({
            helpers: [action('Tip it over', () => solid.triggerSelfRighting()), shape(solid).speed, shape(solid).wireframe],
            status: () => solid.isRighting ? 'Finding its balance…' : 'Standing on its stable point'
        })
    },
    MeissnerBody3D: {
        title: 'Roll a board on something that is not a ball',
        task: 'It is not round, and still almost equally wide in every direction. The boards stay put.',
        setup(body) {
            let angle = 0;
            let rolling = true;
            const roll = value => { angle = value % 360; body.group.rotation.z = -radians(angle); };
            return {
                helpers: [
                    range('Roll', { min: 0, max: 359, format: degrees, get: () => Math.round(angle) % 360, set: value => { rolling = false; roll(value); } }),
                    toggle('Keep rolling', () => rolling, value => { rolling = value; })
                ],
                update(delta) { if (rolling) roll(angle + delta * 45); }
            };
        }
    }
};
