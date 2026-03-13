"use client";

import { Client, IMessage, StompSubscription } from "@stomp/stompjs";

export const SOCKET = {
  RECEIVE: {
    NOTIFICATION: "/user/queue/notifications",
    USER_EVENT: "/user/queue/events",
  },

  SEND: {
    LOBBY: {
      JOIN: "/app/lobby/join",
      ACTION: "/app/lobby/action",
    },
    NOTIFICATION: {
      ACKNOWLEDGE: "/app/notification/acknowledge",
    },
  },
} as const;
type ValueOf<T> = T[keyof T];

type NestedValueOf<T> = ValueOf<{
  [K in keyof T]: ValueOf<T[K]>;
}>;
export type SocketReceiveTopic = ValueOf<typeof SOCKET.RECEIVE>;

export type SocketSendDestination = NestedValueOf<typeof SOCKET.SEND>;

let stompClient: Client | null = null;
let isConnecting = false;
const subscriptions = new Map<SocketReceiveTopic, StompSubscription>();
const listeners = new Map<SocketReceiveTopic, Set<(msg: unknown) => void>>();

export function addSocketListener(
  destination: SocketReceiveTopic,
  fn: (msg: unknown) => void,
) {
  if (!listeners.has(destination)) {
    listeners.set(destination, new Set());
  }
  listeners.get(destination)!.add(fn);
}

export function removeSocketListener(
  destination: SocketReceiveTopic,
  fn: (msg: unknown) => void,
) {
  listeners.get(destination)?.delete(fn);
}

function broadcast(destination: SocketReceiveTopic, message: unknown) {
  listeners.get(destination)?.forEach((fn) => fn(message));
}

export function sendSocketEvent<T>(
  destination: SocketSendDestination,
  payload: T,
) {
  if (!stompClient || !stompClient.connected) {
    console.warn("STOMP not connected. Event not sent.");
    return;
  }

  stompClient.publish({
    destination,
    body: JSON.stringify(payload),
  });
}

export function connectSocket() {
  if (stompClient?.active || isConnecting) return;

  isConnecting = true;

  stompClient = new Client({
    brokerURL: process.env.NEXT_PUBLIC_WS_URL!,
    reconnectDelay: 5000,
    heartbeatIncoming: 25000,
    heartbeatOutgoing: 25000,

    onConnect: () => {
      isConnecting = false;
      console.debug("STOMP CONNECTED");
      listeners.forEach((_handlers, destination) => {
        subscribe(destination);
      });
    },

    onWebSocketClose: () => {
      subscriptions.clear();
      isConnecting = false;
    },

    onStompError: (frame) => {
      console.error("STOMP error", frame.headers["message"]);
    },
  });

  stompClient.activate();
}

function subscribe(destination: SocketReceiveTopic) {
  if (!stompClient || subscriptions.has(destination)) return;

  const sub = stompClient.subscribe(destination, (msg: IMessage) => {
    broadcast(destination, JSON.parse(msg.body));
  });

  subscriptions.set(destination, sub);
}

export function disconnectSocket() {
  subscriptions.forEach((sub) => sub.unsubscribe());
  subscriptions.clear();

  stompClient?.deactivate();
  stompClient = null;

  listeners.clear();
}
