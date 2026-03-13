import { Calendar, Clock, User, Users, Globe, HardDrive } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { InfoDto, MeetingInfo } from "@/types/analytics";
import { DateUtils } from "@/lib/utils/date-utils";
import { useUser } from "../context/user-context";

interface Props {
  readonly meetingInfo: InfoDto;
  readonly type: "MEETING" | "UPLOAD";
}

export function MeetingAnalysisHeader({ meetingInfo, type }: Props) {

  const { timezone } = useUser()?.user?.preference || {};

  const getDuration = () => {
    if (!meetingInfo.durationMinutes) return "N/A";

    const hours = Math.floor(meetingInfo.durationMinutes / 60);
    const minutes = meetingInfo.durationMinutes % 60;

    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "N/A";

    const sizes = ["B", "KB", "MB", "GB"];
    let i = 0;
    let size = bytes;

    while (size >= 1024 && i < sizes.length - 1) {
      size /= 1024;
      i++;
    }

    return `${size.toFixed(1)} ${sizes[i]}`;
  };

  return (
    <Card className="border-none shadow-sm dark:bg-gray-900">
      <CardContent className="p-6">
        <div className="flex flex-col space-y-4">
          {/* Title */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {meetingInfo.title}
            </h1>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              {type === "MEETING"
                ? "Meeting Analysis Report"
                : "Recording Analysis Report"}
            </p>
          </div>

          {/* ================= MEETING VIEW ================= */}
          {type === "MEETING" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t dark:border-gray-700">
              {/* Host */}
              <InfoItem
                icon={<User className="h-5 w-5" />}
                label="Host"
                value={meetingInfo.hostName}
              />

              {/* Scheduled */}
              <InfoItem
                icon={<Calendar className="h-5 w-5" />}
                label="Scheduled"
                value={DateUtils.formatDateTime(
                  meetingInfo.scheduledStartTime,
                  timezone,
                )}
              />

              {/* Duration */}
              <InfoItem
                icon={<Clock className="h-5 w-5" />}
                label="Duration"
                value={getDuration()}
              />

              {/* Participants */}
              <InfoItem
                icon={<Users className="h-5 w-5" />}
                label="Participants"
                value={meetingInfo.participantCount}
              />

              {/* Timezone */}
              <InfoItem
                icon={<Globe className="h-5 w-5" />}
                label="Timezone"
                value={meetingInfo.timezone}
              />

              {/* Actual Start */}
              {meetingInfo.actualStartTime && (
                <InfoItem
                  icon={<Calendar className="h-5 w-5" />}
                  label="Actual Start"
                  value={DateUtils.formatDateTime(
                    meetingInfo.actualStartTime,
                    timezone,
                  )}
                />
              )}
            </div>
          )}

          {/* ================= UPLOAD VIEW ================= */}
          {type === "UPLOAD" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t dark:border-gray-700">
              {/* Recording Date */}
              <InfoItem
                icon={<Calendar className="h-5 w-5" />}
                label="Recording Date"
                value={DateUtils.formatDateTime(
                  meetingInfo.recordingDateTime,
                  meetingInfo.timezone,
                )}
              />

              {/* Timezone */}
              <InfoItem
                icon={<Globe className="h-5 w-5" />}
                label="Timezone"
                value={meetingInfo.timezone}
              />

              {/* Recording Type */}
              <InfoItem
                icon={<HardDrive className="h-5 w-5" />}
                label="Recording Type"
                value={meetingInfo.recordingType}
              />

              {/* Organization */}
              <InfoItem
                icon={<User className="h-5 w-5" />}
                label="Organization"
                value={meetingInfo.organizationName}
              />

              {/* Org Participants */}
              <InfoItem
                icon={<Users className="h-5 w-5" />}
                label="Organization Participants"
                value={meetingInfo.organizationParticipants?.join(", ")}
              />

              {/* OmniMD Participants */}
              <InfoItem
                icon={<Users className="h-5 w-5" />}
                label="OmniMD Participants"
                value={meetingInfo.omniParticipants?.join(", ")}
              />

              {/* File Size */}
              <InfoItem
                icon={<HardDrive className="h-5 w-5" />}
                label="File Size"
                value={formatFileSize(meetingInfo.fileSize)}
              />

              {/* Duration */}
              {/* <InfoItem
                icon={<Clock className="h-5 w-5" />}
                label="Duration"
                value={getDuration()}
              /> */}

              {/* File Type */}
              <InfoItem
                icon={<HardDrive className="h-5 w-5" />}
                label="File Type"
                value={meetingInfo.fileType}
              />

              {/* Uploaded Date */}
              <InfoItem
                icon={<Calendar className="h-5 w-5" />}
                label="Uploaded Date"
                value={DateUtils.formatDateTime(
                  meetingInfo.uploadedDate,
                  timezone,
                )}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ================= Reusable Info Item ================= */
function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: React.ReactNode;
}) {
  return (
    <div className="flex items-center space-x-3">
      <div className="shrink-0 text-gray-400 dark:text-gray-500">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {value || "N/A"}
        </p>
      </div>
    </div>
  );
}
