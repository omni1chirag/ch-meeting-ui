"use client";

import { useSocket } from "@/components/context/socket-context";
import { useUser } from "@/components/context/user-context";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
  TruncatedWithTooltip,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { DateUtils } from "@/lib/utils/date-utils";
import {
  deleteNotification,
  deleteNotifications,
  fetchNotifications,
  markNotificationAsRead,
  markNotificationsAsRead,
} from "@/services/notification.service";
import { NotificationListResponse, SocketMessage } from "@/types/notification";
import { Check, CheckCheck, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

function useDebounce<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export default function Page() {
  const [notifications, setNotifications] = useState<
    NotificationListResponse[]
  >([]);
  const { notificationSubscribe } = useSocket();

  const [page, setPage] = useState(0);
  const [size] = useState(50);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const { user } = useUser();
  const userTimezone = user?.preference?.timezone;

  const debouncedSearch = useDebounce(search);

  const loadNotificaions = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, size, search: debouncedSearch || undefined };
      const data = await fetchNotifications(params);
      if (data) {
        setNotifications(data.content);
        setTotalPages(data.totalPages);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, size, debouncedSearch]);

  useEffect(() => {
    return notificationSubscribe((event: SocketMessage) => {
      if (event.type === "COUNT_UPDATE" || event.type === "COUNT_DELETE") {
        return;
      }
      loadNotificaions();
    });
  }, [loadNotificaions, notificationSubscribe]);

  useEffect(() => {
    loadNotificaions();
  }, [loadNotificaions]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }
  function toggleSelectAll() {
    const ids = notifications.map((n) => n.notificationId);

    const allSelected =
      ids.length > 0 && ids.every((id) => selectedIds.has(id));

    setSelectedIds(allSelected ? new Set() : new Set(ids));
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }
  async function markNotificationAsReadOne(notificationId: string) {
    const success = await markNotificationAsRead(notificationId);
    if (success) {
      setNotifications((prev) =>
        prev.map((u) =>
          u.notificationId === notificationId ? { ...u, read: true } : u,
        ),
      );
    }
  }

  async function markSelectedAsRead() {
    if (selectedIds.size === 0) return;

    const ids = Array.from(selectedIds);
    const success = await markNotificationsAsRead(ids);
    if (success) {
      setNotifications((prev) =>
        prev.map((n) =>
          ids.includes(n.notificationId) ? { ...n, read: true } : n,
        ),
      );

      clearSelection();
    }
  }

  async function deleteOne(id: string) {
    const success = await deleteNotification(id);
    if (success) {
      setNotifications((prev) => prev.filter((n) => n.notificationId !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }
  async function deleteSelected() {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);

    clearSelection();
    const success = await deleteNotifications(ids);
    if (success) {
      setNotifications((prev) =>
        prev.filter((n) => !ids.includes(n.notificationId)),
      );
    }
  }

  return (
    <div className="flex flex-col p-4 h-screen">
      <Card className="h-full flex flex-1 flex-col ">
        <CardHeader className="shrink-0">
          <div className="flex w-full items-center justify-between">
            <CardTitle className="text-lg">Notifications</CardTitle>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="mb-4 shrink-0 flex justify-between">
            <Input
              placeholder="Search notifications..."
              value={search}
              onChange={(e) => {
                const value = e.target.value;
                setPage(0);
                setSearch(value);
              }}
              className="max-w-sm"
            />
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-2 rounded-md bg-muted pl-2 pr-1 py-1">
                <span className="text-sm text-muted-foreground mr-2">
                  {selectedIds.size} selected
                </span>
                <span className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={markSelectedAsRead}
                  >
                    Mark as read
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        Delete
                      </Button>
                    </AlertDialogTrigger>

                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Delete selected notifications?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          The selected notifications will be permanently removed
                          from your list. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>

                      <AlertDialogFooter>
                        <AlertDialogCancel>No</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            deleteSelected();
                          }}
                        >
                          Yes, delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </span>
              </div>
            )}
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[3%] text-center">
                  <div className="flex justify-center">
                    <Checkbox
                      onCheckedChange={toggleSelectAll}
                      className="bg-white"
                      checked={
                        notifications.every((n) =>
                          selectedIds.has(n.notificationId),
                        ) && notifications.length > 0
                      }
                    />
                  </div>
                </TableHead>

                <TableHead className="w-[15%]">Title</TableHead>
                <TableHead className="w-[45%]">Message</TableHead>
                <TableHead className="text-center w-[10%]">Time</TableHead>
                <TableHead className="w-[12%]">
                  <div className="w-full flex justify-center">Actions</div>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <LoadingTableRow colSpan={5} />
              ) : notifications?.length === 0 ? (
                <EmptyTableRow colSpan={5} message="No notifications found" />
              ) : (
                notifications?.map((notification) => (
                  <TableRow
                    key={notification.notificationId}
                    className={cn(
                      "hover:bg-muted/40 transition-colors",
                      !notification.read ? "bg-blue-50 dark:bg-gray-900" : "",
                    )}
                  >
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <Checkbox
                          checked={selectedIds.has(notification.notificationId)}
                          onCheckedChange={() =>
                            toggleSelect(notification.notificationId)
                          }
                        />
                      </div>
                    </TableCell>

                    <TableCell
                      className={!notification.read ? "font-semibold" : ""}
                    >
                      <TruncatedWithTooltip text={notification.title} />
                    </TableCell>

                    <TableCell className="max-w-125 truncate">
                      <TruncatedWithTooltip text={notification.message} />
                    </TableCell>
                    <TableCell className="text-center">
                      {notification.sendAt
                        ? DateUtils.formatDateTime(notification.sendAt, userTimezone)
                        : "N/A"}
                    </TableCell>

                    <TableCell>
                      <div className="w-full flex justify-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          disabled={notification.read}
                          aria-label={
                            notification.read ? "Already read" : "Mark as read"
                          }
                          onClick={() =>
                            markNotificationAsReadOne(
                              notification.notificationId,
                            )
                          }
                          title={notification.read ? "Read" : "Mark as read"}
                        >
                          {notification.read ? (
                            <CheckCheck className="h-4 w-4 text-green-600" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              className="text-red-600 hover:text-red-700"
                              aria-label="Delete notification"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>

                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete notification?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This notification will be permanently removed
                                from your list. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>

                            <AlertDialogFooter>
                              <AlertDialogCancel>No</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  deleteOne(notification.notificationId);
                                }}
                              >
                                Yes, delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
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


