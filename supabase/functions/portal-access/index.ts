import { createClient } from "npm:@supabase/supabase-js@2";
Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok");
  return new Response(JSON.stringify({ error: "Portal access is not yet configured." }), {
    status: 503,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
});
