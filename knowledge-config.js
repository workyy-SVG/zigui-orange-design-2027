// Public endpoint only. The model key remains in Cloudflare Worker Secrets.
window.orangeKnowledgeConfig = Object.freeze({
  endpoint: location.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(location.hostname)
    ? new URL('/api/knowledge/ask', location.origin).href
    : 'https://zigui-orange-knowledge.3323700674.workers.dev/ask'
});
