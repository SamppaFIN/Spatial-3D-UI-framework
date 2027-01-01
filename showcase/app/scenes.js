// The live scene of each component. The item page shows the same function as example code,
// so these read like code you would write yourself. `size` is the space the camera leaves for the
// scene, `from` the direction it looks from.

export const scenes = {
    Button3D: {
        size: [5.6, 3],
        build({ scene, camera, renderer, Button3D }) {
            const button = new Button3D(scene, camera, [0, 0, 0], {
                renderer,
                label: 'Press me',
                showMeshLabel: true,
                width: 3.2,
                height: 1.1,
                onClick: () => button.set('label', 'Thank you')
            });
            return button;
        }
    },
    Slider3D: {
        size: [6.4, 2.6],
        build({ scene, camera, renderer, Slider3D }) {
            const slider = new Slider3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 5,
                min: 0,
                max: 100,
                value: 60,
                fillColor: 0x4a5de0,
                trackMaterialType: 'standard',
                onChange: (slider, value) => console.log(value)
            });
            return slider;
        }
    },
    Toggle3D: {
        size: [3.6, 2],
        build({ scene, camera, renderer, Toggle3D }) {
            const toggle = new Toggle3D(scene, camera, [0, 0, 0], {
                renderer,
                isOn: true,
                onColor: 0x1f9d94,
                offColor: 0x6b6472,
                onClick: toggle => console.log(toggle.isOn)
            });
            return toggle;
        }
    },
    TextInput3D: {
        size: [4.4, 1.8],
        build({ scene, camera, renderer, TextInput3D }) {
            const input = new TextInput3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 3.6,
                height: 0.8,
                placeholder: 'Click and type',
                maxLength: 24,
                onSubmit: (input, value) => console.log(value)
            });
            return input;
        }
    },
    RadialMenu3D: {
        size: [5.2, 4.8],
        from: [0, -0.35, 1],
        build({ scene, camera, renderer, RadialMenu3D }) {
            const menu = new RadialMenu3D(scene, camera, [0, 0, 0], {
                renderer,
                radius: 2,
                innerRadius: 0.8,
                sectorColor: 0x2b2137,
                items: [
                    { label: 'Draw', color: 0xff6b8a, action: () => console.log('Draw') },
                    { label: 'Erase', color: 0xffb347, action: () => console.log('Erase') },
                    { label: 'Move', color: 0x4ecdc4, action: () => console.log('Move') },
                    { label: 'Colour', color: 0x6b8cff, action: () => console.log('Colour') },
                    { label: 'Undo', color: 0xb58cff, action: () => console.log('Undo') }
                ]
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
                onVolumeChange: volume => console.log('volume', volume),
                onTimeChange: time => console.log('time', time)
            });
            return sculpture;
        }
    },
    GestureLoom3D: {
        size: [7, 5],
        build({ scene, camera, renderer, GestureLoom3D }) {
            const loom = new GestureLoom3D(scene, camera, [0, 0, 0], {
                renderer,
                nodeColor: 0x12a37f,
                lineColor: 0x17121f,
                nodeSize: 0.28
            });
            const nodes = [[-2.6, 1, 0], [-0.9, -1.2, 0.4], [0.6, 1.3, -0.3], [2.4, -0.4, 0.2], [0.9, -0.2, 0.8]]
                .map(position => loom.addNode(position));
            loom.createConnection(nodes[0], nodes[1]);
            loom.createConnection(nodes[1], nodes[2]);
            return loom;
        }
    },
    IKManipulator3D: {
        size: [5, 4.8],
        center: [0.7, 1.5, 0],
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

            const arm = new IKManipulator3D(scene, camera, [0, 0, 0], {
                renderer,
                bones,
                endEffectors: [{ bone: bones[3], chainLength: 3 }],
                solver: 'CCD',
                handleRadius: 0.36
            });
            return arm;
        }
    },
    EchoInteraction3D: {
        size: [14, 8],
        from: [0, 0.3, 1],
        build({ THREE, scene, camera, EchoInteraction3D }) {
            const echo = new EchoInteraction3D(scene, camera, {
                pulseSpeed: 3,
                maxRadius: 9,
                glowColor: new THREE.Color(0x00ffff)
            });
            const shapes = [new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.SphereGeometry(0.9, 32, 32), new THREE.ConeGeometry(0.9, 1.8, 32), new THREE.TorusGeometry(0.8, 0.3, 16, 48), new THREE.OctahedronGeometry(1.1)];
            shapes.forEach((shape, i) => {
                const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: 0x5b7bb5 }));
                mesh.position.set((i - 2) * 2.7, Math.sin(i * 2) * 1.2, -i % 2);
                scene.add(mesh);
                echo.registerObject(mesh, { name: `Object ${i + 1}` });
            });
            echo.triggerPulse(new THREE.Vector3(0, 0, 0));
            return echo;
        },
        update(echo) { // Keeps the stage alive between clicks
            echo.update();
            if (!echo.isPulsing) echo.triggerPulse(echo.pulseCenter.clone());
        }
    },
    HapticHorizon3D: {
        size: [12, 6],
        build({ scene, camera, renderer, HapticHorizon3D }) {
            const horizon = new HapticHorizon3D(scene, camera, [0, 0, 0], {
                renderer,
                lineLength: 11,
                segments: 150,
                baseThickness: 0.05,
                maxThickness: 0.5,
                activationDistance: 5,
                audioEnabled: false
            });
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
                onClose: () => setTimeout(() => modal.open(), 1500)
            });
            modal.open();
            return modal;
        }
    },
    Accordion3D: {
        size: [6.4, 5.6],
        build({ scene, camera, renderer, Accordion3D }) {
            const accordion = new Accordion3D(scene, camera, [0, 1.4, 0], {
                renderer,
                width: 5,
                items: [
                    { title: 'What is it?', content: 'A list of sections that **fold** open.' },
                    { title: 'How do I open one?', content: 'Click its title.' },
                    { title: 'Can several be open?', content: 'Yes.' }
                ],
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
                title: 'Physics',
                description: 'Move the pointer',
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
                onTraverse: () => console.log('Welcome to the other side')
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

    TextDisplay3D: {
        size: [5, 4],
        build({ scene, camera, renderer, TextDisplay3D }) {
            const display = new TextDisplay3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 4,
                height: 3,
                content: '# Hello\n\nThis is **spatial text**.\n\n- Markdown\n- Lists\n- `code`'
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
                title: 'Robot',
                description: 'Point at the card',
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
            const chart = new Chart3D(scene, camera, [0, 0, 0], {
                renderer,
                width: 5.4,
                height: 3.8,
                chartType: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
                    datasets: [{ label: 'Visitors', data: [42, 59, 51, 78, 90], backgroundColor: '#6bb6ff' }]
                }
            });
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
                resolution: 32,
                dimensions: new THREE.Vector3(10, 10, 10),
                threshold: 0.2,
                pointSize: 5,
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
        size: [2.6, 2.4],
        build({ scene, camera, renderer, ReuleauxTriangle3D }) {
            const triangle = new ReuleauxTriangle3D(scene, camera, [0, 0, 0], { renderer, color: 0xe2547c, thickness: 0.4 });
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
        size: [3.2, 3],
        build({ scene, camera, renderer, MeissnerBody3D }) {
            const body = new MeissnerBody3D(scene, camera, [0, 0, 0], { renderer, color: 0xd0549b });
            return body;
        }
    }
};
