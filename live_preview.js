const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4173;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.map': 'application/json'
};

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  const safePath = path.normalize(path.join(__dirname, reqPath));

  if (!safePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found: ' + reqPath);
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(safePath).pipe(res);
  });
});

function listen(port, allowFallback) {
  return new Promise((resolve, reject) => {
    const onListening = () => {
      server.removeListener('error', onError);
      resolve(server.address().port);
    };
    const onError = error => {
      server.removeListener('listening', onListening);
      if (allowFallback && error.code === 'EADDRINUSE') {
        listen(0, false).then(resolve, reject);
      } else {
        reject(error);
      }
    };

    server.once('listening', onListening);
    server.once('error', onError);
    server.listen(port);
  });
}

listen(PORT, !process.env.PORT)
  .then(port => {
    console.log(`Live preview server running at http://localhost:${port}/`);
  })
  .catch(error => {
    console.error(`Unable to start live preview server: ${error.message}`);
    process.exitCode = 1;
});
