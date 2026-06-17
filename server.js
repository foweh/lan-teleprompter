const express = require('express');
const path = require('path');
const WebSocket = require('ws');
const crypto = require('crypto');

const app = express();
const port = 3000;

// ========== 每日随机密码（基于日期，同一天相同） ==========
function getDailyPassword() {
  const today = new Date();
  const seed = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
  return crypto.createHash('md5').update(seed + 'teleprompter-salt').digest('hex').slice(0, 6);
}

// 密码 API
app.get('/api/password', (req, res) => {
  res.json({ password: getDailyPassword() });
});

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// 启动 HTTP 服务器
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`✅ 提词器服务已启动`);
  console.log(`📍 本机访问: http://localhost:${port}`);
  console.log(`🔑 今日密码: ${getDailyPassword()}`);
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

// 创建 WebSocket 服务器（与 HTTP 共用端口）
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
