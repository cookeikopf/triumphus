'use client';
import { useRef, useState } from 'react';

export function SpotlightCard({
  children,
  className = ''
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({});

  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        setStyle({ '--x': `${x}px`, '--y': `${y}px` } as React.CSSProperties);
      }}
      onMouseLeave={() => setStyle({})}
      style={style}
      className={`group relative rounded-2xl border border-stroke/60 bg-surface/70 backdrop-blur overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(200px circle at var(--x) var(--y), rgba(90,200,250,.12), transparent 40%)`
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
