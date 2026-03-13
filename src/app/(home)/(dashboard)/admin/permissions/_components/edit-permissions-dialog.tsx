
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  useUpdatePermission,
} from "@/hooks/admin/use-permissions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Permission } from "@/types/admin.types";

interface EditPermissionDialogProps {
  permission: Permission;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  resource: string;
  action: string;
  target?: string;
  condition?: string;
  category?: string;
  description?: string;
}

export function EditPermissionDialog({
  permission,
  open,
  onOpenChange,
}: EditPermissionDialogProps) {
  const updateMutation = useUpdatePermission();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      resource: permission.resource,
      action: permission.action,
      target: permission.target ?? "",
      condition: permission.condition ?? "",
      category: permission.category ?? "",
      description: permission.description ?? "",
    },
  });

  /**
   * Prevent stale form state when editing a different permission.
   */
  useEffect(() => {
    reset({
      resource: permission.resource,
      action: permission.action,
      target: permission.target ?? "",
      condition: permission.condition ?? "",
      category: permission.category ?? "",
      description: permission.description ?? "",
    });
  }, [permission, reset]);

  const onSubmit = async (data: FormData) => {
    updateMutation.mutate(
      {
        permissionId: permission.permissionId,
        payload: {
          resource: data.resource.trim(),
          action: data.action.trim(),
          target: data.target?.trim() || "SELF",
          condition: data.condition?.trim() || undefined,
          category: data.category?.trim() || undefined,
          description: data.description?.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Permission updated");
          onOpenChange(false);
        },
        onError: () => {
          toast.error("Failed to update permission");
        },
      }
    );
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Permission</DialogTitle>
            <DialogDescription>
              Editing{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">
                {permission.permissionKey}
              </code>
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Resource + Action */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>
                  Resource{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  {...register("resource", {
                    required: "Resource is required",
                  })}
                />
                {errors.resource && (
                  <p className="text-xs text-destructive">
                    {errors.resource.message}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label>
                  Action{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  {...register("action", {
                    required: "Action is required",
                  })}
                />
                {errors.action && (
                  <p className="text-xs text-destructive">
                    {errors.action.message}
                  </p>
                )}
              </div>
            </div>

            {/* Target + Category */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>
                  Target{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <Input {...register("target")} />
              </div>

              <div className="grid gap-2">
                <Label>
                  Category{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <Input {...register("category")} />
              </div>
            </div>

            {/* Description */}
            <div className="grid gap-2">
              <Label>
                Description{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Textarea rows={2} {...register("description")} />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                isSubmitting || updateMutation.isPending
              }
            >
              {updateMutation.isPending
                ? "Saving..."
                : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
