// 自動生成（tools/build_saw.py）。編集は worker.template.js と saw/data/products.json で。
// saw — Stripe Checkout endpoint (Cloudflare Worker). 未公開・Sandbox 専用。
// 参考：オーナー提供の試作 saw-scent-site.zip の checkout/worker.js をもとに、価格を商品マスターから生成する形にした。
// Secrets/vars: STRIPE_SECRET_KEY（Sandbox の制限付きキーを推奨）、SITE_URL（商品サイトのベース URL）、SHIP_JP_RATE（Sandbox の送料 ID）
// 価格はサーバー側だけで持つ。ブラウザーは id と数量だけを送る。
const PRICES = {"yadom-13": 1200, "yadom-14": 1200, "yadom-15": 1200, "yadom-16": 1200, "yadom-17": 1200, "yadom-18": 1200, "perfume-01": 2480, "perfume-02": 2480, "perfume-03": 3980, "perfume-04": 2480};
const NAMES = {"yadom-13": "YADOM PREMIUM 13 SLEEP", "yadom-14": "YADOM PREMIUM 14 FOCUS", "yadom-15": "YADOM PREMIUM 15 GROUND", "yadom-16": "YADOM PREMIUM 16 ELEGANCE", "yadom-17": "YADOM PREMIUM 17 ENERGIZE", "yadom-18": "YADOM PREMIUM 18 APPETITE", "perfume-01": "PERFUME 01 NIGHT", "perfume-02": "PERFUME 02 MORNING", "perfume-03": "PERFUME 03 PERFUME", "perfume-04": "PERFUME 04 DEEP FOREST"};

export default {
  async fetch(req, env) {
    let site;
    try { site = new URL(env.SITE_URL); } catch { return json({error: 'sandbox unavailable'}, 503); }
    if (site.protocol !== 'https:' || !/^[rs]k_test_/.test(env.STRIPE_SECRET_KEY || '') ||
        !/^shr_/.test(env.SHIP_JP_RATE || '')) return json({error: 'sandbox unavailable'}, 503);
    const cors = {'access-control-allow-origin': site.origin, 'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST, OPTIONS', 'vary': 'Origin'};
    const origin = req.headers.get('origin');
    if (origin && origin !== site.origin) return json({error: 'origin not allowed'}, 403, cors);
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
    if (req.method !== 'POST') return new Response('POST only', {status: 405, headers: cors});
    let body; try { body = await req.json(); } catch { return json({error: 'bad json'}, 400, cors); }
    const items = body?.items;
    if (!Array.isArray(items) || !items.length || items.length > Object.keys(PRICES).length ||
        items.some(item => typeof item?.id !== 'string' || !Object.hasOwn(PRICES, item.id) ||
          !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 20) ||
        new Set(items.map(item => item.id)).size !== items.length) {
      return json({error: 'invalid cart'}, 400, cors);
    }
    const cart = new URL(site.pathname.replace(/\/?$/, '/') + 'cart/', site.origin);
    const f = new URLSearchParams();
    f.set('mode', 'payment');
    f.set('locale', 'ja');
    f.set('success_url', `${cart.href}?paid=1`);
    f.set('cancel_url', cart.href);
    items.forEach((it, n) => {
      f.set(`line_items[${n}][quantity]`, it.qty);
      f.set(`line_items[${n}][price_data][currency]`, 'jpy');
      f.set(`line_items[${n}][price_data][unit_amount]`, PRICES[it.id]); // 検証用の単価・円
      f.set(`line_items[${n}][price_data][product_data][name]`, 'saw ' + NAMES[it.id]);
    });
    f.set('shipping_address_collection[allowed_countries][0]', 'JP');
    f.set('shipping_options[0][shipping_rate]', env.SHIP_JP_RATE);
    f.set('phone_number_collection[enabled]', 'true');
    try {
      const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {method: 'POST',
        headers: {authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded'}, body: f});
      const s = await r.json();
      if (r.ok && typeof s.url === 'string') return json({url: s.url}, 200, cors);
    } catch {
      return json({error: 'checkout unavailable'}, 502, cors);
    }
    return json({error: 'checkout unavailable'}, 502, cors);
  }
};
const json = (o, st, h) => new Response(JSON.stringify(o), {status: st, headers: {...h, 'content-type': 'application/json'}});
