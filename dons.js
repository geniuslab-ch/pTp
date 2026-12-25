// Page de dons : montant, fréquence, frais, puis redirection vers Stripe Checkout.
{
  const en = document.documentElement.lang === 'en';
  const t = (fr, e) => (en ? e : fr);
  const $ = (id) => document.getElementById(id);
  const form = $('don'), go = $('go'), err = $('err'), etat = $('etat');
  let ouvert = false, envoi = false;
  const chf = (c) => 'CHF ' + (c % 100 ? (c / 100).toFixed(2) : c / 100);
  const val = (n) => form.querySelector(`[name=${n}]:checked`).value;
  const centimes = () => {
    const v = val('amt') === 'other' ? Number($('custom').value) : Number(val('amt'));
    return Math.round(v * 100);
  };
  // Même calcul que dans api/don.js
  const frais = (c) => Math.round((c + 30) / (1 - (val('freq') === 'month' ? 0.036 : 0.029))) - c;
  const valide = (c) => c >= 500 && c <= 500000;

  function maj() {
    $('oth').hidden = val('amt') !== 'other';
    const c = centimes(), ok = valide(c);
    $('fee').textContent = ok ? chf(frais(c)) : 'CHF –';
    const total = ok ? c + ($('frais').checked ? frais(c) : 0) : 0;
    go.textContent = t('Donner', 'Donate') + (ok ? ' ' + chf(total) : '') + (val('freq') === 'month' ? t(' par mois', ' a month') : '');
    go.disabled = !ouvert || envoi;
  }
  form.addEventListener('input', () => { err.textContent = ''; maj(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ouvert || envoi) return;
    const c = centimes();
    if (!valide(c)) { err.textContent = t('Choisissez un montant entre CHF 5 et CHF 5’000.', 'Choose an amount between CHF 5 and CHF 5,000.'); return; }
    envoi = true; maj();
    try {
      const r = await fetch('/api/don', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: c, monthly: val('freq') === 'month', cover: $('frais').checked, note: $('mot').value, lang: en ? 'en' : 'fr' }),
      });
      const d = await r.json();
      if (!r.ok || !d.url) throw 0;
      location.href = d.url;
    } catch {
      envoi = false; maj();
      err.textContent = t('Le paiement n’a pas pu s’ouvrir. Rien n’a été débité. Réessayez dans un instant.', 'The payment page could not open. You have not been charged. Please try again in a moment.');
    }
  });
  // Retour depuis Stripe avec le bouton « précédent »
  addEventListener('pageshow', () => { envoi = false; maj(); });

  fetch('/api/don').then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
    ouvert = d.open;
    etat.textContent = !d.open
      ? t('Les dons ouvriront bientôt. Pour être prévenu : contact@geniuslab.ch', 'Donations will open soon. To be told when: contact@geniuslab.ch')
      : d.test ? t('Mode test : aucun argent n’est débité.', 'Test mode: no money is taken.')
      : t('Dons reçus par ', 'Donations received by ') + d.holder + '.';
    maj();
  }).catch(() => {
    etat.textContent = t('Les dons ne sont pas disponibles pour le moment.', 'Donations are not available right now.');
    maj();
  });
  maj();
}
