const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

let io;
// Keep track of which user is connected with which socket(s)
const userSockets = new Map(); // userId -> Set of socketIds

const init = (server) => {
    io = new Server(server, {
        cors: {
            origin: "*", // allow frontend to connect
            methods: ["GET", "POST"]
        }
    });

    // Middleware to authenticate socket connection via JWT
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error("Authentication error: No token provided"));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.user_id;
            next();
        } catch (error) {
            next(new Error("Authentication error: Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.userId;
        
        if (!userSockets.has(userId)) {
            userSockets.set(userId, new Set());
        }
        userSockets.get(userId).add(socket.id);

        console.log(`User ${userId} connected to socket ${socket.id}`);

        socket.on("disconnect", () => {
            const userSet = userSockets.get(userId);
            if (userSet) {
                userSet.delete(socket.id);
                if (userSet.size === 0) {
                    userSockets.delete(userId);
                }
            }
            console.log(`User ${userId} disconnected from socket ${socket.id}`);
        });
    });
};

const getIo = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};

// Emits an event to a specific user (across all their active devices/tabs)
const sendToUser = (userId, eventName, data) => {
    if (io) {
        const userSet = userSockets.get(userId);
        if (userSet) {
            for (const socketId of userSet) {
                io.to(socketId).emit(eventName, data);
            }
        }
    }
};

// Emits an event to all connected clients
const broadcast = (eventName, data) => {
    if (io) {
        io.emit(eventName, data);
    }
};

module.exports = { init, getIo, sendToUser, broadcast };
