import { AlertTriangle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { Badge, ProgressBar } from "./ui";

export function Toasts() {
  const { toasts, dismissToast } = useCareer();
  if (!toasts.length) return null;

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />,
    info: <Info className="h-4 w-4 text-indigo-300" aria-hidden="true" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />,
  };

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-1/2 z-[95] flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-4 sm:left-auto sm:right-4 sm:translate-x-0 lg:left-[calc(248px+24px)] lg:right-auto"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-white/[0.1] bg-[#101016]/95 p-3.5 shadow-2xl backdrop-blur-xl animate-fade-up"
        >
          <span className="mt-0.5">{icons[t.tone]}</span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-ink">{t.title}</div>
            {t.description && (
              <div className="mt-0.5 text-[12px] leading-relaxed text-ink-muted">{t.description}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-ink-ghost hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function DemoOverlay() {
  const { demo, score } = useCareer();
  if (!demo.active) return null;

  const steps = [
    "Complete vector databases module",
    "Ship Resume RAG evaluator",
    "Land an open-source contribution",
    "Surface a new job match",
  ];

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[70] hidden w-[320px] animate-fade-up lg:block">
      <div className="pointer-events-auto rounded-2xl border border-indigo-400/25 bg-[#0d0d16]/95 p-4 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-300" aria-hidden="true" />
          <span className="label-eyebrow text-indigo-200">Simulating 30 days</span>
          <Badge tone="violet" className="ml-auto">
            Demo only
          </Badge>
        </div>
        <ProgressBar
          value={((demo.step + 1) / demo.total) * 100}
          className="mt-3"
          label="Simulation progress"
        />
        <ol className="mt-3 space-y-2">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2 text-[12px]">
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] font-mono ${
                  i < demo.step
                    ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                    : i === demo.step
                      ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                      : "border-white/[0.1] text-ink-ghost"
                }`}
              >
                {i < demo.step ? "✓" : i + 1}
              </span>
              <span className={i <= demo.step ? "text-ink" : "text-ink-ghost"}>{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[10.5px] leading-relaxed text-ink-ghost">
          Sample data only. No applications are submitted and no external accounts change. Current
          readiness: {score.total}%.
        </p>
      </div>
    </div>
  );
}
