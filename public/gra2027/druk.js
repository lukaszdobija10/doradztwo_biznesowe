// PDF z podsumowaniem sesji. Powstaje w przeglądarce, więc notatki nie trafiają
// na serwer. Litery to Roboto (druk-400.ttf, druk-700.ttf), a druk.json mówi,
// który znak ma jaki numer w foncie i jaką szerokość.
// Z tego samego modułu korzysta planer (podsumowanie roku w public/planer/app.js).
const B = "/gra2027/";
const W = 595.28, H = 841.89, L = 57, DOL = 74, SZER = W - 2 * L;
const GRAFIT = "0.114 0.118 0.125", SZARY = "0.369 0.384 0.4", LIMONKA = "0.667 0.859 0.09", LINIA = "0.851 0.851 0.839";
const n = (x) => (Math.round(x * 100) / 100).toString();
const bajty = (t) => Uint8Array.from(t, (c) => c.charCodeAt(0) & 255);

async function logo() {
  const o = new Image();
  o.src = B + "logo.png";
  await o.decode();
  const p = document.createElement("canvas");
  p.width = o.naturalWidth;
  p.height = o.naturalHeight;
  const k = p.getContext("2d");
  k.fillStyle = "#1d1e20";
  k.fillRect(0, 0, p.width, p.height);
  k.drawImage(o, 0, 0);
  return { w: p.width, h: p.height, dane: bajty(atob(p.toDataURL("image/jpeg", 0.92).split(",")[1])) };
}

/** Wczytuje font i logo. Zwraca funkcję, która od razu składa plik. */
export async function przygotuj() {
  const plik = async (nazwa) => {
    const r = await fetch(B + nazwa);
    if (!r.ok) throw new Error(nazwa);
    return r;
  };
  const [opis, f4, f7, znak] = await Promise.all([
    plik("druk.json").then((r) => r.json()),
    plik("druk-400.ttf").then((r) => r.arrayBuffer()),
    plik("druk-700.ttf").then((r) => r.arrayBuffer()),
    logo(),
  ]);
  const pliki = { 400: new Uint8Array(f4), 700: new Uint8Array(f7) };
  return (dok) => zloz(dok, opis, pliki, znak);
}

