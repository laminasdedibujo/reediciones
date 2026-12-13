/* Sirve las fotos y vídeos subidos desde el modo edición (bucket R2 «MEDIA»). */
export async function onRequestGet({ request, env, params }) {
  const key = (params.path || []).join("/");
  if (!env.MEDIA || !key.startsWith("uploads/")) return new Response("No encontrado", { status: 404 });

  // los vídeos se piden por trozos (Range) para poder avanzar y retroceder
  const range = request.headers.get("range");
  let options = {};
  if (range) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    if (m) {
      const start = m[1] ? Number(m[1]) : undefined;
      const end = m[2] ? Number(m[2]) : undefined;
      options.range = start !== undefined ? { offset: start, ...(end !== undefined ? { length: end - start + 1 } : {}) }
                                          : { suffix: end };
    }
  }
  const obj = await env.MEDIA.get(key, options);
  if (!obj) return new Response("No encontrado", { status: 404 });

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
