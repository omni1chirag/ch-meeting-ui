"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fetchUserMeetings } from "@/services/meeting.service";
import { Meeting } from "@/types/meeting";
import { useCallback, useEffect, useRef, useState } from "react";
import { MeetingActions } from "@/components/meeting/actions/MeetingActions";
import { useUser } from "@/components/context/user-context";
import { ParticipantsAvatarStack } from "@/components/meeting/ParticipantsAvatarStack";
import { getStatusBadgeClass } from "@/lib/utils/getStatusBadgeClass";
import { DateUtils } from "@/lib/utils/date-utils";
import { NoShowBadgeWrapper } from "@/components/meeting/NoShowBadgeWrapper";

export default function TodayMeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const { user } = useUser();
  const userTimezone = user?.preference?.timezone;

  const areMeetingsEqual = (a: Meeting[], b: Meeting[]) => JSON.stringify(a) === JSON.stringify(b);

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

  const isFetchingRef = useRef(false);
  /* ---------------- Load Meetings ---------------- */
  const loadMeetings = useCallback(
    async (showLoader = true) => {
      if (isFetchingRef.current) return;

      try {
        isFetchingRef.current = true;
        if (showLoader) setLoading(true);

        const data = await fetchUserMeetings("TODAY", {
          page,
          size,
          search: debouncedSearch || undefined,
        });

        setMeetings((prev) =>
          areMeetingsEqual(prev, data.content) ? prev : data.content
        );

        setTotalPages((prev) =>
          prev === data.totalPages ? prev : data.totalPages
        );
      } catch (e) {
        console.error("Failed to load today’s meetings", e);
      } finally {
        isFetchingRef.current = false;
        if (showLoader) setLoading(false);
      }
    },
    [page, size, debouncedSearch]
  );


  useEffect(() => {
    loadMeetings(true); // initial load with loader

    const interval = setInterval(() => {
      loadMeetings(false); // background refresh
    }, 5000);

    return () => clearInterval(interval);
  }, [loadMeetings]);

  /* ---------------- Helpers ---------------- */
  const formatTime = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
      : "--";

  const now = new Date();
  const nextMeetingId =
    meetings.find(
      (m) => m.scheduledStartTime && new Date(m.scheduledStartTime) > now && m.status?.value === 'SCHEDULED'
    )?.meetingId ?? null;

  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Today’s Meetings</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search */}
          <Input
            placeholder="Search by meeting subject..."
            value={search}
            onChange={(e) => {
              setPage(0);
              setSearch(e.target.value);
            }}
            className="max-w-sm"
          />

          {/* Agenda */}
          <div className="space-y-2">
            {loading && (
              <div className="text-center text-sm text-muted-foreground py-6">
                Loading meetings…
              </div>
            )}

            {!loading && meetings.length === 0 && (
              <div className="text-center text-sm text-muted-foreground py-6">
                No meetings scheduled for today
              </div>
            )}

            {!loading && meetings.length > 0 && (
              <>
                {/* Desktop Table   */}
                <div className="hidden md:block rounded-lg border bg-card overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted/40">
                      <tr className="text-xs font-semibold text-muted-foreground">
                        <th className="px-4 py-3 text-left">Meeting</th>
                        <th className="px-4 py-3 text-left">Time</th>
                        <th className="px-4 py-3 text-left">Participants</th>
                        <th className="px-4 py-3 text-left">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {meetings.map((m) => {
                        const highlight = m.meetingId === nextMeetingId;

                        return (
                          <tr
                            key={m.meetingId}
                            className={`
                    transition-colors
                    ${highlight
                                ? "bg-primary/10 border-l-4 border-primary shadow-sm"
                                : "hover:bg-muted/40"
                              }
                  `}
                          >

                            {/* Meeting */}
                            <td className="px-4 py-3 align-middle whitespace-nowrap">
                              <div className="min-w-0">
                                <div className="font-medium truncate">{m.subject}</div>
                                <div className="text-xs text-muted-foreground truncate">
                                  Host: {m.hostName}
                                </div>
                              </div>
                            </td>

                            {/* Time */}
                            <td className="px-4 py-3 align-middle whitespace-nowrap">
                              <div className="text-sm font-semibold">
                                {DateUtils.formatTime(m.scheduledStartTime, userTimezone)} – {DateUtils.formatTime(m.scheduledEndTime, userTimezone)}
                              </div>
                            </td>


                            {/* Participants */}
                            <td className="px-4 py-3 align-middle whitespace-nowrap">
                              {m.participants?.length ? (
                                <ParticipantsAvatarStack participants={m.participants} maxVisible={4} />
                              ) : (
                                <span className="text-sm text-muted-foreground">—</span>
                              )}
                            </td>

                            {/* Status */}
                            <td className="px-4 py-3 align-middle whitespace-nowrap">
                              <NoShowBadgeWrapper meeting={m} userTimezone={userTimezone}>
                                <Badge
                                  variant="secondary"
                                  className={`whitespace-nowrap px-3 py-1 text-xs ${getStatusBadgeClass(
                                    m.status?.value
                                  )}`}
                                >
                                  {m.status?.label}
                                </Badge>
                              </NoShowBadgeWrapper>
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3 align-middle whitespace-nowrap">
                              <div className="flex justify-end">
                                <MeetingActions
                                  meeting={m}
                                  userId={user.userId}
                                  refresh={loadMeetings}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-2">
                  {meetings.map((m) => {
                    const highlight = m.meetingId === nextMeetingId;

                    return (
                      <div
                        key={m.meetingId}
                        className={`
                rounded-xl p-4 transition
                flex flex-col gap-3
                ${highlight
                            ? "bg-primary/10 border-l-4 border-primary"
                            : "bg-muted/40 hover:bg-muted/60"
                          }
              `}
                      >
                        <div className="text-sm font-semibold whitespace-nowrap">
                          {DateUtils.formatTime(m.scheduledStartTime,)} – {DateUtils.formatTime(m.scheduledEndTime)}
                        </div>

                        <div className="min-w-0">
                          <div className="font-medium">{m.subject}</div>
                          <div className="text-xs text-muted-foreground">
                            Host: {m.hostName}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div>
                            {m.participants?.length ? (
                              <ParticipantsAvatarStack participants={m.participants} maxVisible={3} />
                            ) : (
                              <span className="text-sm text-muted-foreground">—</span>
                            )}
                          </div>

                          <NoShowBadgeWrapper meeting={m} userTimezone={userTimezone}>
                            <Badge
                              variant="secondary"
                              className={`whitespace-nowrap px-3 py-1 text-xs ${getStatusBadgeClass(
                                m.status?.value
                              )}`}
                            >
                              {m.status?.label}
                            </Badge>
                          </NoShowBadgeWrapper>
                        </div>

                        <div className="flex justify-end">
                          <MeetingActions
                            meeting={m}
                            userId={user.userId}
                            refresh={loadMeetings}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>


          {/* Pagination */}
          <div className="flex justify-between items-center pt-2">
            <span className="text-sm text-muted-foreground">
              Page {page + 1} of {totalPages}
            </span>

            <div className="space-x-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>

              <Button
                size="sm"
                variant="outline"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
