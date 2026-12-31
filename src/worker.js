const CANONICAL_HOST = "mk4e.com";
const WWW_HOST = "www.mk4e.com";

// Returns the redirected URL when the request hits www.mk4e.com, otherwise null.
export function canonicalUrl(url) {
  if (url.hostname !== WWW_HOST) return null;

  const target = new URL(url.toString());
  target.protocol = "https:";
  target.hostname = CANONICAL_HOST;
  return target.toString();
}

export default {
  async fetch(request, env) {
    const target = canonicalUrl(new URL(request.url));
    if (target) return Response.redirect(target, 301);
    return env.ASSETS.fetch(request);
  },
};
