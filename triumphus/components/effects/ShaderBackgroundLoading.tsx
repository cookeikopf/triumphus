/**
 * Loading skeleton for ShaderBackground component
 * Shown while the heavy shader component loads
 */
export function ShaderBackgroundLoading({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Simple gradient background during load */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-purple-500/5 to-background animate-pulse" />

      {children}
    </div>
  );
}
