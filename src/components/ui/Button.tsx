import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-medium transition-all duration-200 rounded-lg border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-accent/20 border-accent/50 text-accent hover:bg-accent/30 hover:shadow-[0_0_12px_var(--color-accent)]',
    secondary: 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:border-white/20',
    ghost: 'bg-transparent border-transparent text-white/60 hover:text-white hover:bg-white/5',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}
