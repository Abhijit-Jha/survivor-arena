import { type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ className, variant = 'primary', size = 'md', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4a261] disabled:opacity-50',
        variant === 'primary' && 'bg-[#e63946] text-white hover:bg-[#c62828]',
        variant === 'secondary' && 'bg-[#2a2a3c] text-[#f1faee] hover:bg-[#3a3a4c] border border-[#e63946]/30',
        variant === 'ghost' && 'bg-transparent text-[#f1faee] hover:bg-white/10',
        variant === 'danger' && 'bg-[#662222] text-white hover:bg-[#882222]',
        size === 'sm' && 'px-3 py-1.5 text-sm',
        size === 'md' && 'px-5 py-2.5 text-base',
        size === 'lg' && 'px-8 py-3 text-lg',
        className,
      )}
      {...props}
    />
  );
}
