const http = require('http');
const Database = require('better-sqlite3');
const path = require('path');

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
  try {
    const db = new Database(path.join(__dirname, 'data', 'saathi.db'));
    const record = db.prepare('SELECT code FROM password_resets ORDER BY id DESC LIMIT 1').get();
    res.end(record ? record.code : 'NO_CODE_FOUND');
  } catch(e) {
    res.end('DB_ERROR');
  }
}).listen(8888, () => console.log('OTP Test Helper listening on 8888'));
