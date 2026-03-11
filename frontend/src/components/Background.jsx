import { useEffect, useRef } from 'react';

/**
 * Animated particle constellation background.
 * Fixed, full-screen canvas behind everything.
 * pointer-events: none — never blocks any UI interaction.
 */
const Background = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationId;
        let particles = [];

        // Sizing
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Particle config
        const PARTICLE_COUNT = 55;
        const MAX_LINK_DIST = 160;
        const COLORS = ['#818cf8', '#a78bfa', '#fb7185', '#6366f1'];

        class Particle {
            constructor() { this.reset(true); }

            reset(initial = false) {
                this.x = Math.random() * canvas.width;
                this.y = initial ? Math.random() * canvas.height : canvas.height + 10;
                this.vx = (Math.random() - 0.5) * 0.35;
                this.vy = -(Math.random() * 0.45 + 0.15);
                this.r = Math.random() * 1.8 + 0.8;
                this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
                this.opacity = Math.random() * 0.55 + 0.2;
                this.life = 0;
                this.maxLife = Math.random() * 400 + 300;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.life++;
                // Fade in for first 60 frames
                const fadeIn = Math.min(1, this.life / 60);
                // Fade out for last 60 frames
                const fadeOut = Math.min(1, (this.maxLife - this.life) / 60);
                this.alpha = this.opacity * fadeIn * fadeOut;
                if (this.life >= this.maxLife) this.reset();
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 8;
                ctx.shadowColor = this.color;
                ctx.fill();
                ctx.restore();
            }
        }

        // Init particles
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }

        // Draw connecting lines between nearby particles
        const drawLinks = () => {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const a = particles[i];
                    const b = particles[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < MAX_LINK_DIST) {
                        const lineOpacity = (1 - dist / MAX_LINK_DIST) * 0.12 * Math.min(a.alpha, b.alpha) / 0.5;
                        ctx.save();
                        ctx.globalAlpha = lineOpacity;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = '#818cf8';
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                        ctx.restore();
                    }
                }
            }
        };

        // Animation loop
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            drawLinks();
            animationId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none',
                opacity: 0.85,
            }}
            aria-hidden="true"
        />
    );
};

export default Background;
