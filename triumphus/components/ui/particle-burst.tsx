'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  velocity: number;
}

interface ParticleBurstProps {
  trigger: boolean;
  x?: number;
  y?: number;
  particleCount?: number;
}

export function ParticleBurst({ trigger, x = 50, y = 50, particleCount = 30 }: ParticleBurstProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (trigger) {
      const colors = [
        'hsl(var(--primary))',
        'hsl(var(--status-approved))',
        'hsl(207 90% 64%)',
        'hsl(158 64% 52%)',
        'hsl(43 96% 59%)',
      ];

      const newParticles = Array.from({ length: particleCount }, (_, i) => ({
        id: Date.now() + i,
        x,
        y,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        angle: (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5,
        velocity: Math.random() * 150 + 100,
      }));

      setParticles(newParticles);

      // Clear particles after animation
      setTimeout(() => {
        setParticles([]);
      }, 1500);
    }
  }, [trigger, x, y, particleCount]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <AnimatePresence>
        {particles.map((particle) => {
          const endX = particle.x + Math.cos(particle.angle) * particle.velocity;
          const endY = particle.y + Math.sin(particle.angle) * particle.velocity;

          return (
            <motion.div
              key={particle.id}
              className="absolute rounded-full"
              style={{
                width: particle.size,
                height: particle.size,
                backgroundColor: particle.color,
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
              }}
              initial={{
                x: 0,
                y: 0,
                opacity: 1,
                scale: 1,
              }}
              animate={{
                x: endX - particle.x + '%',
                y: endY - particle.y + '%',
                opacity: 0,
                scale: 0,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.8 + Math.random() * 0.4,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
