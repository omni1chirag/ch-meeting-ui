import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import { SessionUser, SignupRequest } from "@/types/user";
import { toast } from "sonner";

const authenticate = async (
  username: string,
  password: string
): Promise<boolean> => {
  try {
    const body = new URLSearchParams();
    body.append("username", username);
    body.append("password", password);

    await apiClient.post("/auth/authenticate", body, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    toast.success("User logged in successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return false;
  }
};
const signUp = async (data: SignupRequest): Promise<boolean> => {
  try {
    await apiClient.post("/auth/guest-register", data);
    toast.success("User registered successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return false;
  }
};
const guestRegister = async (
  firstName: string,
  lastName: string,
  email?: string | null
): Promise<boolean> => {
  try {
    if (!firstName || firstName.trim().length < 2) {
      toast.warning("First name must be at least 2 characters long.");
      return false;
    }

    if (!lastName || lastName.trim().length < 2) {
      toast.warning("Last name must be at least 2 characters long.");
      return false;
    }

    await apiClient.post("/auth/guest-register", {
      firstName,
      lastName,
      email,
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
};

const getSessionUser = async (): Promise<SessionUser | null> => {
  try {
    const res = await apiClient.get("/auth/me");
    return res.data.data;
  } catch (e) {
    if (e instanceof AppException) {
      toast.error(e.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return null;
  }
};

const logout = async (): Promise<void> => {
  try {
    await apiClient.post("/auth/logout");
    toast.success("User logged out successfully");
  } catch (e) {
    if (e instanceof AppException) {
      toast.error(e.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
  }
};

const forgotPassword = async (email: string): Promise<boolean> => {
  try {
    await apiClient.post("/auth/password/forgot", { email });
    toast.success("OTP sent (if email is registered).");
    return true;
  } catch (err) {
    if (err instanceof AppException) toast.error(err.message || "Failed to send OTP");
    else toast.error("Unexpected error occurred");
    return false;
  }
};

const verifyResetOtp = async (email: string, otp: string): Promise<string | null> => {
  try {
    const res = await apiClient.post("/auth/password/verify-otp", { email, otp });
    // your /me returns res.data.data -> so follow same
    return res.data.data.resetToken as string;
  } catch (err) {
    if (err instanceof AppException) toast.error(err.message || "OTP verification failed");
    else toast.error("Unexpected error occurred");
    return null;
  }
};

const resetPassword = async (
  resetToken: string,
  newPassword: string,
  confirmPassword: string
): Promise<boolean> => {
  try {
    await apiClient.post("/auth/password/reset", { resetToken, newPassword, confirmPassword });
    toast.success("Password reset successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) toast.error(err.message || "Reset failed");
    else toast.error("Unexpected error occurred");
    return false;
  }
};

const changePassword = async (
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Promise<boolean> => {
  try {
    await apiClient.post("/auth/password/change", { currentPassword, newPassword, confirmPassword });
    toast.success("Password changed successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) toast.error(err.message || "Change password failed");
    else toast.error("Unexpected error occurred");
    return false;
  }
};

export { authenticate, signUp, logout, getSessionUser, guestRegister, forgotPassword, verifyResetOtp, resetPassword, changePassword };
