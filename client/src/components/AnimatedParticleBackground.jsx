import React, { useEffect, useRef } from 'react';

const COLORS = ['#4f46e5', '#6366f1', '#7c3aed', '#a855f7', '#d946ef', '#ec4899', '#ef4444', '#f97316'];

function createParticle(index, count) {
  const seed = (index * 0.618033988749895) % 1;
  const band = index % 10;
  const angle = seed * Math.PI * 2;
  const radius = 0.22 + ((index * 0.754877666) % 1) * 0.74;

  return {
    angle,
    radius,
    orbit: 0.72 + ((index * 0.414213562) % 1) * 0.65,
    phase: seed * Math.PI * 2,
    speed: (0.06 + ((index * 0.137503523) % 1) * 0.11) * (index % 2 ? 1 : -1),
    wave: 0.015 + ((index * 0.271828182) % 1) * 0.035,
    band,
    size: 0.65 + ((index * 0.314159265) % 1) * 1.15,
    alpha: 0.28 + ((index * 0.577215664) % 1) * 0.48,
    color: COLORS[index % COLORS.length],
    depth: 0.75 + ((index * 0.193939) % 1) * 0.5,
    count,
  };
}

export default function AnimatedParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return undefined;

    let animationFrame;
    let width = 0;
    let height = 0;
    let particles = [];
    let reducedMotion = false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const area = width * height;
      const count = Math.min(2400, Math.max(560, Math.floor(area / (width < 640 ? 720 : 470))));
      particles = Array.from({ length: count }, (_, index) => createParticle(index, count));
      if (reducedMotion) draw();
    };

    const draw = (timestamp = 0) => {
      if (!width || !height) return;
      const time = timestamp * 0.001;
      const centerX = width * 0.52;
      const centerY = height * 0.47;
      const scale = Math.min(width, height);

      context.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        const rotation = particle.angle + time * particle.speed * 0.12;
        const orbit = particle.radius * scale * 0.74;
        const ellipseX = Math.cos(rotation) * orbit * (1.25 + particle.depth * 0.3);
        const ellipseY = Math.sin(rotation) * orbit * (0.48 + particle.depth * 0.24);
        const flow = Math.sin(rotation * (1.8 + particle.band * 0.06) + particle.phase + time * particle.speed) * scale * particle.wave;

        let x = centerX + ellipseX;
        let y = centerY + ellipseY + flow;

        if (particle.band >= 7) {
          const stream = (particle.radius - 0.5) * scale * 0.72;
          x = centerX + Math.cos(rotation * 0.72 + particle.phase) * stream * 1.6;
          y = centerY + Math.sin(rotation * 0.72 + particle.phase) * stream * 0.76 + flow * 1.8;
        }

        if (x < -4 || x > width + 4 || y < -4 || y > height + 4) return;

        const distanceFromCenter = Math.hypot((x - centerX) / (scale * 0.52), (y - centerY) / (scale * 0.42));
        const centralFade = Math.max(0, Math.min(1, (distanceFromCenter - 0.5) * 1.8));
        if (centralFade <= 0.02) return;

        const size = particle.size * (0.72 + particle.depth * 0.3);
        context.globalAlpha = particle.alpha * centralFade;
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
      });

      context.globalAlpha = 1;
      if (!reducedMotion) animationFrame = requestAnimationFrame(draw);
    };

    const updateMotionPreference = () => {
      reducedMotion = prefersReducedMotion.matches;
      if (reducedMotion && animationFrame) cancelAnimationFrame(animationFrame);
      draw();
    };

    resize();
    updateMotionPreference();
    window.addEventListener('resize', resize);
    prefersReducedMotion.addEventListener?.('change', updateMotionPreference);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      prefersReducedMotion.removeEventListener?.('change', updateMotionPreference);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
