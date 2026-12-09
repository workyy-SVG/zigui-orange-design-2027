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
    const allowed=new Set((env.AMAP_ALLOWED_PATHS||'/v4/map/styles,/v3/log/init').split(',').map(value=>value.trim()));
    if(!allowed.has(path)||!/^\/v[34]\/[a-zA-Z0-9/_-]+$/.test(path))return new Response('Route not allowed',{status:404,headers});
    if(url.href.length>8192||[...url.searchParams].length>64||url.searchParams.getAll('key').length!==1)return new Response('Invalid query',{status:400,headers});
    // No user-specified upstream hosts; mirror only the two official JS API proxy routes.
    const upstream = new URL(path === '/v4/map/styles' ? 'https://webapi.amap.com' : 'https://restapi.amap.com');
    upstream.pathname = path; upstream.search = url.search;
    if (url.searchParams.get('key') !== env.AMAP_JS_KEY) return new Response('Invalid map key', {status: 403, headers});
    if(!env.MAP_USER_LIMIT||!env.MAP_SITE_LIMIT)return new Response('Map protection not configured',{status:503,headers});
    try {const user=await env.MAP_USER_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'}),siteLimit=await env.MAP_SITE_LIMIT.limit({key:'orange-map'});if(!user.success||!siteLimit.success){console.warn('map_proxy_rate_limited');return new Response('Too many map requests',{status:429,headers});}}catch{return new Response('Map protection unavailable',{status:503,headers});}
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
