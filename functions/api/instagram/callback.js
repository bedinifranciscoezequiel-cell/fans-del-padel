function cookieValue(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : "";
}

function page(message, ok = false, extraHeaders = {}) {
  const color = ok ? "#18794e" : "#b42318";
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fans del Pádel</title><body style="font-family:system-ui;max-width:560px;margin:12vh auto;padding:24px;color:#182230"><h2 style="color:${color}">${ok ? "Instagram conectado" : "No se pudo conectar Instagram"}</h2><p>${message}</p><p>Podés cerrar esta ventana y volver a Fans del Pádel.</p></body></html>`, { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders } });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expectedState = cookieValue(request, "instagram_oauth_state");
  const clearCookie = "instagram_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/instagram; Max-Age=0";
  if (url.searchParams.has("error")) return page("Instagram rechazó la autorización. Revisá que el producto Instagram API with Instagram Login esté agregado y configurado en Meta.", false, { "Set-Cookie": clearCookie });
  if (!code || !state || !expectedState || state !== expectedState) {
    return page("La verificación de seguridad venció o no coincide. Volvé a iniciar la conexión desde Fans del Pádel.", false, { "Set-Cookie": clearCookie });
  }
  if (!env.INSTAGRAM_CLIENT_ID || !env.INSTAGRAM_APP_SECRET || !env.INSTAGRAM_REDIRECT_URI || !env.INSTAGRAM_KV) {
    return page("Falta configurar en Cloudflare el secreto de Meta o el almacenamiento seguro INSTAGRAM_KV.", false, { "Set-Cookie": clearCookie });
  }
  try {
    const form = new URLSearchParams({
      client_id: env.INSTAGRAM_CLIENT_ID,
      client_secret: env.INSTAGRAM_APP_SECRET,
      grant_type: "authorization_code",
      redirect_uri: env.INSTAGRAM_REDIRECT_URI,
      code
    });
    const tokenResponse = await fetch("https://api.instagram.com/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token || !tokenData.user_id) {
      return page("Instagram no aceptó el intercambio del código. Verificá el producto Instagram Login y el URI de redirección configurado en Meta.", false, { "Set-Cookie": clearCookie });
    }
    const longUrl = new URL("https://graph.instagram.com/access_token");
    longUrl.search = new URLSearchParams({
      grant_type: "ig_exchange_token",
      client_secret: env.INSTAGRAM_APP_SECRET,
      access_token: tokenData.access_token
    }).toString();
    const longResponse = await fetch(longUrl);
    const longData = await longResponse.json();
    if (!longResponse.ok || !longData.access_token) {
      return page("Instagram autorizó la cuenta, pero no se pudo obtener el token de larga duración. Volvé a conectar e intentá otra vez.", false, { "Set-Cookie": clearCookie });
    }
    const profileUrl = new URL("https://graph.instagram.com/me");
    profileUrl.search = new URLSearchParams({ fields: "user_id,username", access_token: longData.access_token }).toString();
    const profileResponse = await fetch(profileUrl);
    const profile = await profileResponse.json();
    if (!profileResponse.ok || !profile.user_id || (profile.username || "").toLowerCase() !== "padelcordobaoficial") {
      return page("Se autorizó Instagram, pero la cuenta devuelta no es @padelcordobaoficial. No vinculamos otra cuenta por error.", false, { "Set-Cookie": clearCookie });
    }
    await env.INSTAGRAM_KV.put("instagram_connection", JSON.stringify({
      access_token: longData.access_token,
      instagram_account_id: profile.user_id,
      username: profile.username,
      connected_at: new Date().toISOString(),
      token_expires_in: longData.expires_in || null,
      api: "instagram_login"
    }));
    return page("La cuenta @" + profile.username + " quedó vinculada correctamente.", true, { "Set-Cookie": clearCookie });
  } catch {
    return page("Ocurrió un error al completar la conexión con Instagram. No se guardaron credenciales incompletas.", false, { "Set-Cookie": clearCookie });
  }
}
