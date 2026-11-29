const http = require('http');
const port = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('OK ' + new Date().toISOString());
});
server.listen(port, '0.0.0.0', () => {
  console.log('Listening on', port);
});
