
export async function onRequestGet() {
  return new Response(
    JSON.stringify({
      ok: true,
      service: "Fans del Pádel",
      instagram: "not_connected"
    }),
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );
}
