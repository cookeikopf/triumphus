/**
 * Animation presets for Framer Motion
 * Optimized for 60fps performance
 */

export const spring = {
  snappy: {
    type: 'spring' as const,
    stiffness: 160,
    damping: 20,
    mass: 0.9,
  },
  soft: {
    type: 'spring' as const,
    stiffness: 90,
    damping: 16,
  },
  bouncy: {
    type: 'spring' as const,
    stiffness: 120,
    damping: 18,
  },
};

export const easing = {
  fast: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  smooth: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  slow: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
};

export const motion = {
  pop: {
    initial: { scale: 0.96, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: spring.snappy,
  },
  fadeUp: {
    initial: { y: 12, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: easing.smooth,
  },
  fadeDown: {
    initial: { y: -12, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: easing.smooth,
  },
  slideRight: {
    initial: { x: -20, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: spring.soft,
  },
  scale: {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: spring.snappy,
  },
};

export const stagger = {
  fast: {
    animate: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  },
  normal: {
    animate: {
      transition: {
        staggerChildren: 0.12,
      },
    },
  },
  slow: {
    animate: {
      transition: {
        staggerChildren: 0.2,
      },
    },
  },
};

export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: easing.fast,
};
