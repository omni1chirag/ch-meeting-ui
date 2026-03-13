"use client";

import { TeamType } from "@/hooks/admin/use-team-types";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import {
    BarChart3,
    BookOpen,
    Briefcase,
    Building2,
    Code2,
    Cpu,
    Crown,
    FlaskConical,
    Globe,
    GraduationCap,
    HandshakeIcon,
    HeadphonesIcon,
    Landmark,
    Layers,
    LayoutGrid,
    Link2,
    Loader2,
    Megaphone,
    PackageOpen,
    Paintbrush2,
    PiggyBank,
    Radio,
    Rocket,
    Scale,
    Server,
    ShieldCheck,
    ShoppingCart,
    Sparkles,
    Star,
    Stethoscope,
    Tag,
    Truck,
    Users2,
    Wrench,
    Zap,
} from "lucide-react";

// ─── Exported icon resolver (also used by page.tsx card & filter) ─────────────

const TYPE_ICON_MAP: Record<string, LucideIcon> = {
  ENGINEERING: Code2,
  SOFTWARE: Code2,
  DEVELOPMENT: Code2,
  PRODUCT: PackageOpen,
  DESIGN: Paintbrush2,
  UX: Paintbrush2,
  CREATIVE: Paintbrush2,
  MARKETING: Megaphone,
  GROWTH: Megaphone,
  SALES: Briefcase,
  REVENUE: Briefcase,
  FINANCE: Landmark,
  ACCOUNTING: PiggyBank,
  HR: HandshakeIcon,
  HUMAN_RESOURCES: HandshakeIcon,
  PEOPLE: HandshakeIcon,
  OPERATIONS: Wrench,
  OPS: Wrench,
  LEGAL: Scale,
  COMPLIANCE: Scale,
  EXECUTIVE: Crown,
  LEADERSHIP: Crown,
  MANAGEMENT: Crown,
  CUSTOMER_SUCCESS: Star,
  CX: Star,
  DATA___ANALYTICS: BarChart3,
  DATA_ANALYTICS: BarChart3,
  ANALYTICS: BarChart3,
  DATA: BarChart3,
  INFRASTRUCTURE: Server,
  DEVOPS: Server,
  PLATFORM: Layers,
  GENERAL: LayoutGrid,
  PARTNERSHIPS: Link2,
  PROCUREMENT: ShoppingCart,
  SECURITY: ShieldCheck,
  SUPPORT: HeadphonesIcon,
  HELP_DESK: HeadphonesIcon,
  RESEARCH: FlaskConical,
  R_D: FlaskConical,
  QUALITY_ASSURANCE: ShieldCheck,
  QA: ShieldCheck,
  INTERNATIONAL: Globe,
  GLOBAL: Globe,
  AI: Cpu,
  ML: Cpu,
  INNOVATION: Rocket,
  STRATEGY: Rocket,
  ENTERPRISE: Building2,
  COMMUNITY: Users2,
  EDUCATION: BookOpen,
  TRAINING: GraduationCap,
  LEARNING: GraduationCap,
  MEDICAL: Stethoscope,
  CLINICAL: Stethoscope,
  LOGISTICS: Truck,
  SUPPLY_CHAIN: Truck,
  COMMUNICATIONS: Radio,
  DIGITAL: Zap,
};

export function resolveTypeIcon(typeKey: string): LucideIcon {
  const key = typeKey.toUpperCase().replace(/[\s\-&\/]/g, "_");
  return TYPE_ICON_MAP[key] ?? Tag;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface TeamTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  teamTypes?: TeamType[];
  isLoading?: boolean;
  disabled?: boolean;
}

export function TeamTypeSelector({
  value,
  onChange,
  teamTypes,
  isLoading,
  disabled,
}: TeamTypeSelectorProps) {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-1">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Loading types…
      </div>
    );
  }

  if (!teamTypes || teamTypes.length === 0) {
    return (
      <p className="text-xs text-muted-foreground py-1">
        No types available for this organization.
      </p>
    );
  }

  // isSystem=true → seeded default types (Engineering, Sales, etc.)
  // isSystem=false → org-created custom types
  const systemTypes = teamTypes.filter((t) => t.isSystem && t.active);
  const customTypes = teamTypes.filter((t) => !t.isSystem && t.active);

  return (
    <div
      className={cn("space-y-3", disabled && "pointer-events-none opacity-50")}
    >
      {/* No type pill */}
      <div className="flex flex-wrap gap-1.5">
        <TypePill
          label="No type"
          icon={Tag}
          isSelected={!value || value === "none"}
          onClick={() => onChange("none")}
          variant="muted"
        />
      </div>

      {/* Standard / system types */}
      {systemTypes.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
            Standard
          </p>
          <div className="flex flex-wrap gap-1.5">
            {systemTypes.map((t) => (
              <TypePill
                key={t.teamTypeId}
                label={t.displayName}
                icon={resolveTypeIcon(t.typeKey)}
                isSelected={value === t.typeKey}
                onClick={() =>
                  onChange(value === t.typeKey ? "none" : t.typeKey)
                }
                tooltip={t.description}
                variant="default"
              />
            ))}
          </div>
        </div>
      )}

      {/* Org-custom types */}
      {customTypes.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1">
            <Sparkles className="h-2.5 w-2.5" />
            Organization Custom
          </p>
          <div className="flex flex-wrap gap-1.5">
            {customTypes.map((t) => (
              <TypePill
                key={t.teamTypeId}
                label={t.displayName}
                icon={resolveTypeIcon(t.typeKey)}
                isSelected={value === t.typeKey}
                onClick={() =>
                  onChange(value === t.typeKey ? "none" : t.typeKey)
                }
                tooltip={t.description}
                variant="custom"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Pill ─────────────────────────────────────────────────────────────────────

interface TypePillProps {
  label: string;
  icon: LucideIcon;
  isSelected: boolean;
  onClick: () => void;
  tooltip?: string;
  variant: "default" | "muted" | "custom";
}

function TypePill({
  label,
  icon: Icon,
  isSelected,
  onClick,
  tooltip,
  variant,
}: TypePillProps) {
  return (
    <button
      type="button"
      title={tooltip}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        "transition-all duration-150 select-none",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isSelected &&
          "border-primary bg-primary text-primary-foreground shadow-sm",
        !isSelected &&
          variant === "muted" &&
          "border-dashed border-border bg-transparent text-muted-foreground hover:bg-muted/50",
        !isSelected &&
          variant === "default" &&
          "border-border bg-muted/30 text-foreground hover:border-primary/40 hover:bg-muted/60",
        !isSelected &&
          variant === "custom" &&
          "border-violet-500/30 bg-violet-500/5 text-violet-400 hover:border-violet-500/60 hover:bg-violet-500/10",
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {label}
    </button>
  );
}
