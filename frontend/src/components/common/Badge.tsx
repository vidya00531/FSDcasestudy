import React from 'react';
import { CustomerStatus, CustomerType, ChallanStatus, Role } from '../../types';

interface BadgeProps {
  type?: 'status' | 'customerType' | 'challan' | 'role' | 'stock';
  value: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ type = 'status', value, className = '' }) => {
  let badgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';

  if (type === 'status') {
    switch (value as CustomerStatus) {
      case 'ACTIVE':
        badgeStyle = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
        break;
      case 'LEAD':
        badgeStyle = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
        break;
      case 'INACTIVE':
        badgeStyle = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
        break;
    }
  } else if (type === 'challan') {
    switch (value as ChallanStatus) {
      case 'CONFIRMED':
        badgeStyle = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
        break;
      case 'DRAFT':
        badgeStyle = 'bg-blue-500/10 text-blue-400 border-blue-500/30';
        break;
      case 'CANCELLED':
        badgeStyle = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
        break;
    }
  } else if (type === 'customerType') {
    switch (value as CustomerType) {
      case 'DISTRIBUTOR':
        badgeStyle = 'bg-purple-500/10 text-purple-400 border-purple-500/30';
        break;
      case 'WHOLESALE':
        badgeStyle = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
        break;
      case 'RETAIL':
        badgeStyle = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
        break;
    }
  } else if (type === 'role') {
    switch (value as Role) {
      case 'ADMIN':
        badgeStyle = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
        break;
      case 'SALES':
        badgeStyle = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
        break;
      case 'WAREHOUSE':
        badgeStyle = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
        break;
      case 'ACCOUNTS':
        badgeStyle = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
        break;
    }
  } else if (type === 'stock') {
    if (value === 'OUT_OF_STOCK') {
      badgeStyle = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    } else if (value === 'LOW_STOCK') {
      badgeStyle = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    } else {
      badgeStyle = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle} ${className}`}
    >
      {value}
    </span>
  );
};
