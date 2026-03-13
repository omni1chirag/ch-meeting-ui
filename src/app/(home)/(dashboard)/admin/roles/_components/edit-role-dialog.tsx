
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useUpdateRole } from "@/hooks/admin/use-roles";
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
import type { Role, CreateRoleRequest } from "@/types/admin.types";

interface EditRoleDialogProps {
  role: Role;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  displayName: string;
  roleName: string;
  description?: string;
}

export function EditRoleDialog({
  role,
  open,
  onOpenChange,
}: EditRoleDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      displayName: role.displayName,
      roleName: role.roleName,
      description: role.description || "",
    },
  });

  const updateMutation = useUpdateRole();

  useEffect(() => {
    if (role) {
      reset({
        displayName: role.displayName,
        roleName: role.roleName,
        description: role.description || "",
      });
    }
  }, [role, reset]);

  const onSubmit = async (data: FormData) => {
    const payload: CreateRoleRequest = {
      organizationId: role.organizationId,
      roleName: data.roleName.trim().toUpperCase().replace(/\s+/g, "_"),
      displayName: data.displayName.trim(),
      description: data.description?.trim() || undefined,
    };

    updateMutation.mutate(
      { roleId: role.roleId, payload },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
            <DialogDescription>
              Update role details. Use the Permissions button to manage
              permissions.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Display Name */}
            <div className="grid gap-2">
              <Label htmlFor="displayName">
                Display Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="displayName"
                placeholder="e.g., Sales Manager"
                {...register("displayName", {
                  required: "Display name is required",
                  minLength: {
                    value: 2,
                    message: "Must be at least 2 characters",
                  },
                })}
              />
              {errors.displayName && (
                <p className="text-xs text-destructive">
                  {errors.displayName.message}
                </p>
              )}
            </div>

            {/* Role Name (System Key) */}
            <div className="grid gap-2">
              <Label htmlFor="roleName">
                Role Name (System Key) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="roleName"
                placeholder="e.g., SALES_MANAGER"
                {...register("roleName", {
                  required: "Role name is required",
                  pattern: {
                    value: /^[A-Z_]+$/,
                    message: "Only uppercase letters and underscores",
                  },
                })}
              />
              {errors.roleName && (
                <p className="text-xs text-destructive">
                  {errors.roleName.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="grid gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of this role..."
                rows={3}
                {...register("description")}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}