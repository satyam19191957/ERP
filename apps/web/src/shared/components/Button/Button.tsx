
import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import { LoaderCircle } from "lucide-react";

import "./Button.css";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger";

type ButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    isLoading?: boolean;
    icon?: ReactNode;
  };

function Button({
  children,
  variant = "primary",
  isLoading = false,
  icon,
  disabled,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`ui-button ui-button--${variant} ${className}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {isLoading ? (
        <LoaderCircle
          size={16}
          className="ui-button-spinner"
          aria-hidden="true"
        />
      ) : (
        icon
      )}

      <span>{children}</span>
    </button>
  );
}

export default Button;