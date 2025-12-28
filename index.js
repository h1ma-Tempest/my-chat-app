const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);

// 1. ブラウザに表示する画面の設定
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>匿名チャット</title>
      <style>
        body { font-family: sans-serif; background: #f0f2f5; margin: 0; padding: 20px; }
        #chat-container { max-width: 500px; margin: auto; background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); display: flex; flex-direction: column; height: 80vh; }
        
        /* メッセージ一覧のエリア */
        #messages { flex-grow: 1; overflow-y: auto; list-style: none; padding: 20px; margin: 0; display: flex; flex-direction: column; }
        
        /* 基本の吹き出しスタイル */
        #messages li { 
          padding: 10px 15px; 
          border-radius: 18px; 
          margin-bottom: 8px; 
          max-width: 70%; 
          word-wrap: break-word;
          position: relative;
        }

        /* 相手のメッセージ（左側） */
        .other { 
          background: #e4e6eb; 
          align-self: flex-start; 
          color: black;
        }

        /* 自分のメッセージ（右側） */
        .me { 
          background: #0084ff; 
          color: white; 
          align-self: flex-end; 
        }

        #form { display: flex; padding: 10px; border-top: 1px solid #ddd; }
        #input { flex-grow: 1; border: none; padding: 10px; border-radius: 20px; background: #f0f2f5; outline: none; }
        button { background: #0084ff; color: white; border: none; padding: 0 20px; margin-left: 10px; border-radius: 20px; cursor: pointer; font-weight: bold; }
      </style>
    </head>
    <body>
      <div id="chat-container">
        <ul id="messages"></ul>
        <div id="form">
          <input id="input" autocomplete="off" placeholder="メッセージを入力..." /><button onclick="send()">送信</button>
        </div>
      </div>

      <script src="/socket.io/socket.io.js"></script>
      <script>
        const socket = io();
        const input = document.getElementById('input');
        const messages = document.getElementById('messages');

        function send() {
          if (input.value) {
            // 1. サーバーへ送る際、自分を識別するためのIDも一緒に送る
            socket.emit('chat message', { text: input.value, id: socket.id });
            input.value = '';
          }
        }

        // 2. メッセージを受け取った時の処理
        socket.on('chat message', (data) => {
          const li = document.createElement('li');
          li.textContent = data.text;

          // 自分のIDと、送られてきたデータのIDが一致するかチェック
          if (data.id === socket.id) {
            li.classList.add('me');    // 右側のスタイルを適用
          } else {
            li.classList.add('other'); // 左側のスタイルを適用
          }

          messages.appendChild(li);
          messages.scrollTop = messages.scrollHeight;
        });
      </script>
    </body>
    </html>
  `);
});

// サーバー側の処理（データ形式が変わったので修正）
io.on('connection', (socket) => {
  socket.on('chat message', (data) => {
    io.emit('chat message', data); // IDも含めたデータを全員に送る
  });
});
// 2. サーバー側の動き
io.on('connection', (socket) => {
  socket.on('chat message', (msg) => {
    io.emit('chat message', msg); // 全員に送り返す
  });
});

http.listen(3000, () => {
  console.log('サーバーが起動しました！ http://localhost:3000');
});