import { BaseControl3D } from '../core/BaseControl3D.js';
import * as THREE from 'three';

/**
 * Oloid3D - A 3D geometric sculpture component
 * 
 * The oloid is a geometric object discovered by Paul Schatz in 1929.
 * It is the convex hull of two congruent circles in perpendicular planes,
 * where each circle's center lies on the circumference of the other.
 * 
 * @extends BaseControl3D
 */
export class Oloid3D extends BaseControl3D {
    constructor(scene, camera, position = [0, 0, 0], config = {}) {
        super(scene, camera, position, {
            ...config,
            radius: config.radius || 1.0,
            segments: config.segments || 64,
            color: config.color || 0x4ecdc4,
            materialType: config.materialType || 'metal',
            autoRotate: config.autoRotate !== false,
            rotationSpeed: config.rotationSpeed || 0.005,
            wireframe: config.wireframe || false,
            onClick: config.onClick || null
        });

        // Oloid-specific properties
        this.radius = this.get('radius');
        this.segments = this.get('segments');
        this.autoRotate = this.get('autoRotate');
        this.rotationSpeed = this.get('rotationSpeed');
        this.wireframe = this.get('wireframe');

        // Animation state
        this.rotationAngle = 0;
        this.currentScale = 1.0;
        this.scaleVelocity = 0;

        this.create();
    }

