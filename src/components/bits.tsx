import {
  Database,
  Layers,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { CareerDirection, SkillId } from "../types";
import { levelLabel } from "../lib/scoring";

const ICONS: Record<CareerDirection["icon"], LucideIcon> = {
  Layers,
  ServerCog,
  Sparkles,
  Database,
  ShieldCheck,
  Wrench,
};

export function DirectionIcon({
  direction,
  className = "h-4 w-4",
}: {
  direction: CareerDirection;
  className?: string;
}) {
  const Icon = ICONS[direction.icon] ?? Layers;
  return <Icon className={className} strokeWidth={1.8} aria-hidden="true" />;
}

export function PageIntro({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div className="max-w-3xl">
        <div className="label-eyebrow mb-2">{eyebrow}</div>
        <h1 className="font-display text-[26px] font-bold leading-[1.15] tracking-tight text-ink sm:text-[32px]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-ink-muted">{description}</p>
      </div>
      {aside}
    </div>
  );
}

export function DemoNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.015] px-3 py-2 text-[11px] leading-relaxed text-ink-faint ${className}`}
    >
      <span className="mt-0.5 shrink-0 rounded border border-cyan-400/25 bg-cyan-500/10 px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-cyan-200">
        Demo
      </span>
      <span>{children}</span>
    </div>
  );
}

export function SkillMeter({ skill, level }: { skill: SkillId; level: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[12px] text-ink-muted">{skill}</span>
      <span className="flex items-center gap-2">
        <span className="flex gap-0.5" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`h-1.5 w-3.5 rounded-full ${i <= level ? "bg-indigo-400/80" : "bg-white/[0.08]"}`}
            />
          ))}
        </span>
        <span className="w-20 text-right text-[10.5px] text-ink-faint">{levelLabel(level)}</span>
      </span>
    </div>
  );
}

export function KeyValue({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="label-eyebrow">{label}</div>
      <div className="mt-1 text-[13px] font-medium text-ink">{value}</div>
    </div>
  );
}
