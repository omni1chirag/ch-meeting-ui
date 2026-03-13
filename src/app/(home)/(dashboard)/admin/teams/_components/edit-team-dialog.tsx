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
import { Textarea } from "@/components/ui/textarea";
import { useTeamTypes } from "@/hooks/admin/use-team-types";
import { useUpdateTeam } from "@/hooks/admin/use-teams";
import { Team } from "@/types/admin.types";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { TeamTypeSelector } from "./team-type-selector";

interface EditTeamDialogProps {
  team: Team;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  name: string;
  description?: string;
  teamType: string;
}

export function EditTeamDialog({
  team,
  open,
  onOpenChange,
}: EditTeamDialogProps) {
  const updateMutation = useUpdateTeam();
  const { data: teamTypes, isLoading: typesLoading } = useTeamTypes(
    team.organizationId,
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      name: team.name,
      description: team.description ?? "",
      teamType: team.teamType ?? "none",
    },
  });

  const teamType = watch("teamType");

  useEffect(() => {
    reset({
      name: team.name,
      description: team.description ?? "",
      teamType: team.teamType ?? "none",
    });
  }, [team, reset]);

  // Resolve display name for current type to show in header
  const currentTypeName = teamTypes?.find(
    (t) => t.typeKey === team.teamType,
  )?.displayName;

  const onSubmit = async (data: FormData) => {
    updateMutation.mutate(
      {
        teamId: team.teamId,
        payload: {
          name: data.name.trim(),
          description: data.description?.trim() || undefined,
          organizationId: team.organizationId,
          teamType:
            data.teamType && data.teamType !== "none"
              ? data.teamType
              : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Team updated");
          onOpenChange(false);
        },
        onError: () => toast.error("Failed to update team"),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>
              Update details for{" "}
              <span className="font-medium text-foreground">{team.name}</span>
              {currentTypeName && (
                <span className="ml-1.5 inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                  {currentTypeName}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Team Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name">
                Team Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                {...register("name", {
                  required: "Name is required",
                  maxLength: { value: 100, message: "Max 100 characters" },
                })}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Team Type — pill selector */}
            <div className="space-y-1.5">
              <Label>
                Team Type{" "}
                <span className="text-xs text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <TeamTypeSelector
                value={teamType}
                onChange={(v) => setValue("teamType", v, { shouldDirty: true })}
                teamTypes={teamTypes}
                isLoading={typesLoading}
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description">
                Description{" "}
                <span className="text-xs text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="description"
                rows={3}
                className="resize-none"
                {...register("description", {
                  maxLength: { value: 500, message: "Max 500 characters" },
                })}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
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
              disabled={isSubmitting || updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                  Saving…
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
