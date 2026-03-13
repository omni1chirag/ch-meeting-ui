"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useOrganizations } from "@/hooks/admin/use-organizations";
import { useTeamTypes } from "@/hooks/admin/use-team-types";
import { useCreateTeam } from "@/hooks/admin/use-teams";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { TeamTypeSelector } from "./team-type-selector";

interface CreateTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultOrganizationId?: string;
}

interface FormData {
  name: string;
  description?: string;
  organizationId: string;
  teamType: string;
}

export function CreateTeamDialog({
  open,
  onOpenChange,
  defaultOrganizationId,
}: CreateTeamDialogProps) {
  const createMutation = useCreateTeam();
  const { data: orgsData } = useOrganizations({ page: 0, size: 100 });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      description: "",
      organizationId: defaultOrganizationId ?? "",
      teamType: "none",
    },
  });

  const organizationId = watch("organizationId");
  const teamType = watch("teamType");

  const { data: teamTypes, isLoading: typesLoading } = useTeamTypes(
    organizationId || undefined,
  );

  // Reset teamType whenever org changes
  useEffect(() => {
    setValue("teamType", "none");
  }, [organizationId, setValue]);

  const onSubmit = async (data: FormData) => {
    createMutation.mutate(
      {
        name: data.name.trim(),
        description: data.description?.trim() || undefined,
        organizationId: data.organizationId,
        teamType:
          data.teamType && data.teamType !== "none" ? data.teamType : undefined,
      },
      {
        onSuccess: () => {
          toast.success("Team created");
          reset();
          onOpenChange(false);
        },
        onError: () => toast.error("Failed to create team"),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Create Team</DialogTitle>
            <DialogDescription>
              Add a new team to an organization.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Team Name */}
            <div className="grid gap-2">
              <Label>
                Team Name <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="e.g. Engineering"
                {...register("name", {
                  required: "Name is required",
                  maxLength: { value: 100, message: "Max length is 100" },
                })}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Organization */}
            <div className="grid gap-2">
              <Label>
                Organization <span className="text-destructive">*</span>
              </Label>
              <Controller
                name="organizationId"
                control={control}
                rules={{ required: "Organization is required" }}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization…" />
                    </SelectTrigger>
                    <SelectContent>
                      {orgsData?.content.map((org) => (
                        <SelectItem
                          key={org.organizationId}
                          value={org.organizationId}
                        >
                          {org.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.organizationId && (
                <p className="text-xs text-destructive">
                  {errors.organizationId.message}
                </p>
              )}
            </div>

            {/* Team Type — pill selector */}
            {organizationId && (
              <div className="grid gap-2">
                <Label>
                  Team Type{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <TeamTypeSelector
                  value={teamType}
                  onChange={(v) =>
                    setValue("teamType", v, { shouldDirty: true })
                  }
                  teamTypes={teamTypes}
                  isLoading={typesLoading}
                />
              </div>
            )}

            {/* Description */}
            <div className="grid gap-2">
              <Label>
                Description{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Textarea
                placeholder="Team description…"
                rows={3}
                {...register("description")}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
              disabled={isSubmitting || createMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                  Creating…
                </>
              ) : (
                "Create Team"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
