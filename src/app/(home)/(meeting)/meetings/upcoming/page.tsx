"use client";

import { useUser } from "@/components/context/user-context";
import { Badge } from "@/components/ui/badge";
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
import { MeetingActions } from "@/components/meeting/actions/MeetingActions";
import { ParticipantsAvatarStack } from "@/components/meeting/ParticipantsAvatarStack";
import { getStatusBadgeClass } from "@/lib/utils/getStatusBadgeClass";
import { DateUtils } from "@/lib/utils/date-utils";
import { NoShowBadgeWrapper } from "@/components/meeting/NoShowBadgeWrapper";

export default function UpcomingMeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const { user } = useUser();
  const userTimezone = user?.preference?.timezone;

  /* ---------------- Debounce ---------------- */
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

      const data = await fetchUserMeetings("UPCOMING", params);

      setMeetings(data.content);
      setTotalPages(data.totalPages);
    } catch (e) {
      console.error("Failed to load upcoming meetings", e);
    } finally {
      setLoading(false);
    }
  }, [page, size, debouncedSearch]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  return (
    <div className="flex flex-col p-4 h-screen">
      <Card className="h-full flex flex-1 flex-col ">
        <CardHeader className="shrink-0">
          <div className="flex w-full items-center justify-between">
            <CardTitle className="text-lg">Upcoming Meetings</CardTitle>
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
                <TableHead>Subject</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading && <LoadingTableRow colSpan={5} />}

              {!loading && meetings.length === 0 && (
                <EmptyTableRow
                  colSpan={5}
                  message=" No upcoming meetings found"
                />
              )}

              {!loading &&
                meetings.length > 0 &&
                meetings.map((m) => (
                  <TableRow key={m.meetingId}>
                    <TableCell className="font-medium">{m.subject}</TableCell>

                    <TableCell>
                      {DateUtils.formatDateTime(m.scheduledStartTime, userTimezone)}
                      {m.scheduledEndTime &&
                        " → " + DateUtils.formatDateTime(m.scheduledEndTime, userTimezone)}
                    </TableCell>

                    <TableCell>
                      <NoShowBadgeWrapper meeting={m} userTimezone={userTimezone}>
                        <Badge
                          className={getStatusBadgeClass(
                            m.status.value.toLowerCase(),
                          )}
                        >
                          {m.status.label}
                        </Badge>
                      </NoShowBadgeWrapper>
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground">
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

                    <TableCell className="text-right">
                      <MeetingActions
                        meeting={m}
                        userId={user.userId}
                        refresh={loadMeetings}
                      />
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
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
