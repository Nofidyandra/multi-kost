import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  iconBg = 'bg-[#F2EDE4]',
  iconColor = 'text-[#0C2D23]',
  color,
  change,
  changeType,
  loading = false,
  className = '',
}) => {
  if (loading) {
    return (
      <div className={`bg-white rounded-2xl p-6 shadow-soft border border-[#EAE3D7] ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-[#F2EDE4] rounded-2xl animate-pulse" />
          <div className="h-5 w-16 bg-[#F2EDE4] rounded-full animate-pulse" />
        </div>
        <div className="h-8 w-28 bg-[#F2EDE4] rounded-lg animate-pulse mb-2" />
        <div className="h-4 w-24 bg-[#F2EDE4] rounded animate-pulse" />
      </div>
    );
  }

  const changeStyles = {
    up: 'bg-emerald-50 text-emerald-800 border border-emerald-200/70',
    down: 'bg-rose-50 text-rose-800 border border-rose-200/70',
    neutral: 'bg-[#F2EDE4] text-[#5C6661] border border-[#E5DCCD]',
  };
  const ChangeIcon = changeType === 'up' ? TrendingUp : changeType === 'down' ? TrendingDown : Minus;

  const bgStyles = {
    blue: 'bg-sky-50 text-sky-800 border border-sky-200/60',
    green: 'bg-[#0C2D23]/8 text-[#0C2D23] border border-[#0C2D23]/15',
    indigo: 'bg-indigo-50 text-indigo-800 border border-indigo-200/60',
    amber: 'bg-[#F4EBD9] text-[#8E6A20] border border-[#E8D5A7]',
    rose: 'bg-rose-50 text-rose-800 border border-rose-200/60',
  };

  const activeBg = color && bgStyles[color] ? bgStyles[color] : `${iconBg} ${iconColor} border border-[#E5DCCD]`;

  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) return icon;
    const IconComponent = icon;
    return <IconComponent className={`w-5 h-5 ${iconColor}`} />;
  };

  return (
    <div
      className={`bg-white rounded-2xl p-6 shadow-soft border border-[#EAE3D7] hover:border-[#D4B46A]/70 hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 ${className}`}
    >
      <div className="flex items-center justify-between mb-5">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${activeBg}`}>
          {renderIcon()}
        </div>
        {change !== undefined && changeType && (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              changeStyles[changeType] || changeStyles.neutral
            }`}
          >
            <ChangeIcon className="w-3.5 h-3.5" />
            {change}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold tracking-tight text-[#0C2D23] tabular-nums mb-1">
        {value}
      </p>
      <p className="text-xs font-semibold uppercase tracking-wider text-[#6E7873]">
        {title}
      </p>
      {subtitle && <p className="text-xs text-[#8E9692] mt-1.5">{subtitle}</p>}
    </div>
  );
};

export default StatCard;