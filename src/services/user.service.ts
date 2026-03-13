import { UserFormValues } from "@/components/schema/user-form.schema";
import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import { ApiResponse, LabelValue, PaginationResponse } from "@/types/common";
import {
  UserListResponse,
  UserProfile,
  UserProfileRequest,
} from "@/types/user";
import { toast } from "sonner";

export async function fetchUsers(
  params: { page?: number; size?: number } = { page: 1, size: 10 }
): Promise<PaginationResponse<UserListResponse>> {
  const res = await apiClient.get(`/users`, {
    params,
  });

  if (!res.data) {
    throw new Error("Failed to fetch users");
  }

  return res.data?.data;
}

export async function updateUserStatus(
  userId: string,
  status: string
): Promise<void> {
  await apiClient
    .patch(`/users/${userId}/status`, {
      status,
    })
    .then(({ data }) => {
      toast.success(data?.message || "User status updated successfully");
    })
    .catch((err) => {
      if (err instanceof AppException) {
        toast.error(err.message || "Unexpected error occurred");
      } else {
        toast.error("Unexpected error occurred");
      }
    });
}

export async function updateProfile(
  values: UserProfileRequest
): Promise<boolean> {
  try {
    const { data } = await apiClient.post<ApiResponse<string>>(
      `/users/profile`,
      values
    );
    toast.success(data.message || "User updated successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return false;
  }
}

export async function updateUser(
  userId: string,
  values: UserFormValues
): Promise<boolean> {
  try {
    const { data } = await apiClient.put<ApiResponse<string>>(
      `/users/${userId}`,
      values
    );
    toast.success(data.message || "User updated successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return false;
  }
}

export async function createUser(values: UserFormValues): Promise<boolean> {
  try {
    const { data } = await apiClient.post<ApiResponse<string>>(
      `/users`,
      values
    );
    toast.success(data.message || "User created successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return false;
  }
}

export async function loadRoleLabels(): Promise<LabelValue[]> {
  try {
    const res = await apiClient.get<{ data: LabelValue[] }>("/roles/labels");
    return res.data.data;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return [];
  }
}

export async function fetchProfile(): Promise<UserProfile | null> {
  try {
    const res = await apiClient.get("/users/profile");
    return res.data.data;
  } catch (e) {
    if (e instanceof AppException) {
      toast.error(e.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return null;
  }
}

export async function updateUserAppearance(
  themeColor: string,
  accentColor: string,
  chatColorTheme: string
): Promise<boolean> {
  try {
    await apiClient.post<ApiResponse<string>>(`/users/appearance`, {
      themeColor,
      accentColor,
      chatColorTheme,
    });
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return false;
  }
}
