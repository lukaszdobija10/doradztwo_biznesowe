/* Planer: interfejs. Dane zapisuje adapter przekazany do PlanerApp.start(adapter). */
(function () {
'use strict';
const P = window.Planer, $ = s => document.querySelector(s);

/* ---------- Elementy ---------- */
function h(tag, a, ...kids) {
  const e = document.createElement(tag);
  for (const k in a || {}) {
    const v = a[k];
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(9).forEach(c => { if (c !== null && c !== undefined && c !== false) e.append(c); });
  return e;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pl = (n, a, b, c) => n + ' ' + (n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c);
const hrs = m => P.fmt(m / 60) + ' h';
const pct = x => x === null ? '–' : Math.round(x * 100) + '%';
const dateLong = s => { const d = P.date(s); return d.getDate() + ' ' + P.MIES_D[d.getMonth()] + ' ' + d.getFullYear(); };
const dateShort = s => { const d = P.date(s); return d.getDate() + ' ' + P.MIES_S[d.getMonth()]; };
const monthName = ym => P.MIES[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4);

const WERSJA = ((document.currentScript || {}).src || '').split('?')[1] || '';

/* ---------- Dane i zapis ---------- */
const S = { docs: {}, years: {}, adapter: null, timer: 0, status: 'ok' };
const PEND = () => 'ld-planer-czeka-' + (S.adapter.user || '');
function pendWrite() {
  const o = {}; let n = 0;
  for (const k in S.docs) if (S.docs[k].dirty) { o[k] = { data: S.docs[k].data, base: S.docs[k].base, rev: S.docs[k].rev }; n++; }
  try { n ? localStorage.setItem(PEND(), JSON.stringify(o)) : localStorage.removeItem(PEND()); } catch (e) {}
}
function pendRead() { try { return JSON.parse(localStorage.getItem(PEND())) || {}; } catch (e) { return {}; } }
function doc(key) {
  if (!S.docs[key]) S.docs[key] = { data: P.make(key), base: P.make(key), rev: 0, dirty: false };
  return S.docs[key].data;
}
const peek = key => S.docs[key] ? S.docs[key].data : null;
const getDay = s => peek('day-' + s);
function touch(key) { doc(key); S.docs[key].dirty = true; S.docs[key].seq = (S.docs[key].seq || 0) + 1; pendWrite(); status('zapis'); clearTimeout(S.timer); S.timer = setTimeout(flush, 900); }
async function flush() {
  clearTimeout(S.timer);
  if (S.saving) return S.saving;
  S.saving = (async () => {
    let fail = null, merged = false;
    for (const key of Object.keys(S.docs)) {
      const d = S.docs[key];
      for (let i = 0; d.dirty && i < 4; i++) {
        const seq = d.seq, sent = P.clone(d.data);
        try {
          const r = await S.adapter.save(key, d.rev, sent);
          if (r.conflict) { d.data = P.merge(d.base, d.data, r.data); d.base = P.clone(r.data); d.rev = r.rev; merged = true; continue; }
          d.rev = r.rev; d.base = sent; if (d.seq === seq) d.dirty = false;
        } catch (e) { fail = e; break; }
      }
    }
    pendWrite();
    status(fail ? (fail.code === 'login' ? 'login' : 'blad') : Object.values(S.docs).some(d => d.dirty) ? 'zapis' : 'ok');
    if (fail) S.timer = setTimeout(flush, 15000);
    if (merged) renderSoon();
  })();
  await S.saving; S.saving = null;
  if (S.status === 'zapis') S.timer = setTimeout(flush, 300);
}
async function loadAll() {
  const years = new Set([...Object.keys(await S.adapter.exportAll()), ...Object.keys(pendRead())].map(P.keyYear));
  await Promise.all([...years].map(y => loadYear(y)));
}
async function loadYear(y, force) {
  if (S.years[y] && !force) return;
  const got = await S.adapter.load(y), wait = pendRead();
  for (const key in got) {
    const cur = S.docs[key]; if (cur && cur.dirty) continue;
    S.docs[key] = { data: { ...P.make(key), ...got[key].data }, base: P.clone(got[key].data), rev: got[key].rev, dirty: false, seq: 0 };
  }
  for (const key in wait) if (P.keyYear(key) === y && !(S.docs[key] && S.docs[key].dirty)) S.docs[key] = { ...wait[key], data: { ...P.make(key), ...wait[key].data }, dirty: true, seq: 1 };
  S.years[y] = true;
  if (Object.keys(wait).some(k => P.keyYear(k) === y)) { clearTimeout(S.timer); S.timer = setTimeout(flush, 500); }
}
const STAT = { ok: 'Zapisano', zapis: 'Zapisuję…', blad: 'Brak połączenia. Wpisy czekają w tej przeglądarce.', login: 'Sesja wygasła.' };
function status(s) {
  S.status = s; const e = $('#stan'); if (!e) return;
  e.replaceChildren(STAT[s], s === 'login' ? h('a', { href: S.adapter.loginUrl, target: '_blank', rel: 'noopener' }, ' Zaloguj się w nowej karcie') : '');
  e.className = 'stan ' + s; clearTimeout(status.t); e.hidden = false; if (s === 'ok') status.t = setTimeout(() => e.hidden = true, 1600);
}

/* ---------- Pola powiązane z danymi ---------- */
const at = (o, path) => path.reduce((x, k) => x === undefined || x === null ? undefined : Array.isArray(x) && typeof k === 'string' ? x.find(i => i.id === k) : x[k], o);
function put(key, path, val) {
  let o = doc(key);
  path.slice(0, -1).forEach(k => {
    const n = Array.isArray(o) && typeof k === 'string' ? o.find(i => i.id === k) : o[k];
    o = n === undefined ? (o[k] = {}) : n;
  });
  const k = path[path.length - 1];
  if (val === '' || val === undefined) { if (Array.isArray(o) || typeof o[k] === 'string') o[k] = ''; else delete o[k]; } else o[k] = val;
  if (o.prop && k !== 'done') delete o.prop;
  if (o.moved && k === 'name') delete o.moved;
  touch(key);
}
const fid = (key, path) => 'f-' + key + '-' + path.join('-');
function base(key, path, o) { return { id: fid(key, path), 'aria-label': o.label, placeholder: o.ph || null, autocomplete: 'off' }; }
function inp(key, path, o = {}) {
  const num = o.num, e = h('input', { ...base(key, path, o), type: o.type || 'text', inputmode: num ? 'decimal' : null, class: (o.class || '') + (num ? ' num' : ''), value: at(doc(key), path) ?? '', maxlength: 2000,
    oninput: () => { put(key, path, e.value); o.live && o.live(e.value); }, onchange: () => (num || o.re) && renderSoon(),
    onkeydown: ev => { if (ev.key === 'Enter' && o.enter) { ev.preventDefault(); o.enter(); } } });
  return e;
}
function area(key, path, o = {}) {
  const fit = () => { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; };
  const e = h('textarea', { ...base(key, path, o), rows: o.rows || 1, class: o.class, onpaste: o.paste, oninput: () => { put(key, path, e.value); fit(); o.live && o.live(e.value); }, onkeydown: ev => { if (o.single && ev.key === 'Enter') ev.preventDefault(); } });
  e.value = at(doc(key), path) ?? ''; fits.push(fit); return e;
}
let fits = [];
function check(key, path, label, o = {}) {
  const e = h('input', { type: 'checkbox', class: 'ptak', id: fid(key, path), 'aria-label': label, disabled: o.disabled, onchange: () => { put(key, path, e.checked ? 1 : undefined); o.after && o.after(); renderSoon(); } });
  e.checked = !!at(doc(key), path); return e;
}
function sel(key, path, opts, o = {}) {
  const e = h('select', { ...base(key, path, o), class: o.class, onchange: () => { put(key, path, o.num ? +e.value : e.value); renderSoon(); } },
    o.empty !== undefined && h('option', { value: '' }, o.empty), Object.entries(opts).map(([v, t]) => h('option', { value: v }, t)));
  const v = at(doc(key), path); e.value = v ?? ''; if (e.selectedIndex < 0) e.selectedIndex = 0; return e;
}
function rate(key, path, max, label) {
  const v = at(doc(key), path);
  return h('div', { class: 'skala', role: 'group', 'aria-label': label }, Array.from({ length: max }, (_, i) => h('button', { type: 'button', id: fid(key, path) + i, 'aria-pressed': String(v === i + 1), 'aria-label': label + ': ' + (i + 1) + ' z ' + max, onclick: () => { put(key, path, v === i + 1 ? undefined : i + 1); renderSoon(); } }, i + 1)));
}
function ask(key, path, label, ph, rows = 2) { return h('label', { class: 'pyt' }, h('span', {}, label), area(key, path, { ph, label, rows })); }
/* Podsumowanie okresu: pytania w dwóch kolumnach, pod nimi szeroka notatka. */
/* Wspólny układ każdego podsumowania: liczby i oceny, trzy refleksje, plan na kolejny okres, notatka.
   przed[część] staje nad pytaniami części, pole[część] jest jej dodatkowym polem. */
function review(type, title, side, top, { przed = {}, pole = {} } = {}) {
  const key = type === 'week' ? 'week-' + P.week(V.d) : type === 'month' ? 'month-' + P.ym(V.d) : type === 'quarter' ? 'quarter-' + P.quarter(V.d) : 'year-' + P.year(V.d), odp = doc(key).review || {};
  const pyt = ([g, f, q], rows, ph, klasa = '') => h('label', { class: 'pyt' + klasa }, h('span', {}, q), area(key, [g, f], { ph, label: q, rows, class: 'pole' }));
  const czesci = new Map(); P.REVIEWS[type].filter(x => x[3] && (!x[4] || odp[x[1]])).forEach(x => czesci.set(x[3], [...(czesci.get(x[3]) || []), x]));
  const e = sec(title, side, top, [...czesci].map(([t, l]) => h('div', { class: 'karta' }, h('h3', { class: 'czesc' }, t), przed[t], h('div', { class: 'pytania' + (l.length === 3 && !pole[t] ? ' trzy' : '') }, l.map(x => pyt(x, 2, 'Zapisz wniosek…')), pole[t]))),
    P.REVIEWS[type].filter(x => x[1] === 'note').map(x => pyt(x, 5, 'Ustalenia, liczby, pomysły, wszystko, do czego warto wrócić', ' karta')),
    h('p', { class: 'uwaga' }, 'Zapisuje się automatycznie. ', h('a', { href: '#wnioski' }, 'Zobacz wszystkie wnioski')));
  e.id = 'przeglad'; return pas(e);
}
const pas = e => (e.classList.add('pas'), e); /* szary pas na całą szerokość, jak na stronie głównej */
const karta = (...k) => h('div', { class: 'karta' }, k);
const ocenaObszarow = (key, tytul, dop = '', opis = '') => [h('div', { class: 'czesc' }, h('h3', {}, tytul), h('small', {}, '1 słabo, 5 bardzo dobrze')),
  h('div', { class: 'pytania' }, Object.entries(P.AREAS).map(([k, n]) => h('div', { class: 'pyt wiersz' }, h('span', {}, n), rate(key, ['ratings', k + dop], 5, n + opis))))];
const bilansCzasu = t => zwijane('czas', 'czas', 'Bilans czasu', false, timeBars(t));
function btn(t, fn, cls, label) { return h('button', { type: 'button', class: cls || 'b', onclick: fn, 'aria-label': label }, t); }
function add(key, path, item, label) {
  return btn(label, () => { const it = { id: P.id(), ...item() }, p = at(doc(key), path); p.push(it); touch(key); render(); const f = document.getElementById(fid(key, [...path, it.id, 'name'])); f && f.focus(); }, 'b cichy');
}
function del(key, path, id, name) {
  return h('button', { type: 'button', class: 'usun', 'aria-label': 'Usuń: ' + (name || 'pusty wpis'), title: 'Usuń', onclick: () => {
    const a = at(doc(key), path), i = a.findIndex(x => x.id === id), was = a[i]; a.splice(i, 1); touch(key); render();
    toast('Usunięto' + (was.name ? ': ' + was.name : ' wpis'), 'Cofnij', () => { at(doc(key), path).splice(i, 0, was); touch(key); render(); });
  } }, '×');
}
/* Lista zdań do edycji w miejscu. Wklejony tekst z wieloma wierszami rozkłada się na osobne pozycje. */
function wklej(key, path, id, item) {
  return ev => {
    const t = ev.clipboardData.getData('text').split(/\r?\n/).map(x => x.replace(/^\s*[*•–-]\s+/, '').trim()).filter(Boolean); if (t.length < 2) return;
    ev.preventDefault(); const l = at(doc(key), path), i = l.findIndex(x => x.id === id);
    if (!l[i].name) { l[i].name = t.shift(); delete l[i].prop; }
    l.splice(i + 1, 0, ...t.map(name => ({ ...item(), id: P.id(), name }))); touch(key); render();
  };
}
function zdania(key, path, label, ph, dodaj, o = {}) {
  const item = o.item || (() => ({ name: '' })), l = at(doc(key), path).filter(o.tylko || (() => true));
  return [h('ul', { class: 'zdania ' + (o.class || '') }, l.map(x => h('li', {}, o.przed && o.przed(x), h('div', { class: 'rosn' }, area(key, [...path, x.id, 'name'], { ph, label, single: 1, paste: wklej(key, path, x.id, item) }), prop(key, x), o.po && o.po(x)), del(key, path, x.id, x.name)))), add(key, path, item, dodaj)];
}
const OTW = {}; /* rozwinięcie sekcji przetrwa odświeżenie widoku */
function zwijane(id, klasa, tytul, start, ...kids) {
  return h('details', { class: 'zwij ' + klasa, open: OTW[id] ?? start, ontoggle: e => { OTW[id] = e.target.open; fits.forEach(f => f()); } }, h('summary', {}, tytul), kids);
}
function prop(key, obj) { return obj.prop ? h('span', { class: 'prop' }, 'Propozycja', btn('Zatwierdź', () => { delete obj.prop; touch(key); render(); }, 'link', 'Zatwierdź: ' + obj.name)) : null; }
function toast(t, act, fn) {
  const e = $('#toast'); clearTimeout(toast.t);
  e.replaceChildren(h('span', {}, t), act ? btn(act, () => { e.hidden = true; fn(); }, 'link') : ''); e.hidden = false;
  toast.t = setTimeout(() => e.hidden = true, 7000);
}
function confirmBox(title, text, yes, fn) {
  const d = h('dialog', { class: 'okno' }, h('h2', {}, title), h('p', {}, text), h('div', { class: 'rzad' }, btn(yes, () => { d.close(); fn(); }, 'b glowny'), btn('Anuluj', () => d.close(), 'b')));
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
const meter = (v, label) => h('div', { class: 'miara', role: 'img', 'aria-label': (label ? label + ': ' : '') + pct(v) }, h('i', { style: 'width:' + Math.round((v || 0) * 100) + '%' }));
const sec = (title, side, ...kids) => h('section', {}, h('div', { class: 'tyt' }, h('h2', {}, title), side), kids);

/* ---------- Stan widoku ---------- */
const V = { view: 'dzien', d: P.today() };
const TABS = [['dzien', 'Dziś'], ['tydzien', 'Tydzień'], ['miesiac', 'Miesiąc'], ['kwartal', 'Kwartał'], ['rok', 'Rok'], ['wnioski', 'Wnioski'], ['nawyki', 'Nawyki'], ['fundament', 'Fundament']];
const hashOf = (v, d) => v === 'fundament' || v === 'wnioski' ? '#' + v : '#' + v + '-' + ({ dzien: d, tydzien: P.week(d), miesiac: P.ym(d), kwartal: P.quarter(d), rok: d.slice(0, 4), nawyki: P.ym(d) })[v];
function parseHash() {
  const m = /^#(dzien|tydzien|miesiac|kwartal|rok|nawyki|wnioski|fundament)(?:-(.+))?$/.exec(location.hash), t = P.today();
  if (!m) return { view: 'dzien', d: t };
  const [, v, a] = m, pick = days => days.includes(V.d) ? V.d : days.includes(t) ? t : days[0];
  try {
    if (v === 'fundament' || v === 'wnioski') return { view: v, d: V.d };
    if (v === 'dzien' && /^\d{4}-\d\d-\d\d$/.test(a) && P.iso(P.date(a)) === a) return { view: v, d: a };
    if (v === 'tydzien' && /^\d{4}-W\d\d$/.test(a)) return { view: v, d: pick(P.weekDays(a)) };
    if ((v === 'miesiac' || v === 'nawyki') && /^\d{4}-(0[1-9]|1[0-2])$/.test(a)) return { view: v, d: pick(P.monthDays(a)) };
    if (v === 'kwartal' && /^\d{4}-Q[1-4]$/.test(a)) return { view: v, d: pick(P.quarterDays(a)) };
    if (v === 'rok' && /^\d{4}$/.test(a)) return { view: v, d: pick(P.yearDays(+a)) };
  } catch (e) {}
  return { view: 'dzien', d: t };
}
const go = (v, d) => { const n = hashOf(v, d || V.d); if (location.hash === n) route(); else location.hash = n; };
function shift(n) {
  const d = V.d, w = { dzien: () => P.add(d, n), tydzien: () => P.add(P.weekStart(P.week(d)), 7 * n), miesiac: () => P.addMonth(P.ym(d), n) + '-01', kwartal: () => P.quarterMonths(P.addQuarter(P.quarter(d), n))[0] + '-01', rok: () => (P.year(d) + n) + '-01-01' };
  w.nawyki = w.miesiac; go(V.view, w[V.view]());
}
function scope() {
  const d = V.d;
  return { dzien: [d, d], tydzien: [P.weekDays(P.week(d))[0], P.weekDays(P.week(d))[6]], miesiac: [P.monthDays(P.ym(d))[0], P.monthDays(P.ym(d)).pop()], kwartal: [P.quarterDays(P.quarter(d))[0], P.quarterDays(P.quarter(d)).pop()], rok: null, fundament: null, wnioski: null }[V.view === 'nawyki' ? 'miesiac' : V.view];
}
let token = 0, jump = false; /* jump: selektor miejsca, do którego przewinąć po otwarciu karty */
async function route() {
  Object.assign(V, parseHash());
  const my = ++token, y = P.year(V.d);
  try {
    if (![0, y - 1, y, y + 1].every(n => S.years[n])) { if (!S.years[y]) $('#widok').replaceChildren(h('p', { class: 'czekaj' }, 'Otwieram planer…')); await Promise.all([0, y - 1, y, y + 1].map(n => loadYear(n))); }
    if (V.view === 'wnioski' && !S.all) { await loadAll(); S.all = true; }
  } catch (e) {
    if (my === token) $('#widok').replaceChildren(h('div', { class: 'czekaj' }, h('h1', {}, e.code === 'login' ? 'Sesja wygasła' : 'Nie udało się wczytać planera'), h('p', {}, e.code === 'login' ? 'Zaloguj się ponownie, aby otworzyć planer.' : 'Sprawdź połączenie z internetem i spróbuj jeszcze raz.'), e.code === 'login' ? h('a', { class: 'b glowny', href: S.adapter.loginUrl }, 'Zaloguj się') : btn('Spróbuj ponownie', route, 'b glowny')));
    return;
  }
  await przeniesZalegle();
  if (my !== token) return;
  render(); window.scrollTo(0, 0);
  if (jump) { const e = $(jump); jump = false; if (e) e.scrollIntoView(); }
}

/* ---------- Linijka roku ---------- */
/* ---------- Pasek boczny ---------- */
const IKONY = {
  dzien: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M17.7 6.3l1.4-1.4M4.9 19.1l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  tydzien: 'M4 5h16v14H4zM9.3 5v14M14.7 5v14', miesiac: 'M4 6h16v14H4zM4 10.5h16M8 3.5V6M16 3.5V6',
  kwartal: 'M11 4.5a8 8 0 1 0 8.5 8.5H11zM15 3.5a7 7 0 0 1 5.5 5.5H15z', rok: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  wnioski: 'M6 3.5h13v17H6zM10 8.5h5M10 12.5h5M3.5 8h4M3.5 12h4M3.5 16h4', nawyki: 'M4 7l1.6 1.6L8.8 5.4M4 16.5l1.6 1.6 3.2-3.2M12.5 7.5H20M12.5 17H20',
  dom: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6', fundament: 'M12 3.5 3.5 8l8.5 4.5L20.5 8zM3.5 12.2l8.5 4.5 8.5-4.5M3.5 16.2l8.5 4.5 8.5-4.5', menu: 'M4 7h16M4 12h16M4 17h16', pasek: 'M4 5h16v14H4zM9.5 5v14', wyjdz: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6'
};
function ikona(n) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ik'); p.setAttribute('d', IKONY[n]); s.append(p); return s;
}
/* Kalendarz w pasku ma własny miesiąc: można go przeglądać bez zmiany otwartego widoku. */
const C = { ym: '', za: '' };
function miniCal() {
  const cur = P.ym(V.d), t = P.today(), sc = scope();
  if (C.za !== cur) C.ym = C.za = cur;
  const move = n => { C.ym = P.addMonth(C.ym, n); $('#minikal').replaceChildren(...miniCal()); const b = $(n < 0 ? '#mk-w' : '#mk-d'); b && b.focus({ preventScroll: true }); };
  const strz = (id, n, z, l) => h('button', { type: 'button', id, class: 'mkb', 'aria-label': l, onclick: () => move(n) }, z), weeks = [...new Set(P.monthDays(C.ym).map(P.week))];
  return [
    h('div', { class: 'mkg' }, h('a', { href: '#miesiac-' + C.ym }, cap(monthName(C.ym))), strz('mk-w', -1, '‹', 'Poprzedni miesiąc w kalendarzu'), strz('mk-d', 1, '›', 'Następny miesiąc w kalendarzu')),
    h('div', { class: 'mks' }, h('span', { title: 'Numer tygodnia' }, 'T'), P.DNI_S.map(x => h('span', {}, x)),
      weeks.map(w => [h('a', { class: 'nr', href: '#tydzien-' + w, 'aria-label': 'Tydzień ' + +w.slice(6), title: 'Otwórz tydzień ' + +w.slice(6) }, +w.slice(6)), P.weekDays(w).map(s => {
        if (P.ym(s) !== C.ym) return h('i', { class: V.view === 'tydzien' && P.week(V.d) === w ? 'zak' : '' });
        const hol = P.holiday(s), zam = (getDay(s) || {}).closed;
        return h('a', { href: hashOf('dzien', s), title: hol || null, 'aria-current': s === t ? 'date' : null, 'aria-label': dateLong(s) + (hol ? ', ' + hol : '') + (zam ? ', dzień zamknięty' : ''),
          class: [s === t && 'dzis', V.view === 'dzien' && s === V.d && 'wyb', V.view === 'tydzien' && s >= sc[0] && s <= sc[1] && 'zak', !P.isWork(s) && 'wol', zam && 'zam'].filter(Boolean).join(' ') }, h('b', {}, P.date(s).getDate()));
      })]))
  ];
}
function yearPick() {
  const y = P.year(V.d), from = Math.min(2027, y), to = Math.max(P.year(P.today()), y, 2027) + 3;
  const e = h('select', { id: 'rok-wybor', 'aria-label': 'Rok planera', onchange: () => {
    const n = e.value + V.d.slice(4), d = P.iso(P.date(n)) === n ? n : e.value + '-02-28';
    drawer(false); go(['wnioski', 'fundament'].includes(V.view) ? 'rok' : V.view, d);
  } }, Array.from({ length: to - from + 1 }, (_, k) => h('option', { value: from + k }, from + k)));
  e.value = y; return e;
}
function drawer(open) {
  document.body.classList.toggle('menu-otwarte', open); const b = $('#dol button'); if (b) b.setAttribute('aria-expanded', String(open));
  if (open) $('#menu a').focus({ preventScroll: true });
}
function fold(on) {
  document.body.classList.toggle('waski', on); const b = $('#zwin'), t = on ? 'Rozwiń pasek' : 'Zwiń pasek'; b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-expanded', String(!on));
  try { localStorage.setItem('ld-planer-pasek', on ? 'waski' : ''); } catch (e) {} fits.forEach(f => f());
}
function buildBar(links) {
  const item = ([v, t]) => h('a', { 'data-v': v, href: '#' + v, title: t }, ikona(v), h('span', {}, t));
  $('#menu').append(h('div', {}, TABS.slice(0, 5).map(item)), h('div', {}, TABS.slice(5).map(item)));
  $('#konto').append(...(links || []).map(([t, u]) => h('a', { href: u, title: t }, ikona(u === '/' ? 'dom' : 'wyjdz'), h('span', {}, t))), h('button', { type: 'button', id: 'zwin', onclick: () => fold(!document.body.classList.contains('waski')) }, ikona('pasek')));
  $('#dol').append(...TABS.filter(([v]) => ['dzien', 'tydzien', 'miesiac', 'wnioski'].includes(v)).map(item), h('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'pasek', onclick: () => drawer(!document.body.classList.contains('menu-otwarte')) }, ikona('menu'), h('span', {}, 'Menu')));
  $('#pasek').addEventListener('click', e => { if (e.target.closest('a')) drawer(false); });
  $('#zaslona').addEventListener('click', () => drawer(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-otwarte')) { drawer(false); $('#dol button').focus(); } });
  let w = ''; try { w = localStorage.getItem('ld-planer-pasek'); } catch (e) {} fold(w === 'waski');
}
function renderBar() {
  document.querySelectorAll('#menu a,#dol a').forEach(e => { const on = e.dataset.v === V.view; e.href = hashOf(e.dataset.v, e.dataset.v === 'dzien' ? P.today() : V.d); on ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current'); });
  $('#rokwyb').replaceChildren(yearPick()); $('#minikal').replaceChildren(...miniCal());
}

/* ---------- Nagłówek widoku i fokus ---------- */
function head(title, sub, labels, ...wiecej) {
  return h('header', { class: 'glowa' }, h('div', {}, h('h1', {}, title), sub && h('p', {}, sub)),
    labels && h('div', { class: 'nawig' }, btn('‹', () => shift(-1), 'b strz', 'Poprzedni ' + labels), btn('Dziś', () => go(V.view, P.today()), 'b'), btn('›', () => shift(1), 'b strz', 'Następny ' + labels), btn('Drukuj', () => window.print(), 'b druk'), wiecej));
}
function zdanie(key, path, label, ph) {
  const o = doc(key), pr = key.startsWith('quarter') && o.focusProp;
  return h('div', { class: 'zdanie' }, h('label', { for: fid(key, path) }, label), area(key, path, { ph, label, single: 1, live: () => { if (o.focusProp) delete o.focusProp; } }),
    pr && h('span', { class: 'prop' }, 'Propozycja', btn('Zatwierdź', () => { delete o.focusProp; touch(key); render(); }, 'link')));
}

/* ---------- Dzień ---------- */
function weekItems(s) { const o = {}; doc('week-' + P.week(s)).items.forEach(i => { if (i.name) o[i.id] = i.name; }); return o; }
function dayView() {
  const s = V.d, key = 'day-' + s, d = doc(key), prof = doc('profile'), hol = P.holiday(s), ag = P.agenda(prof, s), W = weekItems(s), today = P.today();
  const n = countProps();
  const task = (list, it, ph) => h('li', { class: it.done ? 'zrob' : '' }, check(key, [list, it.id, 'done'], 'Zrobione: ' + (it.name || ph)), inp(key, [list, it.id, 'name'], { ph, label: ph }), it.moved ? h('small', { class: 'przen' }, 'przeniesione na ' + dateShort(it.moved)) : it.od && h('small', { class: 'przen' }, 'od ' + dateShort(it.od)),
    Object.keys(W).length > 0 && sel(key, [list, it.id, 'w'], W, { empty: 'bez powiązania', label: 'Rezultat tygodnia', class: 'maly' }), list === 'tasks' && del(key, ['tasks'], it.id, it.name));
  const left = [...d.top, ...d.tasks].filter(i => i.name && !i.done && !i.moved);
  const hours = []; for (let x = +prof.planFrom; x <= +prof.planTo; x++) hours.push(x);
  const habits = prof.habits.filter(x => x.name && P.due(x, s));
  const clash = P.clashes(ag), pyt = doc('year-' + s.slice(0, 4)).postawa.filter(x => x.name);
  return [
    head(cap(P.DNI[P.dow(s) - 1]) + ', ' + dateLong(s), [hol ? hol + ', dzień ustawowo wolny' : 'Tydzień ' + +P.week(s).slice(6), d.closed && 'dzień zamknięty'].filter(Boolean).join(', '), 'dzień'),
    n > 0 && s === today && h('p', { class: 'info' }, 'Planer zawiera ' + pl(n, 'propozycję', 'propozycje', 'propozycji') + ' do zatwierdzenia lub zmiany. ', h('a', { href: '#fundament' }, 'Przejdź do Fundamentu')),
    emptyBox(),
    zdanie(key, ['top', 't1', 'name'], 'Fokus dnia', 'Co musi być skończone, aby ten dzień był udany?'),
    h('div', { class: 'dwa' }, h('div', {},
      sec('Priorytety i zadania', null,
        h('ul', { class: 'lista' }, h('li', { class: 'pierw' + (d.top[0].done ? ' zrob' : '') }, check(key, ['top', 't1', 'done'], 'Fokus dnia osiągnięty'), h('span', { class: 'rosn' }, 'Fokus dnia osiągnięty', d.top[0].moved && h('small', { class: 'przen' }, ' przeniesiony na ' + dateShort(d.top[0].moved))), Object.keys(W).length > 0 && sel(key, ['top', 't1', 'w'], W, { empty: 'bez powiązania', label: 'Rezultat tygodnia', class: 'maly' })),
          task('top', d.top[1], 'Drugi priorytet'), task('top', d.top[2], 'Trzeci priorytet'), d.tasks.map(t => task('tasks', t, 'Zadanie'))),
        h('div', { class: 'rzad' }, add(key, ['tasks'], () => ({ name: '' }), 'Dodaj zadanie'), left.length > 0 && btn('Przenieś niedokończone na jutro (' + left.length + ')', () => moveOn(s, left), 'b cichy'))),
      sec('Plan godzinowy', h('small', {}, 'Kategoria godziny zasila bilans czasu'),
        clash.map(([a, b]) => h('p', { class: 'info' }, `Zbieg terminów o ${b.time}: „${a.name}” i „${b.name}”. Połącz je lub przesuń jedno.`)),
        h('ol', { class: 'plan' }, hours.map(x => h('li', { class: today === s && new Date().getHours() === x ? 'teraz' : '' }, h('time', {}, String(x).padStart(2, '0') + ':00'),
          h('div', {}, ag.filter(c => Math.floor(P.hm(c.time) / 60) === x).map(c => h('span', { class: 'stale' }, h('b', {}, c.time), ' ' + c.name + ', ' + c.min + ' min')), inp(key, ['plan', x, 't'], { label: 'Plan na ' + x + ':00' })),
          sel(key, ['plan', x, 'c'], P.CATS, { empty: 'Kategoria', label: 'Kategoria godziny ' + x + ':00', class: 'maly' })))))),
      h('aside', {},
        sec('Check-in', null, h('div', { class: 'pyt' }, h('span', {}, 'Poziom energii'), rate(key, ['energy'], 5, 'Energia')), ask(key, ['checkin', 'decision'], 'Jaką decyzję dziś podejmę?', '', 1)),
        sec('Nawyki', h('a', { href: hashOf('nawyki', s) }, 'Cały miesiąc'), habits.length ? h('ul', { class: 'lista nawyk' }, habits.map(x => h('li', {}, check(key, ['habits', x.id], x.name, { disabled: s > today }), h('label', { for: fid(key, ['habits', x.id]) }, x.name, h('small', {}, x.cue))))) : h('p', { class: 'pusto' }, 'Na ten dzień nie zaplanowano nawyków.')),
        sec('Notatki', null, area(key, ['notes'], { label: 'Notatki', rows: 4, ph: 'Ustalenia, pomysły, numery spraw' })),
        sec('Zamknięcie dnia', null, ask(key, ['close', 'win'], 'Którą obietnicę daną sobie udało mi się dziś spełnić?', '', 1), ask(key, ['close', 'lesson'], 'Co jutro zrobię inaczej?', '', 1),
          s <= today && btn(d.closed ? 'Otwórz dzień ponownie' : 'Zamknij dzień', () => { put(key, ['closed'], d.closed ? undefined : 1); render(); if (d.closed) toast('Dzień zamknięty.' + (left.length ? ' Niedokończone zadania przejdą na kolejny dzień: ' + left.length : '')); }, d.closed ? 'b' : 'b glowny')))),
    pyt.length > 0 && zwijane('postawa-' + s, 'postawa', 'Przywracanie postawy', Object.values(d.postawa || {}).some(Boolean),
      h('div', { class: 'pytania' }, pyt.map(x => h('label', { class: 'pyt' }, h('span', {}, x.name), area(key, ['postawa', x.id], { ph: 'Odpowiedz szczerze, jednym lub dwoma zdaniami', label: x.name, rows: 2, class: 'pole' })))), h('p', { class: 'uwaga' }, 'Odpowiedzi znajdziesz później we ', h('a', { href: '#wnioski' }, 'Wnioskach'), ', w kartach dni.'))
  ];
}
async function moveOn(s, left) {
  const next = P.add(s, 1); await loadYear(P.year(next)).catch(() => {});
  const nk = 'day-' + next, a = doc('day-' + s), b = doc(nk), sameW = P.week(s) === P.week(next), ids = left.map(x => x.id);
  const wasA = P.clone(a), wasB = P.clone(b);
  left.forEach(x => b.tasks.push({ id: P.id(), name: x.name, od: x.od || s, ...(sameW && x.w ? { w: x.w } : {}) }));
  a.tasks = a.tasks.filter(x => !ids.includes(x.id)); a.top.forEach(x => { if (ids.includes(x.id)) x.moved = next; });
  touch('day-' + s); touch(nk); render();
  toast('Przeniesiono na ' + dateShort(next) + ': ' + left.length, 'Cofnij', () => { S.docs['day-' + s].data = wasA; S.docs[nk].data = wasB; touch('day-' + s); touch(nk); render(); });
}
/* Raz na dobę: to, czego nie udało się skończyć, samo trafia na dziś. Przed kolejną dobą w otwartej karcie
   pobieramy świeże dane, bo zadanie mogło zostać odhaczone na innym urządzeniu. */
let przeniesiono = '';
async function przeniesZalegle() {
  const t = P.today(), y = P.year(t); if (przeniesiono === t) return;
  try { await Promise.all([y - 1, y].map(n => loadYear(n, !!przeniesiono))); } catch (e) { return; }
  if (przeniesiono === t) return; przeniesiono = t;
  const r = P.zalegle(Object.fromEntries(Object.entries(S.docs).map(([k, d]) => [k, d.data])), t, doc);
  r.klucze.forEach(touch); if (r.n) toast('Niedokończone zadania przeniesione na dziś: ' + r.n);
}
/* Zadania z okresu: odhaczenie działa na tej samej karcie dnia, więc widać je w każdym widoku. */
function listaZadan(id, tytul, dni) {
  const l = P.zadania(dni, getDay), zr = l.filter(z => z.x.done).length;
  return zwijane(id, 'zadania', l.length ? tytul + ': ' + zr + ' z ' + l.length : tytul, true, l.length
    ? h('ul', {}, l.map(({ s, lista, x }) => h('li', { class: x.done ? 'zrob' : '' }, check('day-' + s, [lista, x.id, 'done'], 'Zrobione: ' + x.name), h('label', { for: fid('day-' + s, [lista, x.id, 'done']) }, x.name),
      lista === 'top' && x.id === 't1' && h('small', { class: 'etfokus' }, 'fokus'), h('a', { href: hashOf('dzien', s), title: 'Otwórz dzień' }, P.DNI_S[P.dow(s) - 1] + ', ' + dateShort(s)))))
    : h('p', { class: 'pusto' }, 'Zadania wpisane w poszczególnych dniach pojawią się tutaj.'));
}
function countProps() {
  const p = doc('profile'), y = V.d.slice(0, 4), yd = doc('year-' + y), q = doc('quarter-' + P.quarter(V.d));
  return [...p.commitments, ...p.habits, ...yd.goals, ...q.items].filter(x => x.prop).length + (p.hoursProp ? 1 : 0) + (q.focusProp ? 1 : 0);
}

/* ---------- Bilans czasu ---------- */
function timeBars(t) {
  const all = Object.values(t).reduce((a, b) => a + b, 0), mx = Math.max(...Object.values(t), 1);
  if (!all) return h('p', { class: 'pusto' }, 'Przypisz kategorie godzinom w planie dnia, aby zobaczyć bilans.');
  return h('dl', { class: 'slupki' }, Object.entries(P.CATS).map(([k, n]) => h('div', { title: n + ': ' + hrs(t[k]) + ', ' + pct(t[k] / all) }, h('dt', {}, n), h('dd', {}, h('i', { style: 'width:' + t[k] / mx * 100 + '%' })), h('dd', { class: 'w' }, hrs(t[k]), h('small', {}, pct(t[k] / all))))));
}

/* ---------- Tydzień ---------- */
function weekView() {
  const wk = P.week(V.d), key = 'week-' + wk, w = doc(key), days = P.weekDays(wk), prof = doc('profile'), q = P.weekQuarter(wk), Q = {}, today = P.today();
  doc('quarter-' + q).items.forEach(i => { if (i.name) Q[i.id] = i.name; });
  const t = P.timeByCat(prof, days, getDay);
  return [
    head('Tydzień ' + +wk.slice(6), dateLong(days[0]).replace(/ \d{4}$/, '') + ' – ' + dateLong(days[6]), 'tydzień'),
    zdanie(key, ['focus'], 'Fokus tygodnia', 'Po czym w piątek poznam, że to był dobry tydzień?'),
    sec('Trzy rezultaty tygodnia', null, h('ul', { class: 'lista duza' }, w.items.map((it, i) => h('li', { class: it.done ? 'zrob' : '' }, check(key, ['items', it.id, 'done'], 'Osiągnięty: ' + (it.name || 'rezultat ' + (i + 1))), h('div', { class: 'rosn' }, area(key, ['items', it.id, 'name'], { ph: 'Rezultat ' + (i + 1), label: 'Rezultat tygodnia ' + (i + 1), single: 1 }), prop(key, it)),
      sel(key, ['items', it.id, 'q'], Q, { empty: 'bez priorytetu kwartału', label: 'Priorytet kwartału', class: 'maly' }))))),
    sec('Siedem dni', null, h('div', { class: 'dni' }, days.map(s => {
      const k = 'day-' + s, ag = P.agenda(prof, s), d = doc(k), hol = P.holiday(s), hb = prof.habits.filter(x => P.due(x, s)), ok = hb.filter(x => d.habits[x.id]).length, tk = [...d.top.slice(1), ...d.tasks].filter(x => x.name);
      return h('article', { class: (s === today ? 'dzis ' : '') + (P.isWork(s) ? '' : 'wolny') }, h('a', { class: 'dn', href: hashOf('dzien', s) }, h('b', {}, P.date(s).getDate()), ' ' + P.DNI[P.dow(s) - 1]), hol && h('small', {}, hol),
        area(k, ['top', 't1', 'name'], { ph: 'Fokus dnia', label: 'Fokus dnia, ' + P.DNI[P.dow(s) - 1], single: 1 }),
        h('ul', {}, ag.map(c => h('li', {}, h('b', {}, c.time), ' ' + c.name))),
        h('p', {}, tk.length > 0 && 'Zadania ' + tk.filter(x => x.done).length + '/' + tk.length, tk.length > 0 && hb.length > 0 && h('br'), hb.length > 0 && 'Nawyki ' + ok + '/' + hb.length));
    }))),
    review('week', 'Podsumowanie tygodnia', h('small', {}, 'Piątek, 30 minut'), karta(h('div', { class: 'pyt wiersz ocena' }, h('span', {}, 'Ocena tygodnia'), rate(key, ['score'], 5, 'Ocena tygodnia')))),
    listaZadan('zad-tydzien', 'Zadania tygodnia', days),
    bilansCzasu(t)
  ];
}

/* ---------- Miesiąc ---------- */
function monthStats(ym) {
  const days = P.monthDays(ym), prof = doc('profile'), today = P.today(), ds = days.map(getDay).filter(Boolean);
  const weeks = [...new Set(days.filter(d => P.dow(d) === 4).map(P.week))], wi = weeks.flatMap(w => (peek('week-' + w) || { items: [] }).items).filter(i => i.name);
  const main = ds.map(d => d.top[0]).filter(t => t.name), hb = prof.habits.filter(x => x.name).map(x => P.habitRate(x, days, getDay, today)), en = ds.map(d => d.energy).filter(Boolean);
  const due = hb.reduce((n, x) => n + x.due, 0), t = P.timeByCat(prof, days, getDay), all = Object.values(t).reduce((a, b) => a + b, 0);
  return { main: [main.filter(x => x.done).length, main.length], weeks: [wi.filter(x => x.done).length, wi.length], habits: due ? hb.reduce((n, x) => n + x.done, 0) / due : null, closed: ds.filter(d => d.closed).length, energy: en.length ? en.reduce((a, b) => a + b, 0) / en.length : null, t, strat: all ? t.strategia / all : null };
}
const fig = (v, l) => h('div', {}, h('b', {}, v), h('span', {}, l));
function monthView() {
  const ym = P.ym(V.d), key = 'month-' + ym, days = P.monthDays(ym), st = monthStats(ym), today = P.today(), nx = 'month-' + P.addMonth(ym, 1);
  doc(key);
  return [
    head(cap(monthName(ym)), pl(days.filter(P.isWork).length, 'dzień roboczy', 'dni robocze', 'dni roboczych'), 'miesiąc'),
    zdanie(key, ['focus'], 'Fokus miesiąca', 'Która jedna zmiana w tym miesiącu będzie miała największy wpływ?'),
    sec('Kalendarz miesiąca', null, h('div', { class: 'kal' }, P.DNI_S.map(x => h('span', { class: 'dz' }, x)), Array.from({ length: P.dow(days[0]) - 1 }, () => h('i')), days.map(s => { const d = getDay(s), hol = P.holiday(s), t = d && d.top[0]; return h('a', { href: hashOf('dzien', s), class: (s === today ? 'dzis ' : '') + (P.isWork(s) ? '' : 'wolny ') + (d && d.closed ? 'zam' : ''), 'aria-label': dateLong(s) + (hol ? ', ' + hol : '') + (d && d.closed ? ', dzień zamknięty' : '') }, h('b', {}, P.date(s).getDate()), hol && h('small', {}, hol), t && t.name && h('span', { class: t.done ? 'zrob' : '' }, t.name)); }))),
    review('month', 'Podsumowanie miesiąca', h('small', {}, 'Ostatni dzień roboczy: ' + dateShort(P.lastWork(ym))), [h('div', { class: 'liczby' }, fig(st.weeks[1] ? st.weeks[0] + ' z ' + st.weeks[1] : '–', 'rezultatów tygodniowych osiągniętych'), fig(st.main[1] ? st.main[0] + ' z ' + st.main[1] : '–', 'dni z osiągniętym fokusem'), fig(pct(st.habits), 'realizacji nawyków'), fig(pct(st.strat), 'czasu na strategię'), fig(st.energy ? P.fmt(st.energy) + ' / 5' : '–', 'średnia energia'), fig(String(st.closed), 'dni zamkniętych')), karta(ocenaObszarow(key, 'Ocena obszarów życia'))],
      { pole: { 'Kolejny miesiąc': h('label', { class: 'pyt' }, h('span', {}, 'Fokus na ' + monthName(P.addMonth(ym, 1))), area(nx, ['focus'], { label: 'Fokus kolejnego miesiąca', ph: 'Która jedna zmiana będzie miała największy wpływ?', rows: 2, class: 'pole' })) } }),
    listaZadan('zad-miesiac', 'Zadania miesiąca', days),
    bilansCzasu(st.t)
  ];
}

/* ---------- Kwartał ---------- */
const LIDER = { strategia: 'Strategia i decyzje', delegowanie: 'Delegowanie', komunikacja: 'Komunikacja i feedback', ludzie: 'Rozwój ludzi', egzekucja: 'Egzekucja', zmiana: 'Zarządzanie zmianą', samoswiadomosc: 'Samoświadomość' };
function quarterView() {
  const q = P.quarter(V.d), key = 'quarter-' + q, d = doc(key), y = q.slice(0, 4), weeks = P.quarterWeeks(q), tw = P.week(P.today()), full = d.items.length >= 3, R = ['pierwszy', 'drugi', 'trzeci', 'czwarty'][q.slice(6) - 1];
  return [
    head(cap(R) + ' kwartał ' + y, pl(P.quarterDays(q).filter(P.isWork).length, 'dzień roboczy', 'dni robocze', 'dni roboczych') + ', ' + P.quarterMonths(q).map(m => P.MIES[+m.slice(5) - 1]).join(', '), 'kwartał'),
    zdanie(key, ['focus'], 'Fokus kwartału', 'Co po tych 13 tygodniach będzie trwale lepsze?'),
    sec('Priorytety', h('small', {}, 'Najwyżej trzy'), d.items.map(it => h('article', { class: 'prio' }, h('div', { class: 'ptop' }, h('div', { class: 'rosn' }, area(key, ['items', it.id, 'name'], { label: 'Priorytet', ph: 'Nazwij rezultat', single: 1, class: 'nazwa' }), prop(key, it)), del(key, ['items'], it.id, it.name)),
      h('ul', { class: 'kr' }, it.krs.map(k => h('li', { class: k.done ? 'zrob' : '' }, P.num(k.target) === null ? check(key, ['items', it.id, 'krs', k.id, 'done'], 'Osiągnięty: ' + k.name) : h('span', { class: 'proc' }, pct(P.krProgress(k))), h('div', { class: 'rosn' }, area(key, ['items', it.id, 'krs', k.id, 'name'], { ph: 'Kluczowy rezultat', label: 'Kluczowy rezultat', single: 1 })),
        /* wskaźniki liczbowe prowadzone są poza planerem; pola zostają tylko tam, gdzie liczby już wpisano */
        [k.start, k.now, k.target].some(x => P.num(x) !== null) && h('span', { class: 'odo' }, inp(key, ['items', it.id, 'krs', k.id, 'start'], { num: 1, ph: 'start', label: 'Wartość startowa' }), inp(key, ['items', it.id, 'krs', k.id, 'now'], { num: 1, ph: 'teraz', label: 'Wartość obecna' }), inp(key, ['items', it.id, 'krs', k.id, 'target'], { num: 1, ph: 'cel', label: 'Wartość docelowa' })), del(key, ['items', it.id, 'krs'], k.id, k.name)))), add(key, ['items', it.id, 'krs'], () => ({ name: '' }), 'Dodaj kluczowy rezultat'))),
      full ? h('p', { class: 'pusto' }, 'Trzy priorytety to limit. Aby dodać nowy, usuń jeden z obecnych.') : add(key, ['items'], () => ({ name: '', krs: [] }), 'Dodaj priorytet')),
    sec('Tygodnie kwartału', h('small', {}, 'Rezultaty przypisane do priorytetów'), h('div', { class: 'przew' }, h('table', { class: 'tab mapa' }, h('thead', {}, h('tr', {}, h('th', {}, 'Priorytet'), weeks.map(w => h('th', { class: w === tw ? 'dzis' : '' }, h('a', { href: '#tydzien-' + w, title: dateShort(P.weekStart(w)) }, +w.slice(6)))))), h('tbody', {}, d.items.filter(i => i.name).map(it => h('tr', {}, h('th', { scope: 'row' }, it.name), weeks.map(w => { const r = (peek('week-' + w) || { items: [] }).items.filter(x => x.q === it.id && x.name), ok = r.filter(x => x.done).length; return h('td', { title: r.map(x => x.name).join('\n') }, r.length ? h('a', { href: '#tydzien-' + w, class: ok === r.length ? 'pelny' : '', 'aria-label': 'Tydzień ' + +w.slice(6) + ': ' + ok + ' z ' + r.length }, ok + '/' + r.length) : ''); }))))))),
    review('quarter', 'Podsumowanie kwartału', h('small', {}, 'Oceny: 1 słabo, 5 bardzo dobrze'), null, { przed: { Leadership: h('div', { class: 'pytania lider' }, Object.entries(LIDER).map(([k, n]) => h('div', { class: 'pyt wiersz' }, h('span', {}, n), rate(key, ['lider', k], 5, n)))) } })
  ];
}

/* ---------- Rok ---------- */
/* Rok trzyma kierunek, nie wyniki: jedna misja, deklaracja i intencje w obszarach życia. Osobiste treści są wyłącznie
   w bazie. Intencje zostają w polu „goals”, bo wskazują na nie priorytety kwartałów; dawne mierniki są w karcie, tylko ich nie pokazujemy. */
function yearStats(y) {
  const pr = [1,2,3,4].flatMap(n => doc('quarter-' + y + '-Q' + n).items).map(P.itemProgress).filter(x => x !== null), today = P.today(), dni = P.yearDays(y);
  const wi = Object.keys(S.docs).filter(k => k.startsWith('week-' + y)).flatMap(k => S.docs[k].data.items).filter(i => i.name);
  const hb = doc('profile').habits.filter(x => x.name).map(x => ({ name: x.name, until: x.until, ...P.habitRate(x, dni, getDay, today) })), due = hb.reduce((n, x) => n + x.due, 0);
  return { hb, liczby: [[pr.length ? pct(pr.reduce((a, b) => a + b, 0) / pr.length) : '–', 'realizacji priorytetów'], [wi.length ? wi.filter(x => x.done).length + ' z ' + wi.length : '–', 'rezultatów tygodniowych'], [due ? pct(hb.reduce((n, x) => n + x.done, 0) / due) : '–', 'realizacji nawyków']] };
}
const MOZLIWOSCI = 'Jakie nowe, ekscytujące możliwości otworzą się przede mną, jeśli…';
/* PDF składa moduł kart /gra2027 w przeglądarce. Puste pola są pomijane. */
const pelne = l => l.filter(x => x[1] && String(x[1]).trim());
const punkty = l => l.map(x => x.name).filter(Boolean).map(x => '• ' + x).join('\n');
const kierunekRoku = d => [['Moja misja', d.focus], [MOZLIWOSCI, d.mozliwosci], ['Moja deklaracja', punkty(d.deklaracja)],
  ...Object.entries(P.AREAS).map(([a, n]) => ['Moje intencje: ' + n.toLowerCase(), [...Object.keys(d.misje).filter(k => P.area(k) === a).map(k => d.misje[k]), punkty(d.goals.filter(g => P.area(g.area) === a))].filter(Boolean).join('\n')])];
function yearPdf(y) {
  const d = doc('year-' + y), st = yearStats(y), nazwy = l => l.map(x => x.name).filter(Boolean);
  const odp = (typ, przed) => P.REVIEWS[typ].map(([g, f, q]) => [przed + q, (d[g] || {})[f]]), byl = d.podroze.filter(x => x.done), plan = d.podroze.filter(x => !x.done);
  const miejsca = [[byl, 'Odwiedzone: '], [plan, 'Przede mną: ']].map(([l, t]) => nazwy(l).length ? t + nazwy(l).join(', ') : '').filter(Boolean).join('\n');
  const okresy = P.insights(Object.fromEntries(Object.keys(S.docs).filter(k => k.startsWith('quarter-' + y) || k.startsWith('month-' + y)).map(k => [k, S.docs[k].data]))).reverse();
  return { tytul: 'Podsumowanie roku ' + y, meta: dateLong(P.today()), osoby: [
    ['', [...kierunekRoku(d),
      ['Podróże', miejsca], ['Rutyny', st.hb.filter(x => !x.until).map(x => '• ' + x.name + (x.due ? ': ' + pct(x.done / x.due) : '')).join('\n')], ['Czego w tym roku nie robię', punkty(d.stop.map(name => ({ name })))]]],
    ['Wnioski z roku', [['Rok w liczbach', st.liczby.filter(x => x[0] !== '–').map(x => '• ' + x[0] + ' ' + x[1]).join('\n')], ...odp('year', ''), ...odp('before', 'Bilans ' + (y - 1) + ': ')]],
    ['Wnioski z kwartałów i miesięcy', okresy.flatMap(e => e.qa.map(([q, t]) => [wTytul(e) + ': ' + q, t]))]
  ].map(([nazwa, p]) => ({ nazwa, pola: pelne(p), notatki: [] })).filter((o, i) => !i || o.pola.length) };
}
async function savePdf(e, nazwa, dok, gotowe) {
  const b = e.currentTarget; b.disabled = true; toast('Przygotowuję PDF…');
  try {
    const m = await import('/gra2027/druk.js?' + WERSJA), zloz = await m.przygotuj();
    await S.adapter.download(nazwa + '.pdf', zloz(dok()), 'application/pdf'); toast(gotowe);
  } catch (x) { toast('Nie udało się przygotować PDF. Sprawdź połączenie i spróbuj ponownie.'); }
  b.disabled = false;
}
function yearView() {
  const y = P.year(V.d), key = 'year-' + y, d = doc(key), prev = peek('year-' + (y - 1)), today = P.today();
  const months = Array.from({ length: 12 }, (_, i) => y + '-' + String(i + 1).padStart(2, '0')), sat = Object.entries(P.holidays(y)).filter(([s]) => P.dow(s) === 6), prof = doc('profile');
  const misje = d.misje, rut = prof.habits.filter(x => x.name && !x.until), pdf = () => btn('Pobierz PDF', e => savePdf(e, 'podsumowanie-roku-' + y, () => yearPdf(y), 'Pobrano podsumowanie roku ' + y + '.'), 'b');
  const POLA = ['focus', 'mozliwosci', 'deklaracja', 'misje', 'goals', 'podroze', 'postawa'], ma = x => POLA.some(f => typeof x[f] === 'string' ? x[f] : Object.keys(x[f] || {}).length);
  const przenies = () => { const n = doc(key); POLA.forEach(f => { if (prev[f] !== undefined) n[f] = P.clone(prev[f]); }); n.goals.forEach(g => ['measure', 'unit', 'base', 'now', 'target'].forEach(f => delete g[f])); touch(key); render(); };
  return [
    head('Rok ' + y, pl(P.yearDays(y).filter(P.isWork).length - sat.length, 'dzień roboczy', 'dni robocze', 'dni roboczych'), 'rok', pdf()),
    !ma(d) && prev && ma(prev) && btn('Przenieś misję, deklarację i intencje z ' + (y - 1), przenies, 'b glowny'),
    zdanie(key, ['focus'], 'Moja misja', 'Kim jestem i dokąd zmierzam?'),
    h('label', { class: 'pyt mozl' }, h('span', {}, MOZLIWOSCI), area(key, ['mozliwosci'], { ph: 'Dokończ zdanie', label: 'Nowe możliwości', rows: 2, class: 'pole' })),
    h('section', { class: 'deklaracja pas' }, h('h2', {}, 'Moja deklaracja'), zdania(key, ['deklaracja'], 'Zdanie deklaracji', 'Jestem…', 'Dodaj zdanie')),
    sec('Moje intencje', null, h('div', { class: 'obszary' },
      Object.entries(P.AREAS).map(([a, n]) => h('article', { class: 'misja' }, h('h3', {}, n), h('div', { class: 'wnetrze' },
        [a, ...Object.keys(misje).filter(k => k !== a && !P.AREAS[k] && P.area(k) === a && misje[k])].map(k => area(key, ['misje', k], { ph: 'Jestem…', label: 'Kim jestem w obszarze: ' + n, single: 1, class: 'tresc' })),
        zdania(key, ['goals'], 'Intencja: ' + n, 'Co tworzę, mam lub robię', 'Dodaj intencję', { tylko: g => P.area(g.area) === a, item: () => ({ area: a, name: '' }), po: g => g.znak && h('small', {}, 'Poznam to po tym, że ' + g.znak) })))))),
    pas(sec('Podróże', h('small', {}, 'Zaznacz odwiedzone'), zdania(key, ['podroze'], 'Miejsce', 'Miejsce', 'Dodaj miejsce', { class: 'miejsca', przed: x => check(key, ['podroze', x.id, 'done'], 'Odwiedzone: ' + x.name) }))),
    sec('Rutyny', h('a', { href: hashOf('nawyki', V.d) }, 'Zmień w Nawykach'), rut.length ? h('ul', { class: 'rutyny' }, rut.map(x => h('li', {}, x.name))) : h('p', { class: 'pusto' }, 'Rutyny dodasz w Nawykach. Pojawią się tu i na stronie każdego dnia.')),
    pas(sec('Przywracanie postawy', h('a', { href: hashOf('dzien', today) }, 'Odpowiedz na stronie dnia'), zdania(key, ['postawa'], 'Pytanie', 'Pytanie, które stawia mnie z powrotem na linii', 'Dodaj pytanie', { class: 'pytpost' }))),
    sec('Czego w tym roku nie robię', h('small', {}, 'Świadome rezygnacje chronią kierunek'), h('ul', { class: 'lista odmowy' }, d.stop.map((_, i) => h('li', {}, inp(key, ['stop', i], { ph: ['Projekt, do którego nie wracam', 'Spotkanie lub raport, z którego rezygnuję', 'Decyzja, której nie podejmuję już osobiście'][i], label: 'Rezygnacja ' + (i + 1) }))))),
    zwijane('bilans', 'bilans', 'Bilans ' + (y - 1) + ' i punkt wyjścia', false,
      h('div', { class: 'pytania' }, P.REVIEWS.before.map(([g, f, q]) => h('label', { class: 'pyt' }, h('span', {}, q), area(key, [g, f], { ph: 'Zapisz wniosek…', label: q, rows: 2, class: 'pole' })))),
      ocenaObszarow(key, 'Obszary życia na początku roku', '0', ', początek')),
    review('year', 'Podsumowanie roku ' + y, pdf(), [h('div', { class: 'liczby male' }, yearStats(y).liczby.map(x => fig(...x))), karta(ocenaObszarow(key, 'Obszary życia na koniec roku', '1', ', koniec'))]),
    sec('Kalendarz roku', h('small', {}, 'Szare pola to weekendy i święta.' + (sat.length ? ' Dzień wolny do odebrania: ' + sat.map(([s, n]) => n + ' (' + dateShort(s) + ')').join(', ') + '.' : '')), h('div', { class: 'rokkal' }, months.map(m => h('div', {}, h('a', { href: '#miesiac-' + m }, h('b', {}, cap(P.MIES[+m.slice(5) - 1])), h('small', {}, P.monthDays(m).filter(P.isWork).length + ' rob.')), h('div', { class: 'mini' }, Array.from({ length: P.dow(m + '-01') - 1 }, () => h('i')), P.monthDays(m).map(s => h('a', { href: hashOf('dzien', s), tabindex: -1, title: dateLong(s) + (P.holiday(s) ? ', ' + P.holiday(s) : ''), class: (s === today ? 'dzis ' : '') + (P.isWork(s) ? '' : P.holiday(s) ? 'swieto ' : 'wolny ') + ((getDay(s) || {}).closed ? 'zam' : '') }, P.date(s).getDate())))))))
  ];
}

/* ---------- Wnioski: archiwum podsumowań i notatek ---------- */
const F = { typ: 'sum', cz: '', q: '', n: 40, rok: '' };
const TYPY = { sum: 'Podsumowania', week: 'Tygodnie', month: 'Miesiące', quarter: 'Kwartały', year: 'Lata', day: 'Dni' };
const pasuje = { sum: t => t !== 'day', week: t => t === 'week', month: t => t === 'month', quarter: t => t === 'quarter', year: t => t === 'year' || t === 'before', day: t => t === 'day' };
const wTytul = e => { const a = e.key.slice(e.key.indexOf('-') + 1); return { week: () => 'Tydzień ' + +a.slice(6), month: () => cap(monthName(a)), quarter: () => 'Kwartał ' + a.slice(6) + ', ' + a.slice(0, 4), year: () => 'Rok ' + a, before: () => 'Bilans roku ' + (a - 1), day: () => cap(P.DNI[P.dow(a) - 1]) + ', ' + dateLong(a) }[e.type](); };
const wAdres = e => hashOf({ week: 'tydzien', month: 'miesiac', quarter: 'kwartal', year: 'rok', before: 'rok', day: 'dzien' }[e.type], e.type === 'before' ? P.add(e.to, 1) : e.type === 'week' ? P.add(e.from, 3) : e.from);
function marked(text, q) {
  if (!q) return text;
  const f = P.fold(text), out = []; let i = 0, j;
  while ((j = f.indexOf(q, i)) >= 0) { out.push(text.slice(i, j), h('mark', {}, text.slice(j, j + q.length))); i = j + q.length; }
  return [...out, text.slice(i)];
}
function insightList() {
  const all = P.insights(Object.fromEntries(Object.entries(S.docs).map(([k, v]) => [k, v.data]))).map(e => F.cz ? { ...e, qa: e.qa.filter(x => x[2] === F.cz) } : e).filter(e => e.qa.length), q = P.fold(F.q.trim());
  const hit = q ? all.filter(e => P.fold(wTytul(e) + '\n' + e.qa.flatMap(x => x.slice(0, 2)).join('\n')).includes(q)) : all, list = hit.filter(e => pasuje[F.typ](e.type));
  const days = F.typ === 'sum' && q ? hit.filter(e => e.type === 'day').length : 0, out = []; let year = '';
  const more = days > 0 && btn('Pokaż ' + pl(days, 'trafienie', 'trafienia', 'trafień') + ' w zapiskach dziennych', () => { F.typ = 'day'; render(); }, 'b');
  if (!list.length) return [h('p', { class: 'pusto' }, q ? 'Brak wyników dla „' + F.q.trim() + '”. Spróbuj krótszego słowa.' : F.typ === 'day' ? 'Tu pojawią się notatki, check-iny i zamknięcia dni.' : 'Tu pojawią się odpowiedzi i notatki z podsumowań. Zacznij od jednego z okresów powyżej.'), more];
  list.slice(0, F.n).forEach(e => {
    if (e.to.slice(0, 4) !== year) out.push(h('h2', {}, year = e.to.slice(0, 4)));
    out.push(h('article', { class: 'wniosek' }, h('div', { class: 'wgl' }, h('h3', {}, marked(wTytul(e), q)), e.type === 'week' && h('small', {}, dateShort(e.from) + ' – ' + dateShort(e.to) + (e.score ? ', ocena ' + e.score + '/5' : '')), h('a', { href: wAdres(e), onclick: () => { jump = e.type === 'before' ? '.bilans' : e.type !== 'day' && '#przeglad'; if (e.type === 'before') OTW.bilans = true; }, 'aria-label': 'Otwórz: ' + wTytul(e) }, 'Otwórz i edytuj')),
      h('dl', {}, e.qa.map(([a, b]) => h('div', { class: a === 'Notatka' ? 'notka' : null }, h('dt', {}, marked(a, q)), h('dd', {}, marked(b, q)))))));
  });
  return [q && h('p', { class: 'pusto' }, 'Znaleziono: ' + list.length), out, list.length > F.n && btn('Pokaż starsze (' + (list.length - F.n) + ')', () => { F.n += 40; render(); }, 'b'), more];
}
/* Pełna dokumentacja: kierunek roku, każde podsumowanie z fokusem i ocenami oraz zapiski z dni, od najstarszych. */
function dokumentacja(zakres) {
  const docs = Object.fromEntries(Object.entries(S.docs).map(([k, v]) => [k, v.data])), wg = new Map(P.insights(docs).map(e => [e.type + ' ' + e.key, e]));
  const oceny = (nazwy, o, dop = '') => Object.entries(nazwy).filter(([k]) => (o || {})[k + dop]).map(([k, n]) => n + ' ' + o[k + dop] + '/5').join(', ');
  const qa = (typ, k) => ((wg.get(typ + ' ' + k) || {}).qa || []).map(x => [x[0], x[1]]);
  const okresy = (typ, y) => Object.keys(docs).filter(k => k.startsWith(typ + '-' + y)).sort().map(k => {
    const d = docs[k], odp = qa(typ, k), tydz = typ === 'week' && P.weekDays(k.slice(5));
    const pola = pelne([['Fokus', typ === 'day' ? odp.length && d.top[0].name : !d.focusProp && d.focus], ['Ocena tygodnia', typ === 'week' && d.score && d.score + '/5'],
      ['Obszary życia', typ === 'month' && oceny(P.AREAS, d.ratings)], ['Ocena przywództwa', typ === 'quarter' && oceny(LIDER, d.lider)], ...odp]);
    return { tytul: wTytul({ type: typ, key: k }) + (tydz ? ', ' + dateShort(tydz[0]) + ' – ' + dateShort(tydz[6]) : ''), pola };
  }).filter(r => r.pola.length);
  const osoby = lataZWpisami().filter(y => !zakres || y === zakres).flatMap(y => {
    const k = 'year-' + y, d = { ...P.make(k), ...docs[k] };
    return [{ nazwa: 'Rok ' + y, pola: pelne(kierunekRoku(d)), rozdzialy: [
      { tytul: 'Bilans roku ' + (y - 1), pola: pelne([['Obszary życia na początku roku', oceny(P.AREAS, d.ratings, '0')], ...qa('before', k)]) },
      { tytul: 'Podsumowanie roku', pola: pelne([['Obszary życia na koniec roku', oceny(P.AREAS, d.ratings, '1')], ...qa('year', k)]) }].filter(r => r.pola.length) },
    ...[['quarter', 'Kwartały'], ['month', 'Miesiące'], ['week', 'Tygodnie'], ['day', 'Zapiski z dni']].map(([t, n]) => ({ nazwa: n + ' ' + y, pola: [], rozdzialy: okresy(t, y) }))];
  }).filter(o => o.pola.length || o.rozdzialy.length);
  return { tytul: 'Wnioski i myśli', meta: (zakres ? 'rok ' + zakres : 'cały okres') + ', ' + dateLong(P.today()), osoby: osoby.map(o => ({ ...o, notatki: [] })) };
}
const lataZWpisami = () => [...new Set(Object.keys(S.docs).filter(k => S.docs[k].rev || S.docs[k].dirty).map(P.keyYear).filter(Boolean))].sort().map(String);
function dokumentBox() {
  const lata = lataZWpisami(); if (!lata.includes(F.rok)) F.rok = '';
  const zloz = fn => e => { const d = dokumentacja(F.rok); d.osoby.length ? fn(e, d) : toast('Nie ma jeszcze wpisów do dokumentu.'); };
  return h('div', { class: 'info dokument' }, h('p', {}, h('b', {}, 'Pełna dokumentacja'), h('small', {}, 'Misja i intencje, wszystkie podsumowania, notatki i zapiski z dni w jednym PDF.')),
    lata.length > 1 && h('select', { id: 'zakres', class: 'pole', 'aria-label': 'Zakres dokumentacji', onchange: e => { F.rok = e.target.value; } }, [['', 'Cały okres'], ...lata.map(y => [y, 'Rok ' + y])].map(([v, n]) => h('option', { value: v, selected: F.rok === v }, n))),
    h('div', { class: 'rzad' }, btn('Pobierz PDF', zloz((e, d) => savePdf(e, 'wnioski-' + (F.rok || P.today()), () => d, 'Pobrano dokumentację wniosków.')), 'b glowny'),
      S.adapter.wyslij && btn('Wyślij na mój e-mail', zloz(async (e, d) => {
        const b = e.currentTarget; b.disabled = true; toast('Wysyłam…');
        try { toast((await S.adapter.wyslij({ meta: d.meta, osoby: d.osoby.map(({ nazwa, pola, rozdzialy }) => ({ nazwa, pola, rozdzialy })) })).komunikat); } catch (x) { toast(x.code === 'login' ? 'Sesja wygasła. Zaloguj się ponownie i wyślij jeszcze raz.' : 'Nie udało się wysłać. Sprawdź połączenie albo pobierz PDF.'); }
        b.disabled = false;
      }), 'b')));
}
function insightView() {
  const t = P.today(), box = h('div', { id: 'lista-wnioskow', 'aria-live': 'polite' }, insightList());
  const fill = () => box.replaceChildren(...insightList().flat(9).filter(Boolean));
  const s = h('input', { id: 'szukaj', type: 'text', inputmode: 'search', autocomplete: 'off', class: 'pole', placeholder: 'Szukaj w pytaniach, odpowiedziach i notatkach', 'aria-label': 'Szukaj we wnioskach', value: F.q, oninput: () => { F.q = s.value; F.n = 40; fill(); } });
  return [
    head('Wnioski', 'Wszystkie podsumowania i notatki, od najnowszych'),
    dokumentBox(),
    h('div', { class: 'rzad' }, h('span', { class: 'uzup' }, 'Uzupełnij podsumowanie:'), [['tydzien', 'Ten tydzień'], ['miesiac', cap(P.MIES[+t.slice(5, 7) - 1])], ['kwartal', 'Kwartał ' + P.quarter(t).slice(6)], ['rok', 'Rok ' + P.year(t)]].map(([v, n]) => h('a', { class: 'b', href: hashOf(v, t), onclick: () => { jump = '#przeglad'; } }, n))),
    h('div', { class: 'filtr' }, s, h('select', { id: 'czesc', class: 'pole', 'aria-label': 'Rodzaj refleksji', onchange: e => { F.cz = e.target.value; F.n = 40; fill(); } }, [['', 'Wszystkie odpowiedzi'], ...P.REFLEKSJE.map(x => [x, x])].map(([v, n]) => h('option', { value: v, selected: F.cz === v }, n))),
      h('div', { class: 'typy', role: 'group', 'aria-label': 'Rodzaj wpisów' }, Object.entries(TYPY).map(([k, n]) => h('button', { type: 'button', class: 'b', id: 'typ-' + k, 'aria-pressed': String(F.typ === k), onclick: () => { F.typ = k; F.n = 40; render(); } }, n)))),
    box
  ];
}

/* ---------- Nawyki ---------- */
function habitView() {
  const ym = P.ym(V.d), days = P.monthDays(ym), prof = doc('profile'), today = P.today(), act = prof.habits.filter(x => x.name && (!x.until || x.until > days[0]) && x.since <= days[days.length - 1]);
  const last = P.between(P.add(today, -29), today);
  return [
    head('Nawyki, ' + monthName(ym), 'Kliknij pole dnia, aby oznaczyć wykonanie', 'miesiąc'),
    act.length ? h('div', { class: 'przew nawyki' }, h('table', { class: 'tab siatka' }, h('thead', {}, h('tr', {}, h('th', {}, 'Nawyk'), days.map(s => h('th', { class: s === today ? 'dzis' : '' }, h('small', {}, P.DNI_S[P.dow(s) - 1]), P.date(s).getDate())), h('th', {}, 'Razem'))), h('tbody', {}, act.map(x => { const r = P.habitRate(x, days, getDay, today); return h('tr', {}, h('th', { scope: 'row' }, x.name), days.map(s => h('td', { class: P.due(x, s) ? '' : 'nie' }, P.due(x, s) ? check('day-' + s, ['habits', x.id], x.name + ', ' + dateLong(s), { disabled: s > today }) : '')), h('td', { class: 'suma' }, pct(r.rate), h('small', {}, r.due ? r.done + ' z ' + r.due : ''))); })))) : h('p', { class: 'pusto' }, 'Brak aktywnych nawyków w tym miesiącu. Dodaj pierwszy poniżej.'),
    sec('Stan na dziś', null, h('ul', { class: 'seria' }, act.map(x => { const r = P.habitRate(x, last, getDay, today), n = P.streak(x, getDay, today); return h('li', {}, h('div', {}, h('b', {}, x.name), x.mini && h('small', {}, 'Wersja minimum: ' + x.mini)), h('div', {}, h('strong', {}, n), h('small', {}, n === 1 ? 'raz z rzędu' : 'razy z rzędu')), h('div', {}, meter(r.rate, 'Ostatnie 30 dni'), h('small', {}, 'Ostatnie 30 dni: ' + pct(r.rate)))); })),
      h('p', { class: 'uwaga' }, 'Zasada: opuszczenie jednego dnia jest przerwą, dwóch z rzędu to początek nowego nawyku. W trudny dzień wystarczy wersja minimum i można ją zaznaczyć jako wykonanie.')),
    habitEditor()
  ];
}
function dayPick(key, path) {
  const v = at(doc(key), path) || [];
  return h('div', { class: 'dniwyb', role: 'group', 'aria-label': 'Dni tygodnia' }, P.DNI_S.map((n, i) => h('button', { type: 'button', id: fid(key, path) + i, 'aria-pressed': String(v.includes(i + 1)), 'aria-label': P.DNI[i], onclick: () => { put(key, path, v.includes(i + 1) ? v.filter(x => x !== i + 1) : [...v, i + 1].sort()); renderSoon(); } }, n)));
}
function habitEditor() {
  const k = 'profile', p = doc(k), on = p.habits.filter(x => !x.until), off = p.habits.filter(x => x.until);
  return sec('Definicje nawyków', h('small', {}, 'Najlepiej do pięciu jednocześnie'), h('div', { class: 'defs' }, on.map(x => h('article', {}, h('div', { class: 'ptop' }, h('div', { class: 'rosn' }, inp(k, ['habits', x.id, 'name'], { ph: 'Nazwa nawyku', label: 'Nazwa nawyku', class: 'nazwa' }), prop(k, x)), btn('Zakończ', () => { x.until = P.today(); touch(k); render(); toast('Zakończono. Historia zostaje zachowana.', 'Cofnij', () => { delete x.until; touch(k); render(); }); }, 'link', 'Zakończ nawyk: ' + x.name)), h('label', { class: 'pyt' }, h('span', {}, 'Kiedy i po czym'), inp(k, ['habits', x.id, 'cue'], { ph: 'Po czym go wykonuję?', label: 'Sygnał' })), h('label', { class: 'pyt' }, h('span', {}, 'Wersja minimum'), inp(k, ['habits', x.id, 'mini'], { ph: 'Co zrobię w najtrudniejszy dzień?', label: 'Wersja minimum' })), dayPick(k, ['habits', x.id, 'days'])))),
    add(k, ['habits'], () => ({ name: '', cue: '', mini: '', days: [1,2,3,4,5], since: P.today() }), 'Dodaj nawyk'),
    off.length > 0 && h('details', {}, h('summary', {}, 'Zakończone (' + off.length + ')'), h('ul', { class: 'lista' }, off.map(x => h('li', {}, h('span', { class: 'rosn' }, x.name), btn('Wznów', () => { delete x.until; touch(k); render(); }, 'link'))))));
}

/* ---------- Fundament ---------- */
function analysis() {
  const p = doc('profile'), b = P.balance(p), y = P.year(V.d), yd = doc('year-' + y), r = [];
  const all = Object.values(b.cats).reduce((a, c) => a + c, 0);
  const misje = Object.keys(P.AREAS).filter(a => yd.misje[a]).length, wszystkie = Object.keys(P.AREAS).length;
  const from = P.today() > y + '-01-01' ? P.today() : y + '-01-01', cl = {};
  P.between(from, y + '-12-31').forEach(s => P.clashes(P.agenda(p, s)).forEach(([a, c]) => { const k = '„' + a.name + '” i „' + c.name + '”'; (cl[k] = cl[k] || []).push(s); }));
  const busy = b.work ? b.inside / b.work : 0, noDeep = [1,2,3,4,5].filter(d => b.free[d] < 90), act = p.habits.filter(x => !x.until && x.name).length;
  r.push([busy <= .5, pct(busy) + ' godzin pracy zajmują stałe zobowiązania', busy <= .5 ? 'Zostaje ' + hrs(b.work - b.inside) + ' tygodniowo na priorytety i sprawy bieżące.' : 'Na priorytety zostaje mniej niż połowa tygodnia. Skróć lub oddaj jedno spotkanie.']);
  r.push([b.cats.strategia / 60 >= 4, hrs(b.cats.strategia) + ' tygodniowo na strategię', b.cats.strategia / 60 >= 4 ? 'Ten czas jest zarezerwowany, zanim tydzień wypełnią sprawy operacyjne.' : 'Przyjęty próg to 4 h. Dodaj jeden blok 90 minut.']);
  r.push([!noDeep.length, noDeep.length ? 'Brak 90 minut bez przerwy: ' + noDeep.map(d => P.DNI[d - 1]).join(', ') : 'Każdy dzień roboczy ma co najmniej 90 minut bez przerw', 'Najdłuższe wolne bloki: ' + [1,2,3,4,5].map(d => P.DNI_S[d - 1] + ' ' + hrs(b.free[d])).join(', ') + '.']);
  r.push([b.outside / 60 <= 8, hrs(b.outside) + ' tygodniowo poza godzinami pracy', b.outside / 60 <= 8 ? 'Poniżej przyjętego progu 8 h. Pilnuj, aby w tygodniu pozostał jeden dzień całkowicie wolny.' : 'Przyjęty próg to 8 h. Ogranicz liczbę zobowiązań wieczornych i weekendowych.']);
  Object.entries(cl).forEach(([k, d]) => r.push([false, pl(d.length, 'zbieg terminów', 'zbiegi terminów', 'zbiegów terminów') + ' do końca ' + y, k + ': ' + d.map(dateShort).join(', ') + '. W te dni połącz spotkania lub przesuń jedno.']));
  r.push([!!yd.focus, yd.focus ? 'Misja jest zapisana' : 'Brak misji', yd.focus ? 'Widzisz ją na stronie każdego dnia, tygodnia, miesiąca i kwartału.' : 'Jedno zdanie o tym, kim jesteś i dokąd zmierzasz, ułatwia decyzję, czemu powiedzieć „nie”.', hashOf('rok', V.d)]);
  r.push([misje === wszystkie, misje + ' z ' + wszystkie + ' obszarów życia ma zapisaną intencję', misje === wszystkie ? 'Wracaj do nich raz na kwartał i sprawdzaj, czy trzymasz kierunek.' : 'Zacznij zdanie od „Jestem…”.', hashOf('rok', V.d)]);
  r.push([act <= 5, pl(act, 'aktywny nawyk', 'aktywne nawyki', 'aktywnych nawyków'), act <= 5 ? 'Liczba możliwa do utrzymania.' : 'Przy większej liczbie spada regularność. Zostaw pięć najważniejszych.', hashOf('nawyki', V.d)]);
  return { r, b, all };
}
function foundView() {
  const k = 'profile', p = doc(k), A = analysis(), from = +p.planFrom, to = +p.planTo + 1, H = 44, props = p.commitments.filter(x => x.prop).length;
  return [
    head('Fundament', 'Zobowiązania i rytm pracy, z których planer buduje każdy tydzień'),
    emptyBox(),
    sec('Analiza', h('small', {}, 'Przelicza się po każdej zmianie'), h('ul', { class: 'analiza' }, A.r.map(([ok, t, x, l]) => h('li', { class: ok ? 'ok' : 'uw' }, h('span', { class: 'znak', role: 'img', 'aria-label': ok ? 'W porządku' : 'Do decyzji' }, ok ? '✓' : '!'), h('div', {}, h('b', {}, t), h('p', {}, x, l && h('a', { href: l }, ' Otwórz')))))) ),
    sec('Wzorcowy tydzień', h('small', {}, 'Jasne tło to godziny pracy'), h('div', { class: 'przew' }, h('div', { class: 'wzor', style: `--h:${H}px;height:${(to - from) * H + 30}px` }, h('div', { class: 'osie' }, Array.from({ length: to - from }, (_, i) => h('span', { style: `top:${i * H + 30}px` }, String(from + i).padStart(2, '0')))), [1,2,3,4,5,6,7].map(d => h('div', { class: 'kol' }, h('b', {}, P.DNI_S[d - 1]), d < 6 && h('i', { style: `top:${(P.hm(p.start) / 60 - from) * H + 30}px;height:${Math.max(0, P.hm(p.end) - P.hm(p.start)) / 60 * H}px` }), p.commitments.filter(c => c.name && c.kind === 'tydzien' && c.days.includes(d)).map(c => h('span', { class: 'blok ' + c.cat + (+c.min < 40 ? ' niski' : ''), title: c.time + ' ' + c.name + ', ' + c.min + ' min, ' + P.CATS[c.cat], style: `top:${(P.hm(c.time) / 60 - from) * H + 30}px;height:${Math.max(18, c.min / 60 * H - 2)}px` }, c.name))))))),
    sec('Stałe zobowiązania', props > 0 && btn('Zatwierdź wszystkie propozycje (' + props + ')', () => { p.commitments.forEach(x => delete x.prop); touch(k); render(); }, 'link'), h('ul', { class: 'zobow' }, p.commitments.map(c => h('li', {}, h('div', { class: 'rosn' }, inp(k, ['commitments', c.id, 'name'], { ph: 'Nazwa zobowiązania', label: 'Nazwa zobowiązania', class: 'nazwa' }), prop(k, c)), h('div', { class: 'zpola' }, sel(k, ['commitments', c.id, 'cat'], P.CATS, { label: 'Kategoria' }), sel(k, ['commitments', c.id, 'kind'], P.KINDS, { label: 'Częstotliwość' }), c.kind === 'tydzien' && dayPick(k, ['commitments', c.id, 'days']), inp(k, ['commitments', c.id, 'time'], { type: 'time', label: 'Godzina', re: 1 }), h('label', { class: 'min' }, inp(k, ['commitments', c.id, 'min'], { num: 1, label: 'Czas trwania w minutach' }), 'min')), del(k, ['commitments'], c.id, c.name)))),
      h('div', { class: 'rzad' }, add(k, ['commitments'], () => ({ name: '', kind: 'tydzien', days: [1], time: '10:00', min: 60, cat: 'operacje' }), 'Dodaj zobowiązanie'), btn('Pobierz do kalendarza (.ics)', () => S.adapter.download('planer-zobowiazania.ics', P.ics(p, P.today()), 'text/calendar'), 'b cichy'))),
    h('div', { class: 'dwa rowne' }, sec('Czas według kategorii', h('small', {}, 'Średnio na tydzień'), timeBars(A.b.cats)),
      sec('Rytm pracy', p.hoursProp && h('span', { class: 'prop' }, 'Propozycja', btn('Zatwierdź', () => { delete p.hoursProp; touch(k); render(); }, 'link')), h('div', { class: 'pola' }, [['start', 'Początek pracy', 'time'], ['end', 'Koniec pracy', 'time']].map(([f, l, t]) => h('label', { class: 'pyt' }, h('span', {}, l), inp(k, [f], { type: t, label: l, re: 1, live: () => delete p.hoursProp }))), [['planFrom', 'Plan dnia od godziny', 5, 11], ['planTo', 'Plan dnia do godziny', 15, 23]].map(([f, l, a, b]) => h('label', { class: 'pyt' }, h('span', {}, l), sel(k, [f], Object.fromEntries(Array.from({ length: b - a + 1 }, (_, i) => [a + i, a + i + ':00'])), { num: 1, label: l })))), p.direction && ask(k, ['direction'], 'Kierunek na trzy lata: gdzie chcę być zawodowo i prywatnie?', '', 3))),
    sec('Kopia danych', h('small', {}, 'Wszystkie lata w jednym pliku'), h('div', { class: 'rzad' }, btn('Pobierz kopię', async () => { await flush(); try { await S.adapter.download('planer-kopia-' + P.today() + '.json', JSON.stringify({ planer: 1, data: P.today(), docs: await S.adapter.exportAll() }), 'application/json'); } catch (e) { toast('Nie udało się pobrać kopii. Spróbuj ponownie.'); } }), filePick('Wczytaj kopię', 'b plik')))
  ];
}
const filePick = (t, c) => h('label', { class: c }, t, h('input', { type: 'file', accept: '.json,application/json', onchange: e => restore(e.target) }));
function emptyBox() {
  const p = doc('profile'); if (p.commitments.length || p.habits.length) return null;
  if (S.adapter.klient) return h('div', { class: 'info start' }, h('p', {}, h('b', {}, 'Planer jest jeszcze pusty. '), 'Zacznij od roku: zapisz misję i intencje. Potem dodaj stałe zobowiązania w Fundamencie i nawyki w Nawykach.'),
    V.view !== 'rok' && h('div', { class: 'rzad' }, h('a', { class: 'b glowny', href: hashOf('rok', P.today()) }, 'Zacznij od roku')));
  return h('div', { class: 'info start' }, h('p', {}, h('b', {}, 'Planer jest jeszcze pusty. '), 'Wczytaj plik z planem startowym albo dodaj zobowiązania w Fundamencie, a nawyki w Nawykach.'),
    h('div', { class: 'rzad' }, filePick('Wczytaj plan startowy', 'b plik glowny'), V.view !== 'fundament' && h('a', { class: 'b', href: '#fundament' }, 'Otwórz Fundament')));
}
async function restore(input) {
  const f = input.files[0]; input.value = ''; if (!f) return;
  let j; try { j = JSON.parse(await f.text()); } catch (e) {}
  const karty = x => j && j.planer === 1 && x && typeof x === 'object' ? Object.keys(x).filter(k => /^(profile|(year-\d{4})|(quarter-\d{4}-Q[1-4])|(month-\d{4}-\d\d)|(week-\d{4}-W\d\d)|(day-\d{4}-\d\d-\d\d))$/.test(k) && x[k] && typeof x[k] === 'object') : [];
  const ks = karty(j && j.docs), up = karty(j && j.dopisz);
  const wczytaj = async (keys, nowa, co) => {
    try { await Promise.all([...new Set(keys.map(P.keyYear))].map(y => loadYear(y))); } catch (e) { return toast('Brak połączenia. Niczego nie zmieniono, spróbuj ponownie.'); }
    keys.forEach(k => { const d = S.docs[k] || (doc(k), S.docs[k]); d.data = nowa(k, d.data); d.dirty = true; d.seq = (d.seq || 0) + 1; });
    pendWrite(); status('zapis'); render(); await flush(); toast(S.status === 'ok' ? co + '.' : co + '. Zapis na serwerze zostanie ponowiony.');
  };
  if (up.length && !ks.length) return confirmBox('Dopisać treści z pliku?', 'Plik uzupełni puste pola i dopisze brakujące pozycje. Nie zmieni Twoich wpisów ani zatwierdzonych pozycji. Niezatwierdzone propozycje znikną z list, które plik uzupełnia, a proponowane nawyki przejdą do zakończonych.', 'Dopisz treści', () => wczytaj(up, (k, d) => P.dopisz(k, d, j.dopisz[k], P.today()), 'Dopisano treści'));
  if (!ks.length) return toast('Ten plik nie jest kopią planera.');
  confirmBox('Wczytać kopię z ' + (j.data || 'pliku') + '?', 'Kopia zastąpi ' + pl(ks.length, 'kartę', 'karty', 'kart') + ' planera (dni, tygodnie, misje). Karty, których nie ma w kopii, pozostaną bez zmian.', 'Wczytaj kopię', () => wczytaj(ks, k => ({ ...P.make(k), ...j.docs[k] }), 'Wczytano kopię'));
}

/* ---------- Render ---------- */
const VIEWS = { dzien: dayView, tydzien: weekView, miesiac: monthView, kwartal: quarterView, rok: yearView, nawyki: habitView, wnioski: insightView, fundament: foundView };
function render() {
  const a = document.activeElement, id = a && a.id, pos = a && a.selectionStart, sy = scrollY, xs = [...document.querySelectorAll('.przew')].map(e => e.scrollLeft);
  fits = [];
  const out = VIEWS[V.view]();
  $('#widok').replaceChildren(...[out].flat(9).filter(Boolean)); $('#widok').className = 'w-' + V.view;
  renderBar();
  document.title = ($('h1') || {}).textContent + ' | Planer';
  fits.forEach(f => f());
  document.querySelectorAll('.przew').forEach((e, i) => { if (xs[i]) e.scrollLeft = xs[i]; });
  window.scrollTo(0, sy);
  const f = id && document.getElementById(id); if (f) { f.focus({ preventScroll: true }); try { if (pos !== null && f.type === 'text') f.setSelectionRange(pos, pos); } catch (e) {} }
}
let rs = 0; function renderSoon() { clearTimeout(rs); rs = setTimeout(render, 30); }

async function start(adapter) {
  S.adapter = adapter;
  buildBar(adapter.links);
  $('#stan').hidden = true;
  addEventListener('hashchange', route);
  addEventListener('resize', () => fits.forEach(f => f()));
  document.fonts && document.fonts.ready.then(() => fits.forEach(f => f()));
  addEventListener('online', flush);
  addEventListener('pagehide', () => { if (S.status !== 'ok') flush(); });
  let seen = P.today(), lastSync = Date.now();
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') { if (S.status !== 'ok') flush(); return; }
    if (S.status === 'login' || S.status === 'blad') return flush();
    if (Date.now() - lastSync < 20000 || S.status !== 'ok') return; lastSync = Date.now();
    try { await Promise.all([0, ...Object.keys(S.years).map(Number).filter(Boolean)].map(y => loadYear(y, true))); } catch (e) { return; }
    await przeniesZalegle();
    const t = P.today(); if (V.view === 'dzien' && V.d === seen && t !== seen) { seen = t; return go('dzien', t); } seen = t; render();
  });
  await route();
}
window.PlanerApp = { start, _S: S, _V: V, flush };
})();
