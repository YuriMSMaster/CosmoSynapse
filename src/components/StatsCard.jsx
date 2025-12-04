
import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const StatsCard = ({ icon, title, value, color = 'cyan' }) => {
  const colorClasses = {
    cyan: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={cn(
        "bg-[#242529] border rounded-lg p-6 transition-all",
        colorClasses[color]
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center", colorClasses[color])}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-gray-400">{title}</div>
    </motion.div>
  );
};

export default StatsCard;
