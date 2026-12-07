// Optional serverless handler (Cloudflare Workers syntax).
// Configure AMAP_JS_KEY and AMAP_SECURITY_JSCODE as server-side secrets.
// Set SITE_ORIGIN to https://workyy-svg.github.io (without a trailing slash).
export default {
  async fetch(request, env) {
    const site = env.SITE_ORIGIN || 'https://workyy-svg.github.io';
    const origin = request.headers.get('Origin');
    const referer = request.headers.get('Referer');
    let referringOrigin = '';
    try {referringOrigin = new URL(referer).origin;} catch {}
    if ((origin && origin !== site) || (!origin && referringOrigin !== site)) return new Response('Forbidden', {status: 403});
    const headers = {'Access-Control-Allow-Origin': site, 'Vary': 'Origin', 'Cache-Control': 'no-store'};
    if (request.method === 'OPTIONS') return new Response(null, {headers: {...headers, 'Access-Control-Allow-Methods': 'GET, OPTIONS'}});
    if (request.method !== 'GET') return new Response('Method not allowed', {status: 405, headers});
    if (!env.AMAP_JS_KEY || !env.AMAP_SECURITY_JSCODE) return new Response('Map proxy not configured', {status: 503, headers});
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/_AMapService/')) return new Response('Not found', {status: 404, headers});
    const path = url.pathname.slice('/_AMapService'.length);
    // No user-specified upstream hosts; mirror only the two official JS API proxy routes.
    const upstream = new URL(path === '/v4/map/styles' ? 'https://webapi.amap.com' : 'https://restapi.amap.com');
    upstream.pathname = path; upstream.search = url.search;
    if (url.searchParams.get('key') !== env.AMAP_JS_KEY) return new Response('Invalid map key', {status: 403, headers});
    upstream.searchParams.set('jscode', env.AMAP_SECURITY_JSCODE);
    try {
      const response = await fetch(upstream, {
        redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: {'Referer': site + '/', 'Origin': site}
      });
      return new Response(response.body, {status: response.status, headers: {...headers, 'Content-Type': response.headers.get('Content-Type') || 'application/json'}});
    } catch {return new Response('Map service unavailable', {status: 502, headers});}
  }
};
