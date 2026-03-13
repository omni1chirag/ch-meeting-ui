import { Circle} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusDistribution } from '@/types/dashboard';
import { InfoTooltip } from '../ui/info-tooltip';
import { EmptyState } from './EmptyState';
import { getStatusColor } from '@/lib/utils/getStatusBadgeClass';

interface MeetingStatusDistributionProps {
  readonly data: StatusDistribution[];
}

export function MeetingStatusDistribution({
  data,
}: MeetingStatusDistributionProps) {
  const hasData = data.length > 0

  return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg text-gray-900 dark:text-white">
            Meeting Status Distribution
          </CardTitle>
          <InfoTooltip content="Breakdown of all meetings by their current status (live, completed, scheduled, etc.)" />
        </div>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <div className="space-y-3">
            {data.map((item) => (
              <div key={item.status} className="flex items-center justify-between py-2 sm:py-3">
                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                  <Circle className="w-3 h-3 fill-current shrink-0" style={{ color: `${getStatusColor(item.status)}` }} />
                  <span className="text-sm sm:text-base truncate text-gray-700 dark:text-gray-300">
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white">
                    {item.count}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">
                    ({item.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No meeting status data available" />
        )}
      </CardContent>
    </Card>
  );
}
