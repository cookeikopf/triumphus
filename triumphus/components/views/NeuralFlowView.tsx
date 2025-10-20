'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Agent } from '@/types/dashboard';
import { motion } from 'framer-motion';
import {
  Brain,
  Code,
  Megaphone,
  Palette,
  TrendingUp,
  Users,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NeuralFlowViewProps {
  agents: Agent[];
  onAgentClick: (agent: Agent) => void;
  selectedAgentId?: string | null;
  className?: string;
}

const roleIcons = {
  manager: Brain,
  developer: Code,
  marketer: Megaphone,
  designer: Palette,
  analyst: TrendingUp,
  coordinator: Users,
};

const roleColors: Record<string, string> = {
  manager: '#3b82f6',
  developer: '#8b5cf6',
  marketer: '#ec4899',
  designer: '#f59e0b',
  analyst: '#10b981',
  coordinator: '#06b6d4',
};

export function NeuralFlowView({
  agents,
  onAgentClick,
  selectedAgentId,
  className,
}: NeuralFlowViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });

  // Pan and zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>();

  // Track container size for position calculations
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  // Memoize agent positions calculation - no recalculation unless agents or size change
  const agentPositions = useMemo(() => {
    const positions = new Map<string, { x: number; y: number }>();
    const managers = agents.filter((a) => a.isManager);
    const subordinates = agents.filter((a) => !a.isManager);

    const { width, height } = containerSize;
    const centerX = width / 2;
    const centerY = height / 2;

    // Place managers in center
    managers.forEach((agent, i) => {
      const angle = (i / managers.length) * Math.PI * 2;
      const radius = managers.length > 1 ? 120 : 0;
      positions.set(agent.id, {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      });
    });

    // Place subordinates around their managers
    subordinates.forEach((agent, i) => {
      if (agent.managerId) {
        const managerPos = positions.get(agent.managerId);
        if (managerPos) {
          const angle = (i / subordinates.length) * Math.PI * 2 + Math.PI / 4;
          const radius = 280;
          positions.set(agent.id, {
            x: managerPos.x + Math.cos(angle) * radius,
            y: managerPos.y + Math.sin(angle) * radius,
          });
        }
      } else {
        // Orphan agents
        const angle = (i / subordinates.length) * Math.PI * 2;
        const radius = 300;
        positions.set(agent.id, {
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
        });
      }
    });

    return positions;
  }, [agents, containerSize]);

  // Check if any agents are working to optimize animation
  const hasWorkingAgents = useMemo(() =>
    agents.some(agent => agent.status === 'working'),
    [agents]
  );

  // Attach wheel listener with passive: false to ensure preventDefault works and prevent page scroll
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const wheelHandler = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY * -0.001;
      setZoom(prevZoom => Math.min(Math.max(0.5, prevZoom + delta), 3));
    };

    container.addEventListener('wheel', wheelHandler, { passive: false });

    return () => {
      container.removeEventListener('wheel', wheelHandler);
    };
  }, []);

  // Handle mouse down for dragging with useCallback
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) { // Left mouse button
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  }, [pan.x, pan.y]);

  // Handle mouse move for dragging with throttled updates
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      // Cancel any pending update
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      // Schedule update on next frame (throttling)
      rafRef.current = requestAnimationFrame(() => {
        setPan({
          x: e.clientX - dragStartRef.current.x,
          y: e.clientY - dragStartRef.current.y,
        });
      });
    }
  }, [isDragging]);

  // Handle mouse up to stop dragging with useCallback
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
  }, []);

  // Draw connections on canvas - optimized to only animate when needed
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const resizeCanvas = () => {
      const container = containerRef.current;
      if (!container) return;

      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      drawConnections();
    };

    const drawConnections = () => {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connections
      agents.forEach((agent) => {
        if (agent.managerId) {
          const fromPos = agentPositions.get(agent.managerId);
          const toPos = agentPositions.get(agent.id);

          if (fromPos && toPos) {
            const color = roleColors[agent.role] || '#3b82f6';
            const intensity = agent.status === 'working' ? 1.0 : 0.4;

            // Draw curved line
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.globalAlpha = intensity * 0.3;
            ctx.lineWidth = 2;

            const cp = {
              x: (fromPos.x + toPos.x) / 2,
              y: Math.min(fromPos.y, toPos.y) - 30,
            };

            ctx.moveTo(fromPos.x, fromPos.y);
            ctx.quadraticCurveTo(cp.x, cp.y, toPos.x, toPos.y);
            ctx.stroke();

            // Draw flowing particles for active connections (only when animating)
            if (hasWorkingAgents && intensity > 0.7) {
              const time = Date.now() / 1000;
              const progress = (time % 2) / 2;

              const t = progress;
              const particleX =
                Math.pow(1 - t, 2) * fromPos.x +
                2 * (1 - t) * t * cp.x +
                Math.pow(t, 2) * toPos.x;
              const particleY =
                Math.pow(1 - t, 2) * fromPos.y +
                2 * (1 - t) * t * cp.y +
                Math.pow(t, 2) * toPos.y;

              ctx.beginPath();
              ctx.fillStyle = color;
              ctx.globalAlpha = 0.8;
              ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      });

      ctx.globalAlpha = 1;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Only animate continuously if there are working agents, otherwise draw once
    let animationFrameId: number;
    if (hasWorkingAgents) {
      const animate = () => {
        drawConnections();
        animationFrameId = requestAnimationFrame(animate);
      };
      animate();
    } else {
      drawConnections();
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [agents, agentPositions, hasWorkingAgents]);

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full h-full overflow-hidden', className)}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{
        cursor: isDragging ? 'grabbing' : 'grab',
        touchAction: 'none',
        overscrollBehavior: 'contain'
      }}
    >
      {/* Transformable content wrapper */}
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          width: '100%',
          height: '100%',
          position: 'relative',
        }}
      >
        {/* Canvas for connections */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 0 }}
        />

        {/* Agent nodes */}
        {agents.map((agent) => {
        const position = agentPositions.get(agent.id);
        if (!position) return null;

        const Icon = roleIcons[agent.role] || Brain;
        const color = roleColors[agent.role] || '#3b82f6';
        const isSelected = selectedAgentId === agent.id;
        const isHovered = hoveredAgentId === agent.id;

        return (
          <motion.div
            key={agent.id}
            className={cn(
              'absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2',
              'transition-all duration-300'
            )}
            style={{
              left: position.x,
              top: position.y,
              zIndex: isHovered || isSelected ? 10 : 1,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAgentClick(agent)}
            onMouseEnter={() => setHoveredAgentId(agent.id)}
            onMouseLeave={() => setHoveredAgentId(null)}
          >
            <div
              className={cn(
                'relative flex flex-col items-center gap-2 p-4 rounded-xl transition-all',
                isSelected || isHovered
                  ? 'glass-strong border-2 border-primary shadow-lg glow'
                  : 'glass border border-primary/20'
              )}
              style={{
                minWidth: '140px',
              }}
            >
              {/* Status indicator */}
              {agent.status === 'working' && (
                <motion.div
                  className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-primary"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [1, 0.8, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
              )}

              {/* Icon */}
              <div
                className="p-3 rounded-lg transition-colors"
                style={{
                  backgroundColor: `${color}20`,
                  color: color,
                }}
              >
                <Icon className="w-6 h-6" />
              </div>

              {/* Name */}
              <div className="text-center">
                <h4 className="text-sm font-semibold text-foreground line-clamp-1">
                  {agent.name}
                </h4>
                <p className="text-xs font-mono text-muted-foreground uppercase">
                  {agent.role}
                </p>
              </div>

              {/* Current task progress */}
              {agent.currentTask && (
                <div className="w-full mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Progress</span>
                    <span className="text-xs font-mono font-bold text-primary">
                      {agent.currentTask.progress}%
                    </span>
                  </div>
                  <div className="relative h-1 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ backgroundColor: color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${agent.currentTask.progress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              )}

              {/* Metrics */}
              <div className="flex items-center gap-3 mt-2 pt-2 border-t border-primary/10 w-full justify-center">
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span className="text-xs font-mono text-foreground">
                    {agent.metrics.tasksCompleted}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-primary" />
                  <span className="text-xs font-mono text-foreground">
                    {agent.metrics.successRate}%
                  </span>
                </div>
              </div>

              {/* Manager badge */}
              {agent.isManager && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-primary text-primary-foreground text-xs font-mono font-bold">
                  MGR
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
      </div>

      {/* Legend - outside transform wrapper so it stays fixed */}
      <div className="absolute bottom-4 right-4 glass-strong rounded-lg p-3 space-y-2 pointer-events-auto">
        <div className="text-xs font-mono font-semibold text-foreground mb-2">Legend</div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
          <span className="text-xs text-muted-foreground">Working</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-secondary" />
          <span className="text-xs text-muted-foreground">Idle</span>
        </div>
      </div>

      {/* Zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 pointer-events-auto">
        <button
          onClick={() => setZoom(Math.min(zoom + 0.2, 3))}
          className="glass-strong p-2 rounded-lg hover:bg-primary/10 transition-colors"
          title="Zoom In"
        >
          <span className="text-foreground font-bold">+</span>
        </button>
        <button
          onClick={() => setZoom(Math.max(zoom - 0.2, 0.5))}
          className="glass-strong p-2 rounded-lg hover:bg-primary/10 transition-colors"
          title="Zoom Out"
        >
          <span className="text-foreground font-bold">−</span>
        </button>
        <button
          onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
          className="glass-strong p-2 rounded-lg hover:bg-primary/10 transition-colors text-xs"
          title="Reset View"
        >
          ↺
        </button>
      </div>
    </div>
  );
}
