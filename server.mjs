// Servidor estático mínimo para los prototipos (sin dependencias).
// Solo escucha en 127.0.0.1 y no sirve nada fuera de esta carpeta.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const PORT = Number(process.env.PORT) || 3200;
const HOST = '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
};

/** Convierte una ruta de URL en una ruta de disco dentro de ROOT; devuelve null si es inválida o escapa de ROOT. */
function toDiskPath(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null; // porcentaje mal formado
  }
  if (decoded.includes('\0')) return null;
  const full = resolve(join(ROOT, normalize(decoded)));
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null; // intento de salir de la carpeta
  return full;
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

const server = createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return send(res, 405, 'Método no permitido', { Allow: 'GET, HEAD' });
    }
    const url = new URL(req.url ?? '/', `http://${HOST}`);
    const target = toDiskPath(url.pathname);
    if (!target) return send(res, 403, 'Ruta no permitida');

    let file = target;
    let info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      // Sin la barra final se rompen las rutas relativas de la página.
      if (!url.pathname.endsWith('/')) {
        return send(res, 301, '', { Location: `${url.pathname}/${url.search}` });
      }
      file = join(file, 'index.html');
      info = await stat(file).catch(() => null);
    }
    if (!info?.isFile()) return send(res, 404, 'No encontrado');

    const data = await readFile(file);
    const type = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': data.length, 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (error) {
    console.error('[server] error al servir', req.url, error);
    if (!res.headersSent) send(res, 500, 'Error interno');
    else res.end();
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[server] el puerto ${PORT} ya está en uso. Probá con PORT=<otro puerto>.`);
  } else {
    console.error('[server]', error);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`[server] prototipos en http://${HOST}:${PORT}/`);
});
