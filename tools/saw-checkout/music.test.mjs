// saww の曲の販売：購入 → Webhook → 購入完了画面のダウンロード → 自動メール → R2 からのダウンロード
import assert from "node:assert/strict";
import {createHmac, randomUUID} from "node:crypto";
import {readFileSync, readdirSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {test} from "node:test";
import worker from "./worker.js";

const origin = "https://sawwaudio.github.io";
const workerUrl = "https://checkout.example.test";
const signingSecret = ["whsec", "fixture"].join("_");
const apiKey = ["rkcs", "test", "fixture"].join("_");
const checkoutUrl = "https://checkout.stripe.com/c/pay/musicfixture";
const downloadSecret = "d".repeat(40);

function d1(sqlite) {
  return {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return {bind: (...values) => ({
        first: async () => statement.get(...values),
        all: async () => ({results: statement.all(...values)}),
        run: () => statement.run(...values),
      })};
    },
    async batch(statements) {
      sqlite.exec("BEGIN");
      try { const r = statements.map(s => s.run()); sqlite.exec("COMMIT"); return r; }
      catch (error) { sqlite.exec("ROLLBACK"); throw error; }
    },
  };
}

function r2(files) {
  return {
    async head(key) { return files[key] ? {size: files[key].length, httpEtag: '"etag"'} : null; },
    async get(key, {range} = {}) {
      const bytes = files[key];
      if (!bytes) return null;
      const part = range ? bytes.slice(range.offset, range.offset + range.length) : bytes;
      return {body: new Blob([part]).stream()};
    },
  };
}

function sandbox(t, {amount = 1000, item = "album"} = {}) {
  const sqlite = new DatabaseSync(":memory:");
  for (const name of readdirSync(new URL("./migrations/", import.meta.url)).filter(n => n.endsWith(".sql")).sort()) {
    sqlite.exec(readFileSync(new URL("./migrations/" + name, import.meta.url), "utf8"));
  }
  t.after(() => sqlite.close());
  const files = {
    "sae-20261218/album-wav.zip": new TextEncoder().encode("WAV-ZIP-BYTES-0123456789"),
    "sae-20261218/album-aiff.zip": new TextEncoder().encode("AIFF-ZIP-BYTES"),
    "sae-20261218/wav/07.wav": new TextEncoder().encode("RIFF-LEEWARD"),
  };
  const env = {ORDERS: d1(sqlite), STRIPE_WEBHOOK_SECRET: signingSecret, STRIPE_SECRET_KEY: apiKey, SITE_URL: origin + "/saw/",
    MUSIC: r2(files), DOWNLOAD_SECRET: downloadSecret, DOWNLOAD_URL: workerUrl + "/",
    RESEND_API_KEY: "fixture", ORDER_MAIL_FROM: "saw <orders@example.com>", ORDER_MAIL_TEST_TO: "owner@example.com"};
  const id = randomUUID();
  const sessionId = "cs_test_music";
  const calls = [], emails = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === "https://api.resend.com/emails") {
      emails.push({key: options.headers["idempotency-key"], data: JSON.parse(options.body)});
      return Response.json({id: "email_fixture"});
    }
    if (url.endsWith("/line_items?limit=100")) {
      return Response.json({data: [{description: "SAE 2026.12.18", quantity: 1, amount_total: amount, currency: "usd"}], has_more: false});
    }
    if (url.includes("?expand")) {
      return Response.json({id: sessionId, livemode: false, client_reference_id: id, metadata: {shop: "saww-music"},
        payment_status: "paid", currency: "usd", amount_total: amount, customer_details: {email: "buyer@example.com"},
        payment_intent: {latest_charge: {receipt_url: "https://pay.stripe.com/receipts/music"}}});
    }
    calls.push({url, ...options});
    return Response.json({id: sessionId, url: checkoutUrl, expires_at: Math.floor(Date.now() / 1000) + 16000});
  });
  const buy = (body, overrides = {}) => worker.fetch(new Request(workerUrl + "/music", {
    method: "POST", body: JSON.stringify(body), headers: {origin, "content-type": "application/json"},
  }), {...env, ...overrides});
  const status = async () => (await worker.fetch(new Request(workerUrl + "/music/status?order=" + id, {headers: {origin}}), env)).json();
  const send = (type, paymentStatus, shop = "saww-music") => {
    const body = JSON.stringify({livemode: false, type, data: {object: {
      id: sessionId, mode: "payment", client_reference_id: id, payment_status: paymentStatus, metadata: {shop, order_id: id},
    }}});
    const time = Math.floor(Date.now() / 1000);
    const signature = createHmac("sha256", signingSecret).update(time + ".").update(body).digest("hex");
    return worker.fetch(new Request(workerUrl + "/webhook", {method: "POST", body,
      headers: {"stripe-signature": `t=${time},v1=${signature}`}}), env);
  };
  const get = (url, headers = {}) => worker.fetch(new Request(url, {headers}), env);
  return {id, sqlite, env, calls, emails, buy, status, send, get, item};
}

