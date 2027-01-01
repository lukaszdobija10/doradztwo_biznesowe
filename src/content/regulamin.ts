import { ADRES_FIRMY, OBOWIAZUJE_OD, type Dokument } from "@/lib/dokumenty";

export const regulamin: Dokument = {
  tytul: "Regulamin",
  opis: "Zasady zakupów w sklepie lukaszdobija.pl.",
  sekcje: [
    {
      tytul: "1. Kto prowadzi sklep",
      punkty: [
        `Sklep pod adresem lukaszdobija.pl prowadzi Łukasz Dobija, działający pod firmą Doradztwo Biznesowe Łukasz Dobija, adres: ${ADRES_FIRMY}, NIP 646 285 24 27 („Sprzedawca”).`,
        "Kontakt: kontakt@lukaszdobija.pl, tel. 799 177 997.",
      ],
    },
    {
      tytul: "2. Pojęcia",
      punkty: [
        "**Klient**: każda osoba, która składa zapytanie lub zawiera umowę ze Sprzedawcą.",
        "**Konsument**: osoba fizyczna, która zawiera umowę niezwiązaną bezpośrednio z jej działalnością gospodarczą lub zawodową.",
        "**Przedsiębiorca na prawach konsumenta**: osoba fizyczna, która zawiera umowę związaną bezpośrednio z jej działalnością gospodarczą, gdy z treści umowy wynika, że nie ma ona dla niej charakteru zawodowego. Postanowienia o Konsumencie w punktach 6–8 stosuje się także do niej w zakresie, w jakim przewiduje to prawo.",
        "**E-book**: publikacja w pliku PDF, czyli treść cyfrowa niezapisana na nośniku materialnym.",
        "**Karty**: zestaw pytań do coachingu, dostępny w przeglądarce z osobistego linku, czyli treść cyfrowa niezapisana na nośniku materialnym.",
        "**Planer**: narzędzie online, które zapisuje i udostępnia wpisy Klienta, czyli usługa cyfrowa.",
        "**Usługa**: konsultacja biznesowa lub szkolenie.",
      ],
    },
    {
      tytul: "3. Korzystanie ze strony",
      punkty: [
        "Strona pozwala przeglądać ofertę, zapisać produkty w koszyku i wysłać zapytanie przez formularz. Te funkcje są bezpłatne i nie wymagają konta.",
        "Potrzebne są: urządzenie z dostępem do internetu, aktualna przeglądarka z włączoną obsługą JavaScript i adres e-mail. Do otwarcia E-booka potrzebny jest program do plików PDF.",
        "Klient nie może przesyłać treści bezprawnych.",
      ],
    },
    {
      tytul: "4. Zawarcie umowy",
      punkty: [
        "E-book, Karty i Planer Klient może kupić od razu, składając zamówienie z płatnością online lub przelewem, albo wysłać zapytanie. Usługę zamawia się przez zapytanie.",
        "**Zamówienie.** Klient wybiera sposób płatności, podaje imię i nazwisko, adres e-mail, a przy zakupie na firmę także dane do faktury, akceptuje regulamin, a potem naciska przycisk „Zamawiam z obowiązkiem zapłaty”. Do tego momentu może zmienić dane i zawartość koszyka.",
        "Umowa zostaje zawarta, gdy Klient otrzyma e-mail z potwierdzeniem zamówienia.",
        "**Zapytanie.** Wysłanie zapytania nie zobowiązuje do zapłaty. Sprzedawca odpowiada e-mailem w ciągu jednego dnia roboczego. Podaje przedmiot umowy, łączną cenę, sposób i termin płatności, termin realizacji, zasady zmiany terminu Usługi oraz ten regulamin. Umowa zostaje zawarta, gdy Klient potwierdzi zamówienie e-mailem po otrzymaniu tych informacji.",
      ],
    },
    {
      tytul: "5. Ceny, płatność i realizacja",
      punkty: [
        "Ceny są podane w złotych. Główna kwota zawiera podatek VAT, a obok podana jest cena netto. Klient płaci kwotę z VAT.",
        "Za E-book, Karty i Planer Klient może zapłacić online (obsługuje Stripe, dostępne metody widać przed zapłatą) albo przelewem na rachunek podany w potwierdzeniu zamówienia. Przy umowie zawartej po zapytaniu strony mogą ustalić inny sposób płatności.",
        "E-book w pliku PDF Klient otrzymuje na podany adres e-mail, jako załącznik lub odnośnik do pobrania: przy płatności online niezwłocznie po potwierdzeniu płatności, przy przelewie w ciągu jednego dnia roboczego od wpływu pieniędzy. Plik można też pobrać na stronie zamówienia.",
        "Dostęp do Kart i Planera Klient otrzymuje e-mailem w tych samych terminach co E-book. Płatność jest jednorazowa, a dostęp nie ma ustalonej daty końcowej. [do ustalenia z prawnikiem: zasady i termin powiadomienia, gdy Sprzedawca zakończy świadczenie]",
        "Do Planera Klient loguje się linkiem wysyłanym na adres e-mail z zamówienia. W każdej chwili może pobrać kopię swoich wpisów i je usunąć.",
        "Termin i formę Usługi strony ustalają indywidualnie.",
        "Zasady zmiany terminu Usługi Sprzedawca podaje w informacjach, o których mowa w punkcie 4 ust. 4. Stają się one częścią umowy.",
        "E-book jest chroniony prawem autorskim. Klient może korzystać z niego na własny użytek. Dalsze udostępnianie lub sprzedaż wymagają zgody Sprzedawcy.",
      ],
    },
    {
      tytul: "6. Odstąpienie od umowy",
      punkty: [
        "Konsument może odstąpić od umowy zawartej na odległość w ciągu 14 dni od jej zawarcia, bez podania przyczyny. Wystarczy wysłać oświadczenie na kontakt@lukaszdobija.pl przed upływem terminu. Może skorzystać z wzoru na końcu regulaminu.",
        "Sprzedawca zwraca otrzymane płatności nie później niż w ciągu 14 dni od otrzymania oświadczenia, tym samym sposobem płatności, chyba że Konsument zgodzi się na inny.",
        "**E-book i Karty.** Prawo odstąpienia nie przysługuje, jeżeli łącznie: Konsument wyraźnie i z góry zgodził się na ich dostarczenie przed upływem 14 dni, został wcześniej poinformowany, że utraci przez to prawo odstąpienia, i przyjął to do wiadomości, a Sprzedawca przekazał mu potwierdzenie.",
        "**Planer.** Konsument może odstąpić od umowy w ciągu 14 dni, także gdy korzysta już z Planera. Dostęp wygasa wtedy po zwrocie płatności.",
        "**Usługa.** Jeżeli Usługa ma się rozpocząć przed upływem 14 dni, Konsument składa takie żądanie. Po odstąpieniu płaci wtedy za część już wykonaną. Prawo odstąpienia wygasa, gdy Usługa została w pełni wykonana za wyraźną i uprzednią zgodą Konsumenta, poinformowanego o tym skutku.",
      ],
    },
    {
      tytul: "7. Zgodność z umową i reklamacje",
      punkty: [
        "Sprzedawca odpowiada za zgodność E-booka, Kart i Planera z umową na zasadach określonych w ustawie o prawach konsumenta.",
        "Reklamację można złożyć e-mailem na kontakt@lukaszdobija.pl. Warto podać, czego dotyczy i czego oczekuje Klient.",
        "Sprzedawca odpowiada na reklamację w ciągu 14 dni od jej otrzymania.",
      ],
    },
    {
      tytul: "8. Pozasądowe rozwiązywanie sporów",
      wstep: "Konsument może skorzystać z mediacji Wojewódzkiego Inspektoratu Inspekcji Handlowej, stałego sądu polubownego przy Inspekcji Handlowej oraz pomocy powiatowego lub miejskiego rzecznika konsumentów. Skorzystanie z tych sposobów jest dobrowolne.",
    },
    {
      tytul: "9. Postanowienia końcowe",
      punkty: [
        "Zasady przetwarzania danych osobowych opisuje [polityka prywatności](/polityka-prywatnosci).",
        "Do umów zawartych przed zmianą regulaminu stosuje się wersję z dnia zawarcia umowy.",
        "W sprawach nieuregulowanych stosuje się prawo polskie. Regulamin nie ogranicza praw, które Konsumentowi dają bezwzględnie obowiązujące przepisy.",
        `Regulamin obowiązuje od ${OBOWIAZUJE_OD}.`,
      ],
    },
    {
      tytul: "Wzór odstąpienia od umowy",
      dalej: [
        `Adresat: Łukasz Dobija, ${ADRES_FIRMY}, kontakt@lukaszdobija.pl`,
        "Informuję o moim odstąpieniu od umowy dotyczącej: ……",
        "Data zawarcia umowy: ……",
        "Imię i nazwisko: ……",
        "Adres: ……",
        "Podpis (tylko jeżeli formularz jest przesyłany w wersji papierowej): ……",
        "Data: ……",
      ],
    },
  ],
};
