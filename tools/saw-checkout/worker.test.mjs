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

const checkoutUrl = "https://checkout.stripe.com/c/pay/testfixture";

function sandbox(t, {qty=1, mailFailure=false} = {}) {
  const sqlite = new DatabaseSync(":memory:");
  for (const name of readdirSync(new URL("./migrations/", import.meta.url)).filter(name => name.endsWith(".sql")).sort()) {
    sqlite.exec(readFileSync(new URL("./migrations/" + name, import.meta.url), "utf8"));
  }
  t.after(() => sqlite.close());
  const DB = {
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
      try {
        const result = statements.map(statement => statement.run());
        sqlite.exec("COMMIT");
        return result;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
  const env = {ORDERS:DB, STRIPE_WEBHOOK_SECRET:signingSecret, STRIPE_SECRET_KEY:apiKey, SITE_URL:origin+"/saw/"};
  const id = randomUUID();
  const sessionId = "cs_test_fixture";
  const calls = [];
  const emails = [];
  const subtotal = 3980 + 1200*qty;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === "https://api.resend.com/emails") {
      emails.push({key: options.headers["idempotency-key"], data:JSON.parse(options.body)});
      return mailFailure ? Response.json({}, {status:503}) : Response.json({id:"email_fixture"});
    }
    if (url.endsWith("/line_items?limit=100")) return Response.json({data:[
      {description:"Perfume 03",quantity:1,amount_total:3980,currency:"jpy"},
      {description:"Yadom 13",quantity:qty,amount_total:1200*qty,currency:"jpy"},
    ],has_more:false});
    if (url.includes("?expand")) return Response.json({
      id:sessionId,livemode:false,client_reference_id:id,metadata:{shop:"saw"},
      payment_status:"paid",currency:"jpy",amount_subtotal:subtotal,amount_total:subtotal+500,
      total_details:{amount_shipping:500},customer_details:{email:"buyer@example.com"},
      payment_intent:{latest_charge:{receipt_url:"https://pay.stripe.com/receipts/test-fixture"}},
    });
    calls.push({url, ...options});
    return Response.json({id:sessionId,url:checkoutUrl,expires_at:Math.floor(Date.now()/1000)+16000});
  });
  const start = (items, source=origin, overrides={}) => worker.fetch(new Request(workerUrl, {
    method:"POST", body:JSON.stringify({id,items}),headers:{origin:source,"content-type":"application/json"},
  }), {...env,...overrides});
  const status = async () => (await (await worker.fetch(new Request(workerUrl+"/status?order="+id,{headers:{origin}}),env)).json()).status;
  const signedRequest = (body, {secret=signingSecret, secondsAgo=0}={}) => {
    const time = Math.floor(Date.now()/1000)-secondsAgo;
    const signature = createHmac("sha256",secret).update(time+".").update(body).digest("hex");
    return new Request(workerUrl+"/webhook",{method:"POST",body,headers:{"stripe-signature":`t=${time},v1=${signature}`}});
  };
  const send = (type, paymentStatus, {secret=signingSecret, secondsAgo=0, live=false}={}) => {
    const body = JSON.stringify({livemode:live,type,data:{object:{
      id:sessionId, mode:"payment", client_reference_id:id, payment_status:paymentStatus, metadata:{shop:"saw",order_id:id},
    }}});
    return worker.fetch(signedRequest(body,{secret,secondsAgo}),env);
  };

  const cart = [{id:"yadom-13",qty,price:1},{id:"perfume-03",qty:1}];
  const mailEnv = {...env, RESEND_API_KEY:"fixture", ORDER_MAIL_FROM:"saw <orders@example.com>"};
  return {id, sqlite, env, cart, mailEnv, start, send, status, signedRequest, calls, emails,
    restoreMail: () => {mailFailure = false;}};
}

