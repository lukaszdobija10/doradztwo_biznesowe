/* Planer: daty, święta, dane startowe, obliczenia. Bez zależności od przeglądarki. */
(function (root) {
'use strict';
const P = {};

/* ---------- Daty (zawsze czas lokalny, klucz RRRR-MM-DD) ---------- */
const pad = n => String(n).padStart(2, '0');
P.MIES = ['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
P.MIES_D = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
P.MIES_S = ['sty','lut','mar','kwi','maj','cze','lip','sie','wrz','paź','lis','gru'];
P.DNI = ['poniedziałek','wtorek','środa','czwartek','piątek','sobota','niedziela'];
P.DNI_S = ['pn','wt','śr','cz','pt','sb','nd'];
P.iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
P.date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
P.today = () => P.iso(new Date());
P.add = (s, n) => { const d = P.date(s); d.setDate(d.getDate() + n); return P.iso(d); };
P.dow = s => P.date(s).getDay() || 7;
P.year = s => +s.slice(0, 4);
P.ym = s => s.slice(0, 7);
P.week = s => {
  const th = P.add(s, 4 - P.dow(s)), y = P.year(th);
  const diff = Math.round((P.date(th) - P.date(y + '-01-01')) / 864e5);
  return y + '-W' + pad(Math.floor(diff / 7) + 1);
};
P.weekStart = wk => {
  const [y, w] = wk.split('-W').map(Number), j4 = y + '-01-04';
  return P.add(j4, 1 - P.dow(j4) + (w - 1) * 7);
};
P.weekDays = wk => { const s = P.weekStart(wk); return [0,1,2,3,4,5,6].map(i => P.add(s, i)); };
P.monthLen = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0, 12).getDate(); };
P.monthDays = ym => Array.from({ length: P.monthLen(ym) }, (_, i) => ym + '-' + pad(i + 1));
P.addMonth = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1, 12); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
P.quarter = s => s.slice(0, 4) + '-Q' + Math.ceil(+s.slice(5, 7) / 3);
P.quarterMonths = q => { const [y, n] = q.split('-Q').map(Number); return [1,2,3].map(i => y + '-' + pad((n - 1) * 3 + i)); };
P.quarterDays = q => P.quarterMonths(q).flatMap(P.monthDays);
P.quarterWeeks = q => [...new Set(P.quarterDays(q).filter(d => P.dow(d) === 4).map(P.week))];
P.addQuarter = (q, n) => P.quarter(P.addMonth(P.quarterMonths(q)[0], n * 3) + '-01');
P.weekQuarter = wk => P.quarter(P.add(P.weekStart(wk), 3));
P.yearDays = y => Array.from({ length: 12 }, (_, i) => y + '-' + pad(i + 1)).flatMap(P.monthDays);
P.between = (a, b) => { const r = []; for (let d = a; d <= b; d = P.add(d, 1)) r.push(d); return r; };

/* ---------- Święta ustawowo wolne w Polsce ---------- */
const hcache = {};
P.holidays = y => {
  if (hcache[y]) return hcache[y];
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1;
  const E = y + '-' + pad(mo) + '-' + pad(da), r = {};
  r[y + '-01-01'] = 'Nowy Rok'; r[y + '-01-06'] = 'Trzech Króli';
  r[E] = 'Wielkanoc'; r[P.add(E, 1)] = 'Poniedziałek Wielkanocny';
  r[y + '-05-01'] = 'Święto Pracy'; r[y + '-05-03'] = 'Święto Konstytucji 3 Maja';
  r[P.add(E, 49)] = 'Zielone Świątki'; r[P.add(E, 60)] = 'Boże Ciało';
  r[y + '-08-15'] = 'Wniebowzięcie NMP'; r[y + '-11-01'] = 'Wszystkich Świętych';
  r[y + '-11-11'] = 'Święto Niepodległości';
  if (y >= 2025) r[y + '-12-24'] = 'Wigilia';
  r[y + '-12-25'] = 'Boże Narodzenie'; r[y + '-12-26'] = 'Drugi dzień świąt';
  return hcache[y] = r;
};
P.holiday = s => P.holidays(P.year(s))[s] || '';
P.isWork = s => P.dow(s) < 6 && !P.holiday(s);
P.lastWork = ym => P.monthDays(ym).filter(P.isWork).pop();

