'use client';

import { Agent } from '@/types/dashboard';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Zap,
  Clock,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

interface AnalyticsDashboardProps {
  agents: Agent[];
  className?: string;
}

export function AnalyticsDashboard({ agents, className }: AnalyticsDashboardProps) {
  // Calculate analytics
  const analytics = useMemo(() => {
    const totalTasks = agents.reduce((sum, a) => sum + a.tasks.length, 0);
    const completedTasks = agents.reduce(
      (sum, a) => sum + a.tasks.filter((t) => t.status === 'completed').length,
      0
    );
    const inProgressTasks = agents.reduce(
      (sum, a) => sum + a.tasks.filter((t) => t.status === 'in_progress').length,
      0
    );
    const totalTokens = agents.reduce((sum, a) => sum + a.metrics.tokensUsed, 0);
    const avgSuccessRate =
      agents.reduce((sum, a) => sum + a.metrics.successRate, 0) / agents.length;
    const avgTaskTime =
      agents.reduce((sum, a) => sum + a.metrics.averageTaskTime, 0) / agents.length;

    // Cost calculation (rough estimate: $0.002 per 1K tokens)
    const totalCost = (totalTokens / 1000) * 0.002;

    // Velocity (tasks completed per day - mock calculation)
    const velocity = completedTasks / 7; // tasks per day over last week

    // Projections
    const projectedWeeklyCost = totalCost * (7 / 1); // Project weekly based on current
    const projectedMonthlyTokens = totalTokens * 30;

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      totalTokens,
      avgSuccessRate,
      avgTaskTime,
      totalCost,
      velocity,
      projectedWeeklyCost,
      projectedMonthlyTokens,
      completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
    };
  }, [agents]);

  // Agent performance rankings
  const agentRankings = useMemo(() => {
    return [...agents]
      .sort((a, b) => b.metrics.successRate - a.metrics.successRate)
      .slice(0, 5);
  }, [agents]);

  // Mock time series data for charts
  const timeSeriesData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => ({
      day: `Day ${i + 1}`,
      tasks: Math.floor(Math.random() * 10) + 5,
      tokens: Math.floor(Math.random() * 50000) + 10000,
      cost: Math.random() * 0.5 + 0.1,
    }));
  }, []);

  return (
    <div className={cn('flex flex-col gap-6 p-6 overflow-y-auto', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-heading font-bold text-foreground">Analytics Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Deep insights into your AI team performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 rounded-lg glass hover:bg-secondary/50 transition-colors text-sm font-mono">
            Export PDF
          </button>
          <button className="px-4 py-2 rounded-lg glass hover:bg-secondary/50 transition-colors text-sm font-mono">
            Export CSV
          </button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          className="glass-strong rounded-xl p-6 card-float-hover"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>
            <span className="text-xs font-mono text-green-500">+12%</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Completion Rate</p>
            <p className="text-3xl font-bold font-mono text-foreground">
              {Math.round(analytics.completionRate)}%
            </p>
          </div>
        </motion.div>

        <motion.div
          className="glass-strong rounded-xl p-6 card-float-hover"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-mono text-primary">Live</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Tokens</p>
            <p className="text-3xl font-bold font-mono text-foreground">
              {(analytics.totalTokens / 1000).toFixed(0)}K
            </p>
          </div>
        </motion.div>

        <motion.div
          className="glass-strong rounded-xl p-6 card-float-hover"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-yellow-500/10">
              <DollarSign className="w-5 h-5 text-yellow-500" />
            </div>
            <span className="text-xs font-mono text-yellow-500">-5%</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Cost</p>
            <p className="text-3xl font-bold font-mono text-foreground">
              ${analytics.totalCost.toFixed(2)}
            </p>
          </div>
        </motion.div>

        <motion.div
          className="glass-strong rounded-xl p-6 card-float-hover"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <span className="text-xs font-mono text-blue-500">+8%</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Velocity</p>
            <p className="text-3xl font-bold font-mono text-foreground">
              {analytics.velocity.toFixed(1)}/day
            </p>
          </div>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Task Velocity Chart */}
        <motion.div
          className="glass-strong rounded-xl p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h3 className="font-heading font-semibold text-foreground">Task Completion Trend</h3>
          </div>
          <div className="space-y-3">
            {timeSeriesData.map((data, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{data.day}</span>
                  <span className="font-mono text-foreground">{data.tasks} tasks</span>
                </div>
                <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-holo3 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(data.tasks / 15) * 100}%` }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Token Usage Chart */}
        <motion.div
          className="glass-strong rounded-xl p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-primary" />
            <h3 className="font-heading font-semibold text-foreground">Token Usage Trend</h3>
          </div>
          <div className="space-y-3">
            {timeSeriesData.map((data, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{data.day}</span>
                  <span className="font-mono text-foreground">{(data.tokens / 1000).toFixed(0)}K</span>
                </div>
                <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(data.tokens / 60000) * 100}%` }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Agent Performance Rankings */}
      <motion.div
        className="glass-strong rounded-xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="font-heading font-semibold text-foreground">Top Performers</h3>
        </div>
        <div className="space-y-3">
          {agentRankings.map((agent, index) => (
            <div
              key={agent.id}
              className="flex items-center justify-between p-3 rounded-lg glass hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                  #{index + 1}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">{agent.name}</h4>
                  <p className="text-xs text-muted-foreground uppercase font-mono">{agent.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-mono text-foreground">
                    {agent.metrics.tasksCompleted} tasks
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {agent.metrics.averageTaskTime}m avg
                  </p>
                </div>
                <div className="text-2xl font-bold font-mono text-primary">
                  {agent.metrics.successRate}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Projections */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          className="glass-strong rounded-xl p-6 border-2 border-primary/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-yellow-500" />
            <h3 className="font-heading font-semibold text-foreground">Cost Projections</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Projected Weekly Cost</p>
              <p className="text-3xl font-bold font-mono text-foreground">
                ${analytics.projectedWeeklyCost.toFixed(2)}
              </p>
              <p className="text-xs text-green-500 mt-1">5% below budget</p>
            </div>
            <div className="pt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground mb-1">Projected Monthly Tokens</p>
              <p className="text-2xl font-bold font-mono text-foreground">
                {(analytics.projectedMonthlyTokens / 1000000).toFixed(1)}M
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="glass-strong rounded-xl p-6 border-2 border-primary/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-blue-500" />
            <h3 className="font-heading font-semibold text-foreground">Efficiency Insights</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Average Task Time</p>
              <p className="text-3xl font-bold font-mono text-foreground">
                {Math.round(analytics.avgTaskTime)}m
              </p>
              <p className="text-xs text-green-500 mt-1">12% faster than last week</p>
            </div>
            <div className="pt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground mb-1">Success Rate</p>
              <p className="text-2xl font-bold font-mono text-foreground">
                {Math.round(analytics.avgSuccessRate)}%
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
