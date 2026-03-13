"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { UploadCloud, Search, X, ArrowUpDown, ChevronRight, ChevronsRight, ChevronLeft, ChevronsLeft } from "lucide-react";

import { UploadModal } from "./UploadModal";
import { DateUtils } from "@/lib/utils/date-utils";

import { fetchRecordingsByUser } from "@/services/recording.service";
import type { RecordingListResponse } from "@/types/recording";
import type { PaginationResponse } from "@/types/common";
import { RecordingSortBy, RecordingSortDir, RecordingStatusFilter } from "./types/recording-types";
import { useUser } from "@/components/context/user-context";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TruncatedWithTooltip } from "@/components/ui/table";

/* =======================
   UI Model
======================= */
interface MeetingUI {
  id: string;
  meetingId: string;
  title: string;
  createdDate: string;
  primaryLanguage: string;
  recordingId: string;
  filePath: string;
  status: {
    value: RecordingStatusFilter;
    label: string;
  };
  uploadedBy: string;
}

export default function UploadRecording() {
  const router = useRouter();

  const [recordings, setRecordings] = useState<RecordingListResponse[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [totalElements, setTotalElements] = useState(0);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<RecordingStatusFilter>("");

  // Sorting
  const [sortBy, setSortBy] = useState<RecordingSortBy>("createdDate");
  const [sortDir, setSortDir] = useState<RecordingSortDir>("desc");

  const { user } = useUser();
  const userTimezone = user?.preference?.timezone;

  const STATUS_STYLES: Partial<
    Record<RecordingStatusFilter, string>
  > = {
    UPLOADED: "bg-sky-500 text-white",
    UPLOADING: "bg-yellow-500 text-black",
    READY_FOR_ANALYSIS: "bg-indigo-500 text-white",
    ANALYZING: "bg-purple-500 text-white",
    ANALYZED: "bg-green-600 text-white",
    UPLOAD_FAILED: "bg-red-600 text-white",
    ANALYSIS_FAILED: "bg-red-600 text-white",
  };


  const mapRecordingToMeeting = (rec: RecordingListResponse): MeetingUI => ({
    id: rec.id,
    meetingId: rec.meetingId,
    title: rec.title,
    createdDate: rec.createdDate,
    primaryLanguage: "en",
    recordingId: rec.id,
    filePath: rec.filePath,
    status: rec.status,
    uploadedBy: rec.uploadedBy
  });

  const uploadedMeetings = useMemo(
    () => recordings.map(mapRecordingToMeeting),
    [recordings]
  );

  const getFileExtension = (path: string) =>
    path?.split(".").pop()?.toUpperCase() || "FILE";

  const getStatusBadge = (status: {
    value: RecordingStatusFilter;
    label: string;
  }) => {
    const style =
      STATUS_STYLES[status.value] ?? "bg-gray-400 text-black";

    return (
      <Badge className={`${style} text-xs px-2 py-0.5`}>
        {status.label}
      </Badge>
    );
  };


  const loadRecordings = useCallback(
    async (pageNumber = 0) => {
      setLoading(true);

      try {
        const response: PaginationResponse<RecordingListResponse> =
          await fetchRecordingsByUser({
            page: pageNumber,
            size,
            search: searchQuery,
            status: statusFilter,
            sortBy,
            sortDir,
          });

        setRecordings(response.content);
        setPage(response.pageNumber);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      } finally {
        setLoading(false);
      }
    },
    [size, searchQuery, statusFilter, sortBy, sortDir]
  );

  // Debounce Search + Reload
  useEffect(() => {
    const timer = setTimeout(() => {
      loadRecordings(0);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, sortBy, sortDir, loadRecordings]);

  // First load
  useEffect(() => {
    loadRecordings(0);
  }, []);

  const handleUploadComplete = () => {
    loadRecordings(page);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setSortBy("createdDate");
    setSortDir("desc");
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "" ||
    sortBy !== "createdDate" ||
    sortDir !== "desc";

  const toggleSortDirection = () => {
    setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const openAnalytics = (recordingId: string) => {
    router.push(`/recordings/analysis/${recordingId}`);
  };

  const STATUS_VALUES: RecordingStatusFilter[] = [
    "UPLOADED",
    "UPLOADING",
    "READY_FOR_ANALYSIS",
    "ANALYZING",
    "ANALYZED",
    "UPLOAD_FAILED",
    "ANALYSIS_FAILED",
  ];

  const formatStatusLabel = (value: string) =>
    value
      .toLowerCase()
      .replaceAll("_", " ")
      .replaceAll(/\b\w/g, (char) => char.toUpperCase());

  return (
    <div className="h-screen bg-background text-foreground flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b p-6 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Recordings</h1>
            <p className="text-muted-foreground">
              Upload and manage recordings for AI analysis
            </p>
          </div>

          {/* Upload top-right only */}
          <UploadModal
            onUploadComplete={handleUploadComplete}
            trigger={
              <Button>
                <UploadCloud className="mr-2 h-4 w-4" />
                Upload Recording
              </Button>
            }
          />
        </div>
      </div>

      {/* Filters */}
      <div className="p-6 pb-3 shrink-0">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, file..."
              className="w-full rounded-lg border pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {/* Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as RecordingStatusFilter)}
              className="rounded-lg border px-3 py-2 text-sm bg-background"
            >
              <option value="">All Status</option>
              {STATUS_VALUES.map((status) => (
                <option key={status} value={status}>
                  {formatStatusLabel(status)}
                </option>
              ))}

            </select>


            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as RecordingSortBy)}
              className="rounded-lg border px-3 py-2 text-sm bg-background"
            >
              <option value="createdDate">Sort by Date</option>
              <option value="title">Sort by Title</option>
              <option value="status">Sort by Status</option>
            </select>

            <Button variant="outline" size="sm" onClick={toggleSortDirection}>
              <ArrowUpDown className="h-4 w-4 mr-2" />
              {sortDir.toUpperCase()}
            </Button>

            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
            )}
          </div>
        </div>

      </div>

      {/* Table Wrapper (scroll inside table area) */}
      <div className="flex-1 px-6 pb-6 overflow-hidden min-h-0">
        <div className="h-full rounded-xl border bg-background overflow-hidden flex flex-col">

          {/* Scrollable Table */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            <Table className="w-full">

              {/* Table Header */}
              <TableHeader className="sticky top-0 z-10 bg-muted/40 backdrop-blur supports-backdrop-filter:bg-muted/30">
                <TableRow className="text-[11px] font-bold tracking-wide uppercase text-muted-foreground">
                  <TableHead className="w-[33%] px-5 py-3">Title</TableHead>
                  <TableHead className="w-[16%]">Upload Date</TableHead>
                  <TableHead className="w-[8%]">File</TableHead>
                  <TableHead className="w-[16%]">Status</TableHead>
                  <TableHead className="w-[16%]">Uploaded By</TableHead>
                  <TableHead className="w-[11%] text-right pr-5">Action</TableHead>
                </TableRow>
              </TableHeader>

              {/* Table Body */}
              <TableBody>
                {uploadedMeetings.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-10 text-sm text-muted-foreground"
                    >
                      No recordings found.
                    </TableCell>
                  </TableRow>
                ) : (
                  uploadedMeetings.map((meeting) => (
                    <TableRow
                      key={meeting.recordingId}
                      className="hover:bg-muted/30 text-sm"
                    >
                      <TableCell className="font-medium max-w-75 truncate">
                        <TruncatedWithTooltip text={meeting.title} lineClamp={1} />
                      </TableCell>

                      <TableCell className="text-muted-foreground text-xs">
                        {DateUtils.formatDateTime(
                          meeting.createdDate,
                          userTimezone
                        )}
                      </TableCell>

                      <TableCell className="text-muted-foreground text-xs">
                        {getFileExtension(meeting.filePath)}
                      </TableCell>

                      <TableCell>
                        {getStatusBadge(meeting.status)}
                      </TableCell>

                      <TableCell>
                        {meeting.uploadedBy}
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex items-center gap-2 hover:bg-primary/5 hover:text-primary transition-all duration-200"
                          onClick={() => openAnalytics(meeting.recordingId)}
                        >
                          <span className="hidden md:inline">View →</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Table Footer */}
          <div className="flex items-center justify-between px-4 py-3 border-t shrink-0">

            {/* Summary */}
            <div className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-medium">{uploadedMeetings.length}</span> of{" "}
              <span className="font-medium">{totalElements}</span> total records
              {loading ? <span className="ml-2">(Loading...)</span> : null}
            </div>


            <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">

              {/* Page Info */}
              <span className="m-2">
                Page {page + 1} / {totalPages}
              </span>

              {/* First Page */}
              <Button
                size="icon"
                variant="outline"
                disabled={page === 0 || loading}
                onClick={() => loadRecordings(0)}
                aria-label="First Page"
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>

              {/* Previous Page */}
              <Button
                size="icon"
                variant="outline"
                disabled={page === 0 || loading}
                onClick={() => loadRecordings(page - 1)}
                aria-label="Previous Page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {/* Next Page */}
              <Button
                size="icon"
                variant="outline"
                disabled={page + 1 >= totalPages || loading}
                onClick={() => loadRecordings(page + 1)}
                aria-label="Next Page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              {/* Last Page */}
              <Button
                size="icon"
                variant="outline"
                disabled={page + 1 >= totalPages || loading}
                onClick={() => loadRecordings(totalPages - 1)}
                aria-label="Last Page"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
