/* Demo planera: przykładowe dane wokół dzisiejszej daty. Nic nie trafia na serwer ani do pamięci przeglądarki. */
(function () {
'use strict';
const P = window.Planer, t = P.today(), y = P.year(t), q = P.quarter(t), wk = P.week(t), dni = P.weekDays(wk);
const lista = (p, ...n) => n.map((name, i) => ({ id: p + (i + 1), name }));
const PRACA = [1, 2, 3, 4, 5], CODZIENNIE = [1, 2, 3, 4, 5, 6, 7];
const docs = {};
const dodaj = (klucz, dane) => { docs[klucz] = { ...P.make(klucz), ...dane }; };

const nawyki = [
  { id: 'n1', name: 'Ruch, co najmniej 30 minut', days: CODZIENNIE },
  { id: 'n2', name: 'Plan dnia przed pierwszym spotkaniem', days: PRACA },
  { id: 'n3', name: '20 minut czytania', days: CODZIENNIE },
];
dodaj('profile', {
  direction: 'Firma działa sprawnie także wtedy, gdy mnie nie ma.',
  commitments: [
    { id: 'z1', name: 'Spotkanie zespołu', kind: 'tydzien', days: [1], time: '09:00', min: 60, cat: 'zespol' },
    { id: 'z2', name: 'Przegląd sprzedaży', kind: 'tydzien', days: [3], time: '10:00', min: 45, cat: 'operacje' },
    { id: 'z3', name: 'Czas na strategię', kind: 'tydzien', days: [5], time: '08:00', min: 90, cat: 'strategia' },
    { id: 'z4', name: 'Zamknięcie miesiąca', kind: 'miesiac', time: '14:00', min: 60, cat: 'operacje' },
  ],
  habits: nawyki,
});
dodaj('year-' + y, {
  focus: 'Zbudować zespół, który samodzielnie dowozi wynik.',
  mozliwosci: 'Nowy segment klientów i dwie osoby gotowe przejąć większą odpowiedzialność.',
  deklaracja: lista('d', 'Jestem osobą, która dotrzymuje słowa danego sobie.', 'Jestem liderem, przy którym ludzie rosną.'),
  misje: { majatek: 'Jestem osobą, która świadomie buduje bezpieczeństwo finansowe.', praca: 'Jestem liderem, który deleguje i ufa.', rozwoj: 'Jestem osobą ciekawą ludzi i świata.', zycie: 'Jestem obecnym partnerem i przyjacielem.' },
  goals: [
    { id: 'g1', area: 'praca', name: 'Zespół prowadzi kluczowych klientów bez mojego udziału' },
    { id: 'g2', area: 'majatek', name: 'Mam poduszkę finansową na sześć miesięcy' },
    { id: 'g3', area: 'rozwoj', name: 'Swobodnie prowadzę spotkania po angielsku' },
    { id: 'g4', area: 'zycie', name: 'Weekendy mam wolne od pracy' },
  ],
  podroze: [{ id: 'p1', name: 'Bieszczady', done: 1 }, { id: 'p2', name: 'Lizbona' }],
  postawa: lista('s', 'Co dziś zależy ode mnie?'),
  stop: ['Odpisywanie na maile po 19:00', 'Spotkania bez celu', ''],
});
dodaj('quarter-' + q, {
  focus: 'Przekazać zespołowi obsługę stałych klientów.',
  items: [
    { id: 'q1', name: 'Każdy stały klient ma opiekuna w zespole', krs: [{ id: 'k1', name: 'Klienci z przypisanym opiekunem', start: '4', now: '11', target: '20' }] },
    { id: 'q2', name: 'Stały rytm przeglądu sprzedaży', krs: [{ id: 'k2', name: 'Tygodnie z przeglądem', start: '0', now: '3', target: '12' }] },
  ],
});
dodaj('month-' + P.ym(t), { focus: 'Ustalić zasady przekazywania klientów.', next: ['', '', ''] });
dodaj('week-' + wk, {
  focus: 'Przekazać pierwszych trzech klientów.',
  items: [{ id: 'w1', name: 'Karta klienta gotowa dla trzech firm' }, { id: 'w2', name: 'Rozmowy o nowej roli z dwiema osobami' }, { id: 'w3', name: 'Oferta dla nowego klienta wysłana' }],
  deleg: [{ id: 'o1', name: 'Raport sprzedaży za ubiegły miesiąc', who: 'Ania', level: 'dzialaj', due: dni[3] }],
});
const pop = P.week(P.add(t, -7));
dodaj('week-' + pop, {
  focus: 'Zebrać dane o stałych klientach.', score: 4,
  review: { duma: 'Zespół sam rozwiązał reklamację dużego klienta.', slowo: 'Wszystkie poranne plany zrobione, trening tylko raz.', wyniki: 'Dwie nowe umowy dzięki szybkiej odpowiedzi na zapytania.', stop: 'Spotkania bez ustalonego celu.', next: 'Rozmowy o nowej roli w zespole.' },
});
for (let i = 14; i > 0; i--) {
  const d = P.add(t, -i), h = {};
  nawyki.forEach((n, j) => { if (P.due(n, d) && (i + j) % 4) h[n.id] = 1; });
  dodaj('day-' + d, { habits: h, closed: P.isWork(d) ? 1 : undefined, energy: 3 + i % 3 });
}
dodaj('day-' + t, {
  top: [{ id: 't1', name: 'Karta klienta dla pierwszej firmy jest gotowa', w: 'w1' }, { id: 't2', name: 'Umówić rozmowę o nowej roli', w: 'w2', done: 1 }, { id: 't3', name: 'Sprawdzić ofertę przed wysyłką', w: 'w3' }],
  tasks: [{ id: 'a1', name: 'Oddzwonić do księgowej' }],
  plan: { 9: { t: 'Karta klienta, bez telefonu', c: 'operacje' }, 11: { t: 'Rozmowa z Anią', c: 'zespol' }, 13: { t: 'Oferta', c: 'doradztwo' }, 17: { t: 'Trening', c: 'prywatne' } },
  habits: { n2: 1 }, energy: 4, checkin: { decision: 'Kto przejmuje pierwszego klienta.' },
});

/* Wpisy z chwili tuż przed odświeżeniem strony też mają zniknąć. */
try { localStorage.removeItem('ld-planer-czeka-demo'); } catch (e) {}
const rev = {};
const karty = ktore => Object.fromEntries(Object.keys(docs).filter(ktore).map(k => [k, { rev: rev[k] || 1, data: P.clone(docs[k]) }]));
window.PlanerApp.start({
  user: 'demo',
  loginUrl: '/planer/logowanie',
  klient: true,
  links: [['Strona główna', '/']],
  load: async rok => karty(k => P.keyYear(k) === rok),
  save: async (klucz, r, dane) => { docs[klucz] = dane; return { rev: rev[klucz] = r + 1 }; },
  exportAll: async () => P.clone(docs),
  async download(nazwa, tresc, typ) {
    const url = URL.createObjectURL(new Blob([tresc], { type: typ + ';charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nazwa });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  },
});
})();
