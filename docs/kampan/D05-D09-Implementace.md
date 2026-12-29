# Technika, pravidla a ověření

## D05 • bezpečný společný postup

**Implementační specifikace v2.** Výchozí stav je revize hry 2abc6a6. Následující požadavky čekají na implementaci. V současném systému nestačí skrýt odpočet. V souboru `app/festival.js` se mohou uzavřít scény i jednotlivé úlohy při synchronizaci. V prologu se po přehrání volá start.

### Pravidlo přechodu

Server otevře krok s vlastním identifikátorem, revizí a seznamem účastníků. Uloží potvrzení konkrétního hráče pro tento krok. Před posunem ve stejné transakci ověří podmínku úkolu i aktuální seznam. Opakování shodného příkazu vrátí původní výsledek. Pozdní potvrzení nesmí platit pro příští krok.

| Krok | Co dovolí přejít dál | Co se stane při návratu |
|---|---|---|
| Společná scéna | Všichni zúčastnění potvrdí „Dočteno“. | Stejný obraz a vlastní potvrzení. |
| Průzkum | Získané nutné důkazy a společná připravenost. | Místo, rozpracovaný úkol, deník. |
| Rozhodnutí | Každý odevzdá hlas nebo vědomě zvolí „Zdržuji se“. | Vlastní hlas, nikdy cizí rozpracovaná volba. |
| Následek | Zapsán přesně jednou. Poté potvrzení všech. | Shodná verze světa a přehled změn. |
| Epilog | Osobní dočtení všech a společný přechod k soutěži. | Odměna se nikdy nelosuje znovu. |

Potvrzení lze odvolat před uzavřením kroku. Změní-li se podklady pro volbu, otevře se nová revize s vysvětlením a hlasuje se znovu. Při shodě následuje diskuse a druhé kolo. Pokud shoda trvá, skupina může jednomyslně pověřit svého mluvčího. Jinak zůstane volba otevřená, včetně možnosti uložit hru.

### Výpadek není hlas

Odpojení nikoho automaticky neomluví. Hostitel může po domluvě označit hráče jako nepřítomného pouze pro aktuální krok. Hra vyžaduje minimálně čtyři aktivní hráče. Pod touto hranicí se uloží a čeká. Povinný předmět má náhradní cestu. Soukromá zpráva zůstane soukromá. TV a správa místnosti se do počtu nezapočítají.

## D05 • pohyb, síť a ukládání

### Co naznačuje současný kód

V `app/controls.js` čeká běžná synchronizace v klidovém stavu při hře nejméně 420 ms od odeslání předchozího požadavku. Pohyb má vlastní interval 120 ms a čeká na volné spojení. V `app/style.css` trvá přechod vzdálené postavy 260 ms. Při pravidelném příjmu po 420 ms tak může zbýt 160 ms bez posunu. Jde o možnou příčinu, skutečné mezery změříme na TV.

### Co porovnat na totožné trase

1. **Referenční měření.** TV a dva různé telefony zaznamenají délku snímků, rozestupy příchozích poloh, dobu odezvy a vzdálenost oprav. Otestovat rovinku, roh, průchod, zastavení a stání při pohybu dalších pěti lidí.
2. **Plynulost na vlastním zařízení.** Lokální pohyb už hra předvídá. Doplnit pořadí vstupů a poslední serverem přijaté číslo. Po opravě přepočítat jen novější vstupy se stejnými kolizemi. Starou odpověď zahodit. Při ztrátě ovládání zastavit vstup.
3. **Vzdálené postavy.** Řadit potvrzené polohy podle serverového času a vykreslovat plynule mezi vzorky. Krátkou rezervu odvodit z naměřeného kolísání. Neinterpolovat přes vodu, jinou mapu ani změnu kapitoly. Při dlouhém výpadku postavu zastavit.
4. **Přenos.** Srovnat současné HTTP s odděleným přenosem pohybu přes soukromý kanál. Hlas, nález, potvrzení i výhra nadále vyžadují autoritativní zápis. Prototyp Supabase Broadcast měřit včetně nákladů a výpadků. Bez měření neměnit platformu.

### Co musí přetrvat další večer

Po potvrzené akci ukládat verzi kampaně, krok, revizi, veřejná fakta, role, omezeně přístupné osobní stopy, kontrolní bod pozice, změny světa, účast, hlasy a historii přidělení bodů. Výsledek a převzetí dárku zapisovat atomicky. Při načtení ignorovat uplynulý čas. Starou místnost dokončit ve staré verzi, dokud není ověřen převod.

TV dostane výhradně veřejná data. Administrátor nečte osobní volby. Přístupové klíče, jména a soukromé odpovědi nesmí do diagnostiky ani do veřejného úložiště. Uložení pouze v paměti místního serveru nepřežije restart.

## D06 • soutěž, která ponechá svobodnou volbu

