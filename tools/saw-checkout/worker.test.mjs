import assert from "node:assert/strict";
import {createHmac, randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {test} from "node:test";
import worker from "./worker.js";

const origin = "https://sawwaudio.github.io";
const workerUrl = "https://checkout.example.test";
const signingSecret = ["whsec", "fixture"].join("_");
const apiKey = ["rkcs", "test", "fixture"].join("_");

test("Checkout persists server-priced carts and records signed Stripe events idempotently", async t => {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("./migrations/0001_orders.sql", import.meta.url), "utf8"));
  t.after(() => sqlite.close());
  const DB = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return {bind: (...values) => ({
        first: async () => statement.get(...values),
        run: async () => statement.run(...values),
      })};
    },
  };
  const env = {ORDERS:DB, STRIPE_WEBHOOK_SECRET:signingSecret, STRIPE_SECRET_KEY:apiKey, SITE_URL:origin+"/saw/"};
  const id = randomUUID();
  const checkoutUrl = "https://checkout.stripe.com/c/pay/testfixture";
  const sessionId = "cs_test_fixture";
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({url, ...options});
    return Response.json({id:sessionId,url:checkoutUrl,expires_at:Math.floor(Date.now()/1000)+16000});
  });
  const start = (items, source=origin, overrides={}) => worker.fetch(new Request(workerUrl, {
    method:"POST", body:JSON.stringify({id,items}),headers:{origin:source,"content-type":"application/json"},
  }), {...env,...overrides});
  const status = async () => (await (await worker.fetch(new Request(workerUrl+"/status?order="+id,{headers:{origin}}),env)).json()).status;
  const send = (type, paymentStatus, {secret=signingSecret, secondsAgo=0, live=false}={}) => {
    const body = JSON.stringify({livemode:live,type,data:{object:{
      id:sessionId, mode:"payment", client_reference_id:id, payment_status:paymentStatus, metadata:{shop:"saw",order_id:id},
    }}});
    const time = Math.floor(Date.now()/1000)-secondsAgo;
    const signature = createHmac("sha256",secret).update(time+"."+body).digest("hex");
    return worker.fetch(new Request(workerUrl+"/webhook",{method:"POST",body,headers:{"stripe-signature":`t=${time},v1=${signature}`}}),env);
  };

  const cart = [{id:"yadom-13",qty:2,price:1},{id:"perfume-03",qty:1}];
  assert.equal((await start(cart,"https://example.test")).status,403);
  assert.equal((await start(cart,origin,{CHECKOUT_MODE:"live"})).status,503);
  assert.equal((await start([{id:"old",qty:1}])).status,400);
  assert.equal((await start([{id:"yadom-13",qty:21}])).status,400);
  assert.equal((await start([...cart,cart[0]])).status,400);
  assert.equal((await start(null)).status,400);
  assert.equal(calls.length,0);
  const first = await start(cart);
  assert.equal(first.status,200);
  assert.equal((await first.json()).url,checkoutUrl);
  assert.equal(calls[0].url,"https://api.stripe.com/v1/checkout/sessions");
  assert.equal(calls[0].headers["idempotency-key"],"saw-checkout-"+id);
  const {body} = calls[0];
  assert.equal(body.get("line_items[0][price_data][unit_amount]"),"3980");
  assert.equal(body.get("line_items[1][price_data][unit_amount]"),"1200");
  assert.equal(body.get("shipping_options[0][shipping_rate_data][fixed_amount][amount]"),"500");
  assert.equal(body.get("shipping_address_collection[allowed_countries][0]"),"JP");
  assert.equal(body.get("success_url"),origin+"/saw/cart/?order="+id);
  assert.equal((await start(cart.toReversed())).status,200);
  assert.equal(calls.length,1);
  assert.equal((await start([cart[0]])).status,409);
  assert.equal(await status(),"pending");

  assert.equal((await send("checkout.session.completed","paid",{secret:"wrong"})).status,400);
  assert.equal((await send("checkout.session.completed","paid",{secondsAgo:400})).status,400);
  assert.equal((await send("checkout.session.completed","paid",{live:true})).status,200);
  assert.equal((await send("checkout.session.completed","unpaid")).status,200);
  assert.equal(await status(),"pending");
  await send("checkout.session.async_payment_failed","unpaid");
  assert.equal(await status(),"failed");
  await send("checkout.session.async_payment_succeeded","paid");
  await send("checkout.session.async_payment_succeeded","paid");
  await send("checkout.session.expired","unpaid");
  assert.equal(await status(),"paid");
  assert.equal((await start(cart)).status,409);
});
