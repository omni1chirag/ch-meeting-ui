"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export interface ErrorPageProps {
  /** Numeric HTTP status code displayed as large background text */
  code: number;
  /** Short heading */
  title: string;
  /** Longer description below the heading */
  description: string;
  /** Icon node rendered inside the icon box */
  icon: React.ReactNode;
  /** Tailwind classes applied to the icon container (background / text color) */
  iconContainerClassName?: string;
  /**
   * Visual animation variant for the decorative ring around the icon:
   * - "ping"   — Tailwind animate-ping (one-shot expanding ring)
   * - "pulse"  — Tailwind animate-pulse (slow opacity pulse)
   * - "bounce" — Tailwind animate-bounce (vertical bounce)
   * - "float"  — CSS keyframe float (gentle up-down sway)
   * - "none"   — no ring animation
   */
  animationVariant?: "ping" | "pulse" | "bounce" | "float" | "none";
  /** Tailwind border/color classes for the animated ring */
  ringClassName?: string;
  /** Where the Home button links — defaults to "/admin" */
  homePath?: string;
  /** Label for the Home button — defaults to "Home" */
  homeLabel?: string;
}

export function ErrorPage({
  code,
  title,
  description,
  icon,
  iconContainerClassName = "bg-muted",
  animationVariant = "none",
  ringClassName = "border-border",
  homePath = "/admin",
  homeLabel = "Home",
}: ErrorPageProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const ringClasses: Record<string, string> = {
    ping: "animate-ping",
    pulse: "animate-pulse opacity-60",
    bounce: "animate-bounce",
    float: "animate-float",
    none: "",
  };

  return (
    <div className="flex h-full min-h-[60vh] items-center justify-center p-8">
      <div
        className={cn(
          "flex flex-col items-center text-center max-w-md transition-all duration-500",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        )}
      >
        {/* Icon with animated ring */}
        <div className="relative mb-6">
          <div
            className={cn(
              "flex h-24 w-24 items-center justify-center rounded-2xl [&>svg]:h-10 [&>svg]:w-10",
              iconContainerClassName,
            )}
          >
            {icon}
          </div>

          {animationVariant !== "none" && (
            <div
              className={cn(
                "absolute inset-0 rounded-2xl border-2 pointer-events-none",
                ringClassName,
                ringClasses[animationVariant],
              )}
            />
          )}
        </div>

        {/* Large code */}
        <p
          className={cn(
            "mb-1 text-8xl font-black text-foreground/10 select-none tabular-nums transition-all duration-500 delay-100",
            mounted ? "opacity-100" : "opacity-0",
          )}
        >
          {code}
        </p>

        <h1 className="mb-2 text-xl font-semibold text-foreground">{title}</h1>
        <p className="mb-8 text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Go back
          </Button>
          <Button size="sm" asChild className="gap-2">
            <Link href={homePath}>
              <Home className="h-4 w-4" />
              {homeLabel}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
