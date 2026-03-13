import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EditMeetingForm from "@/components/meeting/edit-meeting-form";

export default function ScheduleMeetingPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 scroll-area">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Edit Meeting</CardTitle>
        </CardHeader>
        <CardContent>
          <EditMeetingForm />
        </CardContent>
      </Card>
    </div>
  );
}