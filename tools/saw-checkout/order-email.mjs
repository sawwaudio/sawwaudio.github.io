const MAX_ATTEMPTS = 10;
// Resend guarantees idempotency for 24 hours. Keep attempts inside that window.
const RETRY_WINDOW = 23 * 3600;
const LEASE_SECONDS = 5 * 60;
const yen = amount => `¥${amount.toLocaleString("ja-JP")}`;
const epoch = () => Math.floor(Date.now() / 1000);

async function getStripe(path, env, apiVersion) {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: {authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "stripe-version": apiVersion},
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("stripe_read_failed");
  return response.json();
}

async function sendEmail(job, env, live, apiVersion) {
  const sessionPath = `checkout/sessions/${encodeURIComponent(job.stripe_session)}`;
  const [session, lines] = await Promise.all([
    getStripe(sessionPath + "?expand%5B%5D=payment_intent.latest_charge", env, apiVersion),
    getStripe(sessionPath + "/line_items?limit=100", env, apiVersion),
  ]);
  if (session.id !== job.stripe_session || session.livemode !== live || session.client_reference_id !== job.order_id ||
      session.metadata?.shop !== "saw" || session.payment_status !== "paid" || session.currency !== "jpy" ||
      !Number.isInteger(session.amount_subtotal) || !Number.isInteger(session.total_details?.amount_shipping) ||
      !Number.isInteger(session.amount_total) || lines.has_more || !lines.data?.length) {
    throw new Error("payment_not_ready");
  }

  const receipt = new URL(session.payment_intent?.latest_charge?.receipt_url);
  if (receipt.origin !== "https://pay.stripe.com" || receipt.username || receipt.password) throw new Error("receipt_unavailable");
  const email = live ? session.customer_details?.email : env.ORDER_MAIL_TEST_TO;
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(email || "")) throw new Error("missing_recipient");
  const items = lines.data.map(line => {
    if (line.currency !== "jpy" || !Number.isInteger(line.quantity) || !Number.isInteger(line.amount_total)) {
      throw new Error("invalid_order_lines");
    }
    return `${line.description} × ${line.quantity}　${yen(line.amount_total)}`;
  });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
      "idempotency-key": `saw-order-confirmation/${job.order_id}`,
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      from: env.ORDER_MAIL_FROM,
      to: [email],
      subject: live ? "【saw】購入のご確認・領収書" : "【テスト・saw】購入のご確認・領収書",
      text: [
        "sawでのご購入ありがとうございます。お支払いを確認しました。",
        "", `ご注文番号：${job.order_id}`, ...items, "",
        `商品小計：${yen(session.amount_subtotal)}`,
        `送料：${yen(session.total_details.amount_shipping)}`,
        `お支払い合計：${yen(session.amount_total)}`,
        "", "Stripeの領収書を表示・ダウンロード", receipt.href,
      ].join("\n"),
    }),
  });
  if (!response.ok) throw new Error("email_send_failed");
  const result = await response.json();
  if (!result.id) throw new Error("email_send_unconfirmed");
  return result.id;
}

export async function sendDueOrderEmails(env, apiVersion) {
  const live = env.CHECKOUT_MODE === "live";
  const expectedKey = live ? /^(?:rk|sk)_live_\S+$/ : /^(?:rk|sk|rkcs)_test_\S+$/;
  if (!env.ORDERS || !expectedKey.test(env.STRIPE_SECRET_KEY || "") ||
      !env.RESEND_API_KEY || !env.ORDER_MAIL_FROM || (!live && !env.ORDER_MAIL_TEST_TO)) return;

  const mode = Number(live);
  const now = epoch();
  await env.ORDERS.prepare(`
    UPDATE order_emails SET state = 'needs_review'
    WHERE livemode = ? AND state = 'pending' AND next_attempt_at <= ?
      AND (attempts >= ? OR first_attempt_at <= ?)
  `).bind(mode, now, MAX_ATTEMPTS, now - RETRY_WINDOW).run();

  const {results} = await env.ORDERS.prepare(`
    SELECT order_emails.order_id, orders.stripe_session
    FROM order_emails JOIN orders ON orders.id = order_emails.order_id
    WHERE order_emails.livemode = ? AND order_emails.state = 'pending'
      AND order_emails.next_attempt_at <= ? AND orders.status = 'paid'
    ORDER BY order_emails.next_attempt_at LIMIT 10
  `).bind(mode, now).all();

  await Promise.all(results.map(async job => {
    const claim = await env.ORDERS.prepare(`
      UPDATE order_emails SET next_attempt_at = ?, attempts = attempts + 1,
        first_attempt_at = COALESCE(first_attempt_at, ?)
      WHERE order_id = ? AND state = 'pending' AND next_attempt_at <= ?
      RETURNING attempts
    `).bind(now + LEASE_SECONDS, now, job.order_id, now).first();
    if (!claim) return;

    try {
      const providerId = await sendEmail(job, env, live, apiVersion);
      await env.ORDERS.prepare(`
        UPDATE order_emails SET state = 'sent', provider_id = ?, sent_at = ?
        WHERE order_id = ? AND state = 'pending'
      `).bind(providerId, epoch(), job.order_id).run();
    } catch {
      const retryAt = epoch() + Math.min(30 * 60, 60 * 2 ** claim.attempts);
      await env.ORDERS.prepare(`
        UPDATE order_emails SET next_attempt_at = ? WHERE order_id = ? AND state = 'pending' AND attempts = ?
      `).bind(retryAt, job.order_id, claim.attempts).run();
    }
  }));
}
