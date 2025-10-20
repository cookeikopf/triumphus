/**
 * Loading skeleton for ShaderAnimation component
 * Shown while the heavy Three.js shader component loads
 */
export function ShaderAnimationLoading() {
  return (
    <div className="w-full h-full absolute bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-pink-500/5 animate-pulse">
      {/* Subtle grid pattern to indicate loading */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `
          linear-gradient(to right, hsl(var(--primary) / 0.05) 1px, transparent 1px),
          linear-gradient(to bottom, hsl(var(--primary) / 0.05) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px'
      }} />
    </div>
  );
}
