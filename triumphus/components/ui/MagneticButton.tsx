'use client';
import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

type MagneticButtonProps = Omit<HTMLMotionProps<'button'>, 'ref' | 'style' | 'onMouseMove' | 'onMouseLeave'> & {
  children: React.ReactNode;
  className?: string;
};

export function MagneticButton({
  children,
  className = '',
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });

  return (
    <motion.button
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        x.set((e.clientX - (r.left + r.width / 2)) * 0.18);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.18);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ x: springX, y: springY }}
      className={`holographic-border rounded-xl bg-gradient-to-r from-holo1 via-holo2 to-holo3 bg-[length:200%_100%] text-white backdrop-blur px-6 py-3 text-[15px] font-medium shadow-glow hover:shadow-glow-pink transition-all animate-gradient-x ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
