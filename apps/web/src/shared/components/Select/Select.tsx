
import { useId } from "react";
import type {
  ComponentPropsWithRef,
} from "react";

import { ChevronDown } from "lucide-react";

import FormField from "../FormField/FormField";

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type SelectProps =
  ComponentPropsWithRef<"select"> & {
    label: string;
    options: SelectOption[];
    placeholder?: string;
    error?: string;
    helperText?: string;
  };

function Select({
  id,
  label,
  options,
  placeholder = "Select an option",
  error,
  helperText,
  required = false,
  className = "",
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;

  const describedBy = [
    props["aria-describedby"],
    helperText ? `${selectId}-helper` : undefined,
    error ? `${selectId}-error` : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <FormField
      id={selectId}
      label={label}
      required={required}
      error={error}
      helperText={helperText}
    >
      <div className="ui-select-wrapper">
        <select
          {...props}
          id={selectId}
          required={required}
          className={`ui-form-control ui-select ${
            error ? "ui-form-control--error" : ""
          } ${className}`}
          aria-invalid={
            error ? true : props["aria-invalid"]
          }
          aria-describedby={describedBy || undefined}
        >
          <option value="" disabled>
            {placeholder}
          </option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="ui-select-icon"
          aria-hidden="true"
        />
      </div>
    </FormField>
  );
}

export default Select;