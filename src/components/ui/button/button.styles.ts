import { ButtonVariant } from "./button.types";
import { ButtonSize } from "./button.types";

export const buttonVariants: Record<
  ButtonVariant,
  string
> = {
  primary: `
  bg-[var(--primary)]
  text-white
  hover:opacity-90
  `,

  secondary: `
  border
  border-[var(--border)]
  bg-[var(--surface)]
  text-[var(--text-primary)]
      hover:bg-gray-50
  `,

  danger: `
    bg-[var(--danger)]
    text-white
    hover:opacity-90
  `,
};

export const buttonSizes: Record<
  ButtonSize,
  string
> = {
  sm: 'h-8 px-3 text-sm',

  md: 'h-10 px-4 text-sm',

  lg: 'h-12 px-6 text-base',
};