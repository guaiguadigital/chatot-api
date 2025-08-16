require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Connecting to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB conectado"))
  .catch(err => console.error("Error MongoDB:", err));

app.use(cors());
app.use(bodyParser.json());
app.use('/api/messages', require('./routes/messages'));

// Socket.io
io.on('connection', (socket) => {
  console.log('Usuario conectado:', socket.id);

  // Listen to message sent from client
  socket.on('sendMessage', async (data) => {
    const { userId, text, threadId } = data;
    const message = new Message({ userId, text, threadId });
    await message.save();

    // Send message to all clients on the same thread
    io.emit(`message:${threadId}`, message);
  });

  socket.on('disconnect', () => {
    console.log('Usuario desconectado:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
