import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "quiet";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
  href?: never;
};

type ButtonLinkProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  href: string;
  className?: string;
  "aria-label"?: string;
  target?: string;
  rel?: string;
};

function buttonClass(variant: ButtonVariant, className = "") {
  return `button button--${variant} ${className}`.trim();
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonClass(variant, className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  children,
  variant = "primary",
  className,
  href,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, className)} href={href} {...props}>
      {children}
    </Link>
  );
}
