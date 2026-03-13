import { apiClient } from "@/lib/api-client";

export const fetchMasterOptions = async (
  group: string,
  component?: string
): Promise<MasterOption[]> => {
  try {
    const response = await apiClient.get("/common/options", {
      params: {
        group,
        component,
      },
    });

    return response.data ?? [];
  } catch (error) {
    console.error(`Error fetching master options for group=${group}`, error);
    throw error;
  }
};