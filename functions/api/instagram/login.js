export async function onRequestGet({ request, env }) {
  const clientId = env.INSTAGRAM_CLIENT_ID;
  const redirectUri = env.INSTAGRAM_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    return new Response("Falta configurar Instagram en Cloudflare.", { status: 500 });
  }
  const state = crypto.randomUUID();
  const authorizeUrl = new URL("https://www.instagram.com/oauth/authorize");
  authorizeUrl.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "instagram_business_basic,instagram_business_content_publish",
    state,
    enable_fb_login: "0",
    force_authentication: "1"
  }).toString();
  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizeUrl.toString(),
      "Set-Cookie": `instagram_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api/instagram; Max-Age=600`,
      "Cache-Control": "no-store"
    }
  });
}
