import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LanguageDistribution as LanguageDistributionType } from '@/types/dashboard';
import { InfoTooltip } from '../ui/info-tooltip';
import { EmptyState } from './EmptyState';

interface LanguageDistributionProps {
  readonly data: LanguageDistributionType[]
}

export function LanguageDistribution({ data }: LanguageDistributionProps) {
  const filteredData = data.filter((item) => item.count > 0);
  const hasData = filteredData.length > 0;

   return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg text-gray-900 dark:text-white">
            Language Distribution
          </CardTitle>
          <InfoTooltip content="Distribution of meetings across different languages, showing usage patterns and preferences" />
        </div>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <div className="space-y-4">
            {filteredData.map((item) => (
              <div key={item.language}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm sm:text-base truncate text-gray-700 dark:text-gray-300">
                    {item.language}
                  </span>
                  <span className="text-sm sm:text-base shrink-0 text-gray-600 dark:text-gray-400">
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No language distribution data available" />
        )}
      </CardContent>
    </Card>
  );
}