import type { HTMLAttributes, ReactNode } from "react";

type CardProps = HTMLAttributes<HTMLElement> & {
  title?: string;
  titleLevel?: 2 | 3;
  eyebrow?: string;
  footer?: ReactNode;
};

export function Card({ title, titleLevel = 2, eyebrow, footer, children, className = "", ...props }: CardProps) {
  const Title = titleLevel === 3 ? "h3" : "h2";

  return (
    <section className={`border border-cyan-400/25 bg-[var(--hud-panel)]/90 shadow-[var(--hud-glow-cyan)] ${className}`} {...props}>
      {(eyebrow || title) ? <header className="border-b border-cyan-400/15 px-5 py-4">
        {eyebrow ? <p className="hud-label">{eyebrow}</p> : null}
        {title ? <Title className="mt-1 text-lg font-semibold text-white">{title}</Title> : null}
      </header> : null}
      <div className="p-5">{children}</div>
      {footer ? <footer className="border-t border-cyan-400/15 px-5 py-4">{footer}</footer> : null}
    </section>
  );
}
