import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  clearLabel?: string;
  wrapperClassName?: string;
}

export function Input({
  onClear,
  clearLabel = "Clear input",
  wrapperClassName = "",
  className = "",
  value,
  type = "text",
  ...rest
}: InputProps) {
  const hasValue = typeof value === "string" ? value.length > 0 : Boolean(value);
  const inputClasses = ["ui-input", className].filter(Boolean).join(" ");
  const wrapperClasses = ["ui-input-wrap", wrapperClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClasses}>
      <input type={type} className={inputClasses} value={value} {...rest} />
      {onClear && hasValue && (
        <button
          type="button"
          className="ui-input-clear"
          onClick={onClear}
          aria-label={clearLabel}
        >
          ×
        </button>
      )}
    </div>
  );
}