/* eslint-disable @typescript-eslint/no-require-imports */
// Enforce standard production mode and keep OS thread count minimal on CloudLinux shared hosting
process.env.NODE_ENV = 'production';
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || '2';
process.env.VIPS_CONCURRENCY = process.env.VIPS_CONCURRENCY || '1';

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = false;
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url || '/', true);
    handle(req, res, parsedUrl);
  }).listen(port, hostname, () => {
    console.log(`MobiDirect ready on http://${hostname}:${port}`);
  });
});
