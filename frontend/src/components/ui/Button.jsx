import { Loader2 } from 'lucide-react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  onClick,
  className = '',
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.985]';

  const variants = {
    primary: 'bg-[#0C2D23] hover:bg-[#164638] text-[#FAF8F5] shadow-sm border border-[#0C2D23] focus:ring-[#0C2D23]',
    secondary: 'bg-white hover:bg-[#FAF8F5] text-[#1C2420] border border-[#E5DCCD] shadow-sm focus:ring-[#C59B43]',
    danger: 'bg-rose-700 hover:bg-rose-800 text-white shadow-sm focus:ring-rose-600',
    ghost: 'hover:bg-[#F2EDE4] text-[#1C2420] focus:ring-[#C59B43]',
    outline: 'border border-[#0C2D23] text-[#0C2D23] hover:bg-[#0C2D23] hover:text-[#FAF8F5] focus:ring-[#0C2D23]',
  };

  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};

export default Button;