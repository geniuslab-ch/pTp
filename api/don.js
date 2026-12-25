// Fonction Vercel : crée une page de paiement Stripe Checkout pour un don.
// Variables d'environnement (Vercel > Settings > Environment Variables) :
//   STRIPE_SECRET_KEY  clé secrète Stripe (sk_test_… ou sk_live_…), jamais dans le dépôt
//   DONATION_HOLDER    nom de l'organisation qui reçoit l'argent ; obligatoire pour ouvrir les vrais dons
const MIN = 500, MAX = 500000; // centimes

function config() {
  const key = process.env.STRIPE_SECRET_KEY || '';
  const holder = (process.env.DONATION_HOLDER || '').trim();
  const test = /^(sk|rk)_test_/.test(key);
  const live = /^(sk|rk)_live_/.test(key);
  return { key, holder, test, open: test || (live && holder !== '') };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { key, holder, test, open } = config();

  if (req.method === 'GET') return res.status(200).json({ open, test, holder });
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'method' }); }
  if (!open) return res.status(503).json({ error: 'closed' });

  // Seules les pages de ce site peuvent créer un paiement.
  const host = req.headers.host;
  let from = null;
  try { from = new URL(req.headers.origin); } catch {}
  if (!from || from.host !== host) return res.status(403).json({ error: 'origin' });

  let b;
  try { b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch {}
  const amount = b && b.amount;
  if (!Number.isInteger(amount) || amount < MIN || amount > MAX) return res.status(400).json({ error: 'amount' });
  const monthly = b.monthly === true, cover = b.cover === true, en = b.lang === 'en';
  const note = typeof b.note === 'string' ? b.note.trim().slice(0, 140) : '';

  // Estimation : carte suisse 2.9 % + CHF 0.30, plus 0.7 % pour un don mensuel.
  const fee = cover ? Math.round((amount + 30) / (1 - (monthly ? 0.036 : 0.029))) - amount : 0;

  const p = new URLSearchParams({
    mode: monthly ? 'subscription' : 'payment',
    submit_type: 'donate',
    locale: en ? 'en' : 'fr',
    success_url: from.origin + (en ? '/en/thank-you' : '/merci'),
    cancel_url: from.origin + (en ? '/en/donate' : '/dons'),
  });
  const item = (i, name, cents) => {
    p.set(`line_items[${i}][quantity]`, '1');
    p.set(`line_items[${i}][price_data][currency]`, 'chf');
    p.set(`line_items[${i}][price_data][unit_amount]`, String(cents));
    p.set(`line_items[${i}][price_data][product_data][name]`, name);
    if (monthly) p.set(`line_items[${i}][price_data][recurring][interval]`, 'month');
  };
  item(0, en ? 'Gift to Pass the Plate' : 'Don à Pass the Plate', amount);
  if (fee) item(1, en ? 'Payment fees' : 'Frais de paiement', fee);

  const data = monthly ? 'subscription_data' : 'payment_intent_data';
  const meta = { project: 'pass-the-plate', gift_chf: (amount / 100).toFixed(2) };
  if (note) meta.note = note;
  for (const [k, v] of Object.entries(meta)) { p.set(`metadata[${k}]`, v); p.set(`${data}[metadata][${k}]`, v); }

  try {
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Stripe-Version': '2026-12-16.endive' },
      body: p,
    });
    const s = await r.json();
    if (!r.ok || !s.url) {
      console.error('Stripe', r.status, s.error && s.error.type, s.error && s.error.message);
      return res.status(502).json({ error: 'stripe' });
    }
    return res.status(200).json({ url: s.url });
  } catch (e) {
    console.error('Stripe', e.message);
    return res.status(502).json({ error: 'stripe' });
  }
};
