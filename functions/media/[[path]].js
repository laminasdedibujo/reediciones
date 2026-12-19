/* Sirve las fotos y vídeos subidos desde el modo edición.
   Se buscan primero en R2 («MEDIA») y, si no está activado o no están allí,
   en el almacén KV («DATA»), donde se guardan cuando no hay R2. */
function parseRange(range) {
  const m = range && range.match(/bytes=(\d*)-(\d*)/);
  if (!m) return null;
  return { start: m[1] ? Number(m[1]) : undefined, end: m[2] ? Number(m[2]) : undefined };
}

export async function onRequestGet({ request, env, params }) {
  const key = (params.path || []).join("/");
  if (!key.startsWith("uploads/")) return new Response("No encontrado", { status: 404 });
  const r = parseRange(request.headers.get("range"));

  // 1. R2
  if (env.MEDIA) {
    const options = r ? { range: r.start !== undefined ? { offset: r.start, ...(r.end !== undefined ? { length: r.end - r.start + 1 } : {}) } : { suffix: r.end } } : {};
    const obj = await env.MEDIA.get(key, options);
    if (obj) {
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set("etag", obj.httpEtag);
      headers.set("cache-control", "public, max-age=31536000, immutable");
      headers.set("accept-ranges", "bytes");
      if (options.range && obj.range) {
        const offset = obj.range.offset ?? (obj.size - obj.range.suffix);
        const length = obj.range.length ?? (obj.size - offset);
        headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${obj.size}`);
        headers.set("content-length", String(length));
        return new Response(obj.body, { status: 206, headers });
      }
      headers.set("content-length", String(obj.size));
      return new Response(obj.body, { headers });
    }
  }

  // 2. KV
  if (!env.DATA) return new Response("No encontrado", { status: 404 });
  const { value, metadata } = await env.DATA.getWithMetadata(`media:${key}`, { type: "arrayBuffer", cacheTtl: 86400 });
  if (!value) return new Response("No encontrado", { status: 404 });
  const size = value.byteLength;
  const headers = new Headers({
    "content-type": metadata?.type || "application/octet-stream",
    "cache-control": "public, max-age=31536000, immutable",
    "accept-ranges": "bytes"
  });
  if (r) {   // los vídeos se piden por trozos para poder avanzar y retroceder
    const start = r.start !== undefined ? r.start : Math.max(0, size - r.end);
    const end = r.start !== undefined && r.end !== undefined ? Math.min(r.end, size - 1) : size - 1;
    headers.set("content-range", `bytes ${start}-${end}/${size}`);
    headers.set("content-length", String(end - start + 1));
    return new Response(value.slice(start, end + 1), { status: 206, headers });
  }
  headers.set("content-length", String(size));
  return new Response(value, { headers });
}