/* ---------- Liczby ---------- */
P.num = v => { if (v === null || v === undefined || v === '') return null; const n = parseFloat(String(v).replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(n) ? n : null; };
P.fmt = (n, d = 1) => n === null || n === undefined ? '' : n.toLocaleString('pl-PL', { maximumFractionDigits: d });
P.hm = s => { const [h, m] = (s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
P.mh = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
P.id = () => Math.random().toString(36).slice(2, 9);

/* ---------- Słowniki ---------- */
P.AREAS = { majatek: 'Majątek', praca: 'Praca', rozwoj: 'Rozwój osobisty', zycie: 'Życie osobiste' };
/* Wcześniejsze obszary zawodowe należą dziś do „Pracy”. */
P.area = a => P.AREAS[a] ? a : 'praca';
P.CATS = { strategia: 'Strategia', zespol: 'Zespół', operacje: 'Operacje', doradztwo: 'Doradztwo', rozwoj: 'Rozwój', prywatne: 'Prywatne' };
P.KINDS = { tydzien: 'co tydzień', miesiac: 'ostatni dzień roboczy miesiąca', kwartal: 'druga środa ostatniego miesiąca kwartału' };
P.LEVELS = { zbadaj: 'Zbadaj i przedstaw opcje', rekomenduj: 'Zarekomenduj, ja decyduję', dzialaj: 'Zdecyduj i poinformuj mnie', pelna: 'Pełna odpowiedzialność' };

/* ---------- Dane startowe ---------- */
/* Kod jest neutralny: osobiste cele, zobowiązania i nawyki są w bazie albo w pliku
   kopii, który wczytuje się w Fundamencie. */
P.defaults = {
  profile: () => ({ start: '08:00', end: '16:00', planFrom: 7, planTo: 20, direction: '', commitments: [], habits: [] }),
  year: () => ({ focus: '', mozliwosci: '', deklaracja: [], before: {}, misje: {}, goals: [], podroze: [], postawa: [], stop: ['', '', ''], ratings: {}, review: {} }),
  quarter: () => ({ focus: '', items: [], review: {} }),
  month: () => ({ focus: '', review: {}, ratings: {}, next: ['', '', ''] }),
  week: () => ({ focus: '', items: [1,2,3].map(i => ({ id: 'w' + i, name: '' })), deleg: [], review: {} }),
  day: () => ({ top: [1,2,3].map(i => ({ id: 't' + i, name: '' })), tasks: [], plan: {}, habits: {}, checkin: {}, close: {}, notes: '' })
};
P.make = key => {
  const i = key.indexOf('-'), t = i < 0 ? key : key.slice(0, i), a = key.slice(i + 1);
  return P.defaults[t](t === 'year' ? +a : a);
};
/* Uzupełnia kartę treścią z pliku: nie nadpisuje tego, co wpisane. Niezatwierdzone propozycje ustępują miejsca
   własnym wpisom: pozycje znikają z listy, a nawyki przechodzą do zakończonych i można je wznowić. */
P.dopisz = (key, data, plik, dzis) => {
  const d = { ...P.make(key), ...P.clone(data) }, pusty = x => x === undefined || x === null || x === '', def = P.make(key);
  for (const f in plik) {
    const n = plik[f], o = d[f]; if (!(f in def) || Array.isArray(n) !== Array.isArray(def[f]) || typeof n !== typeof def[f]) continue;
    if (Array.isArray(n)) {
      const zost = f === 'habits' ? o.map(x => { if (!x.prop || x.until) return x; const y = { ...x, until: dzis }; delete y.prop; return y; }) : o.filter(x => !x.prop && x.name !== '');
      const nazwy = new Set(zost.filter(x => !x.until).map(x => P.fold(x.name || ''))), zajete = new Set(zost.map(x => x.id));
      d[f] = [...zost, ...n.filter(x => x && x.name && !nazwy.has(P.fold(x.name))).map(x => ({ ...x, id: x.id && !zajete.has(x.id) ? x.id : P.id() }))];
    } else if (isO(n)) { d[f] = { ...o }; for (const k in n) if (pusty(d[f][k])) d[f][k] = n[k]; } else if (pusty(o)) d[f] = n;
  }
  return d;
};
/* Niedokończone zadania z minionych dni przechodzą na dziś. Zadanie zachowuje swoje id, więc gdy to samo zrobią
   dwa urządzenia, scalanie kart nie utworzy duplikatu. `od` pamięta dzień, w którym zadanie powstało.
   Zwraca zmienione klucze i liczbę zadań. */
P.zalegle = (docs, dzis, karta) => {
  const klucze = Object.keys(docs).filter(k => k.startsWith('day-') && k.slice(4) < dzis).sort(), zmienione = new Set();
  let n = 0;
  for (const k of klucze) {
    const s = k.slice(4), d = docs[k], czeka = x => x.name && x.name.trim() && !x.done && !x.moved, top = d.top.filter(czeka), tasks = d.tasks.filter(czeka);
    if (!top.length && !tasks.length) continue;
    const cel = karta('day-' + dzis), jest = new Set(cel.tasks.map(x => x.id));
    for (const x of [...top.map(x => ({ ...x, id: x.id + '-' + s })), ...tasks]) {
      const y = { id: x.id, name: x.name, od: x.od || s }; if (x.w && P.week(s) === P.week(dzis)) y.w = x.w;
      if (!jest.has(y.id)) { cel.tasks.push(y); n++; }
    }
    top.forEach(x => { x.moved = dzis; }); d.tasks = d.tasks.filter(x => !tasks.includes(x));
    zmienione.add(k).add('day-' + dzis);
  }
  return { klucze: [...zmienione], n };
};
/* Zadania z podanych dni: fokus, priorytety i pozostałe. Przeniesione liczą się tam, dokąd trafiły. */
P.zadania = (dni, getDay) => dni.flatMap(s => { const d = getDay(s); return d ? ['top', 'tasks'].flatMap(l => d[l].filter(x => x.name && x.name.trim() && !x.moved).map(x => ({ s, lista: l, x }))) : []; });
P.keyYear = key => key === 'profile' ? 0 : +key.split('-')[1];

/* ---------- Zobowiązania ---------- */
P.occurs = (c, s) => {
  if (c.kind === 'miesiac') return s === P.lastWork(P.ym(s));
  if (c.kind === 'kwartal') {
    if (+s.slice(5, 7) % 3) return false;
    return s === P.monthDays(P.ym(s)).filter(d => P.dow(d) === 3)[1];
  }
  return (c.days || []).includes(P.dow(s)) && !P.holiday(s);
};
P.agenda = (prof, s) => prof.commitments.filter(c => c.name && P.occurs(c, s)).sort((a, b) => P.hm(a.time) - P.hm(b.time));
P.clashes = list => {
  const r = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (P.hm(a.time) < P.hm(b.time) + +b.min && P.hm(b.time) < P.hm(a.time) + +a.min) r.push([a, b]);
  }
  return r;
};

/* ---------- Czas według kategorii ---------- */
P.timeByCat = (prof, days, getDay) => {
  const r = Object.fromEntries(Object.keys(P.CATS).map(k => [k, 0]));
  for (const s of days) {
    const ag = P.agenda(prof, s), plan = (getDay(s) || {}).plan || {};
    ag.forEach(c => { r[c.cat] = (r[c.cat] || 0) + +c.min; });
    for (const h in plan) {
      if (!plan[h] || !plan[h].c) continue;
      const a = h * 60, used = ag.reduce((n, c) => n + Math.max(0, Math.min(a + 60, P.hm(c.time) + +c.min) - Math.max(a, P.hm(c.time))), 0);
      r[plan[h].c] = (r[plan[h].c] || 0) + Math.max(0, 60 - used);
    }
  }
  return r;
};

/* ---------- Bilans typowego tygodnia ---------- */
P.balance = prof => {
  const cats = Object.fromEntries(Object.keys(P.CATS).map(k => [k, 0])), a = P.hm(prof.start), b = P.hm(prof.end);
  let inside = 0, outside = 0;
  const byDay = {};
  for (const c of prof.commitments) {
    if (!c.name) continue;
    const s = P.hm(c.time), e = s + +c.min;
    const f = c.kind === 'tydzien' ? 0 : c.kind === 'miesiac' ? 12 / 52 : 4 / 52;
    const days = c.kind === 'tydzien' ? c.days : [1];
    for (const d of days) {
      const k = f || 1, inn = d < 6 ? Math.max(0, Math.min(e, b) - Math.max(s, a)) : 0;
      cats[c.cat] += c.min * k; inside += inn * k; outside += (c.min - inn) * k;
      if (!f) (byDay[d] = byDay[d] || []).push([Math.max(s, a), Math.min(e, b)]);
    }
  }
  const free = {};
  for (let d = 1; d < 6; d++) {
    let cur = a, best = 0;
    (byDay[d] || []).filter(x => x[1] > x[0]).sort((x, y) => x[0] - y[0]).forEach(([s, e]) => { best = Math.max(best, s - cur); cur = Math.max(cur, e); });
    free[d] = Math.max(best, b - cur);
  }
  return { cats, inside, outside, work: (b - a) * 5, free };
};

/* ---------- Nawyki ---------- */
/* Nawyk bez sobót i niedziel jest nawykiem pracy, więc święta go nie przerywają. */
P.due = (h, s) => (h.days || []).includes(P.dow(s)) && !(P.holiday(s) && !h.days.some(d => d > 5)) && s >= (h.since || '') && (!h.until || s < h.until);
P.habitRate = (h, days, getDay, today) => {
  let due = 0, done = 0;
  for (const s of days) {
    if (s > today || !P.due(h, s)) continue;
    const ok = !!((getDay(s) || {}).habits || {})[h.id];
    if (s === today && !ok) continue;
    due++; if (ok) done++;
  }
  return { due, done, rate: due ? done / due : null };
};
P.streak = (h, getDay, today) => {
  let n = 0;
  for (let s = today, i = 0; i < 800 && s >= (h.since || ''); s = P.add(s, -1), i++) {
    if (!P.due(h, s)) continue;
    if (((getDay(s) || {}).habits || {})[h.id]) n++; else if (s !== today) break;
  }
  return n;
};

/* ---------- Postęp ---------- */
const clamp = x => Math.max(0, Math.min(1, x));
P.span = (a, b, n) => { a = P.num(a) || 0; b = P.num(b); n = P.num(n); return b === null || n === null || a === b ? null : clamp((n - a) / (b - a)); };
P.krProgress = k => P.num(k.target) === null ? (k.done ? 1 : 0) : (P.span(k.start, k.target, k.now) || 0);
P.itemProgress = it => { const k = (it.krs || []).filter(x => x.name); return k.length ? k.reduce((n, x) => n + P.krProgress(x), 0) / k.length : null; };

/* ---------- Podsumowania i archiwum wniosków ---------- */
/* Jedno źródło pytań: formularze w widokach i archiwum „Wnioski” czytają tę samą listę.
   Wpis: [grupa, pole, pytanie, część, dawne]. Każde podsumowanie ma te same trzy refleksje i plan na kolejny okres.
   Pytanie „dawne” zniknęło z formularza, ale jeśli ma zapisaną odpowiedź, nadal ją widać i można ją zmienić. */
P.REFLEKSJE = ['Refleksja osobista', 'Refleksja zawodowa', 'Leadership'];
const czesc = (nazwa, ...p) => p.map(([f, q, dawne]) => ['review', f, q, nazwa, dawne]);
const pytania = (osobista, zawodowa, leadership, dalej, plan) => [...czesc(P.REFLEKSJE[0], ...osobista), ...czesc(P.REFLEKSJE[1], ...zawodowa), ...czesc(P.REFLEKSJE[2], ...leadership), ...czesc(dalej, ...plan), ['review', 'note', 'Notatka']];
P.REVIEWS = {
  week: pytania(
    [['duma', 'Co daje mi poczucie dumy i wdzięczności?'], ['slowo', 'Które słowo dane sobie udało mi się dotrzymać, a którego nie?'], ['energia', 'Co pomogło mi zadbać o ciało, energię i spokój?'], ['bliscy', 'Kiedy rodzina i przyjaciele mieli moją pełną uwagę?']],
    [['wyniki', 'Jaki wynik osiągnęliśmy i z czego wynika?'], ['decyzje', 'Jaka decyzja zapadła, a jaka czeka?']],
    [['lider', 'Które moje zachowanie pomogło zespołowi, a które przeszkodziło?'], ['zespol', 'Co wróciło do mnie, choć zespół mógł rozstrzygnąć to sam?']],
    'Kolejny tydzień', [['stop', 'Co zabrało czas i nie dało rezultatu?'], ['next', 'Co ma pierwszeństwo w przyszłym tygodniu?']]),
  month: pytania(
    [['duma', 'Co daje mi poczucie dumy i wdzięczności?'], ['slowo', 'Gdzie moje życie było zgodne z deklaracją, a gdzie nie?'], ['energia', 'Co dawało mi energię, a co ją odbierało?'], ['bliscy', 'Ile mojej prawdziwej uwagi dostali rodzina i przyjaciele?']],
    [['wins', 'Co miało największy wpływ na wynik?'], ['miss', 'Czego nie osiągnęliśmy i jaka jest przyczyna źródłowa?']],
    [['stuck', 'Gdzie utknęły decyzje i kto je podejmie?'], ['people', 'Kto w zespole zrobił postęp, a kto potrzebuje wsparcia?']],
    'Kolejny miesiąc', [['stop', 'Z czego rezygnuję w kolejnym miesiącu?'], ['decision', 'Jaki wynik ma pierwszeństwo w kolejnym miesiącu?', 1]]),
  quarter: pytania(
    [['duma', 'Co daje mi poczucie dumy i wdzięczności?'], ['slowo', 'Która intencja roku jest bliżej, a którą odkładam?'], ['energia', 'Jak zmieniły się moje zdrowie, energia i spokój?'], ['bliscy', 'Czego potrzebują ode mnie najbliżsi?']],
    [['result', 'Który priorytet przyniósł najwięcej i skąd to wiadomo?'], ['bariera', 'Co najbardziej spowalniało wyniki?']],
    [['proof', 'Dowód na najwyższą i najniższą ocenę'], ['ludzie', 'Kto w zespole przejął nową odpowiedzialność?']],
    'Kolejny kwartał', [['keep', 'Co kontynuuję?'], ['stop', 'Co kończę?'], ['start', 'Co zaczynam?']]),
  year: pytania(
    [['wins', 'Co daje mi największą satysfakcję?'], ['slowo', 'Jakim jestem dziś człowiekiem? Co potwierdza moją deklarację?'], ['energia', 'Jak zmieniły się moje zdrowie, energia i spokój?'], ['bliscy', 'Jakie są dziś moje relacje z rodziną i przyjaciółmi?']],
    [['impact', 'Które działanie miało największy wpływ na wynik roku?'], ['miss', 'Gdzie udało mi się utrzymać obraną linię, a gdzie nie i dlaczego?']],
    [['lider', 'Co zmieniło się w moim sposobie prowadzenia zespołu?'], ['ludzie', 'Kto w zespole najbardziej się rozwinął i jaki był w tym mój udział?']],
    'Kolejny rok', [['stop', 'Z czego rezygnuję w kolejnym roku?'], ['next', 'Co przenoszę na kolejny rok?']]),
  before: [['before', 'osobiste', 'Co ten rok zmienił we mnie i w moim życiu osobistym?', P.REFLEKSJE[0]], ['before', 'wins', 'Które trzy działania dały największy rezultat?', P.REFLEKSJE[1]], ['before', 'cost', 'Co zabrało najwięcej czasu bez rezultatu?', P.REFLEKSJE[1]], ['before', 'lesson', 'Czego ten rok nauczył mnie o przywództwie?', P.REFLEKSJE[2]]],
  day: [['checkin', 'decision', 'Jaką decyzję dziś podejmę?'], ['checkin', 'delegate', 'Co oddam zespołowi i komu?', '', 1], ['close', 'win', 'Którą obietnicę daną sobie udało mi się dziś spełnić?'], ['close', 'lesson', 'Co jutro zrobię inaczej?'], ['', 'notes', 'Notatki']]
};
/* Wielkość liter i polskie znaki nie mają znaczenia, a długość tekstu zostaje ta sama. */
P.fold = s => String(s).replace(/[^\x00-\x7f]/g, c => c === 'ł' || c === 'Ł' ? 'l' : c.normalize('NFD')[0]).replace(/[A-Z]/g, c => c.toLowerCase());
/* Wypełnione karty od najnowszej; przy tym samym końcu okresu najpierw rok, potem kwartał, miesiąc i tydzień. */
P.insights = docs => {
  const out = [], rank = { year: 0, quarter: 1, month: 2, week: 3, day: 4, before: 5 };
  const put = (type, key, a, b, data, wlasne = []) => {
    const qa = [...wlasne, ...P.REVIEWS[type]].map(([g, f, q, cz]) => [q, String((g ? (data[g] || {})[f] : data[f]) || '').trim(), cz || '']).filter(x => x[1]);
    if (qa.length) out.push({ type, key, from: a, to: b, score: type === 'week' ? data.score || 0 : 0, qa });
  };
  for (const key in docs) {
    const d = docs[key], i = key.indexOf('-'), t = key.slice(0, i), a = key.slice(i + 1);
    if (t === 'day') put(t, key, a, a, d, ((docs['year-' + a.slice(0, 4)] || {}).postawa || []).map(x => ['postawa', x.id, x.name]));
    else if (t === 'week') put(t, key, P.weekDays(a)[0], P.weekDays(a)[6], d);
    else if (t === 'month') put(t, key, P.monthDays(a)[0], P.monthDays(a).pop(), d);
    else if (t === 'quarter') put(t, key, P.quarterDays(a)[0], P.quarterDays(a).pop(), d);
    else if (t === 'year') { put(t, key, a + '-01-01', a + '-12-31', d); put('before', key, (a - 1) + '-01-01', (a - 1) + '-12-31', d); }
  }
  return out.sort((x, y) => x.to < y.to ? 1 : x.to > y.to ? -1 : rank[x.type] - rank[y.type]);
};

/* ---------- Scalanie zmian z dwóch urządzeń ---------- */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), isO = x => x && typeof x === 'object' && !Array.isArray(x);
const ids = x => Array.isArray(x) && x.every(i => isO(i) && i.id);
P.clone = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
P.merge = (base, mine, theirs) => {
  if (same(mine, theirs) || same(base, theirs)) return mine;
  if (same(base, mine)) return theirs;
  if (isO(mine) && isO(theirs)) {
    const b = isO(base) ? base : {}, r = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) { const v = P.merge(b[k], mine[k], theirs[k]); if (v !== undefined) r[k] = v; }
    return r;
  }
  if (ids(mine) && ids(theirs)) {
    const m = a => Object.fromEntries((a || []).map(x => [x.id, x])), B = m(ids(base) ? base : []), M = m(mine), T = m(theirs);
    return [...new Set([...mine.map(x => x.id), ...theirs.map(x => x.id)])].map(i => P.merge(B[i], M[i], T[i])).filter(x => x !== undefined);
  }
  return mine;
};

