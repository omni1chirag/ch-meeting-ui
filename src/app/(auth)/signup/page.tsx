// app/signup/page.tsx

import { SignupForm } from "@/components/signup-form";
import Image from "next/image";

export default function SignupPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-8">
      {/* Background */}
      <Image
        src="/images/backgroundLoginSignup.jpg"
        alt="Background"
        fill
        priority
        className="object-cover"
      />

      {/* Dark blur overlay */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-2xl">
        <div className="mb-6 flex items-center justify-center gap-2 text-white">
          <span className="text-lg font-semibold">Communication Hub</span>
        </div>

        <SignupForm />
      </div>
    </div>
  );
}
