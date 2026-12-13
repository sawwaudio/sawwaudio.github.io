const LIMIT = 8 * 1024 * 1024;
const CHUNK = 128 * 1024;
const HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};
const page = count => `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>saw｜投稿画像をアップロード</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:30px 18px;background:#f4f2e6;color:#19251a;font:16px/1.6 system-ui,sans-serif}main{max-width:540px;margin:30px auto}h1{font-size:clamp(26px,6.5vw,42px);line-height:1.2;margin:14px 0 20px}p{margin:10px 0 22px}.eyebrow{font-size:13px;font-weight:700;letter-spacing:.1em}label{display:grid;gap:8px;min-width:0;padding:18px;background:#fff;border:1px solid #bbcab9;border-radius:12px;margin:12px 0;font-weight:700}input{font:inherit;width:100%;min-height:44px;font-weight:400}button{border:0;border-radius:999px;background:#138218;color:white;font:700 16px system-ui,sans-serif;min-height:48px;padding:0 24px;margin:12px 0;cursor:pointer}button:disabled{opacity:.6}
</style>
<main><span class="eyebrow">saw / INSTAGRAM</span><h1>投稿画像をアップロード</h1>
<form>
<p>Instagramに載せる順番で画像を選んでください。JPEG・PNG、1枚8 MBまで。</p>
${Array.from({length:count}, (_, i) =>
  `<label>${i+1}枚目<input type="file" accept="image/jpeg,image/png" required></label>`).join("")}
<button type="submit">${count}枚を送る</button>
<p role="status"></p>
</form></main>
<script>
const form=document.querySelector("form");
const button=form.querySelector("button");
const status=form.querySelector("[role=status]");
const files=[...form.querySelectorAll("input[type=file]")];
form.addEventListener("submit",async event=>{
  event.preventDefault();
  button.disabled=true;
  status.textContent="送信中…";
  try {
    for (const [i,input] of files.entries()) {
      const file=input.files[0];
      if (file.size>8388608) throw new Error("画像は1枚8 MBまでです。");
      const result=await fetch("./"+(i+1),{method:"POST",body:file});
      if(!result.ok) throw new Error(result.status===415?"JPEGかPNGの画像を選んでください。":"画像を送れませんでした。接続を確認して、もう一度お試しください。");
    }
    status.textContent=files.length+"枚を受け取りました。この画面は閉じて大丈夫です。";
    form.reset();
  } catch(error) {
    status.textContent=error.message;
  } finally {
    button.disabled=false;
  }
});
</script></html>`;
function response(body, status, type = "text/plain; charset=utf-8") {
  return new Response(body,{status,headers:{...HEADERS,"Content-Type":type}});
}
async function receive(request, env, batch, slot) {
  const length=Number(request.headers.get("content-length"));
  if(length>LIMIT) return response("Too large",413);
  if(!request.body) return response("Choose an image",400);
  const reader=request.body.getReader();
  const buffer=new Uint8Array(LIMIT);
  let size=0;
  try {
    while(true) {
      const {done,value}=await reader.read();
      if(done) break;
      if(size+value.byteLength>LIMIT) {
        void reader.cancel().catch(()=>{});
        return response("Too large",413);
      }
      buffer.set(value,size);
      size+=value.byteLength;
    }
  } finally { reader.releaseLock(); }
  const jpeg=size>8&&buffer[0]===255&&buffer[1]===216&&buffer[2]===255;
  const png=size>8&&[137,80,78,71,13,10,26,10].every((v,i)=>buffer[i]===v);
  if(!jpeg&&!png) return response("Use JPEG or PNG",415);
  const kind=jpeg?"image/jpeg":"image/png";
  const commands=[env.MEDIA.prepare("DELETE FROM files WHERE batch_id=? AND slot=?").bind(batch,slot)];
  for(let offset=0;offset<size;offset+=CHUNK){
    commands.push(env.MEDIA.prepare("INSERT INTO files (batch_id,slot,part,kind,bytes) VALUES (?,?,?,?,?)")
      .bind(batch,slot,offset/CHUNK,kind,buffer.slice(offset,Math.min(offset+CHUNK,size)).buffer));
  }
  await env.MEDIA.batch(commands);
  return response("Received",200);
}
async function image(env,batch,slot) {
  const {results}=await env.MEDIA.prepare("SELECT kind, bytes FROM files WHERE batch_id=? AND slot=? ORDER BY part")
    .bind(batch,slot).all();
  if(!results.length) return response("Not found",404);
  const chunks=results.map(row=>new Uint8Array(row.bytes));
  const result=new Uint8Array(chunks.reduce((size,chunk)=>size+chunk.length,0));
  let offset=0;
  for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length;}
  return response(result,200,results[0].kind);
}
async function batchFor(db,scope,token) {
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
  const key=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
  const sql=scope==="upload"
    ? "SELECT id,image_count FROM batches WHERE upload_key=? AND expires_at>?"
    : "SELECT id,image_count FROM batches WHERE media_key=? AND expires_at>?";
  return db.prepare(sql).bind(key,Math.floor(Date.now()/1000)).first();
}

export default {
  async fetch(request,env){
    const url=new URL(request.url);
    const match=/^\/(upload|media)\/([a-f0-9]{48})\/(10|[1-9])?$/.exec(url.pathname);
    if(!match) return response("Not found",404);
    const [,scope,token,file]=match;
    const method=request.method;
    if((scope==="media"&&(!file||method!=="GET"))||
       (scope==="upload"&&(file?method!=="POST"||request.headers.get("origin")!==url.origin:method!=="GET"))){
      return response("Not found",404);
    }

    const batch=await batchFor(env.MEDIA,scope,token);
    if(!batch||Number(file)>batch.image_count) return response("Not found",404);
    if(scope==="media") return image(env,batch.id,Number(file));
    if(file) return receive(request,env,batch.id,Number(file));
    return response(page(batch.image_count),200,"text/html; charset=utf-8");
  },

  async scheduled(_controller,env){
    await env.MEDIA.prepare("DELETE FROM batches WHERE expires_at<=?")
      .bind(Math.floor(Date.now()/1000)).run();
  },
};
