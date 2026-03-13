import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { InfoTooltip } from '../ui/info-tooltip';

type MetricVariant = "primary" | "secondary" | "success" | "warning" | "destructive" | "info";

interface MetricCardProps {
  readonly title: string;
  readonly value: string | number;
  readonly icon?: LucideIcon;
  readonly subtitle?: string;
  readonly variant?: MetricVariant;
  readonly tooltip?: string;
}

const variantStyles: Record<
  MetricVariant,
  { icon: string; bg: string }
> = {
  primary: {
    icon: "text-primary",
    bg: "bg-primary/10",
  },
  secondary: {
    icon: "text-secondary",
    bg: "bg-secondary/10",
  },
  success: {
    icon: "text-green-500",
    bg: "bg-green-500/10",
  },
  warning: {
    icon: "text-yellow-500",
    bg: "bg-yellow-500/10",
  },
  destructive: {
    icon: "text-destructive",
    bg: "bg-destructive/10",
  },
  info: {
    icon: "text-cyan-500",
    bg: "bg-cyan-500/10",
  },
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  subtitle,
  variant = "primary",
  tooltip,
}: MetricCardProps) {
  const styles = variantStyles[variant];

  return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 transition-all hover:shadow-md dark:hover:shadow-gray-700/50">
      <CardContent className="p-4 sm:p-6">
        {/* Header Row: Title/Tooltip on left, Icon on right */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {title}
            </p>
            {tooltip && <InfoTooltip content={tooltip} />}
          </div>

          {Icon && (
            <div className={`p-2 rounded-xl shrink-0 ${styles.bg}`}>
              <Icon className={`w-5 h-5 ${styles.icon}`} />
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="space-y-1">
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            {value}
          </h3>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {subtitle}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}