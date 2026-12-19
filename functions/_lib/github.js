/* =========================================================
   Copia en GitHub de lo que se cambia desde el modo edición.

   Solo funciona si en Cloudflare hay un secreto GITHUB_TOKEN
   (un «fine-grained token» de GitHub con permiso «Contents: Read and write»
   sobre el repositorio laminasdedibujo/reediciones).

   Se guarda en la rama «copia-web» (no en «main»), para no volver a
   publicar la web con cada cambio:
   - datos/catalogo.json  → productos, secciones y textos
   - datos/fotos/…        → cada foto o vídeo subido
   Si algo falla, la web sigue funcionando igual: es solo una copia.
   ========================================================= */
const REPO = "laminasdedibujo/reediciones";
const BRANCH = "copia-web";

async function gh(env, method, path, body) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    method,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "user-agent": "reediciones-web",
      ...(body ? { "content-type": "application/json" } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return res;
}

async function ensureBranch(env) {
  if ((await gh(env, "GET", `git/ref/heads/${BRANCH}`)).ok) return;
  const main = await (await gh(env, "GET", "git/ref/heads/main")).json();
  await gh(env, "POST", "git/refs", { ref: `refs/heads/${BRANCH}`, sha: main.object.sha });
}

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function putFile(env, path, buf, message) {
  await ensureBranch(env);
  const cur = await gh(env, "GET", `contents/${path}?ref=${BRANCH}`);
  const sha = cur.ok ? (await cur.json()).sha : undefined;
  const res = await gh(env, "PUT", `contents/${path}`, { message, content: toBase64(buf), branch: BRANCH, sha });
  if (!res.ok) console.log("Copia en GitHub fallida", path, res.status, await res.text());
}

export function backupCatalog(env, catalog) {
  if (!env.GITHUB_TOKEN) return Promise.resolve();
  const buf = new TextEncoder().encode(JSON.stringify(catalog, null, 2) + "\n");
  return putFile(env, "datos/catalogo.json", buf, "Cambios desde la web (modo edición)").catch((e) => console.log("GitHub", e.message));
}

export function backupMedia(env, key, buf) {
  if (!env.GITHUB_TOKEN || !buf || buf.byteLength > 20 * 1024 * 1024) return Promise.resolve();
  const name = key.replace(/^uploads\//, "");
  return putFile(env, `datos/fotos/${name}`, buf, `Foto subida desde la web: ${name}`).catch((e) => console.log("GitHub", e.message));
}
