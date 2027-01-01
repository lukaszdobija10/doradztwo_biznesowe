import { ADRES_FIRMY, OBOWIAZUJE_OD, type Dokument } from "@/lib/dokumenty";

export const prywatnosc: Dokument = {
  tytul: "Polityka prywatności",
  opis: "Jakie dane zbieram, po co i jakie masz prawa.",
  sekcje: [
    {
      tytul: "1. Administrator",
      wstep: `Administratorem Twoich danych jest Łukasz Dobija, prowadzący działalność pod firmą Doradztwo Biznesowe Łukasz Dobija, ${ADRES_FIRMY}, NIP 646 285 24 27. W sprawach danych napisz na kontakt@lukaszdobija.pl albo zadzwoń: 799 177 997.`,
    },
    {
      tytul: "2. Jakie dane przetwarzam i po co",
      tabela: {
        naglowki: ["Sytuacja", "Dane", "Cel", "Podstawa (RODO)"],
        wiersze: [
          [
            "Wysyłasz zapytanie lub e-mail",
            "imię, adres e-mail, treść wiadomości, wybrane produkty",
            "odpowiedź i przygotowanie oferty",
            "art. 6 ust. 1 lit. b, a przy pozostałej korespondencji lit. f: kontakt z osobami, które do mnie piszą",
          ],
          [
            "Składasz zamówienie",
            "imię i nazwisko, adres e-mail, kupione produkty, uwagi, status płatności i jej identyfikator, daty akceptacji regulaminu i zgody na dostarczenie e-booka",
            "zawarcie i wykonanie umowy, wysyłka e-booka, obsługa reklamacji",
            "art. 6 ust. 1 lit. b i c",
          ],
          [
            "Wysyłasz sobie podsumowanie z kart do coachingu",
            "adres e-mail, plan działania i notatki z kart",
            "jednorazowa wysyłka podsumowania na podany adres, bez zapisywania na stronie",
            "art. 6 ust. 1 lit. f: realizacja Twojej prośby",
          ],
          [
            "Korzystasz z kupionego planera",
            "adres e-mail, daty logowania i wszystko, co wpisujesz w planerze",
            "logowanie, zapisywanie i pokazywanie Twoich wpisów na Twoich urządzeniach, a na Twoją prośbę wysyłka wniosków w PDF na adres Twojego konta",
            "art. 6 ust. 1 lit. b. Jeśli wpisujesz dane szczególne, np. o zdrowiu: [do ustalenia z prawnikiem: art. 9]",
          ],
          [
            "Wystawiam fakturę",
            "imię i nazwisko lub nazwa firmy, NIP, adres",
            "obowiązki podatkowe i rachunkowe",
            "art. 6 ust. 1 lit. c",
          ],
          [
            "Pojawia się spór",
            "dane z korespondencji i umowy",
            "ustalenie, dochodzenie lub obrona roszczeń",
            "art. 6 ust. 1 lit. f",
          ],
          [
            "Odwiedzasz stronę",
            "adres IP, data i adres żądania, dane przeglądarki",
            "działanie i bezpieczeństwo strony",
            "art. 6 ust. 1 lit. f",
          ],
        ],
      },
      dalej: [
        "Podanie danych jest dobrowolne, ale bez imienia i adresu e-mail nie odpowiem na zapytanie ani nie zrealizuję zamówienia.",
        "Nie widzę i nie zapisuję danych Twojej karty. Podajesz je bezpośrednio operatorowi płatności.",
      ],
    },
    {
      tytul: "3. Komu przekazuję dane",
      lista: [
        "dostawcy hostingu strony, bazy danych i poczty e-mail: Hostinger",
        "operatorowi płatności online, jeśli ją wybierzesz: Stripe Payments Europe, Limited z siedzibą w Irlandii. Stripe przetwarza część danych jako osobny administrator, na zasadach opisanych w [polityce prywatności Stripe](https://stripe.com/privacy)",
        "bankowi, gdy płacisz przelewem",
        "podmiotowi, który prowadzi moją księgowość",
        "organom, gdy wymaga tego prawo",
      ],
      dalej: [
        "Stripe może przekazywać dane do Stanów Zjednoczonych. Podstawą jest decyzja Komisji Europejskiej o Ramach Ochrony Danych UE-USA (Data Privacy Framework) lub standardowe klauzule umowne.",
      ],
    },
    {
      tytul: "4. Jak długo przechowuję dane",
      lista: [
        "zapytania i korespondencja, które nie zakończyły się umową: 6 miesięcy od ostatniej wiadomości",
        "zamówienia i dane z umów: do upływu terminu przedawnienia roszczeń",
        "wpisy w planerze: do czasu, gdy usuniesz je na stronie konta albo poprosisz mnie o usunięcie",
        "dokumenty księgowe: przez okres wymagany przepisami podatkowymi",
        "logi serwera: przez okres ustalony przez dostawcę hostingu",
      ],
    },
    {
      tytul: "5. Twoje prawa",
      wstep:
        "Możesz zażądać dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania lub przeniesienia. Możesz też wnieść sprzeciw wobec przetwarzania opartego na prawnie uzasadnionym interesie. Napisz na kontakt@lukaszdobija.pl.",
      dalej: [
        "Masz prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.",
        "Nie podejmuję wobec Ciebie decyzji w sposób zautomatyzowany i nie profiluję Cię.",
      ],
    },
    {
      tytul: "6. Pliki cookies i pamięć przeglądarki",
      lista: [
        "Zawartość koszyka zapisuje się w pamięci Twojej przeglądarki (localStorage, klucz ld-koszyk). Trafia do mnie dopiero, gdy wyślesz zapytanie lub zamówienie. Możesz ją usunąć, opróżniając koszyk lub czyszcząc dane strony.",
        "Strona nie używa narzędzi analitycznych, reklamowych ani plików cookies do śledzenia.",
        "Plik cookie ld-planer utrzymuje logowanie w kupionym planerze, do 180 dni od ostatniego odnowienia. Jest niezbędny do działania usługi. Planer trzyma też w pamięci przeglądarki wpisy, które czekają na zapis.",
        "Pozostałe pliki cookies logowania dotyczą wyłącznie prywatnego panelu administratora.",
        "Płatność online odbywa się na stronie Stripe, która używa własnych plików cookies.",
      ],
    },
    {
      tytul: "7. Zmiany",
      wstep: `Ta wersja obowiązuje od ${OBOWIAZUJE_OD}.`,
    },
  ],
};
