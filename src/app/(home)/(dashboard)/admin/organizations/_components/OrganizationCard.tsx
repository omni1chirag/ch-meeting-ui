import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Organization, PlanType } from "@/types/admin.types";
import { Badge, Building2, LucideIcon, Shield, Users, Users2 } from "lucide-react";
import { memo } from "react";

const PLAN_COLORS: Record<PlanType, string> = {
  FREE: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  PRO: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  BUSINESS: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
  ENTERPRISE: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
};

export const OrganizationCard = memo(function OrganizationCard({ 
  organization 
}: OrganizationCardProps) {
  return (
    <Card className="group cursor-pointer transition-all hover:shadow-md hover:border-primary/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground truncate">
                {organization.name}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {organization.slug}
              </p>
            </div>
          </div>
          <Badge className={PLAN_COLORS[organization.planType]}>
            {organization.planType}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3">
          <Stat
            icon={Users}
            label="Users"
            value={organization.userCount}
          />
          <Stat
            icon={Users2}
            label="Teams"
            value={organization.teamCount}
          />
          <Stat
            icon={Shield}
            label="Roles"
            value={organization.roleCount}
          />
        </div>
        {organization.description && (
          <p className="mt-3 text-xs text-muted-foreground line-clamp-2">
            {organization.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
});

interface OrganizationCardProps {
  organization: Organization;
}


interface StatProps {
  icon: LucideIcon;
  label: string;
  value: number;
}

const Stat = memo(function Stat({ icon: Icon, label, value }: StatProps) {
  return (
    <div className="flex flex-col items-center rounded-md bg-muted/50 px-2 py-2">
      <Icon className="h-4 w-4 text-muted-foreground mb-1" />
      <span className="text-sm font-semibold text-foreground">{value}</span>
      <span className="text-[10px] text-muted-foreground truncate max-w-full">
        {label}
      </span>
    </div>
  );
});