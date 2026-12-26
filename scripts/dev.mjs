// npm run dev  →  고칠 때마다 다시 빌드하면서 http://localhost:4173 에서 보여 줍니다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { watch, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { join, normalize, extname } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url)), base = new URL(JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url))).siteUrl).pathname, port = 4173;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml' };
const build = () => spawnSync(process.execPath, [join(root, 'scripts/build.mjs')], { stdio: 'inherit' });
build();
let timer;
for (const d of ['content', 'src', 'public', 'theme.json', 'site.config.json']) watch(join(root, d), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(build, 150); });
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!path.startsWith(base)) return res.writeHead(302, { location: base }).end();
  const file = normalize(path.slice(base.length)).replace(/^(\.\.[/\\])+/, '').replace(/^\.$/, '') || 'index.html';
  try { const body = await readFile(join(root, 'dist', file)); res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body); }
  catch { res.writeHead(404, { 'content-type': types['.html'] }).end(await readFile(join(root, 'dist/404.html')).catch(() => '')); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${base}`));