**Návrh k testování.** V původním `app/campaign.js` přinášejí některé příběhové volby přímo body za tajné cíle. Nově má být stejně možné uspět při podpoře i odmítnutí HARMONY. Účastníci znají pravidla předem. Mezisoučty hra odhalí až po epilogu.

| Složka | Nejvýše | Důkaz o splnění |
|---|---:|---|
| Osobní pátrání | 30 | Tři různé ověřené vazby mezi nálezem a tvrzením po 10. |
| Spolupráce | 30 | Tři předání různých potřebných informací do společného řešení po 10. Každý má i náhradní příležitost. |
| Průzkum | 20 | Dvě odlišná volitelná zjištění po 10. Objev lze doložit i po nálezu spoluhráčem. |
| Závěrečná zkouška | 20 | Dvě soukromé rekonstrukce po 10 ze společně poznaných faktů, s přístupem k deníku. |

### Pravidla férovosti

- Stejný počet bodovaných příležitostí na každé trase pro 4, 5 i 6 lidí. Kategorie se plní nezávisle na tom, kdo předmět použil jako první. Nepřístupný obsah se nahradí rovnocenným úkolem ještě před výsledky.
- Žádné body za rychlost, názor, zradu, prozrazení soukromí ani použití konkrétní schopnosti. Nápověda body nesnižuje. Při předání může hráč zveřejnit technický poznatek bez jména svědka.
- Klíčem zápisu je kombinace kampaně, hráče a konkrétní bodované události. Znovupřipojení ani dvě karty nepřidají druhý záznam. Hostitel nemůže připsat body ručně.
- Příklad výsledku za celou kampaň při třech vazbách, dvou předáních, dvou objevech a jedné rekonstrukci je 30 + 20 + 20 + 10 = **80 bodů**.

### Jedna skutečná výhra

Před startem se zaznamená okruh soutěžících a nabídka dárků. Při shodě nejlepších způsobilých hráčů následuje dodatečná společně dostupná hádanka se soukromou odpovědí. Trvá-li shoda i mezi nejlepšími po ní, losuje server jednou mezi nimi. Výsledek se uloží před zobrazením. Když není žádná kategorie, vítěz vybírá s rodinou osobně. Zkouška na papíře je bez soutěžních bodů.

## D07–D09 • výroba a přejímka

### D07 · první sada podkladů

| Sada | Rozsah pro ověření | Úsporná varianta |
|---|---|---|
| Přístav | Šest míst D03, hladina, dvě pěší trasy, interiér archivu, stopy po povodni | Statické vrstvy se stejnými průchody |
| Postavy | Šest hráčů s odlišným znakem, Iva, Mira, Vale, dav na pozadí | Omezený dav, stejné interakce |
| Předměty | Sedm destiček, klepadlo, jízdenka, poukaz, registr a pečeť | Vektorové symboly a textový přepis |
| Režie | Čtyři obrazy úvodu, dva stavy mola, zvonek, odpověď, přepisy | Statické obrázky s potvrzením |

U každého podkladu evidovat autora, práva, identifikátor, rozměry, datovou velikost, náhradní podobu a místo použití. Schémata v této dokumentaci slouží k plánování.

### D08 · podmínky, za kterých lze pokračovat

1. **Papír.** Projít D11–D14. Bez pomoci autora musí všichni popsat společný problém, vlastní příspěvek a cenu obou možností. Při neúspěchu nejdřív opravit zadání.
2. **Jedna průchozí čtvrť.** Ověřit volné tempo, návrat, skryté zprávy, odvolání připravenosti, shodu hlasů i rozdílný počet hráčů. Po 24 hodinách stejný stav a nulový automatický posun.
3. **Výkon.** Hostitel, TV a šest hráčů současně. Výchozí cíle pro 95. percentil délky snímku jsou 33 ms na slabším telefonu a 20 ms na TV. Lokální vstup má vyvolat pohyb do 100 ms v 95 % pokusů. Při řízeném zpoždění 150 ms a kolísání ±50 ms zaznamenat mezery a opravy nad šířku postavy. Opakovaný skok při rovné chůzi je důvod k opravě. Jde o cíle, nikoli naměřené výsledky.
4. **Výpadky.** Ztratit potvrzení po zápisu, obnovit TV i hostitele, poslat starý hlas, vrátit se po přerušení. Nesmí přibýt druhá výhra, cizí informace ani přeskočená scéna.

### D09 · pořadí práce

Nejdřív důvod jednat a srozumitelnost. Pak společné tempo a spolehlivý návrat. Dále plynulost a čitelnost na skutečných zařízeních. Až po úspěchu této zkoušky rozšiřovat regiony. Výsledky zapisovat do D13 s verzí sestavení. Změna příběhu musí upravit i odpovídající důkazy, mapu a test.
