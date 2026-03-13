import { ReplaySubject, Subscription } from "rxjs";

let subjects: Map<string, ReplaySubject<unknown>> | null = null;

function getSubjects(): Map<string, ReplaySubject<unknown>> | null {
  if (typeof window === "undefined") return null;

  if (!subjects) {
    subjects = new Map();
  }
  return subjects;
}

function getSubject(eventName: string): ReplaySubject<unknown> | null {
  const map = getSubjects();
  if (!map) return null;

  if (!map.has(eventName)) {
    map.set(eventName, new ReplaySubject<unknown>(1));
  }

  return map.get(eventName)!;
}

export function emitOnce<T>(eventName: string, payload: T): void {
  emitEvent(eventName, payload);
  clearEvent(eventName);
}

export function emitEvent<T>(eventName: string, payload: T): void {
  const subject = getSubject(eventName);
  if (!subject) return;

  subject.next(payload as unknown);
}

export function subscribeEvent<T>(
  eventName: string,
  handler: (payload: T) => void
): () => void {
  const subject = getSubject(eventName);
  if (!subject) return () => {};

  const sub: Subscription = subject.subscribe({
    next: (value: unknown) => {
      handler(value as T);
    },
  });

  return () => sub.unsubscribe();
}

export function clearEvent(eventName: string): void {
  const map = getSubjects();
  const subject = map?.get(eventName);
  subject?.complete();
  map?.delete(eventName);
}

export function clearAllEvents(): void {
  const map = getSubjects();
  map?.forEach((s) => s.complete());
  map?.clear();
}
