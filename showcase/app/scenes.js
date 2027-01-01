// The live scene of each component. The item page shows the same function as example code,
// so these read like code you would write yourself. `size` is the space the camera leaves for the
// scene, `from` the direction it looks from.

export const scenes = {
    Button3D: {
        size: [5.6, 3],
        build({ scene, camera, renderer, Button3D }) {
            const button = new Button3D(scene, camera, [0, 0, 0], {
                renderer,
                label: 'Order coffee',
                showMeshLabel: true,
                width: 3.2,
                height: 1.1,
                onClick: () => {
                    button.set('label', 'Brewing…');
                    button.setLoading(true);
                    setTimeout(() => {
                        button.setLoading(false);
                        button.set('label', 'Coffee is ready');
                    }, 2000);
                }
            });
            return button;
        }
    },
    Slider3D: {
        size: [6.2, 4.4],
        build({ THREE, scene, camera, renderer, Slider3D }) {
            // A radiator that glows as it warms up
            const metal = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 });
            for (let i = -3; i <= 3; i++) {
                const fin = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.5), metal);
                fin.position.set(i * 0.66, 0.9, 0);
                scene.add(fin);
            }

            const slider = new Slider3D(scene, camera, [0, -1.3, 0], {
                renderer,
                width: 5,
                min: 15,
                max: 25,
                step: 0.5,
                value: 21,
                fillColor: 0x4a5de0,
                trackMaterialType: 'standard',
                onChange: (slider, temperature) => heat(temperature)
            });

            const cold = new THREE.Color(0xf4f1ea);
            const hot = new THREE.Color(0xff5a2c);
            const heat = temperature => metal.color.lerpColors(cold, hot, (temperature - 15) / 10);
            heat(21);
            return slider;
        }
    },
    Toggle3D: {
        size: [4.4, 4.6],
        build({ THREE, scene, camera, renderer, Toggle3D }) {
            // A lamp: shade, bulb and its light
            const shade = new THREE.Mesh(
                new THREE.CylinderGeometry(0.5, 1.1, 1, 48, 1, true),
                new THREE.MeshStandardMaterial({ color: 0xe9784f, side: THREE.DoubleSide, roughness: 0.7 })
            );
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 32), new THREE.MeshStandardMaterial({ emissive: 0xffd27a }));
            const light = new THREE.PointLight(0xffd27a, 0, 8);
            shade.position.y = 1.3;
            bulb.position.y = light.position.y = 0.85;
            scene.add(shade, bulb, light);

            const toggle = new Toggle3D(scene, camera, [0, -1.1, 0], {
                renderer,
                isOn: true,
                onColor: 0x1f9d94,
                offColor: 0x6b6472,
                onClick: toggle => shine(toggle.isOn)
            });

            const shine = isOn => {
                bulb.material.emissiveIntensity = isOn ? 1 : 0;
                light.intensity = isOn ? 30 : 0;
            };
            shine(true);
            return toggle;
        }
    },
    TextInput3D: {
        size: [4.6, 3],
        build({ scene, camera, renderer, Text, TextInput3D }) {
            // A name badge: a fixed line of text, and the field to fill in
            const title = new Text();
            title.text = 'Hello, my name is';
            title.fontSize = 0.34;
            title.color = 0x17121f;
            title.anchorX = 'center';
            title.position.set(0, 1.1, 0);
            title.sync();
            scene.add(title);

            const input = new TextInput3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 3.8,
                height: 1,
                placeholder: 'Tap and type',
                maxLength: 16,
                onSubmit: (input, name) => console.log(name)
            });
            return input;
        }
    },
    RadialMenu3D: {
        size: [5.2, 4.8],
        from: [0, -0.35, 1],
        build({ THREE, scene, camera, renderer, RadialMenu3D }) {
            // The paint in the middle shows what was picked
            const paint = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
            scene.add(paint);

            const menu = new RadialMenu3D(scene, camera, [0, 0, 0], {
                renderer,
                radius: 2,
                innerRadius: 0.8,
                items: [
                    { label: 'Red', color: 0xe5484d },
                    { label: 'Orange', color: 0xf08c2e },
                    { label: 'Green', color: 0x2f9e5b },
                    { label: 'Blue', color: 0x3d6fe0 },
                    { label: 'Violet', color: 0x8b5cf6 }
                ],
                onSelect: item => {
                    paint.material.color.set(item.color);
                    menu.set('picked', item.label);
                }
            });
            return menu;
        }
    },
    TimeRibbon3D: {
        size: [13, 14],
        from: [0, 0.3, 1],
        build({ scene, camera, renderer, TimeRibbon3D }) {
            const ribbon = new TimeRibbon3D(scene, camera, [0, 0, 0], {
                renderer,
                radius: 4,
                turns: 2,
                ribbonWidth: 0.4,
                timeline: [
                    { time: 1995, label: 'JavaScript' },
                    { time: 2010, label: 'three.js' },
                    { time: 2011, label: 'WebGL 1.0' },
                    { time: 2017, label: 'WebGL 2.0' },
                    { time: 2023, label: 'WebGPU' }
                ],
                onTimeChange: time => console.log(Math.round(time))
            });
            return ribbon;
        }
    },
    SpatialScrubber3D: {
        size: [9, 6],
        from: [0, 0.45, 1],
        build({ THREE, scene, camera, renderer, SpatialScrubber3D }) {
            // The object to animate, and its animation
            const cube = new THREE.Mesh(
                new THREE.BoxGeometry(1.2, 1.2, 1.2),
                new THREE.MeshStandardMaterial({ color: 0x3d7bd9, roughness: 0.4 })
            );
            scene.add(cube);
            const mixer = new THREE.AnimationMixer(cube);
            mixer.clipAction(new THREE.AnimationClip('hop', 4, [
                new THREE.VectorKeyframeTrack('.position', [0, 1, 2, 3, 4], [-2, 0, 0, -1, 1.5, 0, 0, 0, 0, 1, 1.5, 0, 2, 0, 0])
            ])).play();

            const scrubber = new SpatialScrubber3D(scene, camera, [0, 0, 0], {
                renderer,
                trackCurve: new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-3.5, -1.6, 0.5),
                    new THREE.Vector3(0, -1.6, 1.6),
                    new THREE.Vector3(3.5, -1.6, 0.5)
                ]),
                animationMixer: mixer,
                duration: 4,
                ghostMesh: cube,
                keyframes: [0, 0.25, 0.5, 0.75, 1]
            });
            return scrubber;
        }
    },
    KineticSculpture3D: {
        size: [6, 5.4],
        build({ scene, camera, renderer, KineticSculpture3D }) {
            const sculpture = new KineticSculpture3D(scene, camera, [0, 0, 0], {
                renderer,
                radius: 2,
                detail: 3,
                noiseStrength: 0.4,
                onVolumeChange: volume => sculpture.set('volume', volume), // Drag down to squeeze
                onTimeChange: time => sculpture.set('time', time) // Drag sideways to twist
            });
            return sculpture;
        }
    },
    GestureLoom3D: {
        size: [6.4, 5.4],
        build({ scene, camera, renderer, Text, GestureLoom3D }) {
            const loom = new GestureLoom3D(scene, camera, [0, 0, 0], {
                renderer,
                nodeColor: 0x12a37f,
                lineColor: 0x17121f,
                nodeSize: 0.36
            });
            // What happens on the left, what it starts on the right
            const names = [['Motion', -1.9, 1.5], ['Door', -1.9, 0], ['Cold', -1.9, -1.5], ['Lamp', 1.9, 1.5], ['Alarm', 1.9, 0], ['Heater', 1.9, -1.5]];
            for (const [name, x, y] of names) {
                loom.addNode([x, y, 0], { name });
                const label = new Text();
                label.text = name;
                label.fontSize = 0.34;
                label.color = 0x17121f;
                label.anchorX = 'center';
                label.position.set(x, y - 0.5, 0);
                label.sync();
                scene.add(label);
            }
            return loom;
        }
    },
    IKManipulator3D: {
        size: [6.6, 5.2],
        center: [0.5, 1.6, 0],
        build({ THREE, scene, camera, renderer, IKManipulator3D }) {
            // Shoulder, elbow, wrist and hand: each bone is a joint with a limb up to the next one
            const limb = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 });
            const joint = new THREE.MeshStandardMaterial({ color: 0xc98a12, roughness: 0.4 });
            const lengths = [1.6, 1.4, 0.8, 0];
            const bones = lengths.map((length, i) => {
                const bone = new THREE.Bone();
                bone.position.y = lengths[i - 1] ?? 0;
                bone.add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 24), joint));
                if (length) bone.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, length - 0.3).translate(0, length / 2, 0), limb));
                return bone;
            });
            bones.reduce((parent, bone) => parent.add(bone) && bone);
            scene.add(bones[0]);
            bones[1].rotation.z = -0.7;
            bones[2].rotation.z = -0.6;
            bones[0].updateMatrixWorld(true);

            // Three things to reach for
            const things = { Apple: [0xd9484a, 2.5, 1.2], Lemon: [0xf2c230, 0.2, 3.5], Plum: [0x7a4fc0, -1.6, 2.6] };
            for (const [color, x, y] of Object.values(things)) {
                const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 32), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
                fruit.position.set(x, y, 0);
                scene.add(fruit);
            }

            const arm = new IKManipulator3D(scene, camera, [0, 0, 0], {
                renderer,
                bones,
                endEffectors: [{ bone: bones[3], chainLength: 3 }],
                solver: 'CCD',
                handleRadius: 0.36
            });
            arm.things = things;
            return arm;
        }
    },
    EchoInteraction3D: {
        size: [13, 10],
        from: [0, 0.3, 1],
        build({ THREE, scene, camera, EchoInteraction3D }) {
            const echo = new EchoInteraction3D(scene, camera, {
                pulseSpeed: 6,
                maxRadius: 9,
                glowColor: new THREE.Color(0x00ffff)
            });
            echo.found = new Set();

            const shapes = {
                Ring: [new THREE.TorusGeometry(0.8, 0.3, 16, 48), -4.6, 2],
                Box: [new THREE.BoxGeometry(1.4, 1.4, 1.4), -2.4, -2],
                Cone: [new THREE.ConeGeometry(0.9, 1.8, 32), 0.3, 2.6],
                Ball: [new THREE.SphereGeometry(0.9, 32, 32), 2.5, -1.6],
                Gem: [new THREE.OctahedronGeometry(1.1), 4.8, 1.8]
            };
            for (const [name, [shape, x, y]] of Object.entries(shapes)) {
                const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: 0x3b527e }));
                mesh.position.set(x, y, 0);
                scene.add(mesh);
                echo.registerObject(mesh, { onReveal: () => echo.found.add(name) });
            }
            return echo;
        }
    },
    HapticHorizon3D: {
        size: [12, 9],
        build({ scene, camera, renderer, HapticHorizon3D }) {
            const horizon = new HapticHorizon3D(scene, camera, [0, 0, 0], {
                renderer,
                lineLength: 11,
                segments: 150,
                baseThickness: 0.08,
                maxThickness: 0.5,
                activationDistance: 4,
                minFrequency: 220,
                maxFrequency: 880
            });
            // Call horizon.updateCursorPosition(point) as the pointer moves
            return horizon;
        }
    },

    Modal3D: {
        size: [7.4, 5.4],
        build({ scene, camera, renderer, Modal3D }) {
            const modal = new Modal3D(scene, camera, [0, 0, 0], {
                renderer,
                title: 'Save your work?',
                width: 6,
                height: 3.6,
                htmlContent: '<p style="font-size: 26px">You have changes that are not saved yet.</p>',
                backdropOpacity: 0.01,
                onClose: () => modal.set('answer', 'Closed without an answer')
            });
            modal.open();
            return modal;
        }
    },
    Accordion3D: {
        size: [6.4, 6.4],
        build({ scene, camera, renderer, Accordion3D }) {
            const accordion = new Accordion3D(scene, camera, [0, 2.2, 0], {
                renderer,
                width: 5,
                items: [
                    ['How do I return it?', 'In its box, within **30 days**.'],
                    ['When do I get my money?', 'Within a week of the return.'],
                    ['Who pays the postage?', 'We do.']
                ].map(([title, content]) => ({ title, content, contentHeight: 0.7, contentFontSize: '26px' })),
                headerColor: 0x3b3f63
            });
            return accordion;
        }
    },
    MagneticCard3D: {
        size: [4.4, 4.4],
        build({ scene, camera, renderer, MagneticCard3D }) {
            const card = new MagneticCard3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 2.4,
                height: 3.4,
                title: 'Night owl',
                description: 'No. 7 of 50',
                color: 0x5b2a86,
                influenceRadius: 4
            });
            return card;
        }
    },
    PortalCard3D: {
        size: [4.4, 4.8],
        build({ THREE, scene, camera, renderer, PortalCard3D }) {
            // The world behind the card is a scene of its own
            const inside = new THREE.Scene();
            inside.background = new THREE.Color(0x2a1454);
            inside.add(new THREE.HemisphereLight(0xffffff, 0x8060ff, 3));
            const knot = new THREE.Mesh(
                new THREE.TorusKnotGeometry(0.8, 0.26, 128, 24),
                new THREE.MeshStandardMaterial({ color: 0xffb3e6, roughness: 0.3 })
            );
            inside.add(knot);

            const card = new PortalCard3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 3,
                height: 3.8,
                portalScene: inside
            });
            return card;
        }
    },
    AIPortal3D: {
        size: [5.6, 5.6],
        build({ scene, camera, renderer, AIPortal3D }) {
            const portal = new AIPortal3D(scene, camera, [0, 0, 0], {
                renderer,
                theme: 'cosmic',
                portalRadius: 2,
                onTraverse: () => portal.set('trips', (portal.get('trips') ?? 0) + 1)
            });
            return portal;
        }
    },
    LiquidStateContainer3D: {
        size: [3, 2.6],
        build({ scene, camera, renderer, LiquidStateContainer3D }) {
            const liquid = new LiquidStateContainer3D(scene, camera, [0, 0, 0], {
                renderer,
                color: 0x1c86e8,
                viscosity: 0.5,
                tension: 0.5
            });
            return liquid;
        }
    },
    LiquidContainer: {
        size: [5.6, 4.2],
        build({ THREE, scene, camera, renderer, LiquidContainer }) {
            const liquid = new LiquidContainer(6, 6, renderer);
            scene.add(liquid);

            const mercury = new THREE.MeshBasicMaterial({ color: 0x1b6f93 });
            const drops = [0.8, 0.6].map(radius => new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 48), mercury));
            drops.forEach(drop => liquid.addContent(drop));
            liquid.drops = drops;
            // Sees exactly the 6 × 6 area of the container
            liquid.flatCamera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 20);
            liquid.flatCamera.position.z = 5;

            drops[0].position.x = -1;
            drops[1].position.x = 1;
            return liquid; // Every frame: liquid.update(liquid.flatCamera)
        },
        update(liquid) {
            liquid.update(liquid.flatCamera);
        }
    },
    PortalWindow: {
        size: [5, 5],
        build({ THREE, scene, camera, renderer, PortalWindow }) { // The renderer needs { stencil: true }
            const portal = new PortalWindow(3, 3.6);
            portal.addBorder(0.16, 0x4c5bd4);
            scene.add(portal);

            // The room behind the window: three columns, one behind the other
            const room = new THREE.Group();
            const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ color: 0xfbe3c4 }));
            wall.position.z = -6;
            room.add(wall);
            [[-1, -1.2, 0xe5484d], [0.4, -2.8, 0xf2c230], [1.8, -4.6, 0x2f9e5b]].forEach(([x, z, color]) => {
                const column = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 6, 32), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
                column.position.set(x, 0, z);
                room.add(column);
            });
            portal.addContent(room);
            return portal;
        },
        update() {}
    },

    TextDisplay3D: {
        size: [5, 4],
        build({ scene, camera, renderer, TextDisplay3D }) {
            const display = new TextDisplay3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 4,
                height: 3,
                content: '# Bronze bell\n\nCast in **1692** for the harbour church.\n\n- Weight 410 kg\n- Tone: A'
            });
            return display;
        }
    },
    VolumetricCard3D: {
        size: [4.4, 4.8],
        from: [0.25, 0.1, 1],
        build({ THREE, scene, camera, renderer, VolumetricCard3D }) {
            // Any mesh or group can be the product
            const robot = new THREE.Group();
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: 0xffb347 }));
            head.position.y = 0.6;
            robot.add(head, new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.6), new THREE.MeshStandardMaterial({ color: 0xf4f1ea })));

            const card = new VolumetricCard3D(scene, camera, [0, 0, 0], {
                renderer,
                title: 'Toy robot',
                description: 'Tap the card to lift it out',
                baseColor: 0x3a2c3f,
                modelObject: robot,
                popHeight: 1,
                popScale: 1.5
            });
            return card;
        }
    },
    HaloCard3D: {
        size: [5, 4.4],
        center: [0, 0.6, 0],
        build({ THREE, scene, camera, renderer, HaloCard3D }) {
            const planet = new THREE.Mesh(
                new THREE.SphereGeometry(1, 48, 48),
                new THREE.MeshStandardMaterial({ color: 0x2e9e6b, roughness: 0.5 })
            );
            scene.add(planet);

            const card = new HaloCard3D(scene, camera, [0, 1.8, 0], {
                renderer,
                title: 'Kepler-442b',
                anchorObject: planet,
                offset: [0, 1.9, 0],
                color: 0x12553a
            });
            return card;
        }
    },
    ChronoLens3D: {
        size: [6, 4.6],
        build({ THREE, scene, camera, renderer, ChronoLens3D }) {
            const knot = new THREE.Mesh(
                new THREE.TorusKnotGeometry(1.2, 0.4, 160, 24),
                new THREE.MeshStandardMaterial({ color: 0x3aa655, roughness: 0.4 })
            );
            knot.position.z = -1;
            scene.add(knot);

            const lens = new ChronoLens3D(scene, camera, [0, 0, 1.5], { renderer, width: 2.4, height: 1.7, fov: 20 });
            return lens;
        }
    },

    Chart3D: {
        size: [6.4, 4.8],
        build({ scene, camera, renderer, Chart3D }) {
            const visitors = values => ({
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
                datasets: [{ label: 'Visitors', data: values, backgroundColor: '#6bb6ff' }]
            });
            const years = { 2025: visitors([42, 59, 51, 78, 90]), 2026: visitors([64, 71, 96, 88, 73]) };

            const chart = new Chart3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 5.4,
                height: 3.8,
                chartType: 'bar',
                data: years[2026]
            });
            chart.years = years; // Later: chart.updateChart(years[2025], 'line')
            return chart;
        }
    },
    NetworkGraph3D: {
        size: [84, 66],
        build({ scene, camera, renderer, NetworkGraph3D }) {
            const nodes = Array.from({ length: 60 }, (_, id) => ({ id }));
            const links = nodes.slice(1).map(({ id }) => ({ source: id, target: Math.floor(id / 3) }));

            const graph = new NetworkGraph3D(scene, camera, [0, 0, 0], {
                renderer,
                nodes,
                links,
                nodeColor: 0x8fb8ff,
                linkColor: 0x4a6bd0,
                nodeSize: 1.4,
                repulsion: 100,
                linkDistance: 22
            });
            return graph;
        },
        update: (graph, time, delta) => graph.update(time, delta)
    },
    HoloMap3D: {
        size: [11, 10],
        from: [0, 0.25, 1],
        build({ scene, camera, renderer, HoloMap3D }) {
            const globe = new HoloMap3D(scene, camera, [0, 0, 0], {
                renderer,
                radius: 4,
                gridColor: 0x00ffff,
                glowColor: 0x0088ff,
                markers: [
                    { lat: 60.17, lon: 24.94, data: { name: 'Helsinki' } },
                    { lat: 40.71, lon: -74.01, data: { name: 'New York' } },
                    { lat: 35.68, lon: 139.65, data: { name: 'Tokyo' } }
                ]
            });
            return globe;
        },
        update: (globe, time) => globe.update(time)
    },
    DataVolume3D: {
        size: [20, 17],
        from: [1, 0.7, 1],
        build({ THREE, scene, camera, renderer, DataVolume3D }) {
            const volume = new DataVolume3D(scene, camera, [0, 0, 0], {
                renderer,
                resolution: 20,
                dimensions: new THREE.Vector3(10, 10, 10),
                threshold: 0.2,
                pointSize: 3,
                colorLow: 0x3355ff,
                colorHigh: 0xff66aa
            });
            return volume;
        }
    },

    FlowFieldController3D: {
        size: [14, 11],
        build({ THREE, scene, camera, renderer, FlowFieldController3D }) {
            const flow = new FlowFieldController3D(scene, camera, [0, 0, 0], {
                renderer,
                particleCount: 5000,
                preset: 'vortex',
                velocityColorRange: [new THREE.Color(0x3399ff), new THREE.Color(0xff66cc)]
            });
            return flow;
        }
    },
    AIChatBot3D: {
        size: [3.4, 3.2],
        build({ scene, camera, renderer, AIChatBot3D }) {
            const bot = new AIChatBot3D(scene, camera, [0, 0, 0], {
                renderer,
                // apiKey: '…',  With a key, bot.sendMessage(question) asks a language model
                initialMessages: [{ role: 'assistant', content: 'Hello! What would you like to know?' }]
            });
            return bot;
        }
    },
    SemanticGhost: {
        size: [6.4, 5.6],
        build({ THREE, scene, camera, renderer, SemanticGhost }) {
            const ghost = new SemanticGhost(camera, scene, renderer);
            ghost.scale.setScalar(1.7);
            scene.add(ghost);

            ghost.exhibits = [
                ['Cube', new THREE.BoxGeometry(1, 1, 1), 0xe5484d, 'Six equal faces.'],
                ['Ball', new THREE.SphereGeometry(0.6, 32, 32), 0x3d6fe0, 'The same from every side.'],
                ['Cone', new THREE.ConeGeometry(0.6, 1.2, 32), 0xf2c230, 'One edge, one tip.']
            ].map(([name, shape, color, text], i) => {
                const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
                mesh.position.set(i * 1.6 - 2, -1.2, 0);
                scene.add(mesh);
                return { name, mesh, text }; // Later: ghost.guideTo(mesh, text)
            });
            return ghost;
        },
        update: (ghost, time, delta) => ghost.update(delta, time)
    },

    Oloid3D: {
        size: [4.4, 3.8],
        build({ scene, camera, renderer, Oloid3D }) {
            const oloid = new Oloid3D(scene, camera, [0, 0, 0], { renderer, color: 0x2bb3a3, materialType: 'glossy' });
            return oloid;
        }
    },
    Sphericon3D: {
        size: [3.6, 3.4],
        build({ scene, camera, renderer, Sphericon3D }) {
            const sphericon = new Sphericon3D(scene, camera, [0, 0, 0], { renderer, color: 0x2f86c5, materialType: 'glossy' });
            return sphericon;
        }
    },
    ReuleauxTriangle3D: {
        size: [3, 3],
        build({ THREE, scene, camera, renderer, ReuleauxTriangle3D }) {
            const triangle = new ReuleauxTriangle3D(scene, camera, [0, 0, 0], {
                renderer,
                color: 0xe2547c,
                radius: 2,
                thickness: 0.3,
                autoRotate: false
            });

            // A square hole, exactly as wide as the triangle
            const half = 2.085 / 2;
            const hole = new THREE.LineLoop(
                new THREE.BufferGeometry().setFromPoints([[-half, -half], [half, -half], [half, half], [-half, half]].map(([x, y]) => new THREE.Vector3(x, y, 0.2))),
                new THREE.LineBasicMaterial({ color: 0x17121f })
            );
            scene.add(hole);
            return triangle;
        }
    },
    Gomboc3D: {
        size: [3.2, 3],
        build({ scene, camera, renderer, Gomboc3D }) {
            const gomboc = new Gomboc3D(scene, camera, [0, 0, 0], { renderer, color: 0xe0a020 });
            return gomboc;
        }
    },
    MeissnerBody3D: {
        size: [4.4, 3.6],
        from: [0, 0.18, 1],
        build({ THREE, scene, camera, renderer, MeissnerBody3D }) {
            const body = new MeissnerBody3D(scene, camera, [0, 0, 0], { renderer, color: 0xd0549b, autoRotate: false });

            // A floor and a board: the body fits between them whichever way it lies
            const wood = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.7 });
            for (const y of [-1.09, 1.09]) {
                const board = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 2), wood);
                board.position.y = y;
                scene.add(board);
            }
            return body;
        }
    }
};
