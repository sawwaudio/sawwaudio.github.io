// saww の曲の販売（デジタル・配送なし）。saw の商品と同じ Worker・Stripe・D1 を使い、orders.shop = 'saww-music' で分ける。
// 価格と曲目は build_saw.py が saww/<release>/album.json から worker.js に書き込む（MUSIC）。サーバー側だけで金額を決める。
//
// 流れ：購入ページ → POST /music → Stripe Checkout → Webhook で paid → 購入ページで GET /music/status がダウンロードを返す
//       ＋ order-email.mjs が同じダウンロードのリンクを自動メールで送る → GET /download?t=… が R2 から音源を返す。
// 方針（オーナー決定 2026-12-19）：税込・返品不可・ダウンロードのリンクは期限も回数もなし（回数は記録だけ）。

export const SHOP = "saww-music";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TERMINAL = new Set(["paid", "failed", "expired"]);
const BODY_MAX = 4 * 1024;
const FORMAT_NAME = {wav: "WAV", aiff: "AIFF"};
const FORMAT_EXT = {wav: "wav", aiff: "aiff"};
const MIME = {zip: "application/zip", wav: "audio/wav", aiff: "audio/aiff"};

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status, headers: {"cache-control": "no-store", ...headers},
});
const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const encoder = new TextEncoder();

export function money(amount, currency) {
  if (currency === "usd") return `US$${(amount / 100).toFixed(amount % 100 ? 2 : 0)}`;
  if (currency === "jpy") return `¥${amount.toLocaleString("ja-JP")}`;
  throw new Error("unsupported_currency");
}

/** One purchasable thing: the whole album, or one track ("01"…). */
export function describe(release, item) {
  if (item === "album") {
    return {amount: release.album, label: `${release.title} — 全${release.tracks.length}曲`,
            name: `${release.title} — Full album (WAV + AIFF)`};
  }
  const track = release.tracks.find(([number]) => number === item);
  if (!track) return null;
  return {amount: release.track, label: `${release.title} — ${track[0]} ${track[1]}`,
          name: `${release.title} — ${track[0]} ${track[1]} (WAV + AIFF)`};
}

/** R2 の置き場所（README「音源の置き場所」）とダウンロード時のファイル名。 */
export function fileFor(releaseId, release, item, format) {
  const fmt = FORMAT_NAME[format];
  if (item === "album") {
    return {key: `${releaseId}/album-${format}.zip`, type: MIME.zip,
            filename: `${release.artist} - ${release.title} (${fmt}).zip`};
  }
  const track = release.tracks.find(([number]) => number === item);
  const ext = FORMAT_EXT[format];
  return {key: `${releaseId}/${format}/${item}.${ext}`, type: MIME[format],
          filename: `${item} ${track[1]}.${ext}`};
}

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["sign", "verify"]);
}

export async function signDownload(secret, orderId, item, format) {
  const payload = `${orderId}.${item}.${format}`;
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(payload)));
  return `${b64url(encoder.encode(payload))}.${b64url(mac)}`;
}

async function verifyDownload(secret, token) {
  if (typeof token !== "string" || token.length > 400 || !/^[\w-]+\.[\w-]+$/.test(token)) return null;
  const [body, mac] = token.split(".");
  const decode = text => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  let payload, signature;
  try { payload = new TextDecoder("utf-8", {fatal: true}).decode(decode(body)); signature = decode(mac); } catch { return null; }
  if (!await crypto.subtle.verify("HMAC", await hmacKey(secret), signature, encoder.encode(payload))) return null;
  const parts = payload.split(".");
  const [orderId, item, format] = parts;
  if (parts.length !== 3 || !UUID.test(orderId) || !/^(album|\d{2})$/.test(item) || !FORMAT_NAME[format]) return null;
  return {orderId, item, format};
}

export function musicReady(env) {
  // ダウンロードの署名鍵（32文字以上）、音源の置き場所（R2）、メールに書く Worker の公開URL がそろうまで販売しない。
  let base;
  try { base = new URL(env.DOWNLOAD_URL); } catch { return false; }
  return typeof env.DOWNLOAD_SECRET === "string" && env.DOWNLOAD_SECRET.length >= 32 && Boolean(env.MUSIC) &&
    base.protocol === "https:" && !base.search && !base.hash && !base.username && !base.password;
}

function parseCart(cart) {
  const value = JSON.parse(cart);
  if (!Array.isArray(value) || value[0] !== "music" || value.length !== 3) throw new Error("not_music");
  return {releaseId: value[1], item: value[2]};
}

