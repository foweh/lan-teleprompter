const express = require('express');
const path = require('path');
const WebSocket = require('ws');

const app = express();
const port = 3000;

app.use(express.static(path.join(__dirname, 'public')));

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`✅ 提词器服务已启动`);
  console.log(`📍 本机访问: http://localhost:${port}`);
  const os = require('os');
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        console.log(`📱 手机访问: http://${iface.address}:${port}`);
      }
    }
  }
});

const wss = new WebSocket.Server({ server });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`🔗 新客户端连接，当前连接数: ${clients.size}`);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      clients.forEach((client) => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    } catch (e) {
      console.warn('收到无效消息:', message.toString());
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`🔌 客户端断开，剩余连接: ${clients.size}`);
  });
});
