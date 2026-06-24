import { ButtonVariant } from "./button.types";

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
  `,
};