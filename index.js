const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.get('/', (req, res) => res.send('EGA Sunucu Aktif'));
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
  maxHttpBufferSize: 1e8 // 100 MB'a kadar dosya paketlerine izin ver
});

io.on('connection', (socket) => {
  console.log('Yeni cihaz bağlandı:', socket.id);

  // Cihaz 6 haneli oda kodunu girdiğinde odaya katılır
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`${socket.id} cihazı ${roomId} odasına katıldı.`);
    socket.to(roomId).emit('peer-joined', socket.id);
  });

  // Dosya verisini odadaki diğer cihaza aktar
  socket.on('send-file', (data) => {
    socket.to(data.roomId).emit('receive-file', {
      fileName: data.fileName,
      fileBytes: data.fileBytes
    });
  });

  socket.on('disconnect', () => {
    console.log('Cihaz ayrıldı:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Hızlı Aktarım Sunucusu ${PORT} portunda çalışıyor...`);
});
