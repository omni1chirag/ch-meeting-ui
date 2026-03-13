import { LoginForm } from "@/components/login-form";
import { apiServerFetch } from "@/lib/api-server-client";
import { ApiResponse } from "@/types/common";
import { SessionUser } from "@/types/user";
import Image from "next/image";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const getSessionUser = async (): Promise<SessionUser | null> => {
    try {
      const res = await apiServerFetch<ApiResponse<SessionUser>>("/auth/me");
      return res.data || null;
    } catch {}
    return null;
  };

  const user = await getSessionUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      {/* Background image */}
      <Image
        src="/images/backgroundLoginSignup.jpg" // put image in /public/images
        alt="Background"
        fill
        priority
        className="object-cover"
      />

      {/* Dark blur overlay */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Card container */}
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2 text-white">
          <span className="text-lg font-semibold">Communication Hub</span>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
