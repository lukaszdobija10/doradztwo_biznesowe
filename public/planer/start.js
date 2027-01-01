/* Łączy interfejs planera z /api/planer. */
(function () {
'use strict';
const API = '/api/planer', KLIENT = 'klient' in document.body.dataset;

async function pytaj(adres, opcje) {
  const o = await fetch(adres, { cache: 'no-store', ...opcje });
  if (o.status === 401) throw Object.assign(new Error('Sesja wygasła'), { code: 'login' });
  // 409 to zapis z drugiego urządzenia: interfejs scala obie wersje.
  if (!o.ok && o.status !== 409) throw new Error('Serwer odpowiedział kodem ' + o.status);
  return o.json();
}

window.PlanerApp.start({
  user: document.body.dataset.uzytkownik,
  loginUrl: KLIENT ? '/planer/logowanie' : '/logowanie?powrot=' + encodeURIComponent('/planer'),
  klient: KLIENT,
  links: [['Strona główna', '/'], KLIENT ? ['Konto', '/planer/konto'] : ['Panel strony', '/panel/zamowienia']],
  load: rok => pytaj(API + '?rok=' + rok),
  save: (klucz, rev, dane) => pytaj(API, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ klucz, rev, dane }) }),
  // Odpowiedź z komunikatem przychodzi też przy limicie i błędzie poczty, więc nie przechodzi przez pytaj().
  async wyslij(dokument) {
    const o = await fetch(API + '/wnioski', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dokument) });
    if (o.status === 401) throw Object.assign(new Error('Sesja wygasła'), { code: 'login' });
    return o.json();
  },
  exportAll: async () => Object.fromEntries(Object.entries(await pytaj(API + '?rok=wszystkie')).map(([k, v]) => [k, v.data])),
  async download(nazwa, tresc, typ) {
    const url = URL.createObjectURL(new Blob([tresc], { type: typ + ';charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nazwa });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  },
});
})();