    create() {
        // Clear existing group children
        while (this.group.children.length > 0) {
            const child = this.group.children[0];
            this.group.remove(child);
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(m => m.dispose());
                } else {
                    child.material.dispose();
                }
            }
        }

        // Create the oloid geometry
        const geometry = this.createOloidGeometry();

        // Create material based on type
        const material = this.createMaterial();

        // Create mesh
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.mesh.userData.isInteractive = true;
        this.mesh.userData.control = this;

        this.group.add(this.mesh);

        // Create wireframe if enabled
        if (this.wireframe) {
            this.createWireframe(geometry);
        }

        // Create glow effect
        this.createGlow();
    }

    /**
     * The surface between two circles of the same size that stand at right angles, each through the
     * centre of the other. Straight lines join them: from angle t of the first circle to the point of the
     * second one where the same plane touches both.
     *
     * @returns {THREE.BufferGeometry}
     */
    createOloidGeometry() {
        const { radius, segments } = this;
        const positions = [];
        const normals = [];
        const uvs = [];
        const indices = [];

        const line = (t, side) => {
            const cos = Math.cos(t);
            return [
                new THREE.Vector3(Math.sin(t), -0.5 - cos, 0),
                new THREE.Vector3(0, 0.5 - cos / (1 + cos), side * Math.sqrt(Math.max(0, 1 + 2 * cos)) / (1 + cos))
            ];
        };

        for (const side of [1, -1]) {
            const first = positions.length / 3;
            for (let i = 0; i <= segments; i++) {
                // Denser towards the ends, where the surface bends the most
                const t = Math.PI * 2 / 3 * Math.sin((i / segments - 0.5) * Math.PI);
                const [start, end] = line(t, side);
                const [from, to] = line(t * 0.99999, side); // The very ends have no normal of their own
                const normal = new THREE.Vector3(Math.cos(t), Math.sin(t), 0).cross(to.sub(from)).multiplyScalar(side).normalize();
                for (const point of [start, end]) {
                    positions.push(...point.multiplyScalar(radius).toArray());
                    normals.push(...normal.toArray());
                }
                uvs.push(i / segments, 0, i / segments, 1);
            }
            for (let i = first; i < first + segments * 2; i += 2) {
                if (side === 1) indices.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
                else indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
            }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setIndex(indices);
        return geometry;
    }

    /**
     * Creates material based on materialType configuration
     * @returns {THREE.Material}
     */
    createMaterial() {
        const color = this.get('color');
        const materialType = this.get('materialType');

        switch (materialType) {
            case 'glass':
                return new THREE.MeshPhysicalMaterial({
                    color: color,
                    metalness: 0.0,
                    roughness: 0.1,
                    transparent: true,
                    opacity: 0.6,
                    transmission: 0.9,
                    thickness: 0.5,
                    clearcoat: 1.0,
                    clearcoatRoughness: 0.1
                });

            case 'metal':
                return new THREE.MeshStandardMaterial({
                    color: color,
                    metalness: 0.9,
                    roughness: 0.2,
                    emissive: color,
                    emissiveIntensity: 0.2
                });

            case 'neon':
                return new THREE.MeshStandardMaterial({
                    color: color,
                    metalness: 0.3,
                    roughness: 0.4,
                    emissive: color,
                    emissiveIntensity: 0.8,
                    transparent: true,
                    opacity: 0.9
                });

            case 'standard':
            default:
                return new THREE.MeshStandardMaterial({
                    color: color,
                    metalness: 0.5,
                    roughness: 0.5
                });
        }
    }

    /**
     * Creates wireframe overlay
     * @param {THREE.BufferGeometry} geometry
     */
    createWireframe(geometry) {
        if (this.wireframeMesh) {
            this.group.remove(this.wireframeMesh);
            this.wireframeMesh.geometry.dispose();
            this.wireframeMesh.material.dispose();
        }

        const wireframeGeo = new THREE.WireframeGeometry(geometry);
        const wireframeMat = new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.3,
            linewidth: 1
        });

        this.wireframeMesh = new THREE.LineSegments(wireframeGeo, wireframeMat);
        this.group.add(this.wireframeMesh);
    }

    /**
     * Creates subtle glow effect
     */
    createGlow() {
        const glowGeometry = this.createOloidGeometry();
        glowGeometry.scale(1.05, 1.05, 1.05);

        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.get('color'),
            transparent: true,
            opacity: 0.15,
            side: THREE.BackSide
        });

        this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        this.glowMesh.visible = false;
        this.group.add(this.glowMesh);
    }

    /**
     * Toggle wireframe visibility
     */
    toggleWireframe() {
        this.wireframe = !this.wireframe;
        this.set('wireframe', this.wireframe);

        if (this.wireframe && !this.wireframeMesh) {
            this.createWireframe(this.mesh.geometry);
        } else if (this.wireframeMesh) {
            this.wireframeMesh.visible = this.wireframe;
        }
    }

    /**
     * Handle click interaction
     */
    handleClick(intersect) {
        super.handleClick(intersect);

        // Toggle wireframe on click
        this.toggleWireframe();
    }

    /**
     * Handle hover state changes
     */
    onHoverChange(isHovered) {
        super.onHoverChange(isHovered);

        // Show glow on hover
        if (this.glowMesh) {
            this.glowMesh.visible = isHovered;
        }

        // Scale animation
        this.scaleVelocity = isHovered ? 0.05 : -0.05;
    }

    /**
     * Animation update loop
     */
    update() {
        // Auto-rotation
        if (this.autoRotate) {
            this.rotationAngle += this.rotationSpeed;
            this.group.rotation.x = Math.sin(this.rotationAngle) * 0.3;
            this.group.rotation.y = this.rotationAngle;
            this.group.rotation.z = Math.cos(this.rotationAngle * 0.7) * 0.2;
        }

        // Scale animation (spring physics)
        const targetScale = this.isHovered ? 1.1 : 1.0;
        const scaleDiff = targetScale - this.currentScale;
        this.scaleVelocity += scaleDiff * 0.1;
        this.scaleVelocity *= 0.8;
        this.currentScale += this.scaleVelocity;

        this.group.scale.setScalar(this.currentScale);

        // Call parent update
        super.update();
    }

    /**
     * Handle state changes
     */
    onStateChange(key, value, oldValue) {
        const criticalKeys = ['radius', 'segments', 'color', 'materialType', 'wireframe'];
        if (criticalKeys.includes(key)) {
            this.create();
        }

        if (key === 'autoRotate') {
            this.autoRotate = value;
        }

        if (key === 'rotationSpeed') {
            this.rotationSpeed = value;
        }

        super.onStateChange(key, value, oldValue);
    }

    /**
     * Get 2D UI content for this control
     */
    get2DContent() {
        const container = super.get2DContent();

        const info = document.createElement('div');
        info.style.cssText = `
            margin-top: 20px;
            padding: 20px;
            background: rgba(0,0,0,0.3);
            border-radius: 12px;
            font-size: 0.9em;
            line-height: 1.6;
        `;

        info.innerHTML = `
            <h3 style="margin: 0 0 10px 0; color: #4ecdc4;">🌀 The Oloid</h3>
            <p style="margin: 5px 0;">A geometric object discovered by Paul Schatz in 1929.</p>
            <p style="margin: 5px 0; font-size: 0.85em; opacity: 0.8;">
                Formed by the convex hull of two perpendicular circles,
                where each circle's center lies on the other's circumference.
            </p>
            <hr style="border: none; border-top: 1px solid rgba(255,255,255,0.2); margin: 15px 0;">
            <p style="margin: 5px 0; font-weight: bold;">💡 Click to toggle wireframe</p>
            <p style="margin: 5px 0; font-weight: bold;">🎯 Hover for glow effect</p>
        `;

        container.appendChild(info);

        return container;
    }
}
