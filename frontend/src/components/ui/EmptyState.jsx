import React from 'react';

export function EmptyState({ icon: Icon, title, description, action }) {
  const renderIcon = () => {
    if (!Icon) return null;
    // Jika icon dikirim sebagai JSX (contoh: <Building2 />)
    if (React.isValidElement(Icon)) {
      return Icon;
    }
    // Jika icon dikirim sebagai referensi komponen (contoh: Building2)
    return <Icon className="w-7 h-7 text-slate-500" />;
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white rounded-2xl border border-slate-200/80 shadow-soft">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 mb-4">
          {renderIcon()}
        </div>
      )}
      {title && (
        <h3 className="text-base font-semibold text-slate-900 mb-1">
          {title}
        </h3>
      )}
      {description && (
        <p className="text-sm text-slate-500 max-w-sm mb-5">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}

export default EmptyState;