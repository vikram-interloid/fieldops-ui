import type {
  ButtonHTMLAttributes,
} from 'react';

import { cn } from '@/lib/cn';

import {
  buttonVariants,
  buttonSizes
} from './button.styles';

import type {
  ButtonVariant,
  ButtonSize
} from './button.types';

type ButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
  };

export function Button({
  children,
  className,
  disabled,
  loading = false,
  size = 'md',
  variant = 'primary',
  ...props
}: ButtonProps) {
  return (
    <button
      disabled = {disabled || loading}
      className={cn(
        `
        inline-flex
        items-center
        justify-center
        rounded-xl
        px-4
        py-2
        text-sm
        font-medium
        transition-all
        duration-200
        disabled:cursor-not-allowed
        disabled:opacity-50
      `,
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}
