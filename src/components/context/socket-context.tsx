"use client";

import {
  addSocketListener,
  connectSocket,
  disconnectSocket,
  removeSocketListener,
  sendSocketEvent,
  SOCKET,
  SocketSendDestination,
} from "@/lib/socket";
import { SocketEvent, SocketMessage } from "@/types/notification";
import { createContext, useContext, useEffect, useRef } from "react";
import { EventBus } from "../event/socket-bus";
import { useAuth } from "./auth-conext";
import { NotificationProvider } from "./notification-conext";

type SocketContextType = {
  send: <T>(destination: SocketSendDestination, payload: T) => void;
  subscribe: (handler: (event: SocketEvent) => void) => () => void;
  notificationSubscribe: (
    handler: (event: SocketMessage) => void,
  ) => () => void;
};

const SocketContext = createContext<SocketContextType>({
  send: () => {},
  subscribe: () => () => {},
  notificationSubscribe: () => () => {},
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const eventBusRef = useRef(new EventBus<SocketEvent>());
  const notificationBusRef = useRef(new EventBus<SocketMessage>());

  const { isAuthenticated } = useAuth();

  function send<T>(destination: SocketSendDestination, payload: T) {
    sendSocketEvent(destination, payload);
  }

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      return;
    }
    const notificationBus = notificationBusRef.current;
    const eventBus = eventBusRef.current;

    const notificationHandler = (data: unknown) => {
      const msg = data as SocketMessage;
      notificationBus.emit(msg);
    };

    const userEventHandler = (data: unknown) => {
      const event = data as SocketEvent;
      eventBus.emit(event);
    };

    const handleTabClose = () => {
      disconnectSocket();
    };

    addSocketListener(SOCKET.RECEIVE.NOTIFICATION, notificationHandler);
    addSocketListener(SOCKET.RECEIVE.USER_EVENT, userEventHandler);
    connectSocket();

    window.addEventListener("beforeunload", handleTabClose);

    return () => {
      removeSocketListener(SOCKET.RECEIVE.NOTIFICATION, notificationHandler);
      window.removeEventListener("beforeunload", handleTabClose);
      removeSocketListener(SOCKET.RECEIVE.USER_EVENT, userEventHandler);
      eventBus.clear();

      disconnectSocket();
    };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider
      value={{
        send,
        subscribe: (handler) => eventBusRef.current.subscribe(handler),
        notificationSubscribe: (handler) =>
          notificationBusRef.current.subscribe(handler),
      }}
    >
      <NotificationProvider isAuthenticated={isAuthenticated}>
        {children}
      </NotificationProvider>
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
