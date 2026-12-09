// Public service address only; no provider API key belongs in this file.
window.orangeStudioImageConfig = Object.freeze({
  endpoint: location.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(location.hostname)
    ? new URL('/api/studio-images', location.origin).href
    : 'https://zigui-orange-studio-images.3323700674.workers.dev'
});
