export interface NotificationPublisher {
  broadcast(message: string): void;
  emitToRoom(room: string, message: string): void;
}
