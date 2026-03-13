"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useUpdatePermission } from "@/hooks/admin/use-permissions";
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
import type {
  Permission,
  CreatePermissionRequest,
  TargetScope,
} from "@/types/admin.types";

interface EditPermissionDialogProps {
  permission: Permission;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  resource: string;
  action: string;
  target: TargetScope;
  condition?: string;
  description?: string;
  category?: string;
}

const TARGET_SCOPES: TargetScope[] = ["SELF", "TEAM", "ORG", "GLOBAL"];
const CATEGORIES = [
  "meetings",
  "users",
  "roles",
  "teams",
  "organizations",
  "reports",
  "settings",
  "integrations",
];

export function EditPermissionDialog({
  permission,
  open,
  onOpenChange,
}: EditPermissionDialogProps) {
  /**
   * derive initial values from permission
   * this replaces useEffect + reset pattern
   */
  const defaultValues = useMemo<FormData>(
    () => ({
      resource: permission.resource,
      action: permission.action,
      target: permission.target,
      condition: permission.condition || "",
      description: permission.description || "",
      category: permission.category || "",
    }),
    [permission]
  );

  /**
   * local UI state (select components)
   * initialized from permission only once per permission instance
   */
  const [target, setTarget] = useState<TargetScope>(defaultValues.target);
  const [category, setCategory] = useState<string>(defaultValues.category || "");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues,
  });

  const updateMutation = useUpdatePermission();

  const onSubmit = async (data: FormData) => {
    const payload: CreatePermissionRequest = {
      resource: data.resource.trim().toLowerCase(),
      action: data.action.trim().toLowerCase(),
      target,
      condition: data.condition?.trim() || undefined,
      description: data.description?.trim() || undefined,
      category: category || undefined,
    };

    updateMutation.mutate(
      { permissionId: permission.permissionId, payload },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* key forces full re-initialization when editing different permission */}
      <DialogContent key={permission.permissionId} className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Permission</DialogTitle>
            <DialogDescription>
              Update permission details. Current key: {permission.permissionKey}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Resource */}
            <div className="grid gap-2">
              <Label htmlFor="resource">
                Resource <span className="text-destructive">*</span>
              </Label>
              <Input
                id="resource"
                placeholder="e.g., meeting, user, report"
                {...register("resource", {
                  required: "Resource is required",
                  pattern: {
                    value: /^[a-z_]+$/,
                    message: "Only lowercase letters and underscores",
                  },
                })}
              />
              {errors.resource && (
                <p className="text-xs text-destructive">
                  {errors.resource.message}
                </p>
              )}
            </div>

            {/* Action */}
            <div className="grid gap-2">
              <Label htmlFor="action">
                Action <span className="text-destructive">*</span>
              </Label>
              <Input
                id="action"
                placeholder="e.g., read, write, delete, manage"
                {...register("action", {
                  required: "Action is required",
                  pattern: {
                    value: /^[a-z_]+$/,
                    message: "Only lowercase letters and underscores",
                  },
                })}
              />
              {errors.action && (
                <p className="text-xs text-destructive">
                  {errors.action.message}
                </p>
              )}
            </div>

            {/* Target Scope */}
            <div className="grid gap-2">
              <Label htmlFor="target">
                Target Scope <span className="text-destructive">*</span>
              </Label>
              <Select value={target} onValueChange={(v) => setTarget(v as TargetScope)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TARGET_SCOPES.map((scope) => (
                    <SelectItem key={scope} value={scope}>
                      {scope}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Condition */}
            <div className="grid gap-2">
              <Label htmlFor="condition">Condition (Optional)</Label>
              <Input
                id="condition"
                placeholder="e.g., is_owner, is_active"
                {...register("condition")}
              />
            </div>

            {/* Category */}
            <div className="grid gap-2">
              <Label htmlFor="category">Category (Optional)</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category..." />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="grid gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Describe what this permission allows..."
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
