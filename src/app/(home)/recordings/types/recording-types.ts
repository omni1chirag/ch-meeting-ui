export type RecordingStatusFilter =
|"UPLOADED"
|"UPLOADING"
|"READY_FOR_ANALYSIS"
|"ANALYZING"
|"ANALYZED"
|"UPLOAD_FAILED"
|"ANALYSIS_FAILED"
|"";

export type RecordingSortBy = "createdDate" | "title" | "status";
export type RecordingSortDir = "asc" | "desc";