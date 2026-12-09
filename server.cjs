const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const productionOrigin = 'https://workyy-svg.github.io';
const services = {
  knowledge: {origin: 'https://zigui-orange-knowledge.3323700674.workers.dev', routes: {ask: 'POST', status: 'GET'}, maxBody: 16000},
  'studio-images': {origin: 'https://zigui-orange-studio-images.3323700674.workers.dev', routes: {generate: 'POST', task: 'GET', image: 'GET', status: 'GET'}, maxBody: 6000}
};
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.map': 'application/json', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8'};

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let bytes = 0, tooLarge = false;
    const chunks = [];
    req.on('data', chunk => {bytes += chunk.length; if (bytes > limit) tooLarge = true; else chunks.push(chunk);});
    req.on('end', () => tooLarge ? reject(Object.assign(new Error('body_limit'), {status: 413})) : resolve(Buffer.concat(chunks)));
    req.on('error', reject);
    req.on('aborted', () => reject(new Error('aborted')));
  });
}

function createLocalServer({root = __dirname, fetchImpl = globalThis.fetch} = {}) {
  const workspace = path.resolve(root);
  const server = http.createServer(async (req, res) => {
    const json = (status, data) => {if(res.destroyed || res.writableEnded)return;res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}); res.end(JSON.stringify(data));};
    const port = server.address().port;
    const host = req.headers.host?.toLowerCase();
    if (!['127.0.0.1:' + port, 'localhost:' + port].includes(host)) return json(403, {error: 'host'});
    let url;
    try {url = new URL(req.url, 'http://' + host);} catch {return json(400, {error: 'url'});}
    if (url.origin !== 'http://' + host) return json(403, {error: 'host'});

    if (url.pathname.startsWith('/api/')) {
      // Loopback only, same-origin browser requests only; never an open proxy.
      if ((req.headers.origin && req.headers.origin !== url.origin) || ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])) return json(403, {error: 'origin'});
      const match = /^\/api\/(knowledge|studio-images)\/([a-z]+)$/.exec(url.pathname);
      const service = match && services[match[1]];
      const operation = match?.[2];
      if (!service || !Object.hasOwn(service.routes, operation)) return json(404, {error: 'not_found'});
      if (req.method !== service.routes[operation]) return json(405, {error: 'method'});
      if (req.method === 'POST' && req.headers.origin !== url.origin) return json(403, {error: 'origin'});
      const readsTask = operation === 'task' || operation === 'image';
      if ((readsTask && ([...url.searchParams.keys()].some(key => key !== 'token') || url.searchParams.getAll('token').length !== 1)) || (!readsTask && url.search)) return json(400, {error: 'query'});
      if (req.method === 'POST' && !req.headers['content-type']?.startsWith('application/json')) return json(415, {error: 'content_type'});
      try {
        const body = req.method === 'POST' ? await readBody(req, service.maxBody) : undefined;
        const upstream = new URL('/' + operation, service.origin);
        if (readsTask) upstream.searchParams.set('token', url.searchParams.get('token'));
        const response = await fetchImpl(upstream, {
          method: req.method, headers: {Origin: productionOrigin, ...(body ? {'Content-Type': 'application/json'} : {})},
          body, redirect: 'manual', credentials: 'omit', signal: AbortSignal.timeout(35000)
        });
        if (response.status >= 300 && response.status < 400) {await response.body?.cancel(); return json(502, {error: 'upstream_redirect'});}
        const maxResponse = operation === 'image' ? 10 * 1024 * 1024 : 128 * 1024;
        const chunks = []; let bytes = 0;
        if (response.body) {
          const reader = response.body.getReader();
          try {for (;;) {const {value, done} = await reader.read(); if (done) break; bytes += value.length; if (bytes > maxResponse) throw new Error('response_limit'); chunks.push(Buffer.from(value));}}
          catch (error) {await reader.cancel().catch(() => {}); throw error;}
        }
        if(res.destroyed)return;
        res.writeHead(response.status, {'Content-Type': response.headers.get('Content-Type') || 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
        return res.end(Buffer.concat(chunks));
      } catch (error) {
        if (error.status === 413) return json(413, {error: operation === 'ask' ? 'context_too_large' : 'payload_too_large', maxBytes: service.maxBody});
        return json(502, {error: 'local_proxy_unavailable'});
      }
    }

    if (!['GET', 'HEAD'].includes(req.method)) return json(405, {error: 'method'});
    let relative;
    try {relative = decodeURIComponent(url.pathname);} catch {return json(400, {error: 'url'});}
    if (relative.split(/[\\/]/).some(part => part.startsWith('.') || ['deploy', 'scripts', 'node_modules'].includes(part))) return json(403, {error: 'private_path'});
    let file = path.resolve(workspace, '.' + (relative === '/' ? '/index.html' : relative));
    if (!file.startsWith(workspace + path.sep)) return json(403, {error: 'path'});
    try {
      if ((await fs.stat(file)).isDirectory()) {
        if (!url.pathname.endsWith('/')) {res.writeHead(301, {Location: url.pathname + '/' + url.search}); return res.end();}
        file = path.join(file, 'index.html');
      }
      const real = await fs.realpath(file), realRoot = await fs.realpath(workspace);
      if (!real.startsWith(realRoot + path.sep) || !types[path.extname(file)]) return json(403, {error: 'private_path'});
      const data = await fs.readFile(file);
      res.writeHead(200, {'Content-Type': types[path.extname(file)], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff'});
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch {json(404, {error: 'not_found'});}
  });
  return server;
}

if (require.main === module) {
  const server = createLocalServer();
  server.listen(4173, '127.0.0.1', () => console.log('Local: http://127.0.0.1:4173 (AI requests use the loopback proxy)'));
  server.on('error', error => {console.error('Local server could not start:', error.code || error.name); process.exitCode = 1;});
}
module.exports = {createLocalServer};
