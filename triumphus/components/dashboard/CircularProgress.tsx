'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useEffect, useState, memo } from 'react';

interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  className?: string;
  showPercentage?: boolean;
  animated?: boolean;
}

export const CircularProgress = memo(function CircularProgress({
  progress,
  size = 200,
  strokeWidth = 12,
  className,
  showPercentage = true,
  animated = true,
}: CircularProgressProps) {
  const [displayProgress, setDisplayProgress] = useState(0);

  // Optimized animated counting effect using requestAnimationFrame
  useEffect(() => {
    if (!animated) {
      setDisplayProgress(progress);
      return;
    }

    const startProgress = displayProgress;
    const diff = progress - startProgress;
    const startTime = Date.now();
    const duration = 1000; // 1 second

    let rafId: number;
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progressRatio = Math.min(elapsed / duration, 1);

      // Easing function for smoother animation
      const eased = progressRatio < 0.5
        ? 2 * progressRatio * progressRatio
        : 1 - Math.pow(-2 * progressRatio + 2, 2) / 2;

      const current = startProgress + diff * eased;

      setDisplayProgress(current);

      if (progressRatio < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setDisplayProgress(progress);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [progress, animated]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (displayProgress / 100) * circumference;

  // Use theme blue for glow
  const glowColor = 'hsl(var(--primary))';

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      {/* Background glow effect - simplified animation */}
      <motion.div
        className="absolute inset-0 rounded-full blur-2xl opacity-40"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
        }}
        animate={{
          opacity: [0.3, 0.4, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* SVG Circle */}
      <svg
        width={size}
        height={size}
        className="transform -rotate-90 relative z-10"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={strokeWidth}
          opacity={0.2}
        />

        {/* Progress circle with theme blue */}
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          filter="url(#glow)"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{
            duration: 1,
            ease: 'easeOut',
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {showPercentage && (
          <>
            <motion.div
              className="text-4xl font-heading font-bold"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {Math.round(displayProgress)}
              <span className="text-2xl text-muted-foreground">%</span>
            </motion.div>
            <motion.div
              className="text-xs font-mono text-muted-foreground uppercase tracking-wider mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Complete
            </motion.div>
          </>
        )}
      </div>

      {/* Completion burst effect - optimized with fewer particles */}
      {progress === 100 && (
        <>
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-primary"
              style={{
                left: '50%',
                top: '50%',
              }}
              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
              animate={{
                scale: [0, 1, 0],
                x: Math.cos((i / 6) * 2 * Math.PI) * (size / 2 + 20),
                y: Math.sin((i / 6) * 2 * Math.PI) * (size / 2 + 20),
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 0.8,
                delay: i * 0.08,
                ease: 'easeOut',
              }}
            />
          ))}
        </>
      )}
    </div>
  );
});
