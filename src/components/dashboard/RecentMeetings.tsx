import { Video } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { Meeting } from '@/types/dashboard';
import { InfoTooltip } from '../ui/info-tooltip';
import { getStatusBadgeClass } from '@/lib/utils/getStatusBadgeClass';

interface RecentMeetingsProps {
  readonly meetings: Meeting[];
}

export function RecentMeetings({ meetings }: RecentMeetingsProps) {
  return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg text-gray-900 dark:text-white">
            Recent Meetings
          </CardTitle>
          <InfoTooltip content="Your most recent meetings with status, duration, and role information" />
        </div>
      </CardHeader>
      <CardContent className="scroll-area">
        {meetings.length === 0 ? (
          <EmptyState message="No recent meetings found" />
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="p-3 rounded-lg shrink-0 self-start bg-blue-100 dark:bg-blue-900/30">
                  <Video className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-medium text-sm sm:text-base truncate text-gray-900 dark:text-white">
                      {meeting.name}
                    </h4>
                    <Badge className={getStatusBadgeClass(meeting.status)}>
                      {meeting.status}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={meeting.isHost 
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700'
                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700'
                      }
                    >
                      {meeting.isHost ? 'Host' : 'Participant'}
                    </Badge>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                    {meeting.date}
                  </p>
                </div>
                <div className="flex sm:flex-col gap-4 sm:gap-1 sm:text-right shrink-0">
                  <div className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                    Duration: {meeting.duration}
                  </div>
                  <div className="text-gray-500 dark:text-gray-500 text-xs">
                    {meeting.language}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}