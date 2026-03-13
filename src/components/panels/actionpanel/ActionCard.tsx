import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { ParticipantBasicInfoResponse } from "@/types/meeting";
import { useEffect, useState } from "react";

type ActionCardProps = {
  title?: string;
  description?: string | null;
  triggerTime?: Date;
  children: React.ReactNode;
  successTitle?: string;
  onSuccess?: (
    dateTime: string,
    participants: ParticipantBasicInfoResponse[]
  ) => void;
};

export default function ActionCard({
  title,
  description = "User asked to schedule a follow-up meeting.",
  triggerTime = new Date(),
  children,
  successTitle = "OK",
  onSuccess,
}: ActionCardProps) {
  const [timeLabel, setTimeLabel] = useState("Just now");

  useEffect(() => {
    const updateTimeLabel = async () => {
      const now = new Date();

      const diffMs = triggerTime.getTime() - now.getTime();
      const diffMin = Math.round(diffMs / 60000);

      if (Math.abs(diffMin) < 1) {
        setTimeLabel("Just now");
      } else if (diffMin > 0) {
        setTimeLabel(`In ${diffMin}m`);
      } else {
        setTimeLabel(`${Math.abs(diffMin)}m ago`);
      }
    };
    updateTimeLabel();
    const interval = setInterval(updateTimeLabel, 60_000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="animate-in slide-in-from-right-2 fade-in duration-300">
      <Card className="p-3 border-border space-y-4 gap-1">
        <CardHeader className="px-1 mb-0! border-b-2">
          <div className="flex justify-between items-center">
            <span className="text-[14px] font-medium">{title}</span>
            <Badge
              variant="outline"
              className="text-muted-foreground text-[10px]"
            >
              {timeLabel}
            </Badge>
          </div>
        </CardHeader>
        {description && (
          <CardDescription className="px-1 text-xs text-foreground">
            {description}
          </CardDescription>
        )}
        <CardContent className="p-0 space-y-2 px-1">{children}</CardContent>
        <CardAction className="px-1 w-full">
          <Button size="sm" className="w-full" onClick={() => onSuccess}>
            {successTitle}
          </Button>
        </CardAction>
      </Card>
    </div>
  );
}
