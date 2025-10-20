import { useRef, useEffect } from 'react';

export interface MagneticHoverOptions {
  strength?: number; // How strong the magnetic pull is (0-1)
  disabled?: boolean;
}

export function useMagneticHover<T extends HTMLElement = HTMLElement>({
  strength = 0.3,
  disabled = false,
}: MagneticHoverOptions = {}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || disabled) return;

    let animationFrameId: number;

    const handleMouseMove = (e: MouseEvent) => {
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;

      // Calculate distance from center
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      const maxDistance = rect.width;

      // Only apply effect if mouse is reasonably close
      if (distance < maxDistance * 1.5) {
        const pullX = deltaX * strength;
        const pullY = deltaY * strength;

        // Smooth animation
        cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(() => {
          element.style.transform = `translate(${pullX}px, ${pullY}px) scale(1.05)`;
        });
      } else {
        resetPosition();
      }
    };

    const resetPosition = () => {
      if (!element) return;
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        element.style.transform = 'translate(0, 0) scale(1)';
      });
    };

    const handleMouseEnter = () => {
      if (!element) return;
      element.style.transition = 'transform 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    };

    const handleMouseLeave = () => {
      resetPosition();
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [strength, disabled]);

  return ref;
}
