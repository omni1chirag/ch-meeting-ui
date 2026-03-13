export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
}

export interface DashboardMetrics {
  totalMeetings: number;
  totalDuration: number;
  averageDuration: number;
  activeMeetings: number;
  completionRate: number;
  avgParticipants: number;
  platformUtilization: number;
  avgSentiment: number;
  avgCallQuality: number;
  positiveConversations: number;
  maxPositiveConversations: number;
}

export interface StatusDistribution {
  status: string;
  count: number;
  percentage: number;
  color: string;
}

export interface LanguageDistribution {
  language: string;
  count: number;
  percentage: number;
}

export interface Meeting {
  id: string;
  name: string;
  date: string;
  status: string;
  language: string;
  duration: string;
  participants: number;
  isHost: boolean;
}

export interface ChartData {
  value: number;
  label: string;
}

export interface DashboardData {
  user: User;
  metrics: DashboardMetrics;
  statusDistribution: StatusDistribution[];
  languageDistribution: LanguageDistribution[];
  recentMeetings: Meeting[];
  charts: {
    overallScore: ChartData;
    accentDistribution: ChartData;
  };
}