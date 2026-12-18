// 自動生成（tools/build_saw.py）。編集は worker.template.js と saw/data/products.json で。
// saw Stripe Checkout. The product master is the source of prices.
import {sendDueOrderEmails} from "./order-email.mjs";
import {SHOP as MUSIC_SHOP, createMusicCheckout, musicStatus, download} from "./music.mjs";

const PRICES = {"yadom-13": 1200, "yadom-14": 1200, "yadom-15": 1200, "yadom-16": 1200, "yadom-17": 1200, "yadom-18": 1200, "perfume-01": 2480, "perfume-02": 2480, "perfume-03": 3980, "perfume-04": 2480};
const NAMES = {"yadom-13": "YADOM PREMIUM 13 SLEEP", "yadom-14": "YADOM PREMIUM 14 FOCUS", "yadom-15": "YADOM PREMIUM 15 GROUND", "yadom-16": "YADOM PREMIUM 16 ELEGANCE", "yadom-17": "YADOM PREMIUM 17 ENERGIZE", "yadom-18": "YADOM PREMIUM 18 APPETITE", "perfume-01": "PERFUME 01 NIGHT", "perfume-02": "PERFUME 02 MORNING", "perfume-03": "PERFUME 03 BOTANICAL LAYERS", "perfume-04": "PERFUME 04 FOREST"};
const SHIPPING = 500;
const TAX_INCLUDED = true;
// saww の曲（saww/<release>/album.json の sale から生成）。金額は最小単位。
const MUSIC = {"sae-20261218": {"title": "SAE 2026.12.18", "artist": "saww audio ecosystem", "enabled": false, "currency": "usd", "album": 1000, "track": 100, "formats": ["wav", "aiff"], "linkDays": 30, "downloadsPerFile": 10, "page": "/saww/sae-20261218/store/", "tracks": [["01", "Hollow Wood Parade"], ["02", "Echoes Under Stone"], ["03", "Submerged Steps Ⅰ"], ["04", "Submerged Steps Ⅱ"], ["05", "Submerged Steps Ⅲ"], ["06", "Tidal Semaphore"], ["07", "Leeward"], ["08", "Negative Depth"], ["09", "A Door in the Current"], ["10", "Skipping the Current"], ["11", "Sandbars in Motion"], ["12", "Bells at Low Tide"], ["13", "Soft Fault Lines"], ["14", "Headwaters"], ["15", "Kashiwa Afterglow"]]}};
const API_VERSION = "2026-11-18.endive";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TERMINAL = new Set(["paid", "failed", "expired"]);
const CART_BODY_MAX = 16 * 1024;
const WEBHOOK_BODY_MAX = 256 * 1024;

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status, headers: {"cache-control": "no-store", ...headers},
});

