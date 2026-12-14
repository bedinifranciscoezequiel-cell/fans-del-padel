
export async function onRequestGet({ request, env }) {
  try {
    const clientId = env.INSTAGRAM_CLIENT_ID;
    const redirectUri = env.INSTAGRAM_REDIRECT_URI;

    if (!clientId || !redirectUri) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Falta configurar Instagram en Cloudflare"
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const state = crypto.randomUUID();

    const url = new URL(
      "https://www.instagram.com/oauth/authorize"
    );

    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set(
      "scope",
      "instagram_business_basic,instagram_business_content_publish"
    );
    url.searchParams.set("state", state);

    return new Response(null, {
      status: 302,
      headers: {
        "Location": url.toString(),
        "Set-Cookie":
          `ig_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api/instagram; Max-Age=600`
      }
    });

  } catch (error) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: "No se pudo iniciar la autorización"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
