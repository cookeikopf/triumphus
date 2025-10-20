'use client';

import { Agent } from '@/types/dashboard';
import { AgentNode } from './AgentNode';
import { motion } from 'framer-motion';

interface AgentHierarchyProps {
  agents: Agent[];
  selectedAgentId: string | null;
  onAgentClick: (agent: Agent) => void;
}

export function AgentHierarchy({ agents, selectedAgentId, onAgentClick }: AgentHierarchyProps) {
  // Organize agents by hierarchy
  const managerAgents = agents.filter(a => a.isManager && !a.managerId);
  const getSubordinates = (managerId: string) =>
    agents.filter(a => a.managerId === managerId);

  const renderAgentWithSubordinates = (agent: Agent, level: number = 0) => {
    const subordinates = getSubordinates(agent.id);

    return (
      <div key={agent.id} className="flex flex-col items-center">
        {/* Agent Node */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: level * 0.1 }}
        >
          <AgentNode
            agent={agent}
            onClick={onAgentClick}
            isSelected={selectedAgentId === agent.id}
          />
        </motion.div>

        {/* Subordinates */}
        {subordinates.length > 0 && (
          <div className="mt-8 relative">
            {/* Vertical connecting line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-8 w-0.5 h-8 bg-primary/30" />

            {/* Horizontal connecting line (if multiple subordinates) */}
            {subordinates.length > 1 && (
              <div
                className="absolute top-0 left-0 right-0 h-0.5 bg-primary/30"
                style={{
                  top: '-32px',
                  left: `${(100 / subordinates.length) * 0.5}%`,
                  right: `${(100 / subordinates.length) * 0.5}%`,
                }}
              />
            )}

            <div className="flex gap-8 justify-center">
              {subordinates.map(sub => (
                <div key={sub.id} className="relative">
                  {/* Vertical line to each subordinate */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0.5 h-8 bg-primary/30" />
                  {renderAgentWithSubordinates(sub, level + 1)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // If no managers, show all agents in a grid
  if (managerAgents.length === 0) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <AgentNode
                agent={agent}
                onClick={onAgentClick}
                isSelected={selectedAgentId === agent.id}
              />
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 overflow-x-auto">
      <div className="min-w-max">
        <div className="flex gap-12 justify-center">
          {managerAgents.map(manager => (
            <div key={manager.id}>
              {renderAgentWithSubordinates(manager)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
