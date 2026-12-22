export default {
  async fetch(req, env) {
    if (!env.PILOT_LOGIN)
      return new Response("Private pilot is locked", { status: 503 });
    const digest = (value) =>
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    const [actual, expected] = await Promise.all([
      digest(req.headers.get("Authorization") || ""),
      digest("Basic " + btoa(env.PILOT_LOGIN)),
    ]);
    if (!crypto.subtle.timingSafeEqual(actual, expected))
      return new Response("Sign in required", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Band Leader pilot"',
          "Cache-Control": "no-store",
        },
      });
    const path = new URL(req.url).pathname;
    if (path === "/" || path === "/index.html") {
      const asset = await env.ASSETS.fetch(req);
      const res = new Response(asset.body, asset);
      res.headers.set(
        "Content-Security-Policy",
        "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      );
      res.headers.set("Cache-Control", "private, no-store");
      res.headers.set("X-Robots-Tag", "noindex");
      return res;
    }
    if (path !== "/api/demo") return new Response(null, { status: 404 });
    if (req.headers.get("X-Pilot") !== "band-leader")
      return new Response(null, { status: 403 });
    const id = "owner";
    if (req.method === "GET")
      return Response.json(
        await env.DB.prepare("SELECT rev,payload FROM pilots WHERE id=?")
          .bind(id)
          .first(),
        { headers: { "Cache-Control": "no-store" } },
      );
    if (req.method !== "PUT") return new Response(null, { status: 405 });
    const data = await req.text(),
      rev = Number(req.headers.get("If-Match"));
    if (
      data.length > 200000 ||
      !Number.isSafeInteger(rev) ||
      rev < 0 ||
      !req.headers.has("If-Match")
    )
      return new Response(null, { status: 400 });
    let doc;
    try {
      doc = JSON.parse(data);
    } catch {
      return new Response(null, { status: 400 });
    }
    if (!Array.isArray(doc?.gigs) || !Array.isArray(doc.pools))
      return new Response(null, { status: 400 });
    const result = await (
      rev === 0
        ? env.DB.prepare("INSERT OR IGNORE INTO pilots VALUES (?,1,?)").bind(
            id,
            data,
          )
        : env.DB.prepare(
            "UPDATE pilots SET payload=?,rev=rev+1 WHERE id=? AND rev=?",
          ).bind(data, id, rev)
    ).run();
    return new Response(null, { status: result.meta.changes ? 204 : 409 });
  },
};
