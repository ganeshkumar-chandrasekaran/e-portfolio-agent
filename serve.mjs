// serve.mjs
// Tiny static file server (no dependencies). The page uses ES modules, which browsers
// refuse to load from file://, so it must be served over http://.
//
// Run:  node serve.mjs [port] [--open]
//   port    defaults to 8000
//   --open  opens the site in your default browser once the server is ready
//           (used by "Start Website.command" on macOS and "Start Website.bat" on Windows)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const port = Number(args.find((arg) => /^\d+$/.test(arg))) || 8000;
const shouldOpen = args.includes('--open');
const siteUrl = `http://localhost:${port}`;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

/** Opens a URL in the default browser on macOS, Windows or Linux. Failing to open is not fatal. */
function openInBrowser(url) {
  const [command, commandArgs] =
    process.platform === 'darwin' ? ['open', [url]]
      : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
        : ['xdg-open', [url]];
  const child = spawn(command, commandArgs, { stdio: 'ignore', detached: true });
  child.on('error', () => console.log(`Open ${url} in your browser.`));
  child.unref();
}

const server = createServer(async (request, response) => {
  const urlPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const filePath = normalize(join(root, urlPath === '/' ? 'index.html' : urlPath));
  if (!filePath.startsWith(root.endsWith(sep) ? root : root + sep)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const body = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`Port ${port} is already in use: Portfolio Agent may already be running at ${siteUrl}`);
    if (shouldOpen) openInBrowser(siteUrl);
    console.log(`To use another port, run: node serve.mjs 8080 --open`);
  } else {
    console.error(error.message);
  }
  process.exitCode = 1;
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Portfolio Agent running at ${siteUrl}  (press Ctrl+C or close this window to stop)`);
  if (shouldOpen) openInBrowser(siteUrl);
});
