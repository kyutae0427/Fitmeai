import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 disabled:bg-ink-200 disabled:text-ink-500 disabled:cursor-not-allowed shadow-sm",
  secondary:
    "bg-white text-ink-900 border border-ink-200 hover:border-brand-400",
  ghost: "text-ink-700 hover:text-brand-600",
};

const BASE =
  "inline-flex items-center justify-center font-medium rounded-xl px-5 py-3 text-sm transition-colors";

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      {...props}
      className={`${BASE} ${VARIANT[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${BASE} ${VARIANT[variant]} ${className}`}>
      {children}
    </Link>
  );
}
