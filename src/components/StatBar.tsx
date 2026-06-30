import { ReactNode } from 'react';
import { motion } from 'motion/react';

interface StatBarProps {
  label: string;
  value: number;
  icon?: ReactNode;
  colorClass: string;
  bgColorClass: string;
  maxValue?: number;
}

export default function StatBar({ label, value, icon, colorClass, bgColorClass, maxValue = 100 }: StatBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / maxValue) * 100));

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-xs">
        <span className="font-serif font-semibold text-amber-950 flex items-center gap-1">
          {icon} {label}
        </span>
        <span className="font-mono font-bold text-slate-800">
          {value} / {maxValue}
        </span>
      </div>
      <div className={`w-full h-2.5 rounded-full ${bgColorClass} overflow-hidden border border-amber-950/10`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full ${colorClass}`}
        />
      </div>
    </div>
  );
}
