import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import { SessionUser } from "@/types/user";
import { toast } from "sonner";

const getSessionUser = async (): Promise<SessionUser | null> => {
  try {
    const res = await apiClient.get("/auth/session-user");
    const data = res.data.data || res.data;
    
    return {
      userId: data.userId,
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      organizationId: data.organizationId,
      sessionId: data.sessionId,
      roles: data.roles || [data.roleName], 
      permissions: data.permissions || [],
      resourceScopes: data.resourceScopes || [],
    } as SessionUser;
  } catch (e) {
    if (e instanceof AppException) {
      // Don't toast on 401 - that's handled by interceptor
      if (Number(e.status) !== 401) {
        toast.error(e.message || "Unexpected error occurred");
      }
    }
    return null;
  }
};