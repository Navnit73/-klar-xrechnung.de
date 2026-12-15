"use client";

import { useId } from "react";

export function TextField({
  label,
  value,
  onChange,
  hint,
  suffix,
  prefix,
  placeholder,
  inputMode,
  type = "text",
  min,
  max,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  suffix?: string;
  prefix?: string;
  placeholder?: string;
  inputMode?: "decimal" | "numeric" | "text";
  type?: "text" | "date" | "email";
  min?: string;
  max?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className={`input-wrap ${prefix ? "input-prefix-wrap" : ""}`}>
        {prefix ? <span className="input-prefix">{prefix}</span> : null}
        <input
          id={id}
          className="input"
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          inputMode={inputMode}
          min={min}
          max={max}
          disabled={disabled}
        />
        {suffix ? <span className="input-suffix">{suffix}</span> : null}
      </div>
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
