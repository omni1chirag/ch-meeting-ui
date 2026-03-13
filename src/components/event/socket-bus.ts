type EventHandler<T = unknown> = (event: T) => void;

export class EventBus<T = unknown> {
  private listeners = new Set<EventHandler<T>>();

  subscribe(handler: EventHandler<T>) {
    this.listeners.add(handler);
    return () => this.listeners.delete(handler);
  }

  emit(event: T) {
    this.listeners.forEach((handler) => handler(event));
  }

  clear() {
    this.listeners.clear();
  }
}
