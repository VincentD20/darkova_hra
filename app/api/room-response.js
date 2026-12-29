import { createHash } from "node:crypto";

// Compare only an authenticated, already filtered view (including its session).
// Never use a room-wide revision: private answers and online status can change
// independently of the shared step. Older clients always receive JSON.
export function roomResponse(request, view, code) {
  const headers = { "Cache-Control":"private, no-store", "Content-Type":"application/json" };
  const body = JSON.stringify({ ...view, code, token:request.token });
  if (view.phase==="shore" || view.phase==="lobby") {
    const tag = createHash("sha256").update(body).digest("base64url");
    headers["X-Room-View"] = tag;
    if (request.action==="sync" && !request.inputs?.length && request.known===tag)
      return new Response(null,{status:204,headers:{"Cache-Control":headers["Cache-Control"]}});
  }
  return new Response(body,{headers});
}
