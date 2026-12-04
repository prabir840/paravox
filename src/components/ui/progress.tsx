type ProgressProps = {
  value: number;
  label?: string;
};

export function Progress({ value, label = "Progress" }: ProgressProps) {
  const clampedValue = Math.min(100, Math.max(0, value));
  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-4 text-sm text-[var(--hud-muted)]">
        <span>{label}</span><span>{Math.round(clampedValue)}%</span>
      </div>
      <div className="h-2 overflow-hidden bg-slate-800" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={clampedValue}>
        <div className="h-full bg-cyan-400 transition-[width]" style={{ width: `${clampedValue}%` }} />
      </div>
    </div>
  );
}