/** 支払い済みの注文の、ダウンロード一覧（購入完了画面と自動メールで同じリンク）。 */
export async function downloadsFor(order, MUSIC, env) {
  const {releaseId, item} = parseCart(order.cart);
  const release = MUSIC[releaseId];
  const base = new URL("download", env.DOWNLOAD_URL.endsWith("/") ? env.DOWNLOAD_URL : env.DOWNLOAD_URL + "/");
  const links = [];
  for (const format of release.formats) {
    const url = new URL(base);
    url.searchParams.set("t", await signDownload(env.DOWNLOAD_SECRET, order.id, item, format));
    links.push({format: FORMAT_NAME[format], file: fileFor(releaseId, release, item, format).filename, url: url.href});
  }
  return {title: describe(release, item).label, links};
}

async function readOrder(db, id) {
  return db.prepare("SELECT id, shop, cart, status, stripe_session, checkout_url, expires_at, created_at, updated_at FROM orders WHERE id = ?")
    .bind(id).first();
}

export async function createMusicCheckout(req, env, site, cors, {MUSIC, API_VERSION, TAX_INCLUDED, live, readBoundedBody}) {
  if (!musicReady(env)) return json({error: "checkout_unavailable"}, 503, cors);
  let body;
  try {
    const bytes = await readBoundedBody(req, BODY_MAX);
    if (bytes === null) return json({error: "payload_too_large"}, 413, cors);
    body = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
  } catch {
    return json({error: "invalid_request"}, 400, cors);
  }
  const {id, release: releaseId, item} = body || {};
  const release = typeof releaseId === "string" && Object.hasOwn(MUSIC, releaseId) ? MUSIC[releaseId] : null;
  const line = release && typeof item === "string" ? describe(release, item) : null;
  if (typeof id !== "string" || !UUID.test(id) || !line) return json({error: "invalid_cart"}, 400, cors);
  // 本番では album.json の sale.enabled が true の作品だけ。検証（test）ではそのまま試せる。
  if (live && release.enabled !== true) return json({error: "not_on_sale"}, 409, cors);
  // 代金を受け取ったのに渡せない、を防ぐ：本番では音源が全形式そろっている時だけ決済を開く。
  if (live) for (const format of release.formats) {
    if (!await env.MUSIC.head(fileFor(releaseId, release, item, format).key)) return json({error: "not_ready"}, 503, cors);
  }

  const cart = JSON.stringify(["music", releaseId, item]);
  const now = Math.floor(Date.now() / 1000);
  await env.ORDERS.prepare("INSERT OR IGNORE INTO orders (id, shop, cart, created_at) VALUES (?, ?, ?, ?)").bind(id, SHOP, cart, now).run();
  const order = await readOrder(env.ORDERS, id);
  if (order.shop !== SHOP || cart !== order.cart) return json({error: "cart_changed"}, 409, cors);
  if (TERMINAL.has(order.status) || (order.expires_at && order.expires_at <= now) ||
      (!order.stripe_session && order.created_at < now - 7200)) {
    return json({error: "order_closed", status: TERMINAL.has(order.status) ? order.status : "expired"}, 409, cors);
  }
  if (order.checkout_url) return json({url: order.checkout_url}, 200, cors);

  const page = new URL(release.page, site);
  page.searchParams.set("order", id);
  const cancel = new URL(page);
  cancel.searchParams.set("cancelled", "1");
  const form = new URLSearchParams({
    mode: "payment", locale: "auto", success_url: page.href, cancel_url: cancel.href,
    integration_identifier: "saw_checkout_mqxfzplr",
    client_reference_id: id, "metadata[shop]": SHOP, "metadata[order_id]": id,
    "metadata[release]": releaseId, "metadata[item]": item,
    // 返品不可（オーナー決定 2026-12-19）。Stripe の決済画面の「支払う」ボタンの下に表示する。
    "custom_text[submit][message]": "デジタル商品のため、購入後の返品・キャンセル・返金はできません。 / Digital download: no returns or refunds after purchase.",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": release.currency,
    "line_items[0][price_data][unit_amount]": String(line.amount),
    "line_items[0][price_data][product_data][name]": line.name,
    "payment_intent_data[description]": line.name,
  });
  if (TAX_INCLUDED === true) form.set("line_items[0][price_data][tax_behavior]", "inclusive");

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "content-type": "application/x-www-form-urlencoded",
      "idempotency-key": `saww-music-checkout-${id}`,
      "stripe-version": API_VERSION,
    },
    body: form,
  });
  if (!response.ok) return json({error: "checkout_unavailable"}, 502, cors);
  const session = await response.json();
  if (!/^cs_(test|live)_/.test(session.id) || !session.url || new URL(session.url).origin !== "https://checkout.stripe.com" ||
      !Number.isInteger(session.expires_at)) return json({error: "checkout_unavailable"}, 502, cors);
  await env.ORDERS.prepare("UPDATE orders SET stripe_session = ?, checkout_url = ?, expires_at = ? WHERE id = ? AND stripe_session IS NULL")
    .bind(session.id, session.url, session.expires_at, id).run();
  const stored = await readOrder(env.ORDERS, id);
  if (TERMINAL.has(stored.status)) return json({error: "order_closed", status: stored.status}, 409, cors);
  return json({url: stored.checkout_url}, 200, cors);
}

