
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
import { useAddUserOverride } from "@/hooks/admin/use-users";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { SearchablePermissionSelect } from "./search-permission";
import { usePermissions } from "@/hooks/admin/use-permissions";

interface AddOverrideDialogProps {
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  permissionId: string;
  effect: "ALLOW" | "DENY";
  reason?: string;
  expiresAt?: string;
}

export function AddOverrideDialog({
  userId,
  open,
  onOpenChange,
}: AddOverrideDialogProps) {
  const addMutation = useAddUserOverride();
  const { data: permissions, isLoading: permsLoading } =
    usePermissions();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      permissionId: "",
      effect: "ALLOW",
      reason: "",
      expiresAt: "",
    },
  });

  const selectedEffect = watch("effect");
  const selectedPermission = watch("permissionId");

  const onSubmit = async (data: FormData) => {
    addMutation.mutate(
      {
        userId,
        data: {
          permissionId: data.permissionId,
          effect: data.effect,
          reason: data.reason?.trim() || undefined,
          expiresAt: data.expiresAt
            ? new Date(data.expiresAt).toISOString()
            : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Permission override added");
          reset();
          onOpenChange(false);
        },
        onError: () => {
          toast.error("Failed to add override");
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
            <DialogTitle>Add Permission Override</DialogTitle>
            <DialogDescription>
              Grant or deny a specific permission directly to this user,
              bypassing their role.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Permission */}
            <div className="grid gap-2">
              <Label>
                Permission <span className="text-destructive">*</span>
              </Label>

              <SearchablePermissionSelect
                permissions={permissions ?? []}
                value={selectedPermission}
                onChange={(value) => setValue("permissionId", value)}
                isLoading={permsLoading}
              />

              {!selectedPermission && (
                <p className="text-xs text-destructive">
                  Permission is required
                </p>
              )}
            </div>

            {/* Effect */}
            <div className="grid gap-2">
              <Label>
                Effect <span className="text-destructive">*</span>
              </Label>

              <Select
                value={selectedEffect}
                onValueChange={(value) =>
                  setValue("effect", value as "ALLOW" | "DENY")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALLOW">
                    <span className="font-medium text-green-600">
                      ALLOW
                    </span>
                  </SelectItem>
                  <SelectItem value="DENY">
                    <span className="font-medium text-red-600">
                      DENY
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reason */}
            <div className="grid gap-2">
              <Label>Reason (Optional)</Label>
              <Input
                placeholder="e.g. Temporary access for Q1 audit"
                {...register("reason")}
              />
            </div>

            {/* Expiry */}
            <div className="grid gap-2">
              <Label>
                Expires At (Optional – permanent if blank)
              </Label>
              <Input
                type="datetime-local"
                {...register("expiresAt")}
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
            <Button
              type="submit"
              disabled={isSubmitting || addMutation.isPending}
            >
              {addMutation.isPending ? "Adding..." : "Add Override"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
