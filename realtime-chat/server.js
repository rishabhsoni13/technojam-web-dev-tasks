const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const users = new Map();

const getUsernames = () => [...users.values()].map((u) => u.name);

io.on("connection", (socket) => {
  socket.on("join", (name, cb) => {
    name = String(name || "Guest")
      .trim()
      .slice(0, 30);
    users.set(socket.id, { name });
    if (cb) cb({ online: getUsernames() });
    socket.broadcast.emit("userJoined", name);
    io.emit("onlineUsers", getUsernames());
  });

  socket.on("chatMsg", (msg) => {
    const user = users.get(socket.id);
    if (!user) return;
    const data = { name: user.name, msg: String(msg), time: Date.now() };
    io.emit("msg", data);
  });

  socket.on("typing", (flag) => {
    const user = users.get(socket.id);
    if (!user) return;
    socket.broadcast.emit("typing", { name: user.name, flag });
  });

  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (!user) return;
    users.delete(socket.id);
    socket.broadcast.emit("userLeft", user.name);
    io.emit("onlineUsers", getUsernames());
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
  console.log(`Chat running at http://localhost:${PORT}`)
);
