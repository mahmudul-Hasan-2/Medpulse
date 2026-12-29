"use client";

import { useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api";
import { getCookie } from "@/lib/cookies";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    const token = getCookie(ACCESS_TOKEN_COOKIE);
    socketInstance = io(SOCKET_URL, {
      withCredentials: true,
      autoConnect: true,
      auth: token ? { token } : undefined,
      transports: ["websocket", "polling"],
    });
  }
  return socketInstance;
}

export function useSocketConnection() {
  const [connected, setConnected] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const s = getSocket();
    setSocket(s);
    setConnected(s.connected);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    s.on("connect", onConnect);
    s.on("disconnect", onDisconnect);

    return () => {
      s.off("connect", onConnect);
      s.off("disconnect", onDisconnect);
    };
  }, []);

  return { socket, connected };
}
