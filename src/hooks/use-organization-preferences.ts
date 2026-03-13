import { useQuery } from "@tanstack/react-query";
import { getNoShowPolicy, NoShowPolicyDTO } from "@/services/admin/no-show-policy.service";
import { useProfile } from "@/components/context/profile-provider";

export function useOrganizationPreferences() {
    const { orgId } = useProfile();

    const query = useQuery<NoShowPolicyDTO | null>({
        queryKey: ["organizationPreferences", orgId],
        queryFn: async () => {
            if (!orgId) return null;
            return getNoShowPolicy(orgId);
        },
        enabled: !!orgId,
        // Adjust staleTime/cacheTime depending on requirements.
        // E.g., stay fresh for 5 minutes, keep in cache for 30 minutes
        staleTime: 5 * 60 * 1000,
    });

    return {
        policy: query.data,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}
