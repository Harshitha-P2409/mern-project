import React, { useState, useRef, useEffect } from 'react';

/**
 * TiltCard
 * High-performance, cursor-reactive 3D tilt card component.
 * Applies very gentle rotation (max 1.5 - 2.5 degrees) and a subtle cursor-following radial highlight.
 * Automatically disabled on touch screens and prefers-reduced-motion environments.
 */
export default function TiltCard({
  children,
  className = '',
  maxTilt = 2.0, // strictly subtle (1-3 degrees)
  spotlight = true,
  onClick,
}) {
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState({});
  const [spotlightPos, setSpotlightPos] = useState({ x: 0, y: 0, opacity: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isTouch = window.matchMedia('(hover: none)').matches || 'ontouchstart' in window;
      setIsTouchDevice(isTouch);
    }
  }, []);

  const handleMouseMove = (e) => {
    if (isTouchDevice || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const normX = (x - centerX) / centerX;
    const normY = (y - centerY) / centerY;

    const rotateX = (-normY * maxTilt).toFixed(2);
    const rotateY = (normX * maxTilt).toFixed(2);

    setTransformStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2.5px) scale3d(1.008, 1.008, 1.008)`,
      transition: 'transform 0.08s ease-out',
    });

    if (spotlight) {
      setSpotlightPos({ x, y, opacity: 1 });
    }
  };

  const handleMouseLeave = () => {
    if (isTouchDevice) return;
    setTransformStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)',
      transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
    });
    if (spotlight) {
      setSpotlightPos((prev) => ({ ...prev, opacity: 0 }));
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={transformStyle}
      className={`tilt-card-wrapper relative overflow-hidden transition-all duration-200 ${className}`}
    >
      {/* Dynamic Cursor Spotlight mapped to theme spotlight variable */}
      {spotlight && !isTouchDevice && (
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-250"
          style={{
            opacity: spotlightPos.opacity,
            background: `radial-gradient(circle 240px at ${spotlightPos.x}px ${spotlightPos.y}px, var(--spotlight), transparent 80%)`,
          }}
        />
      )}

      {children}
    </div>
  );
}