export async function musicStatus(url, env, cors, MUSIC) {
  const id = url.searchParams.get("order");
  const order = UUID.test(id || "") ? await readOrder(env.ORDERS, id) : null;
  if (!order || order.shop !== SHOP) return json({error: "not_found"}, 404, cors);
  if (order.status !== "paid") return json({status: order.status}, 200, cors);
  if (!musicReady(env)) return json({status: "paid", downloads: null}, 200, cors);
  return json({status: "paid", downloads: await downloadsFor(order, MUSIC, env)}, 200, cors);
}

function page(status, title, text) {
  const html = `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="robots" content="noindex"><title>${title}</title>` +
    `<body style="margin:0;padding:48px 22px;background:#070b0c;color:#f8f3e4;font:16px/1.7 system-ui,sans-serif">` +
    `<h1 style="font-size:22px">${title}</h1><p style="max-width:34em">${text}</p>` +
    `<p><a style="color:#ffd196" href="mailto:info@saw-saww-official.com">info@saw-saww-official.com</a></p></body></html>`;
  return new Response(html, {status, headers: {"content-type": "text/html; charset=utf-8", "cache-control": "no-store",
    "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'", "x-robots-tag": "noindex"}});
}

function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header || "");
  if (!m || (!m[1] && !m[2])) return null;
  let start, end;
  if (m[1]) { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1; }
  else { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  return start <= end && start < size ? {start, end} : "invalid";
}

/** GET /download?t=… — 署名と支払いを確かめてから、R2 の音源を返す。期限・回数の制限なし。途中からの再開（Range）にも対応。 */
export async function download(req, env, MUSIC) {
  if (!musicReady(env)) return page(503, "ただいま準備中です", "時間をおいてもう一度お試しください。");
  const token = await verifyDownload(env.DOWNLOAD_SECRET, new URL(req.url).searchParams.get("t"));
  if (!token) return page(404, "リンクを確認できません", "メールのリンクをそのまま開いてください。");
  const now = Math.floor(Date.now() / 1000);
  const order = await readOrder(env.ORDERS, token.orderId);
  if (!order || order.shop !== SHOP || order.status !== "paid") return page(404, "リンクを確認できません", "メールのリンクをそのまま開いてください。");
  const {releaseId, item} = parseCart(order.cart);
  const release = MUSIC[releaseId];
  if (!release || item !== token.item || !release.formats.includes(token.format)) return page(404, "リンクを確認できません", "メールのリンクをそのまま開いてください。");

  const file = fileFor(releaseId, release, item, token.format);
  const head = await env.MUSIC.head(file.key);
  if (!head) return page(503, "音源を準備しています", "少し時間をおいてから、もう一度お試しください。");
  const range = req.method === "GET" ? parseRange(req.headers.get("range"), head.size) : null;
  if (range === "invalid") return new Response(null, {status: 416, headers: {"content-range": `bytes */${head.size}`}});

  // 回数は制限しない。リンクが広く出回っていないかを見るための記録だけ（「最初から」の取得を数え、途中からの再開は数えない）。
  if (req.method === "GET" && (!range || range.start === 0)) {
    await env.ORDERS.batch([
      env.ORDERS.prepare("INSERT OR IGNORE INTO downloads (order_id, item, format) VALUES (?, ?, ?)").bind(order.id, item, token.format),
      env.ORDERS.prepare("UPDATE downloads SET count = count + 1, last_at = ? WHERE order_id = ? AND item = ? AND format = ?")
        .bind(now, order.id, item, token.format),
    ]);
  }

  const headers = new Headers({
    "content-type": file.type,
    "content-disposition": `attachment; filename="download"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
    "accept-ranges": "bytes", "cache-control": "private, no-store", "x-robots-tag": "noindex",
  });
  if (head.httpEtag) headers.set("etag", head.httpEtag);
  if (req.method === "HEAD") {
    headers.set("content-length", String(head.size));
    return new Response(null, {status: 200, headers});
  }
  const object = await env.MUSIC.get(file.key, range ? {range: {offset: range.start, length: range.end - range.start + 1}} : {});
  if (!object) return page(503, "音源を準備しています", "少し時間をおいてから、もう一度お試しください。");
  if (range) {
    headers.set("content-range", `bytes ${range.start}-${range.end}/${head.size}`);
    headers.set("content-length", String(range.end - range.start + 1));
    return new Response(object.body, {status: 206, headers});
  }
  headers.set("content-length", String(head.size));
  return new Response(object.body, {status: 200, headers});
}
