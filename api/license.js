/* Checks a Gumroad license key server-side, so the web pages can unlock paid features without accounts or a database.
   POST /api/license  {"kind": "card" | "member", "key": "XXXX-XXXX-XXXX-XXXX"}
   -> {"ok": true, "kind": "member", "until": null} or {"ok": false, "reason": "..."}
   The Gumroad product ids live only here (or in Vercel environment variables), so a key from some other Gumroad
   product cannot unlock anything. No email or other buyer data is returned to the browser. Runs on Vercel's free tier. */
const PRODUCTS = {
  // Paste each product's id from Gumroad (product page -> Content -> License key module), or set the env variables.
  card: process.env.GUMROAD_CARD_PRODUCT_ID || '',
  member: process.env.GUMROAD_MEMBER_PRODUCT_ID || '',
  memberYear: process.env.GUMROAD_MEMBER_YEAR_PRODUCT_ID || ''
};
const MAX_CARD_USES = 10; // a card key can be redeemed this many times (re-downloads, a second device)

async function verify(productId, key, increment) {
  const body = new URLSearchParams({ product_id: productId, license_key: key, increment_uses_count: increment ? 'true' : 'false' });
  const r = await fetch('https://api.gumroad.com/v2/licenses/verify', { method: 'POST', body });
  let j = null;
  try { j = await r.json(); } catch (e) { /* not JSON */ }
  return j && j.success ? j : null;
}

function standing(p) {
  if (!p) return 'invalid';
  if (p.refunded || p.chargebacked || p.disputed) return 'refunded';
  if (p.subscription_ended_at) return 'ended';
  if (p.subscription_failed_at && !p.subscription_cancelled_at) return 'payment_failed';
  return 'active';
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, reason: 'method' });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const kind = b.kind === 'card' ? 'card' : b.kind === 'member' ? 'member' : null;
  const key = String(b.key || '').trim().toUpperCase();
  if (!kind || !/^[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}$/.test(key)) return res.status(400).json({ ok: false, reason: 'format' });

  const ids = kind === 'card' ? [PRODUCTS.card] : [PRODUCTS.member, PRODUCTS.memberYear];
  if (!ids.some(Boolean)) return res.status(503).json({ ok: false, reason: 'not_configured' });
  try {
    for (const id of ids.filter(Boolean)) {
      const j = await verify(id, key, kind === 'card');
      if (!j) continue;
      const s = standing(j.purchase);
      if (s !== 'active') return res.status(200).json({ ok: false, reason: s });
      if (kind === 'card' && j.uses > MAX_CARD_USES) return res.status(200).json({ ok: false, reason: 'used_up' });
      return res.status(200).json({ ok: true, kind, cancelled: Boolean(j.purchase.subscription_cancelled_at) });
    }
    return res.status(200).json({ ok: false, reason: 'invalid' });
  } catch (e) {
    return res.status(502).json({ ok: false, reason: 'gumroad_unreachable' });
  }
};
