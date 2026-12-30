
import type { ReactNode } from "react";

import "./FormField.css";

type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  children: ReactNode;
};

function FormField({
  id,
  label,
  required = false,
  error,
  helperText,
  children,
}: FormFieldProps) {
  return (
    <div className="ui-form-field">
      <label
        htmlFor={id}
        className="ui-form-label"
      >
        {label}

        {required && (
          <span
            className="ui-form-required"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>

      {children}

      {helperText && (
        <p
          id={`${id}-helper`}
          className="ui-form-helper"
        >
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          className="ui-form-error"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;