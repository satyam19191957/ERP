
import { useId } from "react";
import type {
  ComponentPropsWithRef,
} from "react";

import FormField from "../FormField/FormField";

type InputProps =
  ComponentPropsWithRef<"input"> & {
    label: string;
    error?: string;
    helperText?: string;
  };

function Input({
  id,
  label,
  error,
  helperText,
  required = false,
  className = "",
  type = "text",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const describedBy = [
    props["aria-describedby"],
    helperText ? `${inputId}-helper` : undefined,
    error ? `${inputId}-error` : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <FormField
      id={inputId}
      label={label}
      required={required}
      error={error}
      helperText={helperText}
    >
      <input
        {...props}
        id={inputId}
        type={type}
        required={required}
        className={`ui-form-control ${
          error ? "ui-form-control--error" : ""
        } ${className}`}
        aria-invalid={
          error ? true : props["aria-invalid"]
        }
        aria-describedby={describedBy || undefined}
      />
    </FormField>
  );
}

export default Input;