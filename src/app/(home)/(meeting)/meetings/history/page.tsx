"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  EmptyTableRow,
  LoadingTableRow,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchUserMeetings } from "@/services/meeting.service";
import { Meeting } from "@/types/meeting";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ParticipantsAvatarStack } from "@/components/meeting/ParticipantsAvatarStack";
import { getStatusBadgeClass } from "@/lib/utils/getStatusBadgeClass";
import { DateUtils } from "@/lib/utils/date-utils";
import { useUser } from "@/components/context/user-context";
import { NoShowAction } from "@/components/meeting/actions/NoShowAction";
import { NoShowBadgeWrapper } from "@/components/meeting/NoShowBadgeWrapper";

export default function PastMeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const user = useUser()?.user;
  const userTimezone = user?.preference?.timezone;

  const renderTableBody = (): React.ReactNode => {
    if (loading) {
      return <LoadingTableRow colSpan={6} />;
    }

    if (meetings.length === 0) {
      return <EmptyTableRow colSpan={6} message="No meetings found" />;
    }

    return meetings.map((m) => (
      <TableRow key={m.meetingId}>
        <TableCell className="font-medium">{m.subject}</TableCell>

        <TableCell>
          {DateUtils.formatDateTime(m.scheduledStartTime, userTimezone)}
          {m.scheduledEndTime &&
            " → " + DateUtils.formatDateTime(m.scheduledEndTime, userTimezone)}
        </TableCell>

        <TableCell>
          {m.actualDuration ? m.actualDuration : m.scheduledDuration}
        </TableCell>

        <TableCell>
          <NoShowBadgeWrapper meeting={m} userTimezone={userTimezone}>
            <Badge className={getStatusBadgeClass(m.status.value)}>
              {m.status.label}
            </Badge>
          </NoShowBadgeWrapper>
        </TableCell>

        <TableCell>
          {m.participants && m.participants.length > 0 ? (
            <>
              <div className="hidden sm:block">
                <ParticipantsAvatarStack
                  participants={m.participants}
                  maxVisible={4}
                />
              </div>

              <div className="block sm:hidden">
                <ParticipantsAvatarStack
                  participants={m.participants}
                  maxVisible={2}
                />
              </div>
            </>
          ) : (
            "-"
          )}
        </TableCell>

        {/* Actions */}
        <TableCell className="text-xs text-muted-foreground">
          {m.hostId === user?.userId && <NoShowAction className="mr-2" meeting={m} refresh={loadMeetings} />}
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push(`/meetings/analysis/${m.meetingId}`)}
          >
            View →
          </Button>
        </TableCell>
      </TableRow>
    ));
  };

  /* ---------------- Debounce (same as Users page) ---------------- */
  function useDebounce<T>(value: T, delay = 500): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
      const timer = setTimeout(() => setDebounced(value), delay);
      return () => clearTimeout(timer);
    }, [value, delay]);

    return debounced;
  }

  const debouncedSearch = useDebounce(search);

  /* ---------------- Load Meetings ---------------- */
  const loadMeetings = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page,
        size,
        search: debouncedSearch || undefined,
      };

      const data = await fetchUserMeetings("PAST", params);

      setMeetings(data.content);
      setTotalPages(data.totalPages);
    } catch (e) {
      console.error("Failed to load meetings", e);
    } finally {
      setLoading(false);
    }
  }, [page, size, debouncedSearch]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  /* ---------------- UI ---------------- */
  return (
    <div className="flex flex-col p-4 h-screen">
      <Card className="h-full flex flex-1 flex-col ">
        <CardHeader className="shrink-0">
          <div className="flex w-full items-center justify-between">
            <CardTitle className="text-lg">Past Meetings</CardTitle>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* Search */}
          <div className="mb-4 shrink-0 flex justify-between">
            <Input
              placeholder="Search by meeting subject..."
              value={search}
              onChange={(e) => {
                setPage(0);
                setSearch(e.target.value);
              }}
              className="max-w-sm"
            />
          </div>

          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[20%]">Subject</TableHead>
                <TableHead className="w-[25%]">Scheduled</TableHead>
                <TableHead className="w-[10%]">Duration</TableHead>
                <TableHead className="w-[10%]" >Status</TableHead>
                <TableHead className="w-[25%]">Participants</TableHead>
                <TableHead className="w-[10%]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>{renderTableBody()}</TableBody>
          </Table>

          {/* Pagination */}
          <Pagination
            onPageChange={setPage}
            totalPages={totalPages}
            page={page}
          ></Pagination>
        </CardContent>
      </Card>
    </div>
  );
}
