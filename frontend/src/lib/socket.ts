import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const initSocket = (token: string) => {
  if (!socket) {
    // Determine backend URL, fallback to localhost:5000 in dev
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    
    socket = io(backendUrl, {
      auth: { token }
    });

    socket.on("connect", () => {
      console.log("Connected to WebSocket server");
    });

    socket.on("connect_error", (err) => {
      console.error("WebSocket connect error:", err.message);
    });
  }
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