test("曲：サーバーが決めた US$ の金額で Stripe Checkout を作り、配送は聞かない", async t => {
  const {id, calls, buy, sqlite, env} = sandbox(t);
  assert.equal((await buy({id, release: "sae-20261218", item: "16"})).status, 400);
  assert.equal((await buy({id, release: "other", item: "album"})).status, 400);
  assert.equal((await buy({id: "nope", release: "sae-20261218", item: "album"})).status, 400);
  assert.equal((await buy({id, release: "sae-20261218", item: "album"}, {DOWNLOAD_SECRET: "short"})).status, 503);
  assert.equal(calls.length, 0);

  const first = await buy({id, release: "sae-20261218", item: "album"});
  assert.equal(first.status, 200);
  assert.equal((await first.json()).url, checkoutUrl);
  const body = calls[0].body;
  assert.equal(calls[0].headers["idempotency-key"], "saww-music-checkout-" + id);
  assert.equal(body.get("line_items[0][price_data][currency]"), "usd");
  assert.equal(body.get("line_items[0][price_data][unit_amount]"), "1000");
  assert.equal(body.get("metadata[shop]"), "saww-music");
  assert.equal(body.get("success_url"), origin + "/saww/sae-20261218/store/?order=" + id);
  assert.equal(body.get("shipping_address_collection[allowed_countries][0]"), null);
  assert.equal(body.get("shipping_options[0][shipping_rate_data][type]"), null);
  assert.match(body.get("custom_text[submit][message]"), /返品・キャンセル・返金はできません/);
  assert.equal(body.get("line_items[0][price_data][tax_behavior]"), "inclusive");
  assert.equal(sqlite.prepare("SELECT shop FROM orders WHERE id = ?").get(id).shop, "saww-music");

  // 同じ注文番号はもう一度押しても同じ決済画面。中身を変えると断る。
  assert.equal((await buy({id, release: "sae-20261218", item: "album"})).status, 200);
  assert.equal(calls.length, 1);
  assert.equal((await buy({id, release: "sae-20261218", item: "07"})).status, 409);
  // saw の商品カートは、曲の注文番号を使えない。
  const sawCart = await worker.fetch(new Request(workerUrl, {method: "POST", headers: {origin, "content-type": "application/json"},
    body: JSON.stringify({id, items: [{id: "perfume-03", qty: 1}]})}), env);
  assert.equal(sawCart.status, 409);
});

test("曲：本番では album.json の sale.enabled が true で、音源が全形式そろっている作品だけ売る", async t => {
  const liveEnv = {CHECKOUT_MODE: "live", STRIPE_SECRET_KEY: ["rk", "live", "fixture"].join("_")};
  const sale = JSON.parse(readFileSync(new URL("../../saww/sae-20261218/album.json", import.meta.url), "utf8")).sale;
  const {buy} = sandbox(t);
  const live = await buy({id: randomUUID(), release: "sae-20261218", item: "album"}, liveEnv);
  if (!sale.enabled) {
    assert.equal(live.status, 409);
    assert.equal((await live.json()).error, "not_on_sale");
    return;
  }
  assert.equal(live.status, 200);
  // 07 は AIFF が置かれていないので、決済を開かない。
  const missing = await buy({id: randomUUID(), release: "sae-20261218", item: "07"}, liveEnv);
  assert.equal(missing.status, 503);
  assert.equal((await missing.json()).error, "not_ready");
});

