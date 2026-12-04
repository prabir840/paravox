import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
};

const variants: Record<ButtonVariant, string> = {
  primary: "bg-cyan-400 text-slate-950 hover:bg-cyan-300",
  secondary: "border border-cyan-400/50 bg-blue-500/15 text-cyan-100 hover:bg-blue-500/25",
  danger: "border border-orange-400/60 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25",
  ghost: "text-cyan-200 hover:bg-cyan-400/10",
};

export function Button({ variant = "primary", loading = false, disabled, children, className = "", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={props.type ?? "button"}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {loading ? "Working…" : children}
    </button>
  );
}
