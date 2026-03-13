"use client";

import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Segment label map — maps URL path segments → human readable labels
// ─────────────────────────────────────────────────────────────────────────────

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  users: "Users",
  roles: "Roles",
  permissions: "Permissions",
  organizations: "Organizations",
  teams: "Teams",
  memberships: "Memberships",
  features: "Features",
  edit: "Edit",
  invite: "Invite",
  create: "Create",
  profile: "Profile",
  settings: "Settings",
  overrides: "Overrides",
  types: "Types",
};

interface Crumb {
  label: string;
  href: string;
  isLast: boolean;
}

function buildCrumbs(pathname: string): { crumbs: Crumb[]; adminHome: string } {
  // Strip leading slash, split
  const segments = pathname.replace(/^\//, "").split("/");

  // Only build crumbs for paths that contain "admin"
  const adminIdx = segments.indexOf("admin");
  if (adminIdx === -1) return { crumbs: [], adminHome: "/admin" };

  // Build the prefix (everything before "admin").
  // Using an empty string start avoids the "//admin" double-slash bug
  // that occurred when adminIdx === 0 and href was initialised to "/".
  const prefix = segments.slice(0, adminIdx);
  const adminHome = prefix.length ? `/${prefix.join("/")}/admin` : "/admin";

  const relevant = segments.slice(adminIdx);
  const crumbs: Crumb[] = [];
  let href = prefix.length ? `/${prefix.join("/")}` : "";

  for (let i = 0; i < relevant.length; i++) {
    const seg = relevant[i];
    // href starts empty for root-level admin, so the first append produces "/admin"
    href = href ? `${href}/${seg}` : `/${seg}`;

    // Skip UUID segments — they're not navigable breadcrumb stops
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(
        seg
      );
    if (isUuid) {
      // Merge into previous label as "Detail" and update its href to include the ID
      if (crumbs.length > 0) {
        crumbs[crumbs.length - 1] = {
          ...crumbs[crumbs.length - 1],
          label: crumbs[crumbs.length - 1].label + " Detail",
          href,
          isLast: false,
        };
      }
      continue;
    }

    const label =
      SEGMENT_LABELS[seg] ?? seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, " ");
    crumbs.push({ label, href, isLast: false });
  }

  // Mark last crumb (handles the case where a UUID was the terminal segment)
  if (crumbs.length > 0) {
    crumbs[crumbs.length - 1].isLast = true;
  }

  return { crumbs, adminHome };
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

interface AdminBreadcrumbsProps {
  className?: string;
  /** Override the auto-generated crumbs with static ones */
  override?: Array<{ label: string; href?: string }>;
}

export function AdminBreadcrumbs({ className, override }: AdminBreadcrumbsProps) {
  const pathname = usePathname();

  const { crumbs, adminHome } = useMemo(() => {
    if (override) {
      return {
        adminHome: "/admin",
        crumbs: override.map((c, i) => ({
          label: c.label,
          href: c.href ?? "#",
          isLast: i === override.length - 1,
        })),
      };
    }
    return buildCrumbs(pathname);
  }, [pathname, override]);

  // Always render the home icon; only hide if there are literally no crumbs at all
  if (crumbs.length < 1) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center gap-1 text-sm", className)}
    >
      <Link
        href={adminHome}
        className="flex items-center text-muted-foreground hover:text-foreground transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>

      {crumbs.map((crumb) => (
        <span key={crumb.href} className="flex items-center gap-1">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
          {crumb.isLast ? (
            <span className="font-medium text-foreground">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
