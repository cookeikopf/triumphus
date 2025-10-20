'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Trophy,
  Zap,
  Star,
  Sparkles,
  X,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export interface CelebrationToastData {
  id: string;
  title: string;
  message: string;
  type?: 'success' | 'achievement' | 'milestone' | 'levelup' | 'info';
  duration?: number;
}

interface CelebrationToastProps {
  toasts: CelebrationToastData[];
  onDismiss: (id: string) => void;
}

const toastIcons = {
  success: CheckCircle2,
  achievement: Trophy,
  milestone: Star,
  levelup: Zap,
  info: Info,
};

const toastColors = {
  success: 'from-green-500 to-emerald-500',
  achievement: 'from-yellow-500 to-amber-500',
  milestone: 'from-purple-500 to-pink-500',
  levelup: 'from-blue-500 to-cyan-500',
  info: 'from-sky-500 to-blue-500',
};

export function CelebrationToast({ toasts, onDismiss }: CelebrationToastProps) {
  return (
    <div className="fixed top-6 right-6 z-[100] space-y-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: CelebrationToastData;
  onDismiss: (id: string) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const type = toast.type || 'success';
  const Icon = toastIcons[type];
  const colorGradient = toastColors[type];
  const duration = toast.duration || 5000;

  useEffect(() => {
    if (!isHovered) {
      const timer = setTimeout(() => {
        onDismiss(toast.id);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [toast.id, duration, isHovered, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -50, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.8 }}
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      className="relative pointer-events-auto"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Confetti Particles */}
      <div className="absolute inset-0 overflow-visible">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className={cn(
              'absolute w-2 h-2 rounded-full',
              i % 4 === 0 ? 'bg-yellow-400' :
              i % 4 === 1 ? 'bg-pink-400' :
              i % 4 === 2 ? 'bg-blue-400' :
              'bg-green-400'
            )}
            style={{
              left: '50%',
              top: '50%',
            }}
            initial={{ scale: 0, x: 0, y: 0 }}
            animate={{
              scale: [0, 1, 0.5, 0],
              x: Math.cos((i / 12) * 2 * Math.PI) * (60 + Math.random() * 40),
              y: Math.sin((i / 12) * 2 * Math.PI) * (60 + Math.random() * 40) - 20,
              rotate: Math.random() * 360,
              opacity: [1, 1, 0.5, 0],
            }}
            transition={{
              duration: 1.2,
              delay: i * 0.05,
              ease: 'easeOut',
            }}
          />
        ))}
      </div>

      {/* Pulsing glow background */}
      <motion.div
        className={cn(
          'absolute inset-0 rounded-xl blur-xl opacity-50',
          `bg-gradient-to-r ${colorGradient}`
        )}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Toast Card */}
      <div className="relative glass backdrop-blur-md border-2 border-primary/30 rounded-xl p-4 min-w-[320px] shadow-lg">
        {/* Header */}
        <div className="flex items-start gap-3 mb-2">
          <motion.div
            className={cn(
              'p-2 rounded-lg bg-gradient-to-br',
              colorGradient
            )}
            animate={{
              rotate: [0, 360],
              scale: [1, 1.1, 1],
            }}
            transition={{
              rotate: {
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              },
              scale: {
                duration: 1,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
          >
            <Icon className="w-5 h-5 text-white" />
          </motion.div>
          <div className="flex-1">
            <h3 className="font-heading font-bold text-sm">{toast.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{toast.message}</p>
          </div>
          <button
            onClick={() => onDismiss(toast.id)}
            className="p-1 hover:bg-secondary rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sparkle effects */}
        <div className="absolute top-2 right-12 pointer-events-none">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
                y: [0, -10 - i * 5],
                x: [0, (i - 1) * 5],
              }}
              transition={{
                duration: 1.5,
                delay: i * 0.2,
                repeat: Infinity,
                repeatDelay: 1,
              }}
            >
              <Sparkles className="w-3 h-3 text-yellow-400" />
            </motion.div>
          ))}
        </div>

        {/* Progress bar */}
        {!isHovered && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-holo3 to-holo4 rounded-b-xl"
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: duration / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left' }}
          />
        )}
      </div>
    </motion.div>
  );
}
