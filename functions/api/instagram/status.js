export async function onRequestGet({ env }) {
  if (!env.INSTAGRAM_KV) {
    return new Response(JSON.stringify({ ok: false, instagram: "setup_required" }), {
      status: 503,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }

  const saved = await env.INSTAGRAM_KV.get("instagram_connection");
  if (!saved) {
    return new Response(JSON.stringify({ ok: true, instagram: "not_connected" }), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }

  try {
    const connection = JSON.parse(saved);
    return new Response(JSON.stringify({
      ok: true,
      instagram: "connected",
      username: connection.username || "",
      account_id: connection.instagram_account_id || ""
    }), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, instagram: "connection_error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }
}
