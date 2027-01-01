{
// Znaczniki okresu: {w}=w ostatnim…, {z}=z ostatniego…, {o}=ostatni…, {n}=w najbliższym…, {b}=najbliższy…, {za}=za…
const T={m:{w:"w ostatnim miesiącu",z:"z ostatniego miesiąca",o:"ostatni miesiąc",n:"w najbliższym miesiącu",b:"najbliższy miesiąc",za:"za miesiąc"},k:{w:"w ostatnim kwartale",z:"z ostatniego kwartału",o:"ostatni kwartał",n:"w najbliższym kwartale",b:"najbliższy kwartał",za:"za kwartał"},r:{w:"w ostatnim roku",z:"z ostatniego roku",o:"ostatni rok",n:"w najbliższym roku",b:"najbliższy rok",za:"za rok"}};
const C=[
["Bilans",["Jaki tytuł nosiłby film o Twoim życiu {w}?","Z czego czujesz największą dumę, choć niewiele osób o tym wie?","Co {w} przyniosło Ci największe rozczarowanie?","Która decyzja {z} okazała się najlepsza?","Co warto byłoby zrobić inaczej, gdyby {o} zaczynał się od nowa?","Kto miał na Ciebie największy wpływ {w}?","W jakich momentach czujesz, że naprawdę żyjesz?","Co kosztowało Cię najwięcej energii, a nie było tego warte?","Jaką najważniejszą lekcję wynosisz {z}?","Za co możesz sobie podziękować?"]],
["Kariera i pieniądze",["Na ile Twoje życie zawodowe przypomina plan sprzed pięciu lat?","Czy Twoja praca jest nadal wyborem, czy już przyzwyczajeniem?","Jaki byłby Twój następny krok zawodowy, gdyby porażka nie była możliwa?","Ile pieniędzy potrzebujesz, żeby powiedzieć: mam wystarczająco?","Czego nie chcesz już poświęcać dla kariery?","Co jest dla Ciebie ważniejsze: pieniądze, wolność, prestiż czy poczucie sensu?","Jaki jest Twój największy niewykorzystany potencjał?","Jaka odważna decyzja zawodowa czeka na Ciebie {n}?","Jaka lekcja z dotychczasowej pracy zostanie z Tobą na całe życie?","Czy chcesz, żeby za pięć lat Twoje życie zawodowe wyglądało tak jak dziś?"]],
["Miłość i relacje",["Czego dzisiaj szukasz w miłości, co pięć lat temu nie miało znaczenia?","Czy jesteś dla innych takim człowiekiem, jakiego chcesz spotkać?","Co najbardziej utrudnia Ci budowanie trwałej relacji?","Co budzi w Tobie większy lęk: samotność czy związek z niewłaściwą osobą?","Jakiego zachowania nie akceptujesz już w bliskiej relacji?","Na ile Twoje wymagania wobec drugiej osoby odpowiadają temu, co dajesz od siebie?","Jak wygląda zwykła niedziela z właściwą osobą?","Kogo wartościowego zdarzyło Ci się odrzucić z niewłaściwych powodów?","Ile miejsca na bliską osobę jest naprawdę w Twoim obecnym życiu?","Co chcesz zmienić w swoim podejściu do bliskich relacji {n}?"]],
["Szczerość i rozwój",["W jakiej sprawie najczęściej się oszukujesz?","Co odkładasz od lat, mimo że wiesz, że jest ważne?","Jaką cechę swojego charakteru chcesz zmienić?","Czy żyjesz zgodnie z własnymi wartościami, czy oczekiwaniami innych?","Czego zazdrościsz innym ludziom i co to mówi o Twoich potrzebach?","Jaką prawdę o sobie było Ci najtrudniej zaakceptować?","Co próbujesz udowodnić innym i dlaczego?","Czego najbardziej brakuje Ci w życiu, a czego nie można kupić?","Czy chcesz mieć wśród przyjaciół osobę taką jak Ty? Dlaczego?","Co powiedziałaby Ci dzisiaj Twoja 20-letnia wersja?"]],
["Ludzie i współpraca",["Jakie wspomnienie ze współpracy z innymi cenisz najbardziej?","Jakie pierwsze wrażenie robisz na ludziach i ile jest w nim prawdy?","Kto z Twojego otoczenia zmienił się najbardziej i czego Cię to uczy?","Jaką cechę najbardziej cenisz w osobach, z którymi pracujesz?","Czego uczy Cię osoba, z którą trudno Ci się współpracuje?","Kto z Twojego otoczenia ma potencjał, którego sam nie dostrzega?","Jakiej rady udzielasz innym, choć nie stosujesz jej u siebie?","Jaką rozmowę odkładasz i co Cię to kosztuje?","Jakimi ludźmi chcesz się otaczać za dziesięć lat?","Komu i za co chcesz podziękować?"]],
["Przyszłość i działanie",["Jakie trzy rzeczy muszą się wydarzyć, żeby {b} był wyjątkowy?","Kim chcesz się stać, a nie tylko co chcesz osiągnąć?","Co musisz zostawić za sobą?","Jaki jeden nawyk najbardziej zmieniłby Twoje życie?","Jakie marzenie nadal jest dla Ciebie ważne, choć nic z nim nie robisz?","Co zrobisz {n} po raz pierwszy w życiu?","Jak ma wyglądać Twój dobry, zwyczajny dzień {za}?","Co zrobisz w tym tygodniu, żeby zwiększyć szanse na to, na czym Ci zależy?","Jaką obietnicę składasz dzisiaj sobie?","Za co chcesz wznieść toast {za}?"]]];
const D=["Co jeszcze?","Jaki konkretny przykład to pokazuje?","Co jest w tym dla Ciebie najważniejsze?","Skąd wiesz, że tak jest?","Co czujesz, gdy to mówisz?","Jaki masz na to wpływ?","Co się stanie, jeśli nic się nie zmieni?","Jaki będzie pierwszy, mały krok?","Co powiedziałby na to ktoś, kto dobrze Cię zna?","Co tracisz, a co zyskujesz na obecnej sytuacji?"];
const LG=["Co jest moją największą siłą?","Co według Ciebie najbardziej mnie ogranicza?","Czego Twoim zdaniem nie dostrzegam w sobie?","Z jaką sprawą przychodzisz najpierw do mnie?","Czego mi życzysz?"];
const LS=["Co bliscy i współpracownicy wskazaliby jako Twoją największą siłę?","Co zdaniem innych najbardziej Cię ogranicza?","Co inni w Tobie widzą, a czego Ty nie dostrzegasz?","Z jaką sprawą ludzie przychodzą najpierw do Ciebie?","Jaką radę dałaby Ci osoba, która dobrze Ci życzy?"];
// Motywacja błyskawiczna. Przy ocenie 1 nie ma mniejszej liczby, więc pytanie n jest inne.
const F=[["w","Najważniejszy wniosek i cel"],["m","Dlaczego możesz chcieć tej zmiany?"],["s","Na ile oceniasz swoją gotowość do zmiany, od 1 do 10?"],["n","Dlaczego nie mniejsza liczba?"],["e","Wyobraź sobie, że zmiana nastąpiła. Jakie są jej pozytywne skutki?"],["z","Dlaczego te skutki są dla Ciebie ważne?"],["k","Jaki jest następny krok?"],["t","Termin następnego kroku"]];
const FL=(k,t,c)=>k==="n"&&c.s===1?"Co zamieniłoby jedynkę w dwójkę?":t;
// Wpisy z poprzedniego układu planu: cel, przeszkody i osoba trafiają do nowych pól.
const stare=c=>{const d=(k,t)=>{t=String(t||"").trim();if(t)c[k]=[c[k],t].filter(Boolean).join("\n")};d("w",c.c);d("k",c.p&&"Co może przeszkodzić: "+c.p);d("k",c.r&&"Kto zapyta o efekt: "+c.r);delete c.c;delete c.p;delete c.r};
const M={solo:["Autocoaching","Odpowiadasz sobie, najlepiej pisemnie. Nikt inny nie bierze udziału."],one:["Sesja 1:1","Ty trzymasz telefon i notujesz, klient odpowiada."],group:["Grupa","Telefon krąży. Gra wskazuje osobę, reszta słucha i może dopytać bez udzielania rad."]};
const KEY="ld-gra2027",$=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt()+";");
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const deck=()=>C.map(c=>mix(c[1].map((_,i)=>i)));
const sess=()=>({pool:deck(),bag:[],who:0,cur:null,hist:[],les:{h:0,i:0,done:[]},notes:{},mir:{},cap:{},w:0});
const fresh=()=>({v:2,view:"start",mode:"solo",per:"k",nid:4,cl:{id:900,n:"",used:0},pl:[{id:1,n:"",used:0},{id:2,n:"",used:0},{id:3,n:"",used:0}],on:[1,1,1,1,1,1],ong:[...ONG],time:300,passes:1,order:"seq",...sess()});
// Grupa ma własny wybór kategorii. „Miłość i relacje” jest w niej na początku wyłączona.
const ONG=[1,1,0,1,1,1];
const ME={id:800,n:"Ty",used:0};
let S=fresh(),end=0,tick=0,sure="";
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const G=()=>S.mode==="group",PL=()=>G()?S.pl:S.mode==="one"?[S.cl]:[ME];
const P=id=>PL().find(p=>p.id===id),nm=p=>!p?"":p===ME?"Ty":p.n.trim()||(p===S.cl?"Klient":"Osoba "+(S.pl.indexOf(p)+1));
const qt=(c,q)=>C[c][1][q].replace(/\{(\w+)\}/g,(_,k)=>T[S.per][k]);
const ON=()=>G()?S.ong:S.on;
const left=c=>ON()[c]?S.pool[c].length:0,total=()=>C.reduce((n,_,i)=>n+left(i),0);
function nextWho(){
  const ids=PL().map(p=>p.id);if(ids.length<2)return ids[0];
  if(S.order==="seq")return ids[(ids.indexOf(S.who)+1)%ids.length];
  S.bag=S.bag.filter(i=>ids.includes(i));
  if(!S.bag.length){S.bag=mix(ids);if(S.bag[0]===S.who)S.bag.push(S.bag.shift())}
  return S.bag.shift();
}
function deal(c){
  const av=C.map((_,i)=>i).filter(left);
  if(!av.length){S.cur=null;return}
  if(c==null)c=av[Math.random()*av.length|0];
  S.cur={c,q:S.pool[c][0],up:false,a:"",d:-1};
}
const snap=()=>{S.hist.push(JSON.stringify([S.pool,S.bag,S.who,S.cur,S.notes,S.pl.map(p=>[p.id,p.used])]));if(S.hist.length>30)S.hist.shift()};
function undo(){const h=S.hist.pop();if(!h)return;let u;[S.pool,S.bag,S.who,S.cur,S.notes,u]=JSON.parse(h);u.forEach(([i,n])=>{const p=S.pl.find(p=>p.id===i);if(p)p.used=n})}
function stop(){clearInterval(tick);tick=0;end=0}
function clock(){
  const b=$("tm");if(!b)return stop();
  const s=Math.max(0,Math.ceil((end-Date.now())/1000));
  b.lastChild.textContent=s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0"):"Czas minął";
  b.firstChild.style.transform=`scaleX(${s/S.time})`;
  if(!s){b.classList.add("end");stop()}
}
function start(){
  const o=(id,k,a)=>$(id).innerHTML=a.map(([v,t])=>`<button data-a="set" data-k="${k}" data-i="${v}" aria-pressed="${S[k]==v}">${t}</button>`).join("");
  o("o-mode","mode",Object.entries(M).map(([k,v])=>[k,v[0]]));$("mode-t").textContent=M[S.mode][1];
  o("o-per","per",[["m","Miesiąc"],["k","Kwartał"],["r","Rok"]]);
  o("o-time","time",[[120,"2 min"],[300,"5 min"],[600,"10 min"],[0,"Bez limitu"]]);
  o("o-passes","passes",[[0,"Brak"],[1,"1"],[2,"2"],[3,"3"]]);
  o("o-order","order",[["seq","Po kolei"],["rnd","Losowo"]]);
  $("grp").hidden=!G();
  $("people").innerHTML=S.mode==="solo"?"":G()?`<h2>Uczestnicy</h2><div id="pl">${S.pl.map((p,i)=>`<div class="row"><input id="p${p.id}" data-p="${p.id}" value="${esc(p.n)}" placeholder="Imię: osoba ${i+1}" aria-label="Imię, osoba ${i+1}" maxlength="24" autocomplete="off" enterkeyhint="done">${S.pl.length>2?`<button class="x" data-a="del" data-i="${p.id}" aria-label="Usuń: ${esc(nm(p))}">Usuń</button>`:""}</div>`).join("")}</div>${S.pl.length<12?'<button data-a="add">Dodaj osobę</button>':""}`
  :`<h2>Klient</h2><input id="p900" data-p="900" value="${esc(S.cl.n)}" placeholder="Inicjały lub imię" aria-label="Inicjały lub imię klienta" maxlength="24" autocomplete="off" enterkeyhint="done">`;
  $("begin").textContent=S.hist.length||S.cur&&S.cur.up?"Wróć do sesji":"Zacznij sesję";
  $("cats").innerHTML=C.map((c,i)=>`<button data-a="cat" data-i="${i}" aria-pressed="${!!ON()[i]}">${c[0]}</button>`).join("");
}
function game(){
  if(!P(S.who))S.who=S.mode==="group"&&S.order==="rnd"?nextWho():PL()[0].id;
  if(!S.cur||!S.cur.up&&!left(S.cur.c))deal();
  const p=P(S.who),k=S.cur,g=G();
  if(!k){$("v-gra").innerHTML=`<section><h1>Talia wyczerpana</h1><p style="margin:14px 0 22px">Wszystkie pytania z wybranych kategorii są za Wami. Zamień wnioski w plan albo przetasuj karty.</p><button class="go" data-v="plan">Przejdź do planu</button><div class="wrap" style="margin-top:12px"><button data-a="shuffle">Przetasuj talię</button><button data-a="undo" ${S.hist.length?"":"hidden"}>Cofnij</button></div></section>`;return}
  const c=C[k.c][0],pas=Math.max(0,S.passes-p.used),can=S.pool[k.c].length>1&&(!g||pas);
  $("v-gra").innerHTML=`<section class="play"><div class="who"><div><span class="s">${S.mode==="solo"?"Autocoaching":"Odpowiada"}</span><b>${S.mode==="solo"?"Twoja karta":esc(nm(p))}</b></div><button data-a="undo" ${S.hist.length?"":"hidden"}>Cofnij</button></div>
<button class="card${k.up?" up":""}" id="card" data-a="flip"><i><div class="f b" ${k.up?'aria-hidden="true"':""}><strong>${c}</strong><span>Dotknij, aby odkryć</span></div><div class="f q" style="background:#fff" ${k.up?"":'aria-hidden="true"'}><span class="lab">${c}</span><p>${qt(k.c,k.q)}</p><div class="ln"></div><span id="deep" class="${k.d>=0?"deep":""}">${k.d>=0?D[k.d]:"Zostało kart: "+(total()-1)}</span></div></i></button>
<div class="ctl" id="c1" ${k.up?"hidden":""}><p class="s">Wylosowana kategoria. Możesz wybrać inną:</p><div class="pick">${C.map((x,i)=>`<button data-a="pick" data-i="${i}" aria-pressed="${i===k.c}" ${left(i)?"":"disabled"}>${x[0]}</button>`).join("")}</div></div>
<div class="ctl" id="c2" ${k.up?"":"hidden"}>${g?"":`<textarea class="note" id="note" maxlength="2000" aria-label="Notatka do pytania" placeholder="${S.mode==="solo"?"Twoja odpowiedź":"Notatka: słowa klienta"}">${esc(k.a)}</textarea>`}<div class="row"><button data-a="deep">Pogłęb</button>${S.time?`<button class="tm" id="tm" data-a="time"><u></u><em>Minutnik ${S.time/60} min</em></button>`:""}</div><div class="row"><button data-a="pass" ${can?"":"disabled style=opacity:.4"}>${g?`Pas (${pas})`:"Inna karta"}</button><button class="go" data-a="next" style="flex:2">${g?"Następna osoba":"Następna karta"}</button></div></div></section>`;
}
function lustro(){
  const g=G(),L=g?LG:LS;if(!P(S.les.h))S.les={h:PL()[0].id,i:0,done:S.les.done};
  const h=P(S.les.h),i=S.les.i,o=PL().filter(p=>p!==h).map(p=>esc(nm(p))).join(", ");
  $("v-lustro").innerHTML=`<section class="play">${g?`<div><span class="s">Wybrana osoba słucha, pozostali odpowiadają</span><div class="wrap" style="margin-top:8px">${S.pl.map(p=>`<button data-a="hero" data-i="${p.id}" aria-pressed="${p===h}">${esc(nm(p))}${S.les.done.includes(p.id)?" ✓":""}</button>`).join("")}</div></div>`:`<div class="who"><div><span class="s">${S.mode==="solo"?"Spójrz na siebie oczami innych":"Klient patrzy na siebie oczami innych"}</span><b>${S.mode==="solo"?"Lustro":esc(nm(h))}</b></div></div>`}
<div class="card" style="position:relative" aria-live="polite"><div class="f" style="background:#fff;padding:22px;justify-content:space-between;backface-visibility:visible"><span class="lab">${g?"Pyta: "+esc(nm(h)):"Lustro"}</span><p style="font-size:clamp(25px,7.2vw,36px);line-height:1.14;font-weight:700;text-wrap:balance">${L[i]}</p><div class="ln"></div><span>${g?"Odpowiadają: "+o:`Pytanie ${i+1} z ${L.length}`}</span></div></div>
<div class="dots" role="img" aria-label="Pytanie ${i+1} z ${L.length}">${L.map((_,j)=>`<s class="${j<=i?"on":""}"></s>`).join("")}</div>
${g?"":`<textarea class="note" id="mnote" maxlength="2000" aria-label="Notatka do pytania" placeholder="${S.mode==="solo"?"Twoja odpowiedź":"Notatka: słowa klienta"}">${esc(S.mir[h.id]?.[i]||"")}</textarea>`}
<div class="row"><button data-a="lb" ${i?"":"disabled style=opacity:.4"}>Wstecz</button><button class="go" data-a="ln" style="flex:2">${i<L.length-1?"Następne pytanie":g?"Zakończ i zmień osobę":"Przejdź do planu"}</button></div></section>`;
}
const filled=p=>Object.values(S.cap[p.id]||{}).some(t=>String(t).trim());
const answers=p=>[...(S.notes[p.id]||[]),...(S.cur?.a?.trim()&&S.who===p.id?[[qt(S.cur.c,S.cur.q),S.cur.a.trim()]]:[]),...Object.entries(S.mir[p.id]||{}).filter(e=>e[1].trim()).map(([i,a])=>[LS[i],a.trim()])];
function plan(){
  druk().catch(()=>{});
  const g=G(),p=g?P(S.w):PL()[0],c=p&&S.cap[p.id]||{},an=p?answers(p):[];
  const foot=`<button class="go" data-a="pdf" style="margin-top:20px">Pobierz PDF</button><div class="row" style="margin-top:8px"><button data-a="mail">Wyślij e-mail</button><button data-a="copy">Kopiuj tekst</button></div><div id="poczta" hidden><label for="adres">Na jaki adres wysłać?</label><input id="adres" type="email" inputmode="email" autocomplete="email" maxlength="200" placeholder="adres@domena.pl"><button class="go" data-a="wyslijMail" style="margin-top:8px">Wyślij podsumowanie</button><p class="s" style="margin-top:8px">Mail z planem, notatkami i PDF wyjdzie z lukaszdobija.pl. Strona nie zapisuje adresu ani treści.</p></div><p class="s" id="msg" role="status" style="margin:10px 0 16px">Wpisy są tylko w tej przeglądarce i mogą z niej zniknąć. Zapisz je po sesji.</p><textarea id="out" rows="8" readonly hidden aria-label="Podsumowanie do skopiowania"></textarea><button data-a="reset" class="rst">Nowa sesja</button>`;
  $("v-plan").innerHTML="<section>"+(p?`${g?'<span class="s">Plan działania</span>':""}<h1>${g?esc(nm(p)):"Plan działania"}</h1>${S.mode==="one"?`<p class="s" style="margin-top:6px">${esc(nm(p))}</p>`:""}<p class="wst" style="margin-bottom:22px">Motywacja błyskawiczna: siedem krótkich pytań, od wniosku do następnego kroku.</p>`+F.map(([k,t])=>k==="s"?`<label id="ls">${t}</label><div class="ten" role="group" aria-labelledby="ls">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-a="scale" data-i="${n}" aria-pressed="${c.s==n}">${n}</button>`).join("")}</div>`
    :`<label for="f${k}">${FL(k,t,c)}</label>`+(k==="t"?`<input type="date" id="ft" data-c="t" value="${esc(c.t||"")}">`:`<textarea id="f${k}" data-c="${k}" rows="2" maxlength="1000">${esc(c[k]||"")}</textarea>`)).join("")
    +(an.length?`<details style="margin-top:20px"><summary>Notatki z kart: ${an.length}</summary><dl style="margin:0">${an.map(a=>`<dt>${esc(a[0])}</dt><dd>${esc(a[1])}</dd>`).join("")}</dl></details>`:"")+(g?'<button class="go" data-a="hide" style="margin:20px 0">Zapisz i ukryj</button>':foot)
  :`<h1>Plan działania</h1><p style="margin:12px 0 18px">Motywacja błyskawiczna: każda osoba po cichu odpowiada na siedem krótkich pytań, potem oddaje telefon dalej.</p>${S.pl.map(p=>`<button data-a="write" data-i="${p.id}" style="width:100%;min-height:64px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;font-size:20px"><span>${esc(nm(p))}</span><span class="s">${filled(p)?"Zapisane":"Do napisania"}</span></button>`).join("")}`+foot)+"</section>";
}
// PDF: kod i fonty wczytują się przy wejściu w Plan, żeby po dotknięciu plik był od razu.
const say=t=>$("msg").textContent=t;
let skladaj=null,czeka=null;
const druk=()=>czeka??=import("/gra2027/druk.js?v="+document.body.dataset.wersja).then(m=>m.przygotuj()).then(f=>skladaj=f).catch(e=>{czeka=null;throw e});
const dane=()=>PL().map(p=>{const c=S.cap[p.id]||{};return{nazwa:p===ME?"":nm(p),pola:F.filter(([k])=>String(c[k]||"").trim()).map(([k,t])=>[FL(k,t,c),k==="t"?day(c.t):k==="s"?c.s+" z 10":String(c[k]).trim()]),notatki:answers(p)}}).filter(o=>o.pola.length||o.notatki.length);
const dzis=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,"0")).join("-")};
const plik=()=>new File([skladaj({tytul:"Plan działania",meta:M[S.mode][0]+", "+day(dzis()),osoby:dane()})],`plan-dzialania-${dzis()}.pdf`,{type:"application/pdf"});
const udostepni=f=>{try{return!!navigator.canShare?.({files:[f]})}catch(e){return false}};
async function gotowy(){
  if(!dane().length){say("Najpierw wypełnij plan albo dodaj notatkę do karty.");return null}
  if(!skladaj){say("Przygotowuję PDF…");try{await druk()}catch(e){say("Nie udało się przygotować PDF. Sprawdź połączenie i spróbuj ponownie albo skopiuj tekst.");return null}}
  return plik();
}
function zapisz(f){const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
async function wyslij(f,ok){try{await navigator.share({files:[f]});say(ok);return true}catch(e){if(e.name!=="AbortError")return false;say("Przerwane. Podsumowanie nadal tu jest.");return true}}
async function pdf(){
  const f=await gotowy();if(!f)return;
  // Karty dodane do ekranu iPhone'a nie mają pobierania, tam plik zapisuje się przez „Udostępnij”.
  if(navigator.standalone&&udostepni(f)&&await wyslij(f,"PDF gotowy."))return;
  zapisz(f);say("PDF pobrany. Znajdziesz go w pobranych plikach.");
}
function mail(){
  if(!dane().length){say("Najpierw wypełnij plan albo dodaj notatkę do karty.");return}
  $("poczta").hidden=false;$("adres").focus();
}
// Ten sam szablon co maile po zamówieniu, więc wysyła serwer strony. Niczego nie zapisuje.
async function wyslijMail(b){
  const a=$("adres");a.value=a.value.trim();
  if(!a.value||!a.checkValidity()){say("Wpisz poprawny adres e-mail.");a.focus();return}
  b.disabled=true;say("Wysyłam…");
  try{
    const r=await fetch("/api/karty",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:a.value,tryb:S.mode,osoby:dane()})});
    const o=await r.json();say(o.komunikat);if(r.ok)$("poczta").hidden=true;
  }catch(e){say("Nie udało się wysłać. Sprawdź połączenie z internetem i spróbuj ponownie.")}
  b.disabled=false;
}
const day=s=>s.split("-").reverse().join(".");
function text(){
  const d=new Date();return`PODSUMOWANIE SESJI\n${M[S.mode][0]}, ${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}.${d.getFullYear()}\n`+PL().map(p=>{
    const c=S.cap[p.id]||{},f=F.filter(([k])=>String(c[k]||"").trim()).map(([k,t])=>`${FL(k,t,c)}\n${k==="t"?day(c.t):String(c[k]).trim()}`),a=answers(p);
    return f.length||a.length?`\n${p===ME?"Plan działania":nm(p)}\n${f.join("\n\n")}${a.length?`${f.length?"\n\n":""}Notatki z kart\n`+a.map(([q,t])=>`- ${q}\n  ${t}`).join("\n"):""}\n`:""}).join("")}
function clip(t,out,msg){const fail=()=>{$(out).hidden=false;$(out).value=t;$(out).focus();$(out).select();$(msg).textContent="Zaznacz tekst poniżej i skopiuj go ręcznie."};
  try{navigator.clipboard.writeText(t).then(()=>$(msg).textContent="Skopiowane. Wklej teraz do Notatek.",fail)}catch(e){fail()}}
function twice(b,id,f){if(sure===id){sure="";f();return}const t=b.textContent;sure=id;b.textContent="Na pewno? Dotknij ponownie";setTimeout(()=>{if(sure===id)sure="";b.textContent=t},4000)}
const V={start,gra:game,lustro,plan};
function show(v,top){
  if(v)S.view=v;stop();if(!V[S.view])S.view="start";
  for(const k in V)$("v-"+k).hidden=k!==S.view;
  $("nav").querySelectorAll("button").forEach(b=>b.dataset.v===S.view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  V[S.view]();if(top)$("m").scrollTop=0;save();
}
const A={
  add(){S.pl.push({id:S.nid++,n:"",used:0});show();$("p"+S.pl.at(-1).id).focus()},
  del(i){S.pl=S.pl.filter(p=>p.id!==+i);delete S.cap[i];S.les.done=S.les.done.filter(d=>d!==+i);show()},
  begin(){if(!ON().some(Boolean)){if(G())S.ong=[...ONG];else S.on=S.on.map(()=>1)}show("gra",1)},
  cat(i){const o=ON();o[i]=o[i]?0:1;if(S.cur&&!S.cur.up)S.cur=null;show()},
  set(i,b){const k=b.dataset.k;if(k==="mode"&&S.cur?.a?.trim()){snap();(S.notes[S.who]??=[]).push([qt(S.cur.c,S.cur.q),S.cur.a.trim()]);S.pool[S.cur.c].shift();S.cur=null}S[k]=k==="time"||k==="passes"?+i:i;if(k==="mode"&&S.cur&&!ON()[S.cur.c])S.cur=null;show()},
  reset(i,b){twice(b,"reset",()=>{Object.assign(S,sess());S.pl.forEach(p=>p.used=0);S.cl={id:900,n:"",used:0};show("start",1)})},
  flip(){if(S.cur.up)return;S.cur.up=true;const c=$("card");c.classList.add("up");c.querySelector(".b").setAttribute("aria-hidden","true");c.querySelector(".q").removeAttribute("aria-hidden");$("c1").hidden=true;$("c2").hidden=false;save()},
  pick(i){deal(+i);show()},
  deep(){let n;do n=Math.random()*D.length|0;while(n===S.cur.d);S.cur.d=n;$("deep").className="deep";$("deep").textContent=D[n];save()},
  time(){if(tick){stop();show();return}$("tm").classList.remove("end");end=Date.now()+S.time*1e3;tick=setInterval(clock,250);clock()},
  pass(){snap();const c=S.cur.c;if(G())P(S.who).used++;S.pool[c].push(S.pool[c].shift());S.cur={c,q:S.pool[c][0],up:true,a:"",d:-1};show()},
  next(){snap();const k=S.cur;if(k.a.trim())(S.notes[S.who]??=[]).push([qt(k.c,k.q),k.a.trim()]);S.pool[k.c].shift();S.who=nextWho();deal();show(0,1)},
  undo(){undo();show()},
  shuffle(){S.pool=deck();S.cur=null;show()},
  hero(i){S.les.h=+i;S.les.i=0;show()},
  lb(){S.les.i--;show()},
  ln(){const l=S.les;if(l.i<4){l.i++;return show()}l.i=0;if(!G())return show("plan",1);if(!l.done.includes(l.h))l.done.push(l.h);const n=S.pl.find(p=>!l.done.includes(p.id));if(n)l.h=n.id;else{l.done=[];l.h=S.pl[0].id;return show("plan",1)}show()},
  write(i){S.w=+i;show(0,1)},hide(){S.w=0;show(0,1)},
  scale(i,b){const p=G()?S.w:PL()[0].id;(S.cap[p]??={}).s=+i;b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));document.querySelector("label[for=fn]").textContent=FL("n",F[3][1],S.cap[p]);save()},
  copy(){clip(text(),"out","msg")},pdf,mail,wyslijMail:(i,b)=>wyslijMail(b)
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-v]");if(!b||b.disabled)return;if(b.dataset.v){S.w=0;show(b.dataset.v,1)}else A[b.dataset.a](b.dataset.i,b)});
document.addEventListener("input",e=>{const t=e.target,d=t.dataset;if(d.p)(+d.p===900?S.cl:S.pl.find(p=>p.id===+d.p)).n=t.value;else if(d.c)(S.cap[G()?S.w:PL()[0].id]??={})[d.c]=t.value;else if(t.id==="note")S.cur.a=t.value;else if(t.id==="mnote")(S.mir[S.les.h]??={})[S.les.i]=t.value;else return;save()});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="adres"){document.querySelector("[data-a=wyslijMail]").click();return}if(e.key==="Enter"&&e.target.dataset?.p)e.target.blur()});
let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(o&&o.v===2){S={...fresh(),...o};Object.values(S.cap).forEach(stare)}show();
}
// Praca bez sieci. Wersja w adresie wymusza wymianę plików po wdrożeniu.
const wersja=document.body.dataset.wersja;
if("serviceWorker" in navigator&&wersja)navigator.serviceWorker.register("/gra2027/sw.js?v="+wersja,{scope:"/gra2027"}).catch(()=>{});
