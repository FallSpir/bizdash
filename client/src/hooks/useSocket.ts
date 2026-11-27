import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io({ path: '/socket.io', transports: ['websocket'] });
  }
  return socket;
}

export function useSocket(
  event: string,
  handler: (data: unknown) => void
): void {
  useEffect(() => {
    const s = getSocket();
    s.emit('dashboard:join');
    s.on(event, handler);
    return () => { s.off(event, handler); };
  }, [event, handler]);
}