test("曲：支払い後、購入完了画面とメールに同じダウンロードのリンク。期限・回数の制限なしで R2 から返す", async t => {
  const {id, sqlite, env, emails, buy, status, send, get} = sandbox(t);
  await buy({id, release: "sae-20261218", item: "album"});
  assert.deepEqual(await status(), {status: "pending"});
  // 別の店の印がついたイベントでは、曲の注文を動かさない
  await send("checkout.session.completed", "paid", "saw");
  assert.deepEqual(await status(), {status: "pending"});

  assert.equal((await send("checkout.session.completed", "paid")).status, 200);
  const paid = await status();
  assert.equal(paid.status, "paid");
  assert.equal(paid.downloads.links.length, 2);
  assert.deepEqual(paid.downloads.links.map(l => l.format), ["WAV", "AIFF"]);
  assert.ok(paid.downloads.links.every(l => l.url.startsWith(workerUrl + "/download?t=")));

  // 自動メール（cron）
  await worker.scheduled({}, env);
  assert.equal(emails.length, 1);
  assert.equal(emails[0].key, "saww-music-download/" + id);
  assert.deepEqual(emails[0].data.to, ["owner@example.com"]);  // 検証モードはテスト用の宛先へ
  assert.match(emails[0].data.subject, /^【テスト・saww】SAE 2026\.12\.18 のダウンロード/);
  assert.match(emails[0].data.text, /US\$10/);
  assert.match(emails[0].data.text, /税込/);
  assert.match(emails[0].data.text, /返品・キャンセル・返金はできません/);
  assert.match(emails[0].data.text, /期限・回数の制限はありません/);
  for (const link of paid.downloads.links) assert.ok(emails[0].data.text.includes(link.url));
  assert.equal(sqlite.prepare("SELECT state FROM order_emails WHERE order_id = ?").get(id).state, "sent");
  await worker.scheduled({}, env);
  assert.equal(emails.length, 1);

  // ダウンロード
  const wav = paid.downloads.links[0].url;
  const response = await get(wav);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "WAV-ZIP-BYTES-0123456789");
  assert.match(response.headers.get("content-disposition"), /attachment/);
  assert.match(response.headers.get("content-disposition"), /SAE%202026\.12\.18%20\(WAV\)\.zip/);
  assert.equal(response.headers.get("content-type"), "application/zip");
  // 途中からの再開（Range）は数えない
  const resume = await get(wav, {range: "bytes=4-"});
  assert.equal(resume.status, 206);
  assert.equal(await resume.text(), "ZIP-BYTES-0123456789");
  assert.equal(sqlite.prepare("SELECT count FROM downloads WHERE order_id = ? AND format = 'wav'").get(id).count, 1);
  // 回数の制限なし（記録だけ）
  for (let i = 1; i < 25; i++) assert.equal((await get(wav)).status, 200);
  assert.equal(sqlite.prepare("SELECT count FROM downloads WHERE order_id = ? AND format = 'wav'").get(id).count, 25);
  assert.equal((await get(paid.downloads.links[1].url)).status, 200);

  // 期限なし：1年たっても同じリンクで保存できる
  sqlite.prepare("UPDATE orders SET created_at = ?, updated_at = ? WHERE id = ?").run(1, 2, id);
  assert.deepEqual((await status()).downloads.links.map(l => l.url), paid.downloads.links.map(l => l.url));
  assert.equal((await get(wav)).status, 200);

  // 改ざん・支払いのない注文
  const tampered = wav.replace(/t=([\w-]+)\./, (_, body) => `t=${body}A.`);
  assert.equal((await get(tampered)).status, 404);
  sqlite.prepare("UPDATE orders SET status = 'failed' WHERE id = ?").run(id);
  assert.equal((await get(wav)).status, 404);
});

test("曲：1曲の購入は US$1、その曲の WAV と AIFF。音源がまだ置かれていなければ準備中", async t => {
  const {id, calls, buy, send, status, get} = sandbox(t, {amount: 100, item: "07"});
  await buy({id, release: "sae-20261218", item: "07"});
  assert.equal(calls[0].body.get("line_items[0][price_data][unit_amount]"), "100");
  assert.match(calls[0].body.get("line_items[0][price_data][product_data][name]"), /07 Tidal Semaphore/);
  await send("checkout.session.completed", "paid");
  const {downloads} = await status();
  assert.deepEqual(downloads.links.map(l => l.file), ["07 Tidal Semaphore.wav", "07 Tidal Semaphore.aiff"]);
  const wav = await get(downloads.links[0].url);
  assert.equal(wav.status, 200);
  assert.equal(wav.headers.get("content-type"), "audio/wav");
  assert.equal((await get(downloads.links[1].url)).status, 503);  // AIFF は R2 にまだない
});
