import { io } from "socket.io-client";

const URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export const socket = io(URL, {
  autoConnect: true,
  reconnectionDelay: 2000,
  reconnectionAttempts: 10,
});
