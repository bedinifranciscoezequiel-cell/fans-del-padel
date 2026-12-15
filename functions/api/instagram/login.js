export async function onRequestGet({ request, env }) {
  const clientId = env.INSTAGRAM_CLIENT_ID;
  const redirectUri = env.INSTAGRAM_REDIRECT_URI;
  const configId = "1105064789249693";

  if (!clientId || !redirectUri) {
    return new Response(
      "Falta configurar Instagram en Cloudflare.",
      { status: 500 }
    );
  }

  const state = crypto.randomUUID();

  const loginUrl = new URL(
    "https://www.facebook.com/dialog/oauth"
  );

  loginUrl.search = new URLSearchParams({
    client_id: clientId,
    config_id: configId,
    display: "popup",
    override_default_response_type: "true",
    redirect_uri: redirectUri,
    response_type: "code",
    state: state,
    prompt: "login"
  }).toString();

  return new Response(null, {
    status: 302,
    headers: {
      "Location": loginUrl.toString(),
      "Set-Cookie":
        `instagram_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api/instagram; Max-Age=600`
    }
  });
}
