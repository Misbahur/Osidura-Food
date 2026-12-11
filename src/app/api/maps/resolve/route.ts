const MAPS_HOSTS = new Set([
  "goo.gl",
  "maps.app.goo.gl",
  "maps.google.com",
  "maps.google.co.id",
  "google.com",
  "www.google.com",
  "www.google.co.id",
]);
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const MAX_REDIRECTS = 5;

function isAllowedMapsUrl(url: URL): boolean {
  return url.protocol === "https:" && MAPS_HOSTS.has(url.hostname);
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4096) {
    return Response.json({ error: "Link is too long." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("url" in payload) ||
    typeof payload.url !== "string" ||
    payload.url.length > 2048
  ) {
    return Response.json({ error: "Invalid Maps URL." }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(payload.url);
  } catch {
    return Response.json({ error: "Invalid Maps URL." }, { status: 400 });
  }

  if (!isAllowedMapsUrl(url)) {
    return Response.json({ error: "Only Google Maps links are supported." }, { status: 400 });
  }

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    let response: Response;
    try {
      response = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
        headers: { "User-Agent": "Mozilla/5.0 (compatible; OsiduraShippingCalculator/1.0)" },
      });
    } catch {
      return Response.json({ error: "Could not open the Maps link." }, { status: 502 });
    }

    if (REDIRECT_STATUSES.has(response.status)) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location || redirects === MAX_REDIRECTS) {
        return Response.json({ error: "Too many Maps redirects." }, { status: 502 });
      }

      try {
        url = new URL(location, url);
      } catch {
        return Response.json({ error: "Invalid Maps redirect." }, { status: 502 });
      }

      if (!isAllowedMapsUrl(url)) {
        return Response.json({ error: "Maps link redirected to an unsupported host." }, { status: 400 });
      }
      continue;
    }

    await response.body?.cancel();
    if (!response.ok) {
      return Response.json({ error: "Could not open the Maps link." }, { status: 502 });
    }

    return Response.json({ url: url.href });
  }

  return Response.json({ error: "Too many Maps redirects." }, { status: 502 });
}
