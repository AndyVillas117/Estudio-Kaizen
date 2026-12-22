import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface InteractiveTiltedCardProps {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly spotlightColor?: string;
  readonly maxTilt?: number;
}

/**
 * Tarjeta interactiva inspirada en React Bits (TiltedCard + SpotlightCard):
 * inclinación 3D reactiva al cursor con resorte suave, destello radial
 * y respeto estricto a prefers-reduced-motion.
 */
export default function InteractiveTiltedCard({
  children,
  className = '',
  spotlightColor = 'rgba(214, 166, 181, 0.28)',
  maxTilt = 4.5,
}: InteractiveTiltedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotPos, setSpotPos] = useState({ x: 0, y: 0 });
  const [spotOpacity, setSpotOpacity] = useState(0);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const scale = useMotionValue(1);

  const springRotateX = useSpring(rotateX, { stiffness: 220, damping: 22, mass: 0.5 });
  const springRotateY = useSpring(rotateY, { stiffness: 220, damping: 22, mass: 0.5 });
  const springScale = useSpring(scale, { stiffness: 240, damping: 24, mass: 0.5 });

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;

    setSpotPos({ x: relX, y: relY });

    const normX = (relX / rect.width - 0.5) * 2;
    const normY = (relY / rect.height - 0.5) * 2;

    rotateX.set(-normY * maxTilt);
    rotateY.set(normX * maxTilt);
  }

  function handleMouseEnter() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setSpotOpacity(1);
    scale.set(1.012);
  }

  function handleMouseLeave() {
    setSpotOpacity(0);
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
  }

  return (
    <div style={{ perspective: '1000px' }} className="flex w-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: springRotateX,
          rotateY: springRotateY,
          scale: springScale,
          transformStyle: 'preserve-3d',
        }}
        className={`relative w-full overflow-hidden will-change-transform ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
          style={{
            opacity: spotOpacity,
            background: `radial-gradient(480px circle at ${spotPos.x}px ${spotPos.y}px, ${spotlightColor}, transparent 68%)`,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}
