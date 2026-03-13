// =============================================================================
// app/(dashboard)/admin/organizations/_components/create-organization-dialog.tsx
// =============================================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreateOrganization } from "@/hooks/admin/use-organizations";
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
  CreateOrganizationRequest,
  PlanType,
} from "@/types/admin.types";

interface CreateOrganizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  name: string;
  description?: string;
  maxUsers?: number;
  maxTeams?: number;
}

const PLAN_TYPES: PlanType[] = ["FREE", "PRO", "BUSINESS", "ENTERPRISE"];

export function CreateOrganizationDialog({
  open,
  onOpenChange,
}: CreateOrganizationDialogProps) {
  const [planType, setPlanType] = useState<PlanType>("FREE");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const createMutation = useCreateOrganization();

  const onSubmit = async (data: FormData) => {
    const payload: CreateOrganizationRequest = {
      name: data.name.trim(),
      description: data.description?.trim() || undefined,
      planType,
      maxUsers: data.maxUsers || undefined,
      maxTeams: data.maxTeams || undefined,
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        reset();
        setPlanType("FREE");
        onOpenChange(false);
      },
    });
  };

  const handleCancel = () => {
    reset();
    setPlanType("FREE");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Add Organization</DialogTitle>
            <DialogDescription>
              Create a new organization to manage users, teams, and roles.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Name */}
            <div className="grid gap-2">
              <Label htmlFor="name">
                Organization Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="e.g., Acme Corporation"
                {...register("name", {
                  required: "Organization name is required",
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters",
                  },
                })}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Plan Type */}
            <div className="grid gap-2">
              <Label htmlFor="planType">
                Plan Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={planType}
                onValueChange={(v) => setPlanType(v as PlanType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLAN_TYPES.map((plan) => (
                    <SelectItem key={plan} value={plan}>
                      {plan}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Max Users */}
            <div className="grid gap-2">
              <Label htmlFor="maxUsers">Max Users (Optional)</Label>
              <Input
                id="maxUsers"
                type="number"
                min="1"
                placeholder="Unlimited"
                {...register("maxUsers", {
                  valueAsNumber: true,
                  min: {
                    value: 1,
                    message: "Must be at least 1",
                  },
                })}
              />
              {errors.maxUsers && (
                <p className="text-xs text-destructive">
                  {errors.maxUsers.message}
                </p>
              )}
            </div>

            {/* Max Teams */}
            <div className="grid gap-2">
              <Label htmlFor="maxTeams">Max Teams (Optional)</Label>
              <Input
                id="maxTeams"
                type="number"
                min="1"
                placeholder="Unlimited"
                {...register("maxTeams", {
                  valueAsNumber: true,
                  min: {
                    value: 1,
                    message: "Must be at least 1",
                  },
                })}
              />
              {errors.maxTeams && (
                <p className="text-xs text-destructive">
                  {errors.maxTeams.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="grid gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the organization..."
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Organization"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}