import type { ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary-white"
  | "secondary-cream"
  | "danger";

export type ButtonSize = "large" | "medium" | "small";

export type AppButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
};
