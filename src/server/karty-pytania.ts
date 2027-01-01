import "server-only";

// Pytania na kartach. Trzymamy je na serwerze, żeby próbka nie zdradzała pełnej talii.
// Znaczniki okresu, np. {w} = „w ostatnim kwartale”, podstawia public/gra2027/app.js.

export const KATEGORIE: [nazwa: string, pytania: string[]][] = [
  [
    "Bilans",
    [
      "Jaki tytuł nosiłby film o Twoim życiu {w}?",
      "Z czego czujesz największą dumę, choć niewiele osób o tym wie?",
      "Co {w} przyniosło Ci największe rozczarowanie?",
      "Która decyzja {z} okazała się najlepsza?",
      "Co warto byłoby zrobić inaczej, gdyby {o} zaczynał się od nowa?",
      "Kto miał na Ciebie największy wpływ {w}?",
      "W jakich momentach czujesz, że naprawdę żyjesz?",
      "Co kosztowało Cię najwięcej energii, a nie było tego warte?",
      "Jaką najważniejszą lekcję wynosisz {z}?",
      "Za co możesz sobie podziękować?",
    ],
  ],
  [
    "Kariera i pieniądze",
    [
      "Na ile Twoje życie zawodowe przypomina plan sprzed pięciu lat?",
      "Czy Twoja praca jest nadal wyborem, czy już przyzwyczajeniem?",
      "Jaki byłby Twój następny krok zawodowy, gdyby porażka nie była możliwa?",
      "Ile pieniędzy potrzebujesz, żeby powiedzieć: mam wystarczająco?",
      "Czego nie chcesz już poświęcać dla kariery?",
      "Co jest dla Ciebie ważniejsze: pieniądze, wolność, prestiż czy poczucie sensu?",
      "Jaki jest Twój największy niewykorzystany potencjał?",
      "Jaka odważna decyzja zawodowa czeka na Ciebie {n}?",
      "Jaka lekcja z dotychczasowej pracy zostanie z Tobą na całe życie?",
      "Czy chcesz, żeby za pięć lat Twoje życie zawodowe wyglądało tak jak dziś?",
    ],
  ],
  [
    "Miłość i relacje",
    [
      "Czego dzisiaj szukasz w miłości, co pięć lat temu nie miało znaczenia?",
      "Czy jesteś dla innych takim człowiekiem, jakiego chcesz spotkać?",
      "Co najbardziej utrudnia Ci budowanie trwałej relacji?",
      "Co budzi w Tobie większy lęk: samotność czy związek z niewłaściwą osobą?",
      "Jakiego zachowania nie akceptujesz już w bliskiej relacji?",
      "Na ile Twoje wymagania wobec drugiej osoby odpowiadają temu, co dajesz od siebie?",
      "Jak wygląda zwykła niedziela z właściwą osobą?",
      "Kogo wartościowego zdarzyło Ci się odrzucić z niewłaściwych powodów?",
      "Ile miejsca na bliską osobę jest naprawdę w Twoim obecnym życiu?",
      "Co chcesz zmienić w swoim podejściu do bliskich relacji {n}?",
    ],
  ],
  [
    "Szczerość i rozwój",
    [
      "W jakiej sprawie najczęściej się oszukujesz?",
      "Co odkładasz od lat, mimo że wiesz, że jest ważne?",
      "Jaką cechę swojego charakteru chcesz zmienić?",
      "Czy żyjesz zgodnie z własnymi wartościami, czy oczekiwaniami innych?",
      "Czego zazdrościsz innym ludziom i co to mówi o Twoich potrzebach?",
      "Jaką prawdę o sobie było Ci najtrudniej zaakceptować?",
      "Co próbujesz udowodnić innym i dlaczego?",
      "Czego najbardziej brakuje Ci w życiu, a czego nie można kupić?",
      "Czy chcesz mieć wśród przyjaciół osobę taką jak Ty? Dlaczego?",
      "Co powiedziałaby Ci dzisiaj Twoja 20-letnia wersja?",
    ],
  ],
  [
    "Ludzie i współpraca",
    [
      "Jakie wspomnienie ze współpracy z innymi cenisz najbardziej?",
      "Jakie pierwsze wrażenie robisz na ludziach i ile jest w nim prawdy?",
      "Kto z Twojego otoczenia zmienił się najbardziej i czego Cię to uczy?",
      "Jaką cechę najbardziej cenisz w osobach, z którymi pracujesz?",
      "Czego uczy Cię osoba, z którą trudno Ci się współpracuje?",
      "Kto z Twojego otoczenia ma potencjał, którego sam nie dostrzega?",
      "Jakiej rady udzielasz innym, choć nie stosujesz jej u siebie?",
      "Jaką rozmowę odkładasz i co Cię to kosztuje?",
      "Jakimi ludźmi chcesz się otaczać za dziesięć lat?",
      "Komu i za co chcesz podziękować?",
    ],
  ],
  [
    "Przyszłość i działanie",
    [
      "Jakie trzy rzeczy muszą się wydarzyć, żeby {b} był wyjątkowy?",
      "Kim chcesz się stać, a nie tylko co chcesz osiągnąć?",
      "Co musisz zostawić za sobą?",
      "Jaki jeden nawyk najbardziej zmieniłby Twoje życie?",
      "Jakie marzenie nadal jest dla Ciebie ważne, choć nic z nim nie robisz?",
      "Co zrobisz {n} po raz pierwszy w życiu?",
      "Jak ma wyglądać Twój dobry, zwyczajny dzień {za}?",
      "Co zrobisz w tym tygodniu, żeby zwiększyć szanse na to, na czym Ci zależy?",
      "Jaką obietnicę składasz dzisiaj sobie?",
      "Za co chcesz wznieść toast {za}?",
    ],
  ],
];

/** Które pytania są w bezpłatnej próbce: numery w kolejnych kategoriach, razem 10. */
export const PROBKA = [[3, 8], [1, 2], [7], [0, 1], [7], [2, 7]];

export const POGLEBIENIE = [
  "Co jeszcze?",
  "Jaki konkretny przykład to pokazuje?",
  "Co jest w tym dla Ciebie najważniejsze?",
  "Skąd wiesz, że tak jest?",
  "Co czujesz, gdy to mówisz?",
  "Jaki masz na to wpływ?",
  "Co się stanie, jeśli nic się nie zmieni?",
  "Jaki będzie pierwszy, mały krok?",
  "Co powiedziałby na to ktoś, kto dobrze Cię zna?",
  "Co tracisz, a co zyskujesz na obecnej sytuacji?",
];

/** Lustro w grupie: pyta osoba, która słucha odpowiedzi. */
export const LUSTRO_GRUPA = [
  "Co jest moją największą siłą?",
  "Co według Ciebie najbardziej mnie ogranicza?",
  "Czego Twoim zdaniem nie dostrzegam w sobie?",
  "Z jaką sprawą przychodzisz najpierw do mnie?",
  "Czego mi życzysz?",
];

export const LUSTRO = [
  "Co bliscy i współpracownicy wskazaliby jako Twoją największą siłę?",
  "Co zdaniem innych najbardziej Cię ogranicza?",
  "Co inni w Tobie widzą, a czego Ty nie dostrzegasz?",
  "Z jaką sprawą ludzie przychodzą najpierw do Ciebie?",
  "Jaką radę dałaby Ci osoba, która dobrze Ci życzy?",
];
