'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  Package,
  CheckCircle,
  Clock,
  XCircle,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  BarChart3,
  type LucideIcon,
} from 'lucide-react';

// Map of icon names to components — keeps function references inside the client boundary
const iconRegistry: Record<string, LucideIcon> = {
  package: Package,
  'check-circle': CheckCircle,
  clock: Clock,
  'x-circle': XCircle,
  'dollar-sign': DollarSign,
  'shopping-cart': ShoppingCart,
  'trending-up': TrendingUp,
  'bar-chart': BarChart3,
};

export type StatIconName = keyof typeof iconRegistry;

interface StatCardProps {
  label: string;
  value: number | string;
  icon: StatIconName;
  color?: 'default' | 'green' | 'yellow' | 'red' | 'primary';
  trend?: string;
  className?: string;
}

const colorMap = {
  default: {
    icon: 'text-gray-accent',
    iconBg: 'bg-gray-accent/8',
    value: 'text-black-accent',
  },
  green: {
    icon: 'text-emerald-600',
    iconBg: 'bg-emerald-50',
    value: 'text-emerald-700',
  },
  yellow: {
    icon: 'text-amber-600',
    iconBg: 'bg-amber-50',
    value: 'text-amber-700',
  },
  red: {
    icon: 'text-red-600',
    iconBg: 'bg-red-50',
    value: 'text-red-700',
  },
  primary: {
    icon: 'text-primary',
    iconBg: 'bg-primary/8',
    value: 'text-black-accent',
  },
};

export function StatCard({ label, value, icon, color = 'default', trend, className }: StatCardProps) {
  const colors = colorMap[color];
  const Icon = iconRegistry[icon] ?? Package;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex flex-col gap-4 rounded-[var(--radius-card)] border border-light-border bg-white p-5 shadow-subtle',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-accent font-sans">
          {label}
        </span>
        <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', colors.iconBg)}>
          <Icon className={cn('h-4 w-4', colors.icon)} />
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <span className={cn('text-3xl font-bold font-sans tracking-tight', colors.value)}>
          {value}
        </span>
        {trend && (
          <span className="text-xs text-gray-accent font-sans pb-1">{trend}</span>
        )}
      </div>
    </motion.div>
  );
}
