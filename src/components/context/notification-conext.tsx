"use client";

import { SOCKET } from "@/lib/socket";
import { fetchNotificationCount } from "@/services/notification.service";
import {
    ACTION_THEME_CLASS,
    NotificationMessage,
    SocketMessage,
} from "@/types/notification";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { useSocket } from "./socket-context";

type NotificationContextType = {
  unreadCount: number;
};

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({
  isAuthenticated,
  children,
}: {
  isAuthenticated: boolean;
  children: React.ReactNode;
}) {
  const { notificationSubscribe, send } = useSocket();
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();
  const showActionToast = useNotificationAction(router);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchNotificationCount("unread").then((count) => {
      setUnreadCount(count);
    });
  }, [isAuthenticated]);

  useEffect(() => {
    return notificationSubscribe((event: SocketMessage) => {
      if (event.type === "COUNT_UPDATE") {
        const data = event.data as { count: number };
        const count = data.count || 0;
        setUnreadCount((prev) => (prev - count > 0 ? prev - count : 0));
        return;
      }
      if (event.type === "COUNT_DELETE") {
        const data = event.data as { count: number };
        const count = data.count || 0;
        if (count > 0) {
          fetchNotificationCount("unread").then((count) => {
            setUnreadCount(count);
          });
        }
        return;
      }
      const data = event.data as NotificationMessage;
      showActionToast({
        data,
        notificationId: event.id,
        onAcknowledge: (id) =>
          send(SOCKET.SEND.NOTIFICATION.ACKNOWLEDGE, { notificationId: id }),
      });

      setUnreadCount((prev) => prev + 1);
      return;
    });
  }, [notificationSubscribe, send, showActionToast]);

  return (
    <NotificationContext.Provider value={{ unreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotification must be used inside NotificationProvider");
  }
  return ctx;
}

function useNotificationAction(router: ReturnType<typeof useRouter>) {
  return ({
    data,
    notificationId,
    onAcknowledge,
  }: {
    data: NotificationMessage;
    notificationId: string;
    onAcknowledge: (id: string) => void;
  }) => {
    const actions = data.actions || [];

    toast.custom(
      (t) => (
        <div className="w-full max-w-sm rounded-xl bg-background text-foreground shadow-lg ring-1 ring-black/5 dark:ring-white/10 overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between border-b border-border">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold">{data.title}</h4>
            </div>

            <button
              onClick={() => toast.dismiss(t)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>

          <div className="px-4 py-4 text-sm text-muted-foreground leading-relaxed">
            {data.message}
          </div>
          {actions.length > 0 && (
            <>
              <div className="h-px bg-border" />
              <div
                className={`grid gap-2 px-4 py-3 ${
                  actions.length > 1 ? "grid-cols-2" : "grid-cols-1"
                }`}
              >
                {actions.map((action, idx) => {
                  const themeClass =
                    ACTION_THEME_CLASS[action.theme ?? "secondary"];

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        toast.dismiss(t);
                        onAcknowledge(notificationId);

                        if (action.type === "route" && action.url) {
                          router.push(action.url);
                        }
                      }}
                      className={`flex items-center justify-center rounded-lg px-4 py-3 text-sm font-semibold transition ${themeClass}`}
                    >
                      {action.title}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      ),
      {
        duration: 5000,
      },
    );
  };
}
