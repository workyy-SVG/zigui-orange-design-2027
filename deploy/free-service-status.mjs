// Configuration status only: this never calls the provider or estimates quota.
export function freeServiceStatus(env, model, configured, now = Date.now()) {
  const expires = Date.parse(env.FREE_QUOTA_EXPIRES_AT);
  const validDate = Number.isFinite(expires);
  const confirmed = env.FREE_ONLY_CONFIRMED === 'true' && Boolean(model) && env.FREE_ONLY_MODEL === model;
  return {
    state: !configured || !confirmed || !validDate ? 'not_ready' : expires <= now ? 'expired' : 'ready',
    expiresAt: validDate ? new Date(expires).toISOString() : null,
    checkedAt: new Date(now).toISOString()
  };
}
