"use client";

import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

import { CloudUpload, FileAudio, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import { Badge } from "@/components/ui/badge";
import { TimezoneSelector } from "@/components/shared/TimezoneSelect";
import { useUser } from "@/components/context/user-context";
import { DateTimePicker } from "@/components/ui/datetime-picker";
import { CommonSelect } from "@/components/fields/common-select";
import { UploadRecordingFormData, uploadRecordingSchema } from "./validation/upload-recording.schema";

/* =========================
   CONFIG
========================= */
const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB
const SINGLE_UPLOAD_LIMIT = 25 * 1024 * 1024; // 25MB

/* =========================
   TYPES
========================= */
interface UploadModalProps {
  onUploadComplete?: (meetingId: string) => void;
  trigger?: React.ReactNode;
}

interface UploadProgress {
  progress: number;
  status: "idle" | "uploading" | "processing" | "complete" | "error";
  message: string;
}

/* =========================
   COMPONENT
========================= */
export function UploadModal({ onUploadComplete, trigger }: UploadModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [meetingTitle, setMeetingTitle] = useState("");
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({
    progress: 0,
    status: "idle",
    message: "",
  });
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelUploadRef = useRef<(() => void) | null>(null);

  const [recordingDateTime, setRecordingDateTime] = useState<string>("");
  const { user } = useUser();
  const userTimezone = user?.preference?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [timezone, setTimezone] = useState<string>(
    userTimezone
  );

  const [omniParticipants, setOmniParticipants] = useState<string[]>([]);
  const [omniInput, setOmniInput] = useState("");

  const [organizationName, setOrganizationName] = useState("");
  const [organizationParticipants, setOrganizationParticipants] = useState<string[]>([]);
  const [organizationInput, setOrganizationInput] = useState("");

const [recordingType, setRecordingType] = useState("");
const [errors, setErrors] = useState<
  Partial<Record<keyof UploadRecordingFormData, string>>
>({});


const typeOptions = [
    { label: "Demo", value: "Demo" },
    { label: "Call", value: "Call" },
    { label: "Negotiation", value: "Negotiation" },
    { label: "Proposal", value: "Proposal" },
    { label: "Interview", value: "Interview" },
    { label: "Training", value: "Training" },
    { label: "Implementation", value: "Implementation" },
    { label: "Billing", value: "Billing" },
    { label: "Other", value: "Other" }
  ];


  /* =========================
     HELPERS
  ========================= */
  const updateProgress = (progress: number, message: string) =>
    setUploadProgress((p) => ({
      ...p,
      progress,
      message,
    }));


  const acceptedFileTypes = { "audio/*": [".mp3", ".wav", ".m4a", ".aac", ".ogg"], "video/*": [".mp4", ".mov", ".avi", ".webm"], };

  
  const handleFileSelect = useCallback(
    (file: File) => {
      // Validate file type
      const validTypes = [
        "audio/mp3",
        "audio/mpeg",
        "audio/wav",
        // "audio/x-wav",
        // "audio/m4a",
        // "audio/aac",
        // "audio/ogg",
        "video/mp4",
        // "video/quicktime",
        // "video/avi",
        // "video/webm",
        // "video/x-msvideo",
      ];

      if (!validTypes.some((type) => file.type.includes(type.split("/")[1]))) {
        toast.error("Please select an audio or video file (MP3, WAV, MP4).");
        return;
      }

      // Validate file size (5 GB max)
      const maxSize = 5 * 1024 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("Please select a file smaller than 5GB.");
        return;
      }

      setSelectedFile(file);

      // Set default title from filename
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      setMeetingTitle(nameWithoutExt);
    },
    [meetingTitle, toast]
  );

  const handleDrop = useCallback( (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); const files = Array.from(e.dataTransfer.files); if (files.length > 0) handleFileSelect(files[0]); }, [handleFileSelect] ); 
  
  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); }, []); 
  
  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  const resetForm = () => {
    setSelectedFile(null);
    setMeetingTitle("");
    setUploadProgress({ progress: 0, status: "idle", message: "" });
    fileInputRef.current && (fileInputRef.current.value = "");
  };

  const formatFileSize = (bytes: number) => { const sizes = ["Bytes", "KB", "MB", "GB"]; if (bytes === 0) return "0 Bytes"; const i = Math.floor(Math.log(bytes) / Math.log(1024)); return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i]; };

  type UploadStatus = {
    percent: number;
    message: string;
    speedMbps?: number;
    etaSeconds?: number;
  };

  const formatEta = (seconds?: number) => {
    if (seconds == null || !Number.isFinite(seconds)) return "";
    const s = Math.max(0, Math.round(seconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}m ${r}s` : `${r}s`;
  };

  // Returns: { data, cancel } so UI can cancel anytime
  const uploadChunked = (file: File) => {
    const controller = new AbortController();

    const run = async () => {
      const update = (status: UploadStatus) => {
        const { percent, message, speedMbps, etaSeconds } = status;
        const extras =
          speedMbps != null || etaSeconds != null
            ? ` (${speedMbps != null ? `${speedMbps.toFixed(2)} Mbps` : ""}${
                speedMbps != null && etaSeconds != null ? ", " : ""
              }${etaSeconds != null ? `ETA ${formatEta(etaSeconds)}` : ""})`
            : "";

        updateProgress(percent, `${message}${extras}`);
      };

      update({ percent: 2, message: "Initializing upload..." });

      // 1️⃣ INIT
      const initRes = await apiClient.post(
        "/recordings/upload/init",
        {
          // meetingId: crypto.randomUUID(),
          title: meetingTitle,
          fileName: file.name,
          contentType: file.type,
          fileSizeBytes: file.size
        },
        {
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
        }
      );

      const { uploadId, chunkSizeBytes } = initRes.data;
      const chunkSize = chunkSizeBytes || CHUNK_SIZE;

      // 2️⃣ UPLOAD CHUNKS
      const totalChunks = Math.ceil(file.size / chunkSize);

      let uploadedBytes = 0; // committed bytes (finished chunks)
      let lastUiUpdateAt = 0;

      const startedAt = performance.now();

      // helper for speed + ETA
      const computeSpeedEta = (totalUploadedBytes: number) => {
        const elapsedSec = (performance.now() - startedAt) / 1000;
        const bytesPerSec = elapsedSec > 0 ? totalUploadedBytes / elapsedSec : 0;

        const speedMbps = (bytesPerSec * 8) / 1_000_000; // Mbps (decimal)
        const remainingBytes = Math.max(0, file.size - totalUploadedBytes);
        const etaSeconds = bytesPerSec > 0 ? remainingBytes / bytesPerSec : undefined;

        return { speedMbps, etaSeconds };
      };

      for (let index = 0; index < totalChunks; index++) {
        const start = index * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const chunk = file.slice(start, end);

        await apiClient.post(
          `/recordings/upload/${uploadId}/chunk`,
          chunk,
          {
            headers: {
              "Content-Type": "application/octet-stream",
              "X-Chunk-Index": index.toString(),
            },
            signal: controller.signal,
            onUploadProgress: (e) => {
              // Throttle UI updates (helps a lot)
              const now = performance.now();
              if (now - lastUiUpdateAt < 150) return;
              lastUiUpdateAt = now;

              // loaded for *this* chunk request
              const inFlight = e.loaded ?? 0;
              const totalUploaded = Math.min(file.size, uploadedBytes + inFlight);

              // map upload progress into 10% → 85%
              const percent = Math.round(10 + (totalUploaded / file.size) * 75);

              const { speedMbps, etaSeconds } = computeSpeedEta(totalUploaded);

              update({
                percent: Math.min(percent, 85),
                message: `Uploading... (chunk ${index + 1}/${totalChunks})`,
                speedMbps,
                etaSeconds,
              });
            },
          }
        );

        // Commit this chunk as uploaded once request completes
        uploadedBytes += chunk.size;

        // Ensure progress doesn't "stick" at end of a chunk
        const { speedMbps, etaSeconds } = computeSpeedEta(uploadedBytes);
        const percent = Math.round(10 + (uploadedBytes / file.size) * 75);

        update({
          percent: Math.min(percent, 85),
          message: `Uploading... (chunk ${index + 1}/${totalChunks})`,
          speedMbps,
          etaSeconds,
        });
      }

      // 3️⃣ COMPLETE
      update({ percent: 90, message: "Finalizing upload..." });

      const completeRes = await apiClient.post(
        `/recordings/upload/${uploadId}/complete`,
        {
          metadata: {
            meetingTitle,
            recordingDateTime,
            timezone,
            recordingType,
            organizationName,
            omniParticipants,
            organizationParticipants
          }
        },
        {
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
        }
      );

      update({ percent: 100, message: "Upload complete" });

      return completeRes.data;
    };

    return {
      promise: run(),
      cancel: () => controller.abort(),
    };
  };




  /* =========================
     SINGLE FILE UPLOAD (Fallback)
  ========================= */
  const uploadSingle = async (file: File) => {
    updateProgress(10, "Uploading file...");

    const formData = new FormData();
    formData.append("recording", file);

    formData.append("metadata.meetingTitle", meetingTitle);
    formData.append("metadata.recordingDateTime", recordingDateTime);
    formData.append("metadata.timezone", timezone);
    formData.append("metadata.recordingType", recordingType);
    formData.append("metadata.organizationName", organizationName);

    // Arrays
    omniParticipants.forEach((p, i) =>
      formData.append(`metadata.omniParticipants[${i}]`, p)
    );

    organizationParticipants.forEach((p, i) =>
      formData.append(`metadata.organizationParticipants[${i}]`, p)
    );


    const res = await apiClient.post(
      "/recordings/upload/single",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }
    );

    return res.data;
  };

  const validateForm = () => {
    const result = uploadRecordingSchema.safeParse({
      meetingTitle,
      recordingDateTime,
      timezone,
      recordingType,
      omniParticipants,
      organizationName,
      organizationParticipants,
      file: selectedFile,
    });

    if (!result.success) {
      const fieldErrors: Partial<
        Record<keyof UploadRecordingFormData, string>
      > = {};

      result.error.issues.forEach((err) => {
        const field = err.path[0] as keyof UploadRecordingFormData;
        fieldErrors[field] = err.message;
      });

      setErrors(fieldErrors);
      return false;
    }

    setErrors({});
    return true;
  };


  /* =========================
     MAIN UPLOAD HANDLER
  ========================= */
  const handleUpload = async () => {
    if (!validateForm()) {
      toast.error("Please fix validation errors.");
      return;
    }
    if (!selectedFile) return;

    try {
      setUploadProgress({
        progress: 1,
        status: "uploading",
        message: "Starting upload...",
      });

      let result;

      if (selectedFile.size <= SINGLE_UPLOAD_LIMIT) {
        result = await uploadSingle(selectedFile);
      } else {
        const { promise, cancel } = uploadChunked(selectedFile);
        cancelUploadRef.current = cancel;

        result = await promise;
      }


      setUploadProgress({
        progress: 100,
        status: "complete",
        message: "Upload complete",
      });

      toast.success("Recording uploaded successfully. Analysis is in progress. You will be notified once it's ready.");
      onUploadComplete?.(result.recordingId);

      setTimeout(() => {
        resetForm();
        setIsOpen(false);
      }, 1200);
    } catch (err: unknown) {
      if (err instanceof AppException && err.isCanceled && err.message === 'REQUEST_CANCELED') {
        setUploadProgress({
          progress: 0,
          status: "idle",
          message: "Upload canceled",
        });

        toast.info("Upload canceled");
        cancelUploadRef.current = null;
        return;
      }

      toast.error("Upload failed. Please try again.");
    }
  };

  const handleAddParticipant = () => {
    const trimmed = omniInput.trim();

    if (!trimmed) return;

    const exists = omniParticipants.some(
      (p) => p.toLowerCase() === trimmed.toLowerCase()
    );

    if (exists) {
      toast.warning("Participant already added.");
      return;
    }

    setOmniParticipants((prev) => [...prev, trimmed]);
    setErrors((prev) => ({ ...prev, omniParticipants: undefined }));
    setOmniInput("");
  };

  const handleAddOrganizationParticipant = () => {
    const trimmed = organizationInput.trim();

    if (!trimmed) return;

    const exists = organizationParticipants.some(
      (p) => p.toLowerCase() === trimmed.toLowerCase()
    );

    if (exists) {
      toast.warning("Organization participant already added.");
      return;
    }

    setOrganizationParticipants((prev) => [...prev, trimmed]);
    setErrors((prev) => ({ ...prev, organizationParticipants: undefined }));
    setOrganizationInput("");
  };




  /* =========================
     UI (UNCHANGED)
  ========================= */
  const isUploading =
    uploadProgress.status === "uploading" ||
    uploadProgress.status === "processing";

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Upload Recording
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="w-full max-w-4xl h-[90vh] flex flex-col p-0">

        {/* HEADER */}
        <div className="p-6 border-b shrink-0">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CloudUpload className="h-4 w-4" />
            Upload Recording
          </DialogTitle>
        </DialogHeader>
        </div>

<div className="flex-1 overflow-y-auto px-6 py-4 space-y-6 scroll-area">
        <div className="space-y-4">
          {/* File Drop Zone */}
          <div
            className={cn(
              "rounded-lg border-2 border-dashed p-8 text-center transition-colors",
              isDragging ? "border-primary bg-primary/5" : "border-border",
              selectedFile ? "bg-muted/50" : ""
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            data-testid="file-drop-zone"
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept={Object.entries(acceptedFileTypes)
                .map(([type, exts]) => `${type},${exts.join(",")}`)
                .join(",")}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              disabled={isUploading}
              data-testid="file-input"
            />

            {selectedFile ? (
              <div className="space-y-2">
                <FileAudio className="mx-auto h-10 w-10 text-primary" />
                <div>
                  <p className="font-medium" data-testid="selected-file-name">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-muted-foreground" data-testid="selected-file-size">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  data-testid="change-file-button"
                >
                  Change File
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <CloudUpload className="mx-auto h-10 w-10 text-muted-foreground" />
                <div>
                  <p className="mb-2 text-muted-foreground">Drag and drop your file here or</p>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    data-testid="browse-files-button"
                  >
                    Browse Files
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Supports MP3, WAV, MP4 (Max 5GB)</p>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {uploadProgress.status !== "idle" && (
            <div className="space-y-2" data-testid="upload-progress">
              <div className="flex items-center justify-between text-sm">
                <span data-testid="upload-status">{uploadProgress.message}</span>
                <span data-testid="upload-percentage">{uploadProgress.progress}%</span>
              </div>
              <Progress value={uploadProgress.progress} className="h-2" data-testid="progress-bar" />
            </div>
          )}

          {errors.file && (
            <p className="text-xs text-red-500 mt-2">
              {errors.file}
            </p>
          )}

          {/* Form Fields */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-6">

  {/* LEFT COLUMN */}
  <div className="space-y-5">

    {/* Recording Title */}
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">
        Recording Title <span className="text-red-500">*</span>
      </label>
      <Input
        className={cn(errors.meetingTitle && "border-red-500")}
        value={meetingTitle}
        onChange={(e) => {
          setMeetingTitle(e.target.value);
          setErrors((prev) => ({ ...prev, meetingTitle: undefined }));
        }}
        placeholder="Enter recording title"
        disabled={isUploading}
      />
      {errors.meetingTitle && (
        <p className="text-xs text-red-500">{errors.meetingTitle}</p>
      )}
    </div>


    {/* Recording Date & Time */}
<div className="space-y-3">

  <div className="space-y-1.5">
    <label className="text-xs font-medium text-muted-foreground">
      Recording Date & Time
      <span className="text-red-500 ml-1">*</span>
    </label>

    <DateTimePicker
      timezone={userTimezone}
      value={recordingDateTime}
      onChange={setRecordingDateTime}
    />
    {errors.recordingDateTime && (
      <p className="text-xs text-red-500">
        {errors.recordingDateTime}
      </p>
    )}

  </div>

  {/* Timezone Selector */}
  <div className="space-y-1.5">
    <label className="text-xs font-medium text-muted-foreground">
      Timezone <span className="text-red-500">*</span>
    </label>

    <TimezoneSelector
      value={timezone}
      onChange={(val: string) => setTimezone(val)}
    />
    {errors.timezone && (
      <p className="text-xs text-red-500">
        {errors.timezone}
      </p>
    )}

  </div>

</div>


    {/* Recording Type */}
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">
        Recording Type <span className="text-red-500">*</span>
      </label>

      <CommonSelect
        placeholder="Select recording type"
        value={recordingType}
        options={typeOptions}
        onChange={(val) => {
          setRecordingType(val);
          setErrors((prev) => ({ ...prev, recordingType: undefined }));
        }}
      />

      {errors.recordingType && (
        <p className="text-xs text-red-500">
          {errors.recordingType}
        </p>
      )}
    </div>


  </div>

  {/* RIGHT COLUMN */}
  <div className="space-y-5">

    {/* OmniMD Participants */}
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">
        OmniMD Participant Name(s) <span className="text-red-500 ml-1">*</span>
      </label>

      <div className="flex gap-2">
        <Input
          value={omniInput}
          onChange={(e) => setOmniInput(e.target.value)}
          placeholder="Enter name and press Enter"
          disabled={isUploading}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddParticipant();
            }
          }}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={handleAddParticipant}
          disabled={isUploading}
        >
          Add
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {omniParticipants.map((name, index) => (
          <Badge
            key={name}
            variant="secondary"
            className="flex items-center gap-2 px-3 py-1"
          >
            {name}

            <button
              type="button"
              onClick={() =>
                setOmniParticipants((prev) =>
                  prev.filter((p) => p !== name)
                )
              }
              className="ml-1 rounded-full hover:bg-muted p-0.5 transition"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>

      {errors.omniParticipants && (
        <p className="text-xs text-red-500">
          {errors.omniParticipants}
        </p>
      )}

    </div>


    {/* Organization Name */}
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">
        Organization Name <span className="text-red-500">*</span>
      </label>
      <Input
        className={cn(errors.organizationName && "border-red-500")}
        value={organizationName}
        onChange={(e) => {
          setOrganizationName(e.target.value);
          setErrors((prev) => ({ ...prev, organizationName: undefined }));
        }}
        placeholder="Enter organization name"
        disabled={isUploading}
      />
      {errors.organizationName && (
        <p className="text-xs text-red-500">
          {errors.organizationName}
        </p>
      )}
    </div>


    {/* Organization Participants */}
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">
        Organization Participant(s) <span className="text-red-500 ml-1">*</span>
      </label>

      <div className="flex gap-2">
        <Input
          value={organizationInput}
          onChange={(e) => setOrganizationInput(e.target.value)}
          placeholder="Enter name and press Enter"
          disabled={isUploading}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddOrganizationParticipant();
            }
          }}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={handleAddOrganizationParticipant}
          disabled={isUploading}
        >
          Add
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {organizationParticipants.map((name) => (
          <Badge
            key={name}
            variant="secondary"
            className="flex items-center gap-2 px-3 py-1"
          >
            {name}
            <button
              type="button"
              onClick={() =>
                setOrganizationParticipants((prev) =>
                  prev.filter((p) => p !== name)
                )
              }
              className="ml-1 rounded-full hover:bg-muted p-0.5 transition"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      
      {errors.organizationParticipants && (
        <p className="text-xs text-red-500">
          {errors.organizationParticipants}
        </p>
      )}

    </div>


  </div>

</div>



          {/* Action Buttons */}
        </div>
        </div>
          <div className="border-t p-6 shrink-0 bg-background">
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => {
                if (isUploading && cancelUploadRef.current) {
                  cancelUploadRef.current(); // 🔥 abort upload
                }

                resetForm();
                setIsOpen(false);
              }}
              // disabled={isUploading}
              className="flex-1"
              data-testid="cancel-button"
            >
              {uploadProgress.status === "uploading" ? "Stop Upload" : "Cancel"}
            </Button>

            <Button
              onClick={handleUpload}
              disabled={isUploading}
              className="flex-1"
              data-testid="upload-button"
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {uploadProgress.status === "uploading" ? "Uploading..." : "Processing..."}
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload & Process
                </>
              )}
            </Button>
          </div>
          </div>
      </DialogContent>
    </Dialog>
  );
}
