import type { InputHTMLAttributes } from "react";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...inputProps } = props;
  return <input className={`text-input ${className ?? ""}`.trim()} {...inputProps} />;
}
