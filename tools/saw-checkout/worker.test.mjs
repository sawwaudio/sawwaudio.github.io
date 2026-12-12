import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('./worker.js', import.meta.url), 'utf8');
const {default: worker} = await import('data:text/javascript,' + encodeURIComponent(source));
const site = new URL('https://saw.example.test/saw/');
const sandbox = {
  SITE_URL: site.href,
  STRIPE_SECRET_KEY: ['rk', 'test', 'mock'].join('_'),
  SHIP_JP_RATE: 'shr_mock',
};

function post(body, origin = site.origin) {
  return new Request('https://checkout.example.test/', {
    method: 'POST',
    headers: {origin, 'content-type': 'application/json'},
    body: JSON.stringify(body),
  });
}

test('uses the catalog amounts and the configured preview base for Japan-only test checkout', async t => {
  const stripe = t.mock.method(globalThis, 'fetch', async (url, req) => {
    assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions');
    assert.equal(req.body.get('mode'), 'payment');
    assert.equal(req.body.get('line_items[0][price_data][unit_amount]'), '3980');
    assert.equal(req.body.get('line_items[1][price_data][unit_amount]'), '1200');
    assert.equal(req.body.get('line_items[0][price_data][currency]'), 'jpy');
    assert.equal(req.body.get('line_items[0][quantity]'), '2');
    assert.equal(req.body.get('shipping_address_collection[allowed_countries][0]'), 'JP');
    assert.equal(req.body.has('shipping_address_collection[allowed_countries][1]'), false);
    assert.equal(req.body.get('success_url'), site.href + 'cart/?paid=1');
    assert.equal(req.body.get('cancel_url'), site.href + 'cart/');
    return Response.json({url: 'https://checkout.stripe.com/mock'});
  });
  const response = await worker.fetch(post({items: [
    {id: 'perfume-03', qty: 2, price: 1}, {id: 'yadom-13', qty: 1},
  ]}), sandbox);
  assert.equal(stripe.mock.callCount(), 1);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), site.origin);
  assert.deepEqual(await response.json(), {url: 'https://checkout.stripe.com/mock'});
});

test('rejects invalid or partial carts, other origins and live credentials before contacting Stripe', async t => {
  const stripe = t.mock.method(globalThis, 'fetch', () => assert.fail('unexpected Stripe request'));
  const item = {id: 'perfume-03', qty: 1};
  for (const items of [null, [], {}, [null], [item, item], [item, {id: 'yadom-01', qty: 1}],
    [{id: 'perfume-03', qty: 21}], [{id: 'perfume-03', qty: 1.5}]]) {
    assert.equal((await worker.fetch(post({items}), sandbox)).status, 400);
  }
  assert.equal((await worker.fetch(post({items: [item]}, 'https://other.example.test'), sandbox)).status, 403);
  const live = {...sandbox, STRIPE_SECRET_KEY: ['sk', 'live', 'mock'].join('_')};
  assert.equal((await worker.fetch(post({items: [item]}), live)).status, 503);
  assert.equal(stripe.mock.callCount(), 0);
});

test('returns a generic error when the upstream checkout service fails', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({error: {message: 'private diagnostic'}}, {status: 429}));
  const response = await worker.fetch(post({items: [{id: 'yadom-13', qty: 1}]}), sandbox);
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), {error: 'checkout unavailable'});
});
