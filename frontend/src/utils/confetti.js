// Zero-dependency Canvas Confetti Engine
export const triggerConfetti = (originX = 0.5, originY = 0.6, count = 75) => {
  if (typeof window === 'undefined') return;

  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = (canvas.width = window.innerWidth * dpr);
  const height = (canvas.height = window.innerHeight * dpr);

  const colors = [
    '#8b5cf6', // Purple
    '#a855f7', // Violet
    '#06b6d4', // Cyan
    '#3b82f6', // Blue
    '#f59e0b', // Gold
    '#10b981', // Emerald
    '#ec4899', // Pink
    '#ffffff', // White
  ];

  const particles = [];
  const startX = originX * width;
  const startY = originY * height;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = (Math.random() * 12 + 6) * dpr;
    particles.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed * (0.8 + Math.random() * 0.5),
      vy: Math.sin(angle) * speed * 0.8 - Math.random() * 10 * dpr,
      w: (Math.random() * 8 + 4) * dpr,
      h: (Math.random() * 6 + 3) * dpr,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      gravity: 0.35 * dpr,
      drag: 0.96,
      opacity: 1,
    });
  }

  let animationFrameId;
  const startTime = Date.now();
  const duration = 2400; // 2.4 seconds

  const render = () => {
    const elapsed = Date.now() - startTime;
    if (elapsed > duration) {
      cancelAnimationFrame(animationFrameId);
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
      return;
    }

    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.opacity = Math.max(0, 1 - elapsed / duration);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    animationFrameId = requestAnimationFrame(render);
  };

  render();
};

export const triggerGrandCelebration = () => {
  triggerConfetti(0.3, 0.4, 60);
  triggerConfetti(0.7, 0.4, 60);
  setTimeout(() => triggerConfetti(0.5, 0.5, 90), 250);
};
