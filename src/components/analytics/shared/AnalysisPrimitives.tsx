// components/analytics/shared/AnalysisPrimitives.tsx
// All primitives are dark/light aware via Tailwind dark: classes.
// Used by all 4 domain viewers.

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { InfoTooltip } from "@/components/ui/info-tooltip";

// ─── Score Ring Card ──────────────────────────────────────────────────────────
interface ScoreRingCardProps {
  title: string;
  tooltip: string;
  gradientFrom: string; // hex e.g. "#f59e0b"
  gradientTo: string;   // hex e.g. "#d97706"
  value: number;        // 0–100 (ring fill percentage)
  label: React.ReactNode;
}

export function ScoreRingCard({
  title,
  tooltip,
  gradientFrom,
  gradientTo,
  value,
  label,
}: ScoreRingCardProps) {
  const size = 88;
  const r = 34;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(Math.max(value, 0), 100) / 100) * circ;
  const gradId = `ring-${title.replace(/\s+/g, "")}`;

  return (
    <Card className="border border-border bg-card shadow-sm">
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            {title}
          </CardTitle>
          <InfoTooltip content={tooltip} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center pb-4 px-4 gap-2">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gradientFrom} />
              <stop offset="100%" stopColor={gradientTo} />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx={cx} cy={cy} r={r}
            fill="none"
            strokeWidth="8"
            className="stroke-muted"
          />
          {/* Progress */}
          <circle
            cx={cx} cy={cy} r={r}
            fill="none"
            strokeWidth="8"
            stroke={`url(#${gradId})`}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cy})`}
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
          <text
            x={cx} y={cy + 5}
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            className="fill-foreground"
          >
            {Math.round(value)}%
          </text>
        </svg>
        <div className="text-center">{label}</div>
      </CardContent>
    </Card>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
interface SectionCardProps {
  title: string;
  tooltip?: string;
  children: React.ReactNode;
  className?: string;
}

export function SectionCard({ title, tooltip, children, className = "" }: SectionCardProps) {
  return (
    <Card className={`border border-border bg-card shadow-sm ${className}`}>
      <CardHeader className="pb-2 pt-4 px-5">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-bold text-primary">{title}</CardTitle>
          {tooltip && <InfoTooltip content={tooltip} />}
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-4">{children}</CardContent>
    </Card>
  );
}

// ─── Info Row ─────────────────────────────────────────────────────────────────
interface InfoRowProps {
  label: string;
  value?: string | null;
  tooltip?: string;
  mono?: boolean;
}

export function InfoRow({ label, value, tooltip, mono = false }: InfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-border last:border-0">
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {tooltip && <InfoTooltip content={tooltip} />}
      </div>
      <span
        className={`text-xs text-right text-foreground max-w-[60%] leading-relaxed ${
          mono ? "font-mono" : ""
        }`}
      >
        {value || "Not mentioned"}
      </span>
    </div>
  );
}

// ─── Score Meter (progress bar) ───────────────────────────────────────────────
interface ScoreMeterProps {
  label: string;
  value: number; // 1–10
  tooltip?: string;
}

export function ScoreMeter({ label, value, tooltip }: ScoreMeterProps) {
  const colorClass =
    value >= 8
      ? "text-emerald-600 dark:text-emerald-400"
      : value >= 5
      ? "text-amber-600 dark:text-amber-400"
      : "text-red-600 dark:text-red-400";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          {tooltip && <InfoTooltip content={tooltip} />}
        </div>
        <span className={`text-xs font-bold ${colorClass}`}>{value}/10</span>
      </div>
      <Progress value={value * 10} className="h-1.5" />
    </div>
  );
}

// ─── Prose Block ──────────────────────────────────────────────────────────────
type AccentColor = "blue" | "green" | "red" | "purple" | "teal" | "amber" | "gray";

const ACCENT_BORDER: Record<AccentColor, string> = {
  blue:   "border-l-blue-500   dark:border-l-blue-400",
  green:  "border-l-emerald-500 dark:border-l-emerald-400",
  red:    "border-l-red-500    dark:border-l-red-400",
  purple: "border-l-purple-500 dark:border-l-purple-400",
  teal:   "border-l-teal-500   dark:border-l-teal-400",
  amber:  "border-l-amber-500  dark:border-l-amber-400",
  gray:   "border-l-gray-400   dark:border-l-gray-500",
};

interface ProseBlockProps {
  label: string;
  value?: string | null;
  tooltip?: string;
  accent?: AccentColor;
}

export function ProseBlock({ label, value, tooltip, accent = "blue" }: ProseBlockProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <h4 className={`text-xs font-semibold text-foreground border-l-4 ${ACCENT_BORDER[accent]} pl-2`}>
          {label}
        </h4>
        {tooltip && <InfoTooltip content={tooltip} />}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed bg-muted/50 rounded-md px-3 py-2">
        {value || "Not mentioned"}
      </p>
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
type BadgeVariant = "green" | "red" | "amber" | "blue" | "gray" | "purple";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  green:  "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-transparent",
  red:    "bg-red-100     text-red-800     dark:bg-red-900/30     dark:text-red-300     border-transparent",
  amber:  "bg-amber-100   text-amber-800   dark:bg-amber-900/30   dark:text-amber-300   border-transparent",
  blue:   "bg-blue-100    text-blue-800    dark:bg-blue-900/30    dark:text-blue-300    border-transparent",
  gray:   "bg-muted       text-muted-foreground                                         border-transparent",
  purple: "bg-purple-100  text-purple-800  dark:bg-purple-900/30  dark:text-purple-300  border-transparent",
};

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export function StatusBadge({ label, variant = "gray" }: StatusBadgeProps) {
  return (
    <Badge className={`text-xs font-semibold px-2.5 py-0.5 ${BADGE_CLASSES[variant]}`}>
      {label}
    </Badge>
  );
}

// ─── SWOT Quad ────────────────────────────────────────────────────────────────
interface SwotQuadProps {
  strengths: string;
  weaknesses: string;
  opportunities: string;
  threats: string;
}

export function SwotQuad({ strengths, weaknesses, opportunities, threats }: SwotQuadProps) {
  const items = [
    {
      title: "Strengths",
      value: strengths,
      border: "border-l-emerald-500 dark:border-l-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      title: "Weaknesses",
      value: weaknesses,
      border: "border-l-red-500 dark:border-l-red-400",
      bg: "bg-red-50 dark:bg-red-950/20",
    },
    {
      title: "Opportunities",
      value: opportunities,
      border: "border-l-blue-500 dark:border-l-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      title: "Threats",
      value: threats,
      border: "border-l-purple-500 dark:border-l-purple-400",
      bg: "bg-purple-50 dark:bg-purple-950/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <div
          key={item.title}
          className={`rounded-lg border-l-4 ${item.border} ${item.bg} p-3`}
        >
          <p className="text-xs font-bold text-foreground mb-1">{item.title}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {item.value || "None"}
          </p>
        </div>
      ))}
    </div>
  );
}

// ─── Strip Row (summary status bar) ──────────────────────────────────────────
interface StripItem {
  label: string;
  badge?: string;
  badgeVariant?: BadgeVariant;
  value?: string; // plain text if no badge
}

interface StripRowProps {
  items: StripItem[];
}

export function StripRow({ items }: StripRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-5 rounded-xl border border-border bg-muted/30 px-5 py-3">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
            {item.label}
          </span>
          {item.badge ? (
            <StatusBadge label={item.badge} variant={item.badgeVariant ?? "gray"} />
          ) : (
            <span className="text-sm font-bold text-foreground">{item.value}</span>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Variant helpers ──────────────────────────────────────────────────────────
export function sentimentVariant(label: string): BadgeVariant {
  if (label === "Positive") return "green";
  if (label === "Negative") return "red";
  return "amber";
}

export function riskVariant(level: string): BadgeVariant {
  if (level === "High") return "red";
  if (level === "Low") return "green";
  return "amber";
}

export function confidenceVariant(level: string): BadgeVariant {
  if (level === "High") return "green";
  if (level === "Low") return "red";
  return "amber";
}