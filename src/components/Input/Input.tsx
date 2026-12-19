import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./Input.module.css";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  error?: string;
  search?: boolean;
}

export default function Input({
  label,
  error,
  search = false,
  id,
  className = "",
  type,
  ...props
}: InputProps) {
  const inputType = search ? "search" : type ?? "text";

  return (
    <div className={styles.field}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      <input
        id={id}
        type={inputType}
        className={`${styles.input}${error ? ` ${styles.error}` : ""}${className ? ` ${className}` : ""}`}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={id ? `${id}-error` : undefined} className={styles.errorText} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
