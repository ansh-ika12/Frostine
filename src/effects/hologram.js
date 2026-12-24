import * as THREE from 'three';
import { ChristmasWriting } from './christmasWriting.js';

export class Hologram {

    constructor() {

        this.scene = new THREE.Scene();

        this.camera = new THREE.OrthographicCamera(
            -window.innerWidth / 2,
            window.innerWidth / 2,
            window.innerHeight / 2,
            -window.innerHeight / 2,
            1,
            2000
        );

        this.camera.position.z = 500;

        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        this.renderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, 2)
        );

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        Object.assign(this.renderer.domElement.style, {
            position: 'fixed',
            inset: '0',
            width: '100%',
            height: '100%',
            zIndex: '10',
            pointerEvents: 'none'
        });

        document.body.appendChild(this.renderer.domElement);

        this.particles = [];
        this.snowflakes = [];
        this.snowflake = null;
        this.message = null;
        this.christmasWriting = new ChristmasWriting();

        this.snowfallActive = false;

        this.clock = new THREE.Clock();

        window.addEventListener('resize', () => this.resize());

        this.animate();
    }

    // CRYSTAL LINE

    createCrystalLine(points, radius, color, opacity = 1) {

        const curve = new THREE.CatmullRomCurve3(points);

        const geometry = new THREE.TubeGeometry(
            curve,
            20,
            radius,
            8,
            false
        );

        const material = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending
        });

        return new THREE.Mesh(geometry, material);
    }

    // LARGE SNOWFLAKE DESIGN

    createSnowflakeShape() {

        const group = new THREE.Group();

        const length = 175;

        for (let i = 0; i < 6; i++) {

            const angle = i * Math.PI / 3;

            const dx = Math.cos(angle);
            const dy = Math.sin(angle);

            const start = new THREE.Vector3(0, 0, 0);

            const end = new THREE.Vector3(
                dx * length,
                dy * length,
                0
            );

            group.add(
                this.createCrystalLine(
                    [start, end], 7, 0x00bfff, 0.25
                )
            );

            group.add(
                this.createCrystalLine(
                    [start, end], 3.2, 0x42f5ff, 1
                )
            );

            group.add(
                this.createCrystalLine(
                    [start, end], 1.1, 0xffffff, 1
                )
            );

            for (const side of [-1, 1]) {

                const bx = dx * length * 0.55;
                const by = dy * length * 0.55;

                const branchAngle =
                    angle + side * Math.PI / 3;

                const branchLength = 72;

                const p1 = new THREE.Vector3(bx, by, 0);

                const p2 = new THREE.Vector3(
                    bx + Math.cos(branchAngle) * branchLength,
                    by + Math.sin(branchAngle) * branchLength,
                    0
                );

                group.add(
                    this.createCrystalLine(
                        [p1, p2], 4.5, 0x00cfff, 0.3
                    )
                );

                group.add(
                    this.createCrystalLine(
                        [p1, p2], 2.4, 0xffffff, 1
                    )
                );

            }

        }

        const core = new THREE.Mesh(
            new THREE.CircleGeometry(12, 32),
            new THREE.MeshBasicMaterial({
                color: 0xffffff
            })
        );

        group.add(core);

        const ring = new THREE.Mesh(
            new THREE.RingGeometry(15, 20, 48),
            new THREE.MeshBasicMaterial({
                color: 0x00eaff
            })
        );

        group.add(ring);

        return group;
    }

    // CREATE MAIN SNOWFLAKE

    createSnowflake(x, y) {

        if (this.snowflake) return;

        const group = this.createSnowflakeShape();

        group.position.set(x, y, 50);
        group.scale.setScalar(0.01);

        group.userData.targetScale = 1;

        this.scene.add(group);

        this.snowflake = group;
    }

    // PARTICLES

    createParticle(x, y, color = 0x75faff) {

        if (this.particles.length >= 800) return;

        const particle = new THREE.Mesh(
            new THREE.CircleGeometry(
                Math.random() * 4 + 2,
                12
            ),
            new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity: 1,
                blending: THREE.AdditiveBlending
            })
        );

        particle.position.set(x, y, 80);

        particle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 7,
            0
        );

        particle.userData.life = 1.5;

        this.scene.add(particle);

        this.particles.push(particle);
    }

    // DESTROY MAIN SNOWFLAKE

    shatter() {

        if (!this.snowflake) return;

        const x = this.snowflake.position.x;
        const y = this.snowflake.position.y;

        for (let i = 0; i < 220; i++) {

            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * 120;

            this.createParticle(
                x + Math.cos(angle) * radius,
                y + Math.sin(angle) * radius
            );

        }

        this.scene.remove(this.snowflake);

        this.snowflake.traverse(object => {

            if (object.geometry) object.geometry.dispose();

            if (object.material) object.material.dispose();

        });

        this.snowflake = null;
    }

    // MERRY CHRISTMAS

    showChristmasMessage() {
        this.christmasWriting.trigger();
        this.message = true;
    }

    // REMOVE MESSAGE

    removeChristmasMessage() {
        if (!this.message) return;

        this.christmasWriting.hide();
        this.message = null;
    }

    // LIGHTWEIGHT SMALL SNOWFLAKE FOR SNOWFALL

    createFallingSnowflake() {

        const group = new THREE.Group();

        const vertices = [];

        for (let i = 0; i < 6; i++) {

            const angle = i * Math.PI / 3;

            const dx = Math.cos(angle);
            const dy = Math.sin(angle);

            const length = 12;

            // Main arm

            vertices.push(
                0, 0, 0,
                dx * length, dy * length, 0
            );

            // Small branches

            const bx = dx * length * 0.55;
            const by = dy * length * 0.55;

            for (const side of [-1, 1]) {

                const branchAngle =
                    angle + side * Math.PI / 3;

                vertices.push(
                    bx,
                    by,
                    0,
                    bx + Math.cos(branchAngle) * 5,
                    by + Math.sin(branchAngle) * 5,
                    0
                );

            }

        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(vertices, 3)
        );

        const material = new THREE.LineBasicMaterial({
            color: 0xc8faff,
            transparent: true,
            opacity: Math.random() * 0.5 + 0.5
        });

        const flake = new THREE.LineSegments(
            geometry,
            material
        );

        const scale = Math.random() * 1.5 + 0.5;

        flake.scale.setScalar(scale);

        flake.position.set(
            (Math.random() - 0.5) * window.innerWidth,
            (Math.random() - 0.5) * window.innerHeight,
            30
        );

        flake.userData.speed = Math.random() * 2 + 0.7;

        flake.userData.drift = (Math.random() - 0.5) * 0.8;

        flake.userData.rotationSpeed =
            (Math.random() - 0.5) * 0.04;

        return flake;
    }

    // START FULL SCREEN SNOWFALL

    startSnowfall() {

        if (this.snowfallActive) return;

        this.snowfallActive = true;

        for (let i = 0; i < 220; i++) {

            const flake = this.createFallingSnowflake();

            this.scene.add(flake);

            this.snowflakes.push(flake);
        }
    }

    // STOP SNOWFALL

    stopSnowfall() {

        if (!this.snowfallActive) return;

        this.snowfallActive = false;

        this.snowflakes.forEach(flake => {

            this.scene.remove(flake);

            flake.geometry.dispose();
            flake.material.dispose();

        });

        this.snowflakes = [];
    }

    // GESTURE CONTROL

    update(data) {

        if (!data || !data.detected || !data.landmarks) {

            this.stopSnowfall();

            return;
        }

        const hand = data.landmarks;

        const palm = hand[9];

        const x = (0.5 - palm.x) * window.innerWidth;
        const y = (palm.y - 0.5) * window.innerHeight;

        // PINCH = FULL SCREEN SNOWFALL

        if (data.gesture === 'PINCH') {

            this.startSnowfall();

        }

        else {

            this.stopSnowfall();

        }

        // OPEN PALM = LARGE SNOWFLAKE

        if (data.gesture === 'OPEN_PALM') {

            if (!this.snowflake) {
                this.createSnowflake(x, y);
            }

        }

        // FIST = DESTROY SNOWFLAKE

        else if (data.gesture === 'FIST') {

            this.shatter();

        }

        // INDEX = MERRY CHRISTMAS

        else if (data.gesture === 'INDEX') {

            this.showChristmasMessage();

        }

    }

    // ANIMATION

    animate = () => {

        requestAnimationFrame(this.animate);

        const delta = this.clock.getDelta();

        // MAIN SNOWFLAKE

        if (this.snowflake) {

            const current = this.snowflake.scale.x;

            const target = this.snowflake.userData.targetScale;

            this.snowflake.scale.setScalar(
                THREE.MathUtils.lerp(current, target, 0.06)
            );

            this.snowflake.rotation.z += delta * 0.12;
        }

        // FALLING SNOWFLAKES

        if (this.snowfallActive) {

            this.snowflakes.forEach(flake => {

                flake.position.y -=
                    flake.userData.speed * delta * 60;

                flake.position.x +=
                    flake.userData.drift * delta * 60;

                flake.rotation.z +=
                    flake.userData.rotationSpeed * delta * 60;

                if (flake.position.y < -window.innerHeight / 2 - 30) {

                    flake.position.y = window.innerHeight / 2 + 30;

                    flake.position.x =
                        (Math.random() - 0.5) * window.innerWidth;
                }

            });

        }

        // PARTICLES

        for (let i = this.particles.length - 1; i >= 0; i--) {

            const p = this.particles[i];

            p.position.addScaledVector(
                p.userData.velocity,
                delta * 60
            );

            p.userData.life -= delta;

            p.material.opacity = Math.max(
                0,
                p.userData.life / 1.5
            );

            if (p.userData.life <= 0) {

                this.scene.remove(p);

                p.geometry.dispose();
                p.material.dispose();

                this.particles.splice(i, 1);
            }
        }

        this.renderer.render(
            this.scene,
            this.camera
        );
    };

    // RESPONSIVE

    resize() {

        this.camera.left = -window.innerWidth / 2;
        this.camera.right = window.innerWidth / 2;
        this.camera.top = window.innerHeight / 2;
        this.camera.bottom = -window.innerHeight / 2;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

    }

}