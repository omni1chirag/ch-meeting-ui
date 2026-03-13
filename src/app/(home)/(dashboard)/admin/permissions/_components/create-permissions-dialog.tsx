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
import { useCreatePermission } from "@/hooks/admin/use-permissions";
import type { TargetScope } from "@/types/admin.types";
import { useForm } from "react-hook-form";

const TARGET_SCOPES: TargetScope[] = ["SELF", "TEAM", "ORG", "GLOBAL"];

interface FormData {
  resource: string;
  action: string;
  target?: TargetScope;
  category?: string;
  description?: string;
}

interface CreatePermissionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePermissionDialog({
  open,
  onOpenChange,
}: CreatePermissionDialogProps) {
  const createMutation = useCreatePermission();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      resource: "",
      action: "",
      target: undefined,
      category: "",
      description: "",
    },
  });

  const resource = watch("resource");
  const action = watch("action");
  const target = watch("target");

  const previewKey = [resource, action, target].filter(Boolean).join(":");

  const onSubmit = async (data: FormData) => {
    createMutation.mutate(
      {
        resource: data.resource.trim(),
        action: data.action.trim(),
        target: data.target || "SELF",
        category: data.category?.trim() || undefined,
        description: data.description?.trim() || undefined,
      },
      {
        onSuccess: () => {
          reset();
          onOpenChange(false);
        },
      },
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
            <DialogTitle>New Permission</DialogTitle>
            <DialogDescription>
              Define a new capability. Key is auto-derived as{" "}
              <code className="text-xs bg-muted px-1 rounded">
                resource:action[:target]
              </code>
              .
            </DialogDescription>
          </DialogHeader>

          {previewKey && (
            <div className="mt-4 px-3 py-2 rounded-lg bg-muted border border-border font-mono text-xs">
              Key: <span className="text-primary">{previewKey}</span>
            </div>
          )}

          <div className="grid gap-4 py-4">
            {/* Resource + Action */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>
                  Resource <span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="meeting"
                  {...register("resource", {
                    required: "Resource is required",
                    maxLength: {
                      value: 100,
                      message: "Max length is 100",
                    },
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
                  Action <span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="create"
                  {...register("action", {
                    required: "Action is required",
                    maxLength: {
                      value: 100,
                      message: "Max length is 100",
                    },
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
                  Target Scope{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>

                <Select
                  value={target ?? "none"}
                  onValueChange={(value) =>
                    setValue(
                      "target",
                      value === "none" ? undefined : (value as TargetScope),
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {TARGET_SCOPES.map((scope) => (
                      <SelectItem key={scope} value={scope}>
                        {scope}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>
                  Category{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <Input placeholder="meeting" {...register("category")} />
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
              <Textarea
                placeholder="What this permission allows..."
                rows={2}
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
            <Button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
            >
              {createMutation.isPending ? "Creating..." : "Create Permission"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
