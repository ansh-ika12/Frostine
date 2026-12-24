import * as THREE from 'three';

export class ChristmasWriting {
    constructor() {
        this.scene = new THREE.Scene();

        this.camera = new THREE.OrthographicCamera(
            -window.innerWidth / 2,
            window.innerWidth / 2,
            window.innerHeight / 2,
            -window.innerHeight / 2,
            0.1,
            1000
        );

        this.camera.position.z = 100;

        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.renderer.domElement.style.position = 'fixed';
        this.renderer.domElement.style.top = '0';
        this.renderer.domElement.style.left = '0';
        this.renderer.domElement.style.width = '100%';
        this.renderer.domElement.style.height = '100%';
        this.renderer.domElement.style.pointerEvents = 'none';
        this.renderer.domElement.style.zIndex = '20';

        document.body.appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();

        this.textMesh = null;
        this.sparkles = [];

        this.progress = 0;
        this.active = false;
        this.completed = false;

        this.sparkleTimer = 0;

        this.createText();
        this.animate();

        window.addEventListener('resize', () => this.resize());
    }

    createText() {
        const canvas = document.createElement('canvas');

        canvas.width = 1600;
        canvas.height = 350;

        this.context = canvas.getContext('2d');
        this.canvas = canvas;

        const texture = new THREE.CanvasTexture(canvas);

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        });

        const geometry = new THREE.PlaneGeometry(850, 190);

        this.textMesh = new THREE.Mesh(geometry, material);

        this.textMesh.position.set(0, 0, 0);

        this.scene.add(this.textMesh);
    }

    trigger() {
        if (this.active) return;

        this.active = true;
        this.completed = false;
        this.progress = 0;
        this.sparkleTimer = 0;

        this.sparkles.forEach(sparkle => {
            this.scene.remove(sparkle.mesh);
            sparkle.mesh.children.forEach(child => {
                child.geometry.dispose();
                child.material.dispose();
            });
        });

        this.sparkles = [];
    }

    hide() {
        this.active = false;
        this.completed = false;
        this.progress = 0;

        this.sparkles.forEach(sparkle => {
            this.scene.remove(sparkle.mesh);
            sparkle.mesh.children.forEach(child => {
                child.geometry.dispose();
                child.material.dispose();
            });
        });

        this.sparkles = [];
        this.drawText();
    }

    drawText() {
        const ctx = this.context;

        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        ctx.save();

        ctx.font = 'bold 125px Georgia';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const text = 'Merry Christmas';

        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // Curved opening wipe
        const revealWidth = this.progress * this.canvas.width;

        ctx.beginPath();

        ctx.moveTo(0, 0);
        ctx.lineTo(revealWidth, 0);

        ctx.quadraticCurveTo(
            revealWidth + 100,
            this.canvas.height / 2,
            revealWidth,
            this.canvas.height
        );

        ctx.lineTo(0, this.canvas.height);

        ctx.closePath();
        ctx.clip();

        // Red Christmas text
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 30;

        ctx.fillStyle = '#ff2020';
        ctx.fillText(text, centerX, centerY);

        // Bright red highlight
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ff7777';

        ctx.fillText(text, centerX, centerY);

        ctx.restore();

        this.textMesh.material.map.needsUpdate = true;
    }

    // Create a four-point glowing star
    createSparkle(x, y) {
        if (this.sparkles.length >= 110) return;

        const group = new THREE.Group();

        const color = Math.random() > 0.45
            ? 0xffd700
            : 0xffffff;

        const material = new THREE.LineBasicMaterial({
            color,
            transparent: true,
            opacity: 1
        });

        const size = Math.random() * 5 + 4;

        const vertices = [
            0, size, 0,
            0, -size, 0,

            -size, 0, 0,
            size, 0, 0,

            -size * 0.55, size * 0.55, 0,
            size * 0.55, -size * 0.55, 0,

            size * 0.55, size * 0.55, 0,
            -size * 0.55, -size * 0.55, 0
        ];

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(vertices, 3)
        );

        const star = new THREE.LineSegments(geometry, material);

        group.add(star);

        group.position.set(x, y, 5);

        this.scene.add(group);

        this.sparkles.push({
            mesh: group,
            life: 1,
            age: 0,
            duration: Math.random() * 1.5 + 1,
            speed: Math.random() * 12 + 5,
            drift: (Math.random() - 0.5) * 15,
            rotationSpeed: (Math.random() - 0.5) * 2,
            baseScale: Math.random() * 0.7 + 0.7
        });
    }

    // Sparkles following the curved text reveal
    createRevealSparkles() {
        const x = -425 + this.progress * 850;

        for (let i = 0; i < 3; i++) {
            const y = (Math.random() - 0.5) * 150;

            this.createSparkle(
                x + (Math.random() - 0.5) * 35,
                y
            );
        }
    }

    // Scatter sparkles around the entire message
    createSurroundingSparkles() {
        const side = Math.floor(Math.random() * 4);

        let x;
        let y;

        if (side === 0) {
            // Above text
            x = (Math.random() - 0.5) * 1000;
            y = 110 + Math.random() * 65;
        } else if (side === 1) {
            // Below text
            x = (Math.random() - 0.5) * 1000;
            y = -110 - Math.random() * 65;
        } else if (side === 2) {
            // Left side
            x = -440 - Math.random() * 80;
            y = (Math.random() - 0.5) * 260;
        } else {
            // Right side
            x = 440 + Math.random() * 80;
            y = (Math.random() - 0.5) * 260;
        }

        this.createSparkle(x, y);
    }

    // A few small sparkles near the letters
    createInnerSparkles() {
        const x = (Math.random() - 0.5) * 760;
        const y = (Math.random() - 0.5) * 115;

        this.createSparkle(x, y);
    }

    updateSparkles(delta) {
        for (let i = this.sparkles.length - 1; i >= 0; i--) {
            const sparkle = this.sparkles[i];

            sparkle.age += delta;

            sparkle.life = Math.max(
                0,
                1 - sparkle.age / sparkle.duration
            );

            sparkle.mesh.position.y += sparkle.speed * delta;
            sparkle.mesh.position.x += sparkle.drift * delta;

            sparkle.mesh.rotation.z += sparkle.rotationSpeed * delta;

            // Twinkling effect
            const twinkle = 0.5 + Math.sin(sparkle.age * 12) * 0.5;

            sparkle.mesh.scale.setScalar(
                sparkle.baseScale * (0.6 + twinkle * 0.5)
            );

            sparkle.mesh.children.forEach(child => {
                child.material.opacity = sparkle.life * twinkle;
            });

            if (sparkle.life <= 0) {
                this.scene.remove(sparkle.mesh);

                sparkle.mesh.children.forEach(child => {
                    child.geometry.dispose();
                    child.material.dispose();
                });

                this.sparkles.splice(i, 1);
            }
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = Math.min(this.clock.getDelta(), 0.05);

        if (this.active && !this.completed) {
            this.progress += delta * 0.35;

            if (this.progress >= 1) {
                this.progress = 1;
                this.completed = true;
            }

            this.drawText();
            this.createRevealSparkles();
        }

        if (this.active) {
            this.sparkleTimer += delta;

            // Sparkles around the message
            if (this.sparkleTimer > 0.10) {
                this.createSurroundingSparkles();
                this.sparkleTimer = 0;
            }

            // Smaller sparkles around the letters
            if (Math.random() < 0.12) {
                this.createInnerSparkles();
            }
        }

        this.updateSparkles(delta);

        this.renderer.render(this.scene, this.camera);
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.camera.left = -width / 2;
        this.camera.right = width / 2;
        this.camera.top = height / 2;
        this.camera.bottom = -height / 2;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    }
}