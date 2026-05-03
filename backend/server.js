const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const whatsapp = require("./msgBussinessLogic");

// async function run() {
//   await whatsapp.deleteMany({});
// }
// run();

const dbPath =
  "mongodb+srv://nuhdev:nikkofy@nuhdev.q2qrwzn.mongodb.net/realTimeApplication?appName=nuhdev";

const app = express();

const server_hhtp = http.createServer(app);
const socket_io_layer = new Server(server_hhtp, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.get("/", (req, res, next) => {
  res.send("backend server is running for REAL TIME appliction!");
});

socket_io_layer.on("connection", async (socket) => {
  const author = socket.handshake.auth.Username;
  // console.log(`User(${author}) connected:${socket.id}`);
  const msg_history = await whatsapp.find().sort({ createdAt: 1 });
  socket.emit("history", msg_history);
  socket.on("chat-message", async (msg) => {
    // console.log(`User sent msg: ${msg}`);
    const msg_with_info = {
      client_id: socket.id,
      client_name: author,
      client_msg: msg,
    };
    await whatsapp.create(msg_with_info);
    socket_io_layer.emit("chat-message", msg_with_info);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnect:${socket.id}`);
  });
});

const port = 3000;

mongoose
  .connect(dbPath)
  .then(() => {
    server_hhtp.listen(port, () => {
      console.log(`http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.log(`Error come in DB connection: ${error}`);
  });
