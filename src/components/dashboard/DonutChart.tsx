import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InfoTooltip } from '../ui/info-tooltip';

interface DonutChartProps {
  readonly title: string;
  readonly percentage: number;
  readonly color?: string;
  readonly tooltip?: string;
}

export function DonutChart({
  title,
  percentage,
  color = "#3b82f6",
  tooltip,
}: DonutChartProps) {
  const size = 180;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
 
  return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 transition-all">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </CardTitle>
          {tooltip && <InfoTooltip content={tooltip} />}
        </div>
      </CardHeader>
      <CardContent className="flex justify-center items-center py-6 sm:py-8">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="transform -rotate-90">
            {/* Background circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-gray-200 dark:text-gray-700"
            />
            {/* Progress circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              {percentage}%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
