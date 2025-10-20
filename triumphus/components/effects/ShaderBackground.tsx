'use client';

import type React from 'react';
import { useEffect, useState, useMemo, memo } from 'react';
import { MeshGradient } from '@paper-design/shaders-react';

interface ShaderBackgroundProps {
  children: React.ReactNode;
}

export const ShaderBackground = memo(function ShaderBackground({ children }: ShaderBackgroundProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Check initial theme
    const checkTheme = () => {
      const newIsDark = document.documentElement.classList.contains('dark');
      setIsDark(newIsDark);
    };
    checkTheme();

    // Listen for theme changes with debouncing
    let timeoutId: NodeJS.Timeout;
    const debouncedCheckTheme = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(checkTheme, 100);
    };

    const observer = new MutationObserver(debouncedCheckTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  // Memoize theme-aware colors to prevent recalculation on every render
  const { colors, backgroundColor } = useMemo(() => {
    const colors = isDark
      ? ['#000000', '#8b5cf6', '#ffffff', '#1e1b4b', '#4c1d95'] // Dark mode: deep purples and violets
      : ['#ffffff', '#e0e7ff', '#c7d2fe', '#a5b4fc', '#ddd6fe']; // Light mode: soft light blues and purples

    const backgroundColor = isDark ? '#000000' : '#ffffff';

    return { colors, backgroundColor };
  }, [isDark]);

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Background Shaders - Optimized with single layer and lower speed */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: 'translateZ(0)', backgroundColor }}
      >
        <MeshGradient
          className="absolute inset-0 w-full h-full"
          colors={colors}
          speed={0.15}
        />
      </div>

      {children}
    </div>
  );
});
