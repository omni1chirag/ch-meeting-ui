import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/common";
import { DashboardData, User } from "@/types/dashboard";

export type ExportOptions = {
    format: "csv" | "json" | "xlsx";
    includeMetrics: boolean;
    includeMeetings: boolean;
    includeActions: boolean;
    includeAnalytics: boolean;
}

export interface BackendDashboardResponse {
    user: {
        id: string;
        name: string;
        email: string;
        avatar?: string;
    };
    metrics: {
        totalMeetings: number;
        totalDurationMinutes: number;
        averageDurationMinutes: number;
        activeMeetings: number;
        completionRate: number;
        avgParticipants: number;
        platformUtilization: number;
        avgSentiment: number;
        avgCallQuality: number;
        positiveConversations: number;
        maxPositiveConversations: number;
    };
    statusDistribution: Array<{
        status: string;
        count: number;
        percentage: number;
        color: string;
    }>;
    languageDistribution: Array<{
        language: string;
        count: number;
        percentage: number;
    }>;
    recentMeetings: Array<{
        id: string;
        name: string;
        date: string;
        status: string;
        language: string;
        duration: string;
        participants: number;
        host: boolean;
    }>;
    charts: {
        overallScore: {
            value: number;
            label: string;
        };
        accentDistribution: {
            value: number;
            label: string;
        };
    };
}

export class DashboardAPI {
    /**
     * Get dashboard for current authenticated user
     */
    static async getUserDashboard(userId: string, dateRange: number = 30): Promise<DashboardData> {
        try {
            const response = await apiClient.get<ApiResponse<BackendDashboardResponse>>(
                `/dashboard/user/${userId}?days=${dateRange}`
            );

            return this.transformBackendResponse(response?.data?.data as BackendDashboardResponse);
        } catch (error) {
            console.error('Error fetching user dashboard:', error);
            throw error;
        }
    }

    /**
     * Get dashboard for current user (using JWT token)
     */
    static async getMyDashboard(dateRange: number = 30): Promise<DashboardData> {
        try {
            const response = await apiClient.get<ApiResponse<BackendDashboardResponse>>(
                `/dashboard/me?days=${dateRange}`
            );

            return this.transformBackendResponse(response?.data?.data as BackendDashboardResponse);
        } catch (error) {
            console.error('Error fetching my dashboard:', error);
            throw error;
        }
    }

    /**
     * Admin: Get dashboard for specific user
     */
    static async getAdminDashboard(
        targetUserId: string,
        dateRange: number = 30
    ): Promise<DashboardData> {
        try {
            const response = await apiClient.get<ApiResponse<BackendDashboardResponse>>(
                `/admin/dashboard/user/${targetUserId}?days=${dateRange}`
            );

            return this.transformBackendResponse(response?.data?.data as BackendDashboardResponse);
        } catch (error) {
            console.error('Error fetching admin dashboard:', error);
            throw error;
        }
    }

    /**
     * Admin: Search users
     */
    static async getUsers(): Promise<User[]> {
        try {
            const users = await apiClient.get<ApiResponse<Array<{
                id: string;
                name: string;
                email: string;
                avatar?: string;
            }>>>(`/users/all`);

            return (users?.data?.data?.map(u => ({
                id: u.id,
                name: u.name,
                email: u.email,
                avatar: u.avatar || null
            }))) || [];
        } catch (error) {
            console.error('Error searching users:', error);
            throw error;
        }
    }

    /**
     * Admin: Get global statistics
     */
    static async getGlobalStats(dateRange: number = 30): Promise<DashboardData> {
        try {
            const response = await apiClient.get<ApiResponse<BackendDashboardResponse>>(
                `/admin/dashboard/stats?days=${dateRange}`
            );

            return this.transformBackendResponse(response?.data?.data as BackendDashboardResponse);
        } catch (error) {
            console.error('Error fetching global stats:', error);
            throw error;
        }
    }

    /**
     * Transform backend response to frontend format
     */
    private static transformBackendResponse(response: BackendDashboardResponse): DashboardData {
        return {
            user: {
                id: response.user.id,
                name: response.user.name,
                email: response.user.email,
                avatar: response.user.avatar || null
            },
            metrics: {
                totalMeetings: response.metrics.totalMeetings,
                totalDuration: response.metrics.totalDurationMinutes,
                averageDuration: response.metrics.averageDurationMinutes,
                activeMeetings: response.metrics.activeMeetings,
                completionRate: response.metrics.completionRate,
                avgParticipants: response.metrics.avgParticipants,
                platformUtilization: response.metrics.platformUtilization,
                avgSentiment: response.metrics.avgSentiment,
                avgCallQuality: response.metrics.avgCallQuality,
                positiveConversations: response.metrics.positiveConversations,
                maxPositiveConversations: response.metrics.maxPositiveConversations
            },
            statusDistribution: response.statusDistribution.map(s => ({
                status: s.status,
                count: s.count,
                percentage: s.percentage,
                color: s.color
            })),
            languageDistribution: response.languageDistribution.map(l => ({
                language: l.language,
                count: l.count,
                percentage: l.percentage
            })),
            recentMeetings: response.recentMeetings.map(m => ({
                id: m.id,
                name: m.name,
                date: m.date,
                status: m.status,
                language: m.language,
                duration: m.duration,
                participants: m.participants,
                isHost: m.host
            })),
            charts: {
                overallScore: {
                    value: response.charts.overallScore?.value,
                    label: response.charts.overallScore?.label
                },
                accentDistribution: {
                    value: response.charts.accentDistribution?.value,
                    label: response.charts.accentDistribution?.label
                }
            }
        };
    }

    /**
     * Export analytics data
     */
    static async exportAnalytics(
        userId: string,
        startDate: string,
        endDate: string,
        options: ExportOptions
    ): Promise<Blob> {

        try {
            const response = await apiClient.get<Blob>(
                `/dashboard/user/${userId}/export?startDate=${startDate}&endDate=${endDate}&format=${options.format}&includeMetrics=${options.includeMetrics}&includeMeetings=${options.includeMeetings}&includeActions=${options.includeActions}&includeAnalytics=${options.includeAnalytics}`
                , { responseType: 'blob' }
                );
            if (!response) {
                throw new Error(`Export failed: No response from server`);
            }

            return response.data;
        } catch (error) {
            console.error('Error exporting analytics:', error);
            throw error;
        }
    }
}