/* ---------- Eksport zobowiązań do kalendarza (.ics) ---------- */
P.ics = (prof, from) => {
  const esc = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), D = ['MO','TU','WE','TH','FR','SA','SU'];
  const t = (s, m) => s.replace(/-/g, '') + 'T' + P.mh(m).replace(':', '') + '00';
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Planer//PL', 'CALSCALE:GREGORIAN'];
  for (const c of prof.commitments) {
    if (!c.name || (c.kind === 'tydzien' && !c.days.length)) continue;
    let s = from, i = 0; while (!P.occurs(c, s) && i++ < 400) s = P.add(s, 1);
    const rule = c.kind === 'tydzien' ? 'FREQ=WEEKLY;BYDAY=' + c.days.map(d => D[d - 1]).join(',')
      : c.kind === 'miesiac' ? 'FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1' : 'FREQ=YEARLY;BYMONTH=3,6,9,12;BYDAY=2WE';
    const m = P.hm(c.time);
    out.push('BEGIN:VEVENT', 'UID:planer-' + c.id + '@planer', 'DTSTAMP:' + t(from, 0) + 'Z', 'DTSTART:' + t(s, m), 'DTEND:' + t(s, m + +c.min), 'RRULE:' + rule, 'SUMMARY:' + esc(c.name));
    if (c.kind === 'tydzien') {
      const ex = [0, 1, 2].flatMap(n => Object.keys(P.holidays(P.year(from) + n))).filter(d => d > s && c.days.includes(P.dow(d)));
      ex.forEach(d => out.push('EXDATE:' + t(d, m)));
    }
    out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(c.name), 'TRIGGER:-PT5M', 'END:VALARM', 'END:VEVENT');
  }
  out.push('END:VCALENDAR');
  return out.map(l => l.length > 70 ? l.replace(/(.{60})(?=.)/gu, '$1\r\n ') : l).join('\r\n') + '\r\n';
};

root.Planer = P;
if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
