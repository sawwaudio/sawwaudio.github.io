import { answer } from "./answers.mjs";

async function validSignature(secret, bytes, encoded) {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(encoded)) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret),
    {name:"HMAC",hash:"SHA-256"},false,["verify"]);
  return crypto.subtle.verify("HMAC",key,Uint8Array.from(atob(encoded), c => c.charCodeAt(0)),bytes);
}

export default {
  async fetch(request, env) {
    const res = status => new Response(null,{status});
    if (new URL(request.url).pathname !== "/line/webhook") return res(404);
    if (request.method !== "POST") return res(405);
    if (!env.LINE_CHANNEL_SECRET || !env.LINE_CHANNEL_ACCESS_TOKEN) return res(503);
    const bytes = await request.arrayBuffer();
    if (!await validSignature(env.LINE_CHANNEL_SECRET,bytes,request.headers.get("x-line-signature") || "")) return res(401);
    let events;
    try { ({events} = JSON.parse(new TextDecoder().decode(bytes))); }
    catch { return res(400); }
    if (!Array.isArray(events)) return res(400);
    // LINE verification sends an empty array. Reply tokens are single-use.
    const replies = await Promise.allSettled(events.map(async event => {
      if (event.source?.type !== "user" || event.mode === "standby" || !event.replyToken) return;
      const message = event.type === "message" && event.message?.type === "text";
      if (!message && event.type !== "follow") return;
      const result = await fetch("https://api.line.me/v2/bot/message/reply",{
        method:"POST",
        headers:{"Authorization":"Bearer "+env.LINE_CHANNEL_ACCESS_TOKEN,"Content-Type":"application/json"},
        body:JSON.stringify({replyToken:event.replyToken,messages:[answer(message ? event.message.text : "")]})
      });
      if (!result.ok) throw new Error("LINE reply rejected");
    }));
    return res(replies.some(x=>x.status==="rejected") ? 502 : 200);
  }
};
