// 曲の購入（tools/saw-checkout の /music）。決済サーバーのURLは <meta name="saww-checkout">（tools/sae_album_nav.py が
// site.json の sales.checkoutEndpoint と album.json の sale.enabled から書き込む）。空のあいだは「販売準備中」のまま。
(() => {
  const RELEASE = 'sae-20261218'
  const endpoint = (document.querySelector('meta[name="saww-checkout"]')?.content || '').replace(/\/+$/, '')
  const panel = document.getElementById('purchase')
  const buttons = [...document.querySelectorAll('[data-buy]')]
  if (!endpoint || !panel) return

  const both = (ja, en) => `<span lang="ja">${ja}</span><span lang="en">${en}</span>`
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]))
  function show(html, tone = '') {
    panel.hidden = false
    panel.className = 'purchase' + (tone ? ' ' + tone : '')
    panel.innerHTML = html
  }
  function busy(on) { buttons.forEach(b => { b.disabled = on }) }

  // 販売中の表示
  buttons.forEach(b => { b.disabled = false })
  const state = document.querySelector('.sale-state')
  if (state) state.innerHTML = both('カード・Apple Pay など（Stripe）', 'Card, Apple Pay and more (Stripe)')

  function orderFor(item) {
    try {
      const saved = JSON.parse(sessionStorage.getItem('saww-music-order') || 'null')
      if (saved && saved.item === item && saved.release === RELEASE) return saved.id
    } catch {}
    const id = crypto.randomUUID()
    try { sessionStorage.setItem('saww-music-order', JSON.stringify({id, item, release: RELEASE})) } catch {}
    return id
  }
  function forget() { try { sessionStorage.removeItem('saww-music-order') } catch {} }

  async function buy(item, retry = true) {
    busy(true)
    show(both('決済画面を開いています…', 'Opening checkout…'))
    try {
      const response = await fetch(endpoint + '/music', {
        method: 'POST', headers: {'content-type': 'application/json'},
        body: JSON.stringify({id: orderFor(item), release: RELEASE, item}),
      })
      const data = await response.json().catch(() => ({}))
      if (response.ok && data.url && new URL(data.url).origin === 'https://checkout.stripe.com') {
        location.href = data.url
        return
      }
      if (retry && (data.error === 'order_closed' || data.error === 'cart_changed')) { forget(); return buy(item, false) }
      throw new Error(data.error || 'checkout_unavailable')
    } catch {
      busy(false)
      show(both('決済画面を開けませんでした。少し時間をおいてお試しください。', 'Checkout could not open. Please try again shortly.'), 'error')
    }
  }
  buttons.forEach(b => b.addEventListener('click', () => buy(b.dataset.buy)))

  // Stripe から戻ったとき（?order=…）
  const params = new URLSearchParams(location.search)
  const order = params.get('order')
  if (!order || !/^[0-9a-f-]{36}$/i.test(order)) return
  panel.scrollIntoView({block: 'center'})
  if (params.has('cancelled')) {
    show(both('購入を取り消しました。料金はかかっていません。', 'Checkout was cancelled. You have not been charged.'))
    return
  }

  function render(downloads) {
    forget()
    const until = new Date(downloads.expires * 1000).toLocaleDateString('sv-SE', {timeZone: 'Asia/Tokyo'})
    const links = downloads.links.map(link =>
      `<a class="dl" href="${esc(link.url)}" download><span>${esc(link.format)}</span><small>${esc(link.file)}</small></a>`).join('')
    show(`<h3>${both('お支払いを確認しました', 'Payment confirmed')}</h3>
      <p class="what">${esc(downloads.title)}</p>${links}
      <p>${both(`${until} まで、各 ${downloads.limit} 回保存できます。同じリンクをメールでもお送りしました。`,
                `Available until ${until}, ${downloads.limit} times each. The same links were sent to your email.`)}</p>
      <p class="order">${both('ご注文番号', 'Order')}：${esc(order)}</p>`, 'done')
  }

  let tries = 0
  async function poll() {
    tries++
    try {
      const response = await fetch(endpoint + '/music/status?order=' + encodeURIComponent(order))
      const data = await response.json()
      if (data.status === 'paid' && data.downloads) return render(data.downloads)
      if (data.status === 'paid') {
        return show(both('お支払いを確認しました。ダウンロードのリンクをメールでお送りします。', 'Payment confirmed. We will email your download links.'), 'done')
      }
      if (data.status === 'failed' || data.status === 'expired') {
        forget()
        return show(both('お支払いが完了しませんでした。もう一度お試しください。', 'The payment did not complete. Please try again.'), 'error')
      }
    } catch {}
    if (tries < 45) {
      show(both('お支払いを確認しています…', 'Confirming your payment…'))
      setTimeout(poll, 2000)
    } else {
      show(both(`確認に時間がかかっています。支払いが済んでいれば、ダウンロードのリンクをメールでお送りします。ご注文番号：${esc(order)}`,
                `This is taking longer than usual. If you paid, your download links will arrive by email. Order: ${esc(order)}`))
    }
  }
  poll()
})()
