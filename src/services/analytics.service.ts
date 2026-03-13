import { apiClient } from '@/lib/api-client';
import type { AnalysisApiData } from '@/types/analytics';
import { ApiResponse } from '@/types/common';

/**
 * Fetch meeting analysis data
 */
export async function fetchAnalysis(
    type: string,
    meetingId: string
): Promise<AnalysisApiData> {
    try {
        const response = await apiClient.get<ApiResponse<AnalysisApiData>>(`/analysis/view/${type}/${meetingId}`);
        return response?.data?.data as AnalysisApiData;
    }
    catch (error) {
        console.error('Error fetching meeting analysis:', error);
        throw error;
    }
}
