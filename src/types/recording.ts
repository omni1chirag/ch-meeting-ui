import { RecordingStatusFilter } from "@/app/(home)/recordings/types/recording-types";

export interface Recording {
  id: string;
  meetingId: string;
  uploadId: string;
  filePath: string;
  sizeBytes: number;
  contentType: string;
  status: RecordingStatusFilter;
  createdDate: string;
  createdBy: string;
  lastUpdatedDate?: string;
  lastUpdatedBy?: string;
}


export interface RecordingListResponse {
  id: string;
  meetingId: string;
  title: string;
  filePath: string;
  status: {
    value: RecordingStatusFilter;
    label: string;
  };
  createdDate: string;
  uploadedBy: string;
}
