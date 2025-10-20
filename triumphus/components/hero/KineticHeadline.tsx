'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useReducedMotionPref } from '@/lib/hooks/useReducedMotionPref';

interface KineticHeadlineProps {
  words: string[];
  cycleMs?: number;
  className?: string;
}

export function KineticHeadline({
  words,
  cycleMs = 2500,
  className = '',
}: KineticHeadlineProps) {
  const [index, setIndex] = useState(0);
  const prefersReducedMotion = useReducedMotionPref();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, cycleMs);

    return () => clearInterval(interval);
  }, [cycleMs, words.length, prefersReducedMotion]);

  const variants = prefersReducedMotion
    ? {
        enter: { opacity: 1 },
        center: { opacity: 1 },
        exit: { opacity: 1 },
      }
    : {
        enter: {
          y: 20,
          opacity: 0,
          filter: 'blur(8px)',
        },
        center: {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
        },
        exit: {
          y: -20,
          opacity: 0,
          filter: 'blur(8px)',
        },
      };

  return (
    <div className={`relative inline-block ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            y: { type: 'spring', stiffness: 180, damping: 22 },
            opacity: { duration: 0.3 },
            filter: { duration: 0.3 },
          }}
          className="inline-block bg-gradient-to-r from-primary via-cyan-400 to-primary bg-clip-text text-transparent animate-gradient-x"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