test("Checkout persists server-priced carts and records signed Stripe events idempotently", async t => {
  const {id, sqlite, env, cart, mailEnv, start, send, status, signedRequest, calls, emails, restoreMail} =
    sandbox(t, {qty:2, mailFailure:true});
  const streamedCart = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(12 * 1024));
      controller.enqueue(new Uint8Array(5 * 1024));
      controller.close();
    },
  });
  const largeCart = await worker.fetch(new Request(workerUrl,{
    method:"POST",body:streamedCart,duplex:"half",headers:{origin,"content-type":"application/json"},
  }),env);
  assert.equal(largeCart.status,413);
  assert.equal(largeCart.headers.get("access-control-allow-origin"),origin);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM orders").get().n,0);
  assert.equal((await worker.fetch(signedRequest(new Uint8Array(256 * 1024 + 1)),env)).status,413);
  assert.equal((await worker.fetch(signedRequest("{"),env)).status,400);
  assert.equal((await worker.fetch(signedRequest("null"),env)).status,400);
  const eventWithUnicode = JSON.stringify({livemode:false,type:"other",description:"香り"});
  assert.equal((await worker.fetch(signedRequest(eventWithUnicode),env)).status,200);
  assert.equal((await start(cart,"https://example.test")).status,403);
  assert.equal((await start(cart,origin,{CHECKOUT_MODE:"live"})).status,503);
  assert.equal((await start([{id:"old",qty:1}])).status,400);
  assert.equal((await start([{id:["yadom-13"],qty:1}])).status,400);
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
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM order_emails").get().n,0);
  await send("checkout.session.async_payment_failed","unpaid");
  assert.equal(await status(),"failed");
  await send("checkout.session.async_payment_succeeded","paid");
  await send("checkout.session.async_payment_succeeded","paid");
  await send("checkout.session.expired","unpaid");
  assert.equal(await status(),"paid");
  assert.equal((await start(cart)).status,409);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM order_emails").get().n,1);

  await worker.scheduled({},mailEnv);
  assert.equal(emails.length,0,"Sandbox must have a dedicated test recipient");
  mailEnv.ORDER_MAIL_TEST_TO = "test@example.com";
  await Promise.all([worker.scheduled({},mailEnv),worker.scheduled({},mailEnv)]);
  assert.equal(emails.length,1);
  assert.equal(sqlite.prepare("SELECT state FROM order_emails").get().state,"pending");
  assert.deepEqual(emails[0].data.to,["test@example.com"]);
  assert.match(emails[0].data.text,/Perfume 03 × 1/);
  assert.match(emails[0].data.text,/¥6,880/);
  assert.match(emails[0].data.text,/https:\/\/pay\.stripe\.com\/receipts\/test-fixture/);
  restoreMail();
  sqlite.exec("UPDATE order_emails SET next_attempt_at = 0");
  await worker.scheduled({},mailEnv);
  assert.equal(emails.length,2);
  assert.equal(emails[0].key,emails[1].key);
  assert.equal(sqlite.prepare("SELECT state FROM order_emails").get().state,"sent");
  await send("checkout.session.completed","paid");
  await worker.scheduled({},mailEnv);
  assert.equal(emails.length,2);
});

test("one Yadom 13 and one Perfume 03 cost ¥5,680 with domestic shipping once", async t => {
  const {id,sqlite,cart,mailEnv,start,send,status,calls,emails} = sandbox(t);
  assert.equal((await start(cart)).status,200);
  const {body} = calls[0];
  const fields = Array.from(body.keys());
  assert.deepEqual(fields.filter(k=>k.endsWith("[fixed_amount][amount]")),
                   ["shipping_options[0][shipping_rate_data][fixed_amount][amount]"]);
  assert.deepEqual(fields.filter(k=>k.includes("[allowed_countries]")).map(k=>body.get(k)),["JP"]);
  const subtotal = [0,1].reduce((sum,i)=>sum +
    Number(body.get(`line_items[${i}][price_data][unit_amount]`))*Number(body.get(`line_items[${i}][quantity]`)),0);
  assert.equal(subtotal,5180);
  assert.equal(subtotal+Number(body.get("shipping_options[0][shipping_rate_data][fixed_amount][amount]")),5680);
  mailEnv.ORDER_MAIL_TEST_TO = "test@example.com";
  for (let i=0; i<2; i++) {
    assert.equal((await send("checkout.session.completed","paid")).status,200);
    await worker.scheduled({},mailEnv);
  }
  assert.equal(await status(),"paid");
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM orders").get().n,1);
  assert.equal(sqlite.prepare("SELECT state FROM order_emails WHERE order_id=?").get(id).state,"sent");
  assert.equal(emails.length,1);
  assert.deepEqual(emails[0].data.to,["test@example.com"]);
  assert.ok(emails[0].data.text.includes(id));
  assert.match(emails[0].data.text,/商品小計：¥5,180\n送料：¥500\nお支払い合計：¥5,680/);
});

for (const [type,expected] of [["async_payment_failed","failed"],["expired","expired"]]) {
  test(`${type} cannot enqueue a confirmation, even on replay`,async t=>{
    const {sqlite,cart,mailEnv,start,send,status,emails} = sandbox(t);
    assert.equal((await start(cart)).status,200);
    for (let i=0;i<2;i++) assert.equal((await send("checkout.session."+type,"unpaid")).status,200);
    assert.equal(await status(),expected);
    assert.equal((await start(cart)).status,409);
    mailEnv.ORDER_MAIL_TEST_TO = "test@example.com";
    await worker.scheduled({},mailEnv);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM order_emails").get().n,0);
    assert.equal(emails.length,0);
  });
}
