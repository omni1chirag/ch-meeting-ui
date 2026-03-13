
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreateRole } from "@/hooks/admin/use-roles";
import { useOrganizations } from "@/hooks/admin/use-organizations";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CreateRoleRequest } from "@/types/admin.types";

interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  roleName: string;
  displayName: string;
  description?: string;
}

export function CreateRoleDialog({
  open,
  onOpenChange,
}: CreateRoleDialogProps) {
  const [organizationId, setOrganizationId] = useState("");

  const { data: orgsData } = useOrganizations({ size: 100 });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const createMutation = useCreateRole();

  const onSubmit = async (data: FormData) => {
    if (!organizationId) return;

    const payload: CreateRoleRequest = {
      organizationId,
      roleName: data.roleName.trim().toUpperCase().replace(/\s+/g, "_"),
      displayName: data.displayName.trim(),
      description: data.description?.trim() || undefined,
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        reset();
        setOrganizationId("");
        onOpenChange(false);
      },
    });
  };

  const handleCancel = () => {
    reset();
    setOrganizationId("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Create Role</DialogTitle>
            <DialogDescription>
              Create a new role for your organization. You can assign
              permissions after creation.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Organization */}
            <div className="grid gap-2">
              <Label htmlFor="organization">
                Organization <span className="text-destructive">*</span>
              </Label>
              <Select
                value={organizationId}
                onValueChange={setOrganizationId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select organization..." />
                </SelectTrigger>
                <SelectContent>
                  {orgsData?.content.map((org) => (
                    <SelectItem key={org.organizationId} value={org.organizationId}>
                      {org.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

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
              <p className="text-xs text-muted-foreground">
                Will be auto-converted to uppercase with underscores
              </p>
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
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !organizationId}>
              {isSubmitting ? "Creating..." : "Create Role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}