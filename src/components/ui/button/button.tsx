import type {
  ButtonHTMLAttributes,
} from 'react';

import { cn } from '@/lib/cn';

import { buttonVariants } from './button.styles';
import type { ButtonVariant } from './button.types';

type ButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
  };

export function Button({
  className,
  variant = 'primary',
  ...props
}: ButtonProps) {
  return (
    <button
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
      `,
        buttonVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
