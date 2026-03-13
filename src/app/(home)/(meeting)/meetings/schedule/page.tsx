
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScheduleMeetingForm } from "@/components/meeting/schedule-meeting-form";

export default function ScheduleMeetingPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Schedule Meeting</CardTitle>
        </CardHeader>
        <CardContent>
          <ScheduleMeetingForm />
        </CardContent>
      </Card>
    </div>
  );
}