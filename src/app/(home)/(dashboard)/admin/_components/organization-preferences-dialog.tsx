"use client";

import { useEffect, useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { Organization } from "@/types/admin.types";
import {
  getNoShowPolicy,
  upsertNoShowPolicy,
  deleteNoShowPolicy,
  type NoShowPolicyDTO,
} from "@/services/admin/no-show-policy.service";
import { useQueryClient } from "@tanstack/react-query";

type Props = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly organization: Organization;
};

const DEFAULT_POLICY: NoShowPolicyDTO = {
  enabled: true,
  timezone: "UTC",
  offHoursStart: "20:00",
  offHoursEnd: "06:00",
  jobFrequencySeconds: 3600,
  graceMinutes: 15,
  allowManualOverrideAfterAutomation: false,
};

export function OrganizationPreferencesDialog({ open, onOpenChange, organization }: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [policy, setPolicy] = useState<NoShowPolicyDTO>(DEFAULT_POLICY);
  const queryClient = useQueryClient();

  const orgId = organization.organizationId;

  useEffect(() => {
    if (!open) return;

    (async () => {
      try {
        setLoading(true);
        const res = await getNoShowPolicy(orgId);
        setPolicy(res ?? DEFAULT_POLICY);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load No-Show policy");
        setPolicy(DEFAULT_POLICY);
      } finally {
        setLoading(false);
      }
    })();
  }, [open, orgId]);

  const invalid = useMemo(() => {
    if (!policy.timezone?.trim()) return "Timezone is required";
    if (!policy.offHoursStart) return "Off-hours start is required";
    if (!policy.offHoursEnd) return "Off-hours end is required";
    if (policy.jobFrequencySeconds < 60) return "Job frequency must be ≥ 60 seconds";
    if (policy.graceMinutes < 0 || policy.graceMinutes > 240) return "Grace minutes must be between 0 and 240";
    return null;
  }, [policy]);

  const onSave = async () => {
    if (invalid) {
      toast.error(invalid);
      return;
    }
    try {
      setSaving(true);
      await upsertNoShowPolicy(orgId, policy);
      queryClient.invalidateQueries({ queryKey: ["organizationPreferences", orgId] });
      toast.success("No-Show policy saved");
    } catch (e) {
      console.error(e);
      toast.error("Failed to save No-Show policy");
    } finally {
      setSaving(false);
    }
  };

  const onReset = async () => {
    try {
      setSaving(true);
      await deleteNoShowPolicy(orgId);
      setPolicy(DEFAULT_POLICY);
      queryClient.invalidateQueries({ queryKey: ["organizationPreferences", orgId] });
      toast.success("No-Show policy reset to defaults");
    } catch (e) {
      console.error(e);
      toast.error("Failed to reset No-Show policy");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Organization Preferences</DialogTitle>
          <DialogDescription>
            Configure policies for <b>{organization.name}</b>
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="noshow" className="w-full">
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="noshow">No-Show Policy</TabsTrigger>
            <TabsTrigger value="other1">Other</TabsTrigger>
            <TabsTrigger value="other2">More</TabsTrigger>
          </TabsList>

          <TabsContent value="noshow" className="mt-4">
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading policy…</div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <div className="font-medium">Enable No-Show Automation</div>
                    <div className="text-sm text-muted-foreground">
                      Job runs only during configured off-hours.
                    </div>
                  </div>
                  <Switch
                    checked={policy.enabled}
                    onCheckedChange={(v) => setPolicy((p) => ({ ...p, enabled: v }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Timezone</Label>
                    <Input
                      value={policy.timezone}
                      onChange={(e) => setPolicy((p) => ({ ...p, timezone: e.target.value }))}
                      placeholder="UTC / America/New_York"
                    />
                    <p className="text-xs text-muted-foreground">
                      Use IANA timezone name (recommended).
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Job Frequency (seconds)</Label>
                    <Input
                      type="number"
                      value={policy.jobFrequencySeconds}
                      onChange={(e) =>
                        setPolicy((p) => ({ ...p, jobFrequencySeconds: Number(e.target.value || 0) }))
                      }
                      min={60}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Off-hours Start</Label>
                    <Input
                      type="time"
                      value={policy.offHoursStart}
                      onChange={(e) => setPolicy((p) => ({ ...p, offHoursStart: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Off-hours End</Label>
                    <Input
                      type="time"
                      value={policy.offHoursEnd}
                      onChange={(e) => setPolicy((p) => ({ ...p, offHoursEnd: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Grace Period (minutes)</Label>
                    <Input
                      type="number"
                      value={policy.graceMinutes}
                      onChange={(e) =>
                        setPolicy((p) => ({ ...p, graceMinutes: Number(e.target.value || 0) }))
                      }
                      min={0}
                      max={240}
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <div className="font-medium">Allow manual override after automation</div>
                      <div className="text-sm text-muted-foreground">
                        If enabled, Host/Admin can override after system marks No-Show.
                      </div>
                    </div>
                    <Switch
                      checked={policy.allowManualOverrideAfterAutomation}
                      onCheckedChange={(v) =>
                        setPolicy((p) => ({ ...p, allowManualOverrideAfterAutomation: v }))
                      }
                    />
                  </div>
                </div>

                {invalid && (
                  <div className="text-sm text-destructive border border-destructive/30 rounded-md p-3">
                    {invalid}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={onReset} disabled={saving}>
                    Reset to default
                  </Button>
                  <Button onClick={onSave} disabled={saving || !!invalid}>
                    {saving ? "Saving..." : "Save Policy"}
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="other1" className="mt-4">
            <div className="text-sm text-muted-foreground">Coming soon…</div>
          </TabsContent>

          <TabsContent value="other2" className="mt-4">
            <div className="text-sm text-muted-foreground">Coming soon…</div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
