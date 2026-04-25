import { Server } from "socket.io";

let io: Server;

export const initSocket = (server: any) => {
  if (!io) {
    io = new Server(server, {
      path: "/socket.io",
      cors: {
        origin: "*",
      },
    });

    io.on("connection", (socket) => {
      console.log("🔌 Client connected:", socket.id);
    });
  }

  return io;
};

export const getIO = () => {
  if (!io) throw new Error("Socket not initialized");
  return io;
};