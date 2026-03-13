'use client';

import { useState, useEffect } from 'react';
import {
  Video,
  Clock,
  TrendingUp,
  Activity,
  Target,
  Users,
} from 'lucide-react';

import { DashboardData } from '@/types/dashboard';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { DonutChart } from '@/components/dashboard/DonutChart';
import { MeetingStatusDistribution } from '@/components/dashboard/MeetingStatusDistribution';
import { LanguageDistribution } from '@/components/dashboard/LanguageDistribution';
import { RecentMeetings } from '@/components/dashboard/RecentMeetings';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { DashboardAPI } from '@/services/dashboard.service';
import { useUser } from '@/components/context/user-context';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [dateRange, setDateRange] = useState('30');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = useUser()?.user?.userId;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await DashboardAPI.getUserDashboard(
          userId,
          Number.parseInt(dateRange)
        );
        setData(result);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : 'Failed to load dashboard';
        setError(errorMessage);
        toast.error('Error', {
          description: errorMessage,
        });
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchData();
    }
  }, [userId, dateRange]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <Alert variant="destructive">
            <AlertDescription>Failed to load dashboard data</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <DashboardHeader
          isAdmin={false}
          userId={userId}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
        />

        {/* Top Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Total Meetings" value={data.metrics.totalMeetings} icon={Video} variant="primary" />
          <MetricCard title="Total Duration" value={`${data.metrics.totalDuration}m`} icon={Clock} variant="primary" />
          <MetricCard title="Average Duration" value={`${data.metrics.averageDuration}m`} icon={TrendingUp} variant="success" />
          <MetricCard title="Active Meetings" value={data.metrics.activeMeetings} icon={Activity} variant="destructive" />
        </div>

        {/* Aggregate Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricCard title="Average Sentiment Score" value={`${data.metrics.avgSentiment}/10`} icon={Target} variant="warning" />
          <MetricCard title="Average Call Quality" value={`${data.metrics.avgCallQuality}/10`} icon={Activity} variant="info" />
          <MetricCard title="Positive Conversations" value={`${data.metrics.positiveConversations ? data.metrics.positiveConversations : 0}/${data.metrics.maxPositiveConversations ? data.metrics.maxPositiveConversations : 0}`} icon={TrendingUp} variant="success" />
        </div>

        {/* Status & Language */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <MeetingStatusDistribution data={data.statusDistribution} />
          <LanguageDistribution data={data.languageDistribution} />
        </div>

        {/* Donut Charts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <DonutChart
            title={data.charts.overallScore.label}
            percentage={data.charts.overallScore.value}
          />
          <DonutChart
            title={data.charts.accentDistribution.label}
            percentage={data.charts.accentDistribution.value}
            color="hsl(var(--secondary))"
          />
        </div>

        {/* Recent Meetings */}
        <RecentMeetings meetings={data.recentMeetings} />

        {/* Bottom Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricCard
            title="Completion Rate"
            value={`${data.metrics.completionRate}%`}
            subtitle="Meetings successfully completed"
            icon={Target}
            variant="success"
          />
          <MetricCard
            title="Avg. Participants"
            value={data.metrics.avgParticipants}
            subtitle="Average participants per meeting"
            icon={Users}
            variant="primary"
          />
          <MetricCard
            title="Platform Utilization"
            value={`${data.metrics.platformUtilization}%`}
            subtitle="AI features utilization rate"
            icon={Activity}
            variant="primary"
          />
        </div>
      </div>
    </div>
  );
}