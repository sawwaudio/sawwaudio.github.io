// saw — Stripe Checkout endpoint (Cloudflare Worker). 未公開・未設定。公開・本番キー設定はオーナーの承認後に行う。
// 参考：オーナー提供の試作 saw-scent-site.zip の checkout/worker.js をもとに、価格を商品マスターから生成する形にした。
// Secrets/vars: STRIPE_SECRET_KEY（まず sk_test_…）, SITE_URL（例 https://saw-saww-official.com）, SHIP_JP_RATE（Stripe の shipping rate id）
// 価格はサーバー側だけで持つ。ブラウザーは id と数量だけを送る。
const PRICES = /*PRICES*/;
const NAMES = /*NAMES*/;

export default {
  async fetch(req, env) {
    const cors = {'access-control-allow-origin': env.SITE_URL, 'access-control-allow-headers': 'content-type'};
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
    if (req.method !== 'POST') return new Response('POST only', {status: 405, headers: cors});
    let body; try { body = await req.json(); } catch { return json({error: 'bad json'}, 400, cors); }
    const items = (body.items || []).filter(i => PRICES[i.id] && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 20);
    if (!items.length) return json({error: 'empty cart'}, 400, cors);
    const f = new URLSearchParams();
    f.set('mode', 'payment');
    f.set('locale', 'ja');
    f.set('success_url', `${env.SITE_URL}/cart/?paid=1`);
    f.set('cancel_url', `${env.SITE_URL}/cart/`);
    items.forEach((it, n) => {
      f.set(`line_items[${n}][quantity]`, it.qty);
      f.set(`line_items[${n}][price_data][currency]`, 'jpy');
      f.set(`line_items[${n}][price_data][unit_amount]`, PRICES[it.id]); // 税込・円
      f.set(`line_items[${n}][price_data][product_data][name]`, 'saw ' + NAMES[it.id]);
    });
    f.set('shipping_address_collection[allowed_countries][0]', 'JP');
    f.set('shipping_options[0][shipping_rate]', env.SHIP_JP_RATE);
    f.set('phone_number_collection[enabled]', 'true');
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {method: 'POST',
      headers: {authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded'}, body: f});
    const s = await r.json();
    if (!r.ok) return json({error: s.error?.message || 'stripe error'}, 502, cors);
    return json({url: s.url}, 200, cors);
  }
};
const json = (o, st, h) => new Response(JSON.stringify(o), {status: st, headers: {...h, 'content-type': 'application/json'}});
