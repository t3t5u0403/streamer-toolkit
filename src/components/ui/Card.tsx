import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export function Card({ glow, className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm ${glow ? 'shadow-[0_0_20px_rgba(0,240,255,0.08)]' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
