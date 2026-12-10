// Tells Blink clients which URLs on this site are Solana Actions.
export function GET() {
  return Response.json(
    { rules: [{ apiPath: "/api/actions/**", pathPattern: "/api/actions/**" }] },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
export function OPTIONS() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
