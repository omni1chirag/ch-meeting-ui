import { apiClient } from "@/lib/api-client";

export type NoShowPolicyDTO = {
  enabled: boolean;
  timezone: string;
  offHoursStart: string; // "HH:mm"
  offHoursEnd: string;   // "HH:mm"
  jobFrequencySeconds: number;
  graceMinutes: number;
  allowManualOverrideAfterAutomation: boolean;
  nextRunAt?: string | null;
};

export async function getNoShowPolicy(organizationId: string): Promise<NoShowPolicyDTO | null> {
  const res = await apiClient.get(`/admin/organizations/${organizationId}/no-show-policy`);
  return res.data?.data ?? null;
}

// Upsert (Create or Update)
export async function upsertNoShowPolicy(organizationId: string, payload: NoShowPolicyDTO) {
  const res = await apiClient.put(`/admin/organizations/${organizationId}/no-show-policy`, payload);
  return res.data?.data;
}

// Delete/Reset to defaults
export async function deleteNoShowPolicy(organizationId: string) {
  const res = await apiClient.delete(`/admin/organizations/${organizationId}/no-show-policy`);
  return res.data?.data;
}
