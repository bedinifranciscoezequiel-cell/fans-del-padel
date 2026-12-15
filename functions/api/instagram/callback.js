function cookieValue(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : "";
}

function page(message, ok = false) {
  const color = ok ? "#18794e" : "#b42318";
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fans del Pádel</title><body style="font-family:system-ui;max-width:560px;margin:12vh auto;padding:24px;color:#182230"><h2 style="color:${color}">${ok ? "Instagram conectado" : "No se pudo conectar Instagram"}</h2><p>${message}</p><p>Podés cerrar esta ventana y volver a Fans del Pádel.</p></body></html>`, { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expectedState = cookieValue(request, "instagram_oauth_state");
  const clearCookie = "instagram_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/instagram; Max-Age=0";

  if (url.searchParams.has("error")) return new Response(page("Meta canceló o rechazó la autorización."), { headers: { "Set-Cookie": clearCookie } });
  if (!code || !state || !expectedState || state !== expectedState) {
    return new Response(page("La verificación de seguridad venció o no coincide. Volvé a iniciar la conexión desde Fans del Pádel."), { headers: { "Set-Cookie": clearCookie } });
  }
  if (!env.INSTAGRAM_CLIENT_ID || !env.INSTAGRAM_APP_SECRET || !env.INSTAGRAM_REDIRECT_URI || !env.INSTAGRAM_KV) {
    return new Response(page("Falta configurar en Cloudflare el secreto de Meta o el almacenamiento seguro INSTAGRAM_KV."), { headers: { "Set-Cookie": clearCookie } });
  }

  try {
    const tokenUrl = new URL("https://graph.facebook.com/v27.0/oauth/access_token");
    tokenUrl.search = new URLSearchParams({
      client_id: env.INSTAGRAM_CLIENT_ID,
      client_secret: env.INSTAGRAM_APP_SECRET,
      redirect_uri: env.INSTAGRAM_REDIRECT_URI,
      code
    }).toString();

    const tokenResponse = await fetch(tokenUrl);
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      return new Response(page("Meta no aceptó el intercambio de autorización. Revisá la clave secreta y la configuración de inicio de sesión."), { headers: { "Set-Cookie": clearCookie } });
    }

    const accountsUrl = new URL("https://graph.facebook.com/v27.0/me/assigned_instagram_accounts");
    accountsUrl.search = new URLSearchParams({ fields: "id,username", limit: "100", access_token: tokenData.access_token }).toString();
    const accountsResponse = await fetch(accountsUrl);
    const accountsData = await accountsResponse.json();
    if (!accountsResponse.ok || !Array.isArray(accountsData.data) || accountsData.data.length === 0) {
      return new Response(page("La autorización se completó, pero Meta no entregó ninguna cuenta profesional de Instagram. Hay que revisar los activos y permisos de la configuración de acceso."), { headers: { "Set-Cookie": clearCookie } });
    }

    const selected = accountsData.data.find(account => (account.username || "").toLowerCase() === "padelcordobaoficial");
    if (!selected) {
      return new Response(page("Meta autorizó el acceso, pero no encontramos @padelcordobaoficial entre las cuentas asignadas a la empresa. No vinculamos otra cuenta por error."), { headers: { "Set-Cookie": clearCookie } });
    }
    const record = {
      access_token: tokenData.access_token,
      instagram_account_id: selected.id,
      username: selected.username || "",
      connected_at: new Date().toISOString()
    };
    await env.INSTAGRAM_KV.put("instagram_connection", JSON.stringify(record));
    return new Response(page("La cuenta @" + (record.username || "Instagram") + " quedó vinculada correctamente.", true), { headers: { "Set-Cookie": clearCookie } });
  } catch {
    return new Response(page("Ocurrió un error de conexión. No se guardaron credenciales incompletas."), { headers: { "Set-Cookie": clearCookie } });
  }
}
