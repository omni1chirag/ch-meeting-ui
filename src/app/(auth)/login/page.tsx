import { LoginForm } from "@/components/login-form";
import Image from "next/image";

export default function LoginPage() {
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
          <span className="text-2xl font-semibold">Communication Hub</span>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}