async function readBoundedBody(req, maxBytes) {
  if (Number(req.headers.get("content-length")) > maxBytes) return null;
  if (!req.body) return new Uint8Array(0);

  const reader = req.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

async function readOrder(db, id) {
  return db.prepare("SELECT id, shop, cart, status, stripe_session, checkout_url, expires_at, created_at FROM orders WHERE id = ?")
    .bind(id).first();
}

async function createCheckout(req, env, site, cors) {
  let body;
  try {
    const bytes = await readBoundedBody(req, CART_BODY_MAX);
    if (bytes === null) return json({error: "payload_too_large"}, 413, cors);
    body = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
  } catch {
    return json({error: "invalid_request"}, 400, cors);
  }
  const id = body?.id;
  const items = body?.items;
  if (typeof id !== "string" || !UUID.test(id) || !Array.isArray(items) || !items.length || items.length > Object.keys(PRICES).length ||
      items.some(item => !item || typeof item.id !== "string" || !Object.hasOwn(PRICES, item.id) ||
        !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 20) ||
      new Set(items.map(item => item.id)).size !== items.length) {
    return json({error: "invalid_cart"}, 400, cors);
  }

  const cart = JSON.stringify(items.map(({id, qty}) => [id, qty]).sort(([a], [b]) => a.localeCompare(b)));
  const now = Math.floor(Date.now() / 1000);
  await env.ORDERS.prepare("INSERT OR IGNORE INTO orders (id, cart, created_at) VALUES (?, ?, ?)").bind(id, cart, now).run();
  const order = await readOrder(env.ORDERS, id);
  if (order.shop !== "saw" || cart !== order.cart) return json({error: "cart_changed"}, 409, cors);
  if (TERMINAL.has(order.status) || (order.expires_at && order.expires_at <= now) ||
      (!order.stripe_session && order.created_at < now - 7200)) {
    return json({error: "order_closed", status: TERMINAL.has(order.status) ? order.status : "expired"}, 409, cors);
  }
  if (order.checkout_url) return json({url: order.checkout_url}, 200, cors);

  const resultPage = new URL("cart/", site);
  resultPage.searchParams.set("order", id);
  const cancel = new URL(resultPage);
  cancel.searchParams.set("cancelled", "1");
  const form = new URLSearchParams({
    mode: "payment", locale: "ja", success_url: resultPage.href, cancel_url: cancel.href,
    integration_identifier: "saw_checkout_mqxfzplr",
    client_reference_id: id, "metadata[shop]": "saw", "metadata[order_id]": id,
    "shipping_address_collection[allowed_countries][0]": "JP",
    "shipping_options[0][shipping_rate_data][type]": "fixed_amount",
    "shipping_options[0][shipping_rate_data][display_name]": "国内送料",
    "shipping_options[0][shipping_rate_data][fixed_amount][currency]": "jpy",
    "shipping_options[0][shipping_rate_data][fixed_amount][amount]": String(SHIPPING),
  });
  if (TAX_INCLUDED === true) form.set("shipping_options[0][shipping_rate_data][tax_behavior]", "inclusive");
  JSON.parse(cart).forEach(([sku, quantity], i) => {
    const line = `line_items[${i}]`;
    form.set(`${line}[quantity]`, quantity);
    form.set(`${line}[price_data][currency]`, "jpy");
    form.set(`${line}[price_data][unit_amount]`, PRICES[sku]);
    form.set(`${line}[price_data][product_data][name]`, "saw " + NAMES[sku]);
    if (TAX_INCLUDED === true) form.set(`${line}[price_data][tax_behavior]`, "inclusive");
  });

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "content-type": "application/x-www-form-urlencoded",
      "idempotency-key": `saw-checkout-${id}`,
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

async function validStripeSignature(body, header, secret) {
  const fields = header.split(",").map(field => field.trim().split("="));
  const time = fields.find(([name]) => name === "t")?.[1];
  if (!/^\d+$/.test(time) || Math.abs(Date.now() / 1000 - Number(time)) > 300) return false;
  const encoder = new TextEncoder();
  const prefix = encoder.encode(time + ".");
  const signed = new Uint8Array(prefix.length + body.byteLength);
  signed.set(prefix);
  signed.set(body, prefix.length);
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["verify"]);
  for (const [version, value] of fields) {
    if (version !== "v1" || !/^[0-9a-f]{64}$/.test(value)) continue;
    const bytes = Uint8Array.from(value.match(/../g), byte => parseInt(byte, 16));
    if (await crypto.subtle.verify("HMAC", key, bytes, signed)) return true;
  }
  return false;
}

async function stripeWebhook(req, env, live) {
  const signature = req.headers.get("stripe-signature");
  if (!signature || signature.length > 4096) return json({error: "invalid_signature"}, 400);
  const bytes = await readBoundedBody(req, WEBHOOK_BODY_MAX);
  if (bytes === null) return json({error: "payload_too_large"}, 413);
  if (!await validStripeSignature(bytes, signature, env.STRIPE_WEBHOOK_SECRET)) {
    return json({error: "invalid_signature"}, 400);
  }
  let event;
  try {
    event = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
  } catch {
    return json({error: "invalid_request"}, 400);
  }
  if (!event || typeof event !== "object" || Array.isArray(event)) return json({error: "invalid_request"}, 400);
  const session = event.data?.object;
  const shop = session?.metadata?.shop;
  if (event.livemode !== live || (shop !== "saw" && shop !== MUSIC_SHOP)) return json({received: true});
  const id = session.metadata.order_id;
  if (!UUID.test(id) || session.client_reference_id !== id || session.mode !== "payment") return json({received: true});
  let status;
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      status = session.payment_status === "paid" ? "paid" : "pending";
      break;
    case "checkout.session.async_payment_failed": status = "failed"; break;
    case "checkout.session.expired": status = "expired"; break;
    default: return json({received: true});
  }
  const order = await readOrder(env.ORDERS, id);
  if (!order?.stripe_session || order.stripe_session !== session.id) return json({error: "order_unavailable"}, 503);
  if (order.shop !== shop) return json({received: true});

  // Atomic and safe to replay. Unpaid/delayed/older events cannot overwrite payment.
  const now = Math.floor(Date.now() / 1000);
  const update = env.ORDERS.prepare(`
    UPDATE orders SET status = ?, updated_at = ?
    WHERE id = ? AND stripe_session = ? AND status != ?
      AND (status = 'pending' OR (? = 'paid' AND status IN ('failed', 'expired')))
  `).bind(status, now, id, session.id, status, status);
  if (status === "paid") {
    const enqueue = env.ORDERS.prepare(`
      INSERT OR IGNORE INTO order_emails (order_id, livemode, next_attempt_at) VALUES (?, ?, ?)
    `).bind(id, Number(live), now);
    await env.ORDERS.batch([update, enqueue]);
  } else {
    await update.run();
  }
  return json({received: true});
}