/** dok: { tytul, meta, osoby: [{ nazwa, pola: [[etykieta, tekst]], notatki: [[pytanie, odpowiedz]] }] } */
function zloz(dok, opis, pliki, znak) {
  const uzyte = { 400: new Map(), 700: new Map() };
  const strony = [];
  let s, y;

  const litera = (waga, c) => opis[waga].znaki[c] || opis[waga].znaki["?"];
  // NFC, bo iPhone potrafi zapisać „ą” jako dwa znaki. Emoji nie ma w foncie.
  const czysty = (t) => String(t).normalize("NFC").replace(/\r\n?/g, "\n").replace(/\t/g, "  ").replace(/[\u200b-\u200d\ufe0f]/g, "");
  const dlugosc = (t, waga, r) => [...t].reduce((a, c) => a + litera(waga, c)[1], 0) * r / 1000;

  const nowa = () => strony.push((s = [])) && (y = H - 57);
  const pisz = (t, x, yy, r, waga = 400, kolor = GRAFIT) => {
    let hex = "";
    for (const c of t) {
      const [id] = litera(waga, c);
      uzyte[waga].set(id, opis[waga].znaki[c] ? c : "?");
      hex += id.toString(16).padStart(4, "0");
    }
    s.push(`BT /F${waga} ${n(r)} Tf ${kolor} rg ${n(x)} ${n(yy)} Td <${hex}> Tj ET`);
  };
  const pole = (x, yy, w, h, kolor) => s.push(`${kolor} rg ${n(x)} ${n(yy)} ${n(w)} ${n(h)} re f`);

  const lam = (t, r, waga, szer) => {
    const wynik = [];
    for (const akapit of czysty(t).split("\n")) {
      let w = "";
      for (let slowo of akapit.split(/ +/)) {
        if (w && dlugosc(w + " " + slowo, waga, r) <= szer) { w += " " + slowo; continue; }
        if (w) { wynik.push(w); w = ""; }
        // Słowo dłuższe niż wiersz, np. adres strony.
        while (dlugosc(slowo, waga, r) > szer) {
          const c = [...slowo];
          let i = c.length;
          while (i > 1 && dlugosc(c.slice(0, i).join(""), waga, r) > szer) i--;
          wynik.push(c.slice(0, i).join(""));
          slowo = c.slice(i).join("");
        }
        w = slowo;
      }
      wynik.push(w);
    }
    return wynik;
  };
  /** Tekst z przenoszeniem na kolejne strony. `razem`: tyle miejsca musi zostać pod spodem. */
  const tekst = (t, r, { waga = 400, kolor = GRAFIT, razem = 0 } = {}) => {
    const wiersze = lam(t, r, waga, SZER), skok = r * 1.45;
    if (y - wiersze.length * skok - razem < DOL && wiersze.length < 12) nowa();
    for (const w of wiersze) {
      if (y - skok < DOL) nowa();
      y -= skok;
      pisz(w, L, y + r * 0.3, r, waga, kolor);
    }
  };
  const wpis = (pytanie, odpowiedz) => {
    y -= 12;
    // Pytanie nie może zostać na dole strony bez odpowiedzi; bardzo długa dzieli się między strony.
    const ile = lam(odpowiedz, 11, 400, SZER).length;
    tekst(pytanie, 11, { waga: 700, razem: (ile < 12 ? ile : 3) * 11 * 1.45 + 2 });
    y -= 1;
    tekst(odpowiedz, 11);
  };

  dok.osoby.forEach((o, i) => {
    // Każda osoba od nowej strony, żeby dało się wydać jej tylko jej kartkę.
    nowa();
    if (!i) {
      pole(0, H - 84, W, 84, GRAFIT);
      pole(0, H - 89, W, 5, LIMONKA);
      const h = 34;
      s.push(`q ${n(h * znak.w / znak.h)} 0 0 ${h} ${L} ${n(H - 59)} cm /Logo Do Q`);
      y = H - 120;
    }
    tekst(o.nazwa || dok.tytul, 28, { waga: 700 });
    tekst(o.nazwa ? `${dok.tytul}, ${dok.meta}` : dok.meta, 11, { kolor: SZARY });
    y -= 8;
    for (const [e, t] of o.pola) wpis(e, t);
    if (o.notatki.length) {
      y -= 26;
      tekst("Notatki z kart", 16, { waga: 700, razem: 60 });
      for (const [p, t] of o.notatki) wpis(p, t);
    }
  });

  strony.forEach((st, i) => {
    s = st;
    pole(L, 54, SZER, 0.7, LINIA);
    pisz("lukaszdobija.pl", L, 38, 9, 400, SZARY);
    const nr = `${i + 1} z ${strony.length}`;
    pisz(nr, W - L - dlugosc(nr, 400, 9), 38, 9, 400, SZARY);
  });

  // Składanie pliku. Numery obiektów: 1 katalog, 2 lista stron, 3 logo, 4 opis, 5–14 fonty, dalej strony.
  const czesci = [], miejsca = [];
  let ile = 0;
  const dodaj = (x) => { const b = typeof x === "string" ? bajty(x) : x; czesci.push(b); ile += b.length; };
  const obiekt = (nr, slownik, strumien) => {
    miejsca[nr] = ile;
    dodaj(`${nr} 0 obj\n`);
    if (strumien) {
      dodaj(`<<${slownik}/Length ${strumien.length}>>\nstream\n`);
      dodaj(strumien);
      dodaj("\nendstream\nendobj\n");
    } else dodaj(`<<${slownik}>>\nendobj\n`);
  };
  const utf16 = (t) => [...Array(t.length)].map((_, i) => t.charCodeAt(i).toString(16).padStart(4, "0")).join("");

  dodaj("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
  obiekt(1, "/Type/Catalog/Pages 2 0 R/Lang(pl)/ViewerPreferences<</DisplayDocTitle true>>");
  obiekt(2, `/Type/Pages/Count ${strony.length}/Kids[${strony.map((_, i) => `${15 + 2 * i} 0 R`).join(" ")}]`);
  obiekt(3, `/Type/XObject/Subtype/Image/Width ${znak.w}/Height ${znak.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, znak.dane);
  obiekt(4, `/Title<feff${utf16(`${dok.tytul}, ${dok.meta}`)}>/Creator(lukaszdobija.pl)`);
  [400, 700].forEach((waga, i) => {
    const a = 5 + i * 5, o = opis[waga], nazwa = `/Roboto-${waga === 400 ? "Regular" : "Bold"}`;
    const szer = Object.fromEntries(Object.values(o.znaki));
    const mapa = [...uzyte[waga]], grupy = [];
    for (let k = 0; k < mapa.length; k += 100) grupy.push(mapa.slice(k, k + 100));
    obiekt(a, `/Type/Font/Subtype/Type0/BaseFont${nazwa}/Encoding/Identity-H/DescendantFonts[${a + 1} 0 R]/ToUnicode ${a + 4} 0 R`);
    obiekt(a + 1, `/Type/Font/Subtype/CIDFontType2/BaseFont${nazwa}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/CIDToGIDMap/Identity/FontDescriptor ${a + 2} 0 R/W[${mapa.map(([id]) => `${id}[${szer[id]}]`).join("")}]`);
    obiekt(a + 2, `/Type/FontDescriptor/FontName${nazwa}/Flags 32/FontBBox[${o.bbox.join(" ")}]/ItalicAngle 0/Ascent ${o.asc}/Descent ${o.desc}/CapHeight 711/StemV ${waga === 400 ? 80 : 140}/FontFile2 ${a + 3} 0 R`);
    obiekt(a + 3, `/Length1 ${pliki[waga].length}`, pliki[waga]);
    obiekt(a + 4, "", bajty(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n${grupy.map((g) => `${g.length} beginbfchar\n${g.map(([id, c]) => `<${id.toString(16).padStart(4, "0")}> <${utf16(c)}>`).join("\n")}\nendbfchar`).join("\n")}\nendcmap end end`));
  });
  strony.forEach((st, i) => {
    const a = 15 + 2 * i;
    obiekt(a, `/Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${a + 1} 0 R/Resources<</Font<</F400 5 0 R/F700 10 0 R>>/XObject<</Logo 3 0 R>>>>`);
    obiekt(a + 1, "", bajty(st.join("\n")));
  });
  const xref = ile, razem = 15 + 2 * strony.length;
  dodaj(`xref\n0 ${razem}\n0000000000 65535 f \n`);
  for (let i = 1; i < razem; i++) dodaj(`${String(miejsca[i]).padStart(10, "0")} 00000 n \n`);
  dodaj(`trailer\n<</Size ${razem}/Root 1 0 R/Info 4 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(czesci, { type: "application/pdf" });
}
