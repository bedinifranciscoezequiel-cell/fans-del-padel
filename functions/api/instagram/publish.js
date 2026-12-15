const PROJECT_ID = "fan-del-padel";
const ADMIN_EMAIL = "bedinifranciscoezequiel@gmail.com";
const GRAPH_VERSION = "v27.0";
let jwksCache = null;
let jwksFetchedAt = 0;

async function verifyAdmin(request) {
  const auth = request.headers.get("Authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const parts = match[1].split(".");
  if (parts.length !== 3) return false;
  let header, claims;
  try {
    header = JSON.parse(atob(parts[0].replace(/-/g, "+").replace(/_/g, "/")));
    claims = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
  } catch { return false; }
  const now = Math.floor(Date.now() / 1000);
  if (claims.aud !== PROJECT_ID || claims.iss !== "https://securetoken.google.com/" + PROJECT_ID ||
      claims.exp <= now || claims.iat > now || claims.email?.toLowerCase() !== ADMIN_EMAIL ||
      claims.email_verified !== true || !header.kid || header.alg !== "RS256") return false;
  try {
    if (!jwksCache || Date.now() - jwksFetchedAt > 3600000) {
      const response = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
      if (!response.ok) return false;
      jwksCache = await response.json();
      jwksFetchedAt = Date.now();
    }
    const key = jwksCache.keys.find(item => item.kid === header.kid);
    if (!key) return false;
    const cryptoKey = await crypto.subtle.importKey("jwk", key, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const enc = new TextEncoder();
    const signature = Uint8Array.from(atob(parts[2].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", cryptoKey, signature, enc.encode(parts[0] + "." + parts[1]));
  } catch { return false; }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

export async function onRequestPost({ request, env }) {
  if (!await verifyAdmin(request)) return json({ ok: false, error: "No autorizado." }, 401);
  if (!env.INSTAGRAM_KV) return json({ ok: false, error: "Falta configurar el almacenamiento INSTAGRAM_KV en Cloudflare." }, 503);
  const saved = await env.INSTAGRAM_KV.get("instagram_connection");
  if (!saved) return json({ ok: false, error: "Instagram todavía no está conectado." }, 409);

  let input;
  try { input = await request.json(); } catch { return json({ ok: false, error: "Solicitud inválida." }, 400); }
  const imageUrl = input?.image_url;
  const caption = String(input?.caption || "").slice(0, 2200);
  if (typeof imageUrl !== "string" || !imageUrl.startsWith("https://") || caption.length === 0) {
    return json({ ok: false, error: "Se necesita una imagen HTTPS pública y un texto." }, 400);
  }
  try {
    const connection = JSON.parse(saved);
    if (!connection.access_token || !connection.instagram_account_id || connection.username?.toLowerCase() !== "padelcordobaoficial") {
      return json({ ok: false, error: "La cuenta conectada no es @padelcordobaoficial." }, 409);
    }
    const createUrl = "https://graph.facebook.com/" + GRAPH_VERSION + "/" + encodeURIComponent(connection.instagram_account_id) + "/media";
    const createBody = new URLSearchParams({ image_url: imageUrl, caption, access_token: connection.access_token });
    const createdResponse = await fetch(createUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: createBody });
    const created = await createdResponse.json();
    if (!createdResponse.ok || !created.id) {
      return json({ ok: false, error: created.error?.message || "Meta no pudo crear el contenido." }, 502);
    }
    const publishBody = new URLSearchParams({ creation_id: created.id, access_token: connection.access_token });
    const publishedResponse = await fetch("https://graph.facebook.com/" + GRAPH_VERSION + "/" + encodeURIComponent(connection.instagram_account_id) + "/media_publish", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: publishBody
    });
    const published = await publishedResponse.json();
    if (!publishedResponse.ok || !published.id) {
      return json({ ok: false, error: published.error?.message || "Meta no confirmó la publicación." }, 502);
    }
    return json({ ok: true, media_id: published.id, username: connection.username });
  } catch {
    return json({ ok: false, error: "Error al procesar la publicación. Revisá la conexión y volvé a intentar." }, 500);
  }
}
