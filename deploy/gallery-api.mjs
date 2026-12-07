const origin = 'https://workyy-svg.github.io';
const queries = {
  all: 'orange fruit citrus',
  orchard: 'citrus orange orchard',
  fruit: 'orange fruit slice close up',
  table: 'orange juice breakfast table'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = {'Access-Control-Allow-Origin': origin};
    const send = (data, status = 200) => Response.json(data, {status, headers});
    if (request.headers.get('Origin') !== origin) return send({error: 'Forbidden'}, 403);
    const tracking = url.pathname === '/use';
    if (url.pathname !== '/photos' && !tracking) return send({error: 'Not found'}, 404);
    if (request.method !== (tracking ? 'POST' : 'GET')) return send({error: 'Method not allowed'}, 405);
    if (!env.UNSPLASH_ACCESS_KEY) return send({error: 'Gallery unavailable'}, 503);

    const category = url.searchParams.get('category') ?? 'all';
    const page = Number(url.searchParams.get('page') ?? 1);
    const id = url.searchParams.get('id') ?? '';
    const upstream = new URL('https://api.unsplash.com');
    if (tracking) {
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return send({error: 'Invalid photo ID'}, 400);
      upstream.pathname = '/photos/' + id + '/download';
    } else {
      if (!Object.hasOwn(queries, category) || !Number.isInteger(page) || page < 1 || page > 10) {
        return send({error: 'Invalid category or page'}, 400);
      }
      upstream.pathname = '/search/photos';
      upstream.search = new URLSearchParams({query: queries[category], page, per_page: 12, content_filter: 'high'});
    }

    try {
      const cacheKey = new Request(url.origin + '/photos?' + new URLSearchParams({category, page}));
      if (!tracking) {
        const cached = await caches.default.match(cacheKey);
        if (cached) return cached;
      }
      const result = await fetch(upstream, {
        headers: {Authorization: 'Client-ID ' + env.UNSPLASH_ACCESS_KEY, 'Accept-Version': 'v1'},
        signal: AbortSignal.timeout(8000)
      });
      if (!result.ok) return send({error: 'Gallery upstream unavailable'}, result.status === 429 ? 429 : 502);
      if (tracking) return send({ok: true});
      const data = await result.json();
      const photos = data.results.map(photo => ({
        id: photo.id, alt: photo.alt_description, thumbnail: photo.urls.small,
        image: photo.urls.regular, author: photo.user.name, authorUrl: photo.user.links.html,
        photoUrl: photo.links.html
      }));
      const response = Response.json({photos, more: page < Math.min(data.total_pages, 10)}, {
        headers: {...headers, 'Cache-Control': 'public, max-age=900'}
      });
      await caches.default.put(cacheKey, response.clone());
      return response;
    } catch {
      return send({error: 'Gallery temporarily unavailable'}, 502);
    }
  }
};