export default {
  async scheduled(_controller, env) {
    await sendDueOrderEmails(env, API_VERSION, MUSIC);
  },

  async fetch(req, env) {
    const live = env.CHECKOUT_MODE === "live";
    if (!env.ORDERS || !/^whsec_\S+$/.test(env.STRIPE_WEBHOOK_SECRET || "") ||
        !(live ? /^(?:rk|sk)_live_\S+$/ : /^(?:rk|sk|rkcs)_test_\S+$/).test(env.STRIPE_SECRET_KEY || "") ||
        (live && TAX_INCLUDED !== true)) return json({error: "checkout_unavailable"}, 503);

    let site;
    try { site = new URL(env.SITE_URL); } catch { return json({error: "checkout_unavailable"}, 503); }
    if (site.protocol !== "https:" || site.pathname !== "/saw/" || site.search || site.hash || site.username || site.password) {
      return json({error: "checkout_unavailable"}, 503);
    }

    const url = new URL(req.url);
    // メールのリンクから開くので、Origin の確認より前（署名つきのトークンで確かめる）。
    if (url.pathname === "/download") {
      if (req.method !== "GET" && req.method !== "HEAD") return json({error: "method_not_allowed"}, 405);
      try { return await download(req, env, MUSIC); }
      catch { return json({error: "download_unavailable"}, 503); }
    }
    if (url.pathname === "/webhook") {
      if (req.method !== "POST") return json({error: "method_not_allowed"}, 405);
      try { return await stripeWebhook(req, env, live); }
      catch { return json({error: "webhook_unavailable"}, 503); }
    }
    const cors = {"access-control-allow-origin": site.origin, "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,POST,OPTIONS", vary: "Origin"};
    if (req.headers.get("origin") !== site.origin) return json({error: "origin_not_allowed"}, 403);
    if (req.method === "OPTIONS") return new Response(null, {status: 204, headers: cors});
    try {
      if (req.method === "POST" && url.pathname === "/") return await createCheckout(req, env, site, cors);
      if (req.method === "POST" && url.pathname === "/music") {
        return await createMusicCheckout(req, env, site, cors, {MUSIC, API_VERSION, TAX_INCLUDED, live, readBoundedBody});
      }
      if (req.method === "GET" && url.pathname === "/music/status") return await musicStatus(url, env, cors, MUSIC);
      if (req.method === "GET" && url.pathname === "/status") {
        const id = url.searchParams.get("order");
        const order = UUID.test(id) ? await readOrder(env.ORDERS, id) : null;
        return order ? json({status: order.status}, 200, cors) : json({error: "not_found"}, 404, cors);
      }
      return json({error: "not_found"}, 404, cors);
    } catch { return json({error: "checkout_unavailable"}, 503, cors); }
  },
};
