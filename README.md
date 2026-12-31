# CappyGroupMaker – podział klasy na grupy

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyGroupMaker na CappySoft.pl](https://cappysoft.pl/2026/12/25/cappygroupmaker/)

**Aplikacja: https://app.cappysoft.pl/CappyGroupMaker/**

Narzędzie dla nauczyciela. Odznaczasz nieobecnych, wybierasz wielkość grup, a kapibary dzielą klasę. Grupy różnią się wielkością najwyżej o jedną osobę.

Otwórz `index.html` w przeglądarce. Nie trzeba niczego instalować ani zakładać konta. Aplikacja działa po polsku i po angielsku.

## Co jest w środku

- **Losowanie:** zwykłe, „nowe składy” (unika osób, które już razem pracowały) albo wyrównane według poziomu.
- **Reguły:** razem i nie razem, także wczytane z CappySeatPlan.
- **Role:** pierwszeństwo mają osoby, które dawno danej roli nie miały.
- **Poprawki:** przeciąganie, zamiana dwóch osób, kłódka, wyrównanie grup po zmianie obecności, cofanie.
- **Rzutnik:** duże karty grup i ponowne losowanie z limitem.
- **Stacje:** grupy zmieniają stanowiska, a na ekranie odlicza zegar.
- **Historia:** zapisane składy, tabela „kto z kim już pracował”, pliki CSV.
- **Wydruk:** karty grup z rolami i zadaniem albo lista składów.

Poziomów i reguł nie ma na rzutniku ani na żadnym wydruku.

## Dane uczniów

Listy, reguły, poziomy i składy zostają w przeglądarce na tym komputerze. Nic nie jest wysyłane. Na inny komputer dane przenosi się plikiem, który można zabezpieczyć hasłem (AES-GCM). „Sesja tymczasowa” nie zostawia niczego po zamknięciu karty.

Lista klasy (format `KapiRoster`) jest wspólna dla narzędzi Kapi otwieranych pod tym samym adresem.

## Testy

    node tools/test.js
    node tools/przegladarka.js

Drugi wymaga Chrome. `node tools/ogladanie.js` zapisuje zrzuty ekranów w `tools/out`.

Licencja MIT. © 2026 [CappySoft.pl](https://cappysoft.pl/)

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyGroupMaker/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.
