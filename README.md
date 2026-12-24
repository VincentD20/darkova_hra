# The World Beyond the Lie

První hratelná zkouška kapitoly The Perfect World pro TV a 4 až 6 hráčů. Rozhraní TV slouží současně jako ovládací panel hostitele.

## Hra na jedné Wi-Fi

1. S Node.js 24 spusť v adresáři projektu `npm ci`, poté `npm run build` a `npm start`. Pro vývoj použij `npm run dev`.
2. Na počítači připojeném k TV otevři v prohlížeči síťovou adresu počítače s portem 3000. Použij jeho IP adresu ve Wi-Fi, aby stejná adresa v QR kódu fungovala i na telefonech.
3. Vyber **Vytvořit místnost na TV**. Každý hráč načte QR kód nebo otevře stejnou adresu a zadá šestimístný kód a jméno. Hostitel spustí přenos.
4. Porovnejte své soukromé vzpomínky. Pomocí joysticku, šipek nebo WASD dojdi ze studia doprava do archivu. U kruhu ERROR obnov záznam. Všichni hlasují na vlastním zařízení. Hostitel může hlasování předčasně ukončit.
5. Při výpadku ponech stejnou kartu otevřenou. Obnovení stránky zachová identitu díky sessionStorage. Odpojení nebo zavření karty ji zruší a místo zůstane rezervované do resetu.

## Uložení stavu

Místní režim používá paměť jednoho serveru. Restart zruší místnosti. Pro místní Supabase spusť v SQL editoru schema.sql a nastav na serveru SUPABASE_DB_URL na připojovací řetězec PostgreSQL z nabídky Connect (pro Vercel transaction pooler). Lokálně použij .env.local. Zachovej ověření TLS a případně přidej certifikát CA projektu přes NODE_EXTRA_CA_CERTS před spuštěním Node.js. Přístupové údaje neukládej do Gitu.

Na Vercelu je databáze povinná. Tato varianta ještě vyžaduje ověření proti živému projektu. Prototyp synchronizuje stav opakovanými HTTP požadavky a zamyká řádek místnosti během aktualizace. Před veřejným provozem je potřeba ověřit latenci a náklady, omezit frekvenci požadavků na serveru a doplnit mazání starých místností.

## Kontroly

- `npm test` ověří pravidla a kolize.
- `npm run smoke` spouštěj vedle běžícího serveru na portu 3000. Používá Chromium z /usr/bin/chromium nebo CHROMIUM_PATH a simuluje TV a čtyři hráče. Vytvoří jednu testovací místnost.

## Vercel a Supabase

Ve Vercelu připoj databázi Supabase k projektu hry pro prostředí Production. Při výchozím sestavení přes npm run build se v produkci automaticky spustí schema.sql v transakci. Skript použije SUPABASE_DB_URL nebo POSTGRES_URL z integrace. Při chybě sestavení zastaví. Existující místnosti zůstanou zachované. Lokální a preview sestavení schéma nemění. Po změně proměnných spusť nové nasazení.

Pro databáze na subdoménách supabase.com a supabase.co používá sestavení i server navíc veřejný kořenový certifikát [Supabase Root 2021 CA](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt). Před koncem platnosti 26. 4. 2031 ověř aktuální certifikát u Supabase a při výměně aktualizuj i otisk v database.test.js.

## Zkouška a první kapitola

Na /zkouska klikni na **Spustit zkoušku**. Každá zkouška má vlastní místnost a samostatný klíč v kartě prohlížeče. Přepínej mezi TV a čtyřmi hráči. Šipka před názvem místnosti přenese vybranou postavu k úkolu. Ostatní hlasy při hlasování doplní hra. K běžným místnostem zkouška žádný zvláštní přístup nedává.

V archivu obnov záznam, hlasuj a pokračuj do studia. Vyber hráče a ve vysílači nalaď součet, v laboratoři obrať pořadí symbolů. Každá postava může jednou skočit k osobnímu úkolu. Pokud oba úkoly vyřešili všichni, hra vyhlásí výsledky. Po alespoň jednom řešení každého úkolu může kapitolu uzavřít i hostitel na TV. Shodné nejvyšší skóre znamená společné vítězství. Jde o samostatnou první kapitolu.

Kontrolní režim ověří příkaz `node scripts/rehearsal.mjs` proti lokálnímu serveru na portu 3000 nebo PORT.

## Hostitel a veřejná TV

V hlavním menu vyber **Vytvořit hru**. Hostitelská karta řídí hru. Z lobby otevři **Otevřít TV bez ovládání** a přesuň tuto kartu na veřejnou obrazovku. Odkaz na TV obsahuje samostatný klíč pouze pro sledování, který nesdílej mimo skupinu. Pro hráče použij QR kód nebo **Kopírovat odkaz**. Hostitel může zvolit **Hrát v nové kartě** a připojit se jako hráč.

V lobby lze potvrdit připravenost. Ke startu potřebuješ čtyři hráče online. Nabídka Nastavení umožňuje měnit zvuk tlačítek a omezit pohyb, na podporovaných zařízeních také zapnout vibrace a celou obrazovku.

## Kamera a mapa

Během pohybu zabírá mapa celou plochu prohlížeče. Tlačítko se čtyřmi rohy vpravo nahoře přepíná nativní režim celé obrazovky v podporovaných prohlížečích. Na TV vidíš celý komplex, na zařízení hráče sleduje kamera postavu. Malá mapa ukazuje všechny hráče a cíl. Vzpomínku otevřeš nahoře, ve zkoušce rozbalíš přepínání postav přes **Zkouška +**.

V každé původní místnosti jsou průchody podél levé strany směrem na sever do Central Plaza a na jih k servisu, aréně a jádru. Nové zóny jsou zatím průchozí prostředí bez dalších misí. Animace kamery lze omezit v nastavení hlavního menu.

## Harmony Live · příběhové fáze I až IV

V hlavním menu vytvoří **Harmony Live** místnost pro 4–6 lidí. Připojení hráčů, QR i oddělená TV fungují stejně jako v původním režimu. **Vytvořit hru** nadále spouští původní prototyp.

Sólový náhled na /pribeh používá samostatnou relaci. Vyber **Spustit zkoušku**, sleduj trasu nebo klikni na **K cíli**. Interakci potvrdíš tlačítkem nebo E. Přes **Zkouška +** můžeš měnit pohled. Ke změně scény tu stačí jeden hráč. Na TV i ve zkoušce lze zapnout hudbu.

Scény S01–S04 končí splněním úkolů, uplynutím limitu nebo zásahem hostitele. Hlasování při shodě či neúčasti vede k nahlášení AI. Ve scénách S05–S09 hráči porovnávají důkazy, soukromě volí spolupráci, řadí podpisy a společně vstoupí do archivu. Na řešení u terminálu je 45 s. Závěrečné hlasování o zveřejnění má 30 s diskuse a 25 s na hlas, sólová zkouška přeskakuje diskusi. Ve třetí fázi řešíte krizi města, setkáte se s Mirou a rozhodnete o síti. Čtvrtá fáze vede do komory původu, k úkolům u tří modulů, volbě budoucnosti a výsledkům. Při shodě v závěrečném hlasování následuje druhé kolo. Shodu v soutěži řeší až dvě otázky a los. V sólové zkoušce lze v nabídce **Zkouška +** pozastavit čas nebo přeskočit dopředu na začátek další fáze bez přidělení bodů. Klepnutí na mapu spustí cestu k cíli, v dosahu otevře úkol. Test sólové verze spustíš příkazem `node scripts/festival.mjs` proti spuštěnému serveru.

## Odezva a pohyb

Nové sólové relace /pribeh a /zkouska běží po načtení přímo v prohlížeči a ukládají se v aktuální kartě. Dříve vytvořená síťová zkouška zůstane dostupná do restartu. Pro přechod na místní simulaci použij **Od začátku**. V Harmony Live tlačítko **Jít k cíli** vede po žluté trase, ruční pohyb automatickou chůzi zruší. E potvrdí dostupnou interakci. V sólu lze také přeskočit přesun pomocí **K cíli**.

Multiplayer zobrazuje pohyb ihned a posílá časované vstupy po dávkách. Server kontroluje rychlost i zdi a vrací potvrzenou polohu. Při dlouhém výpadku se pohyb může zastavit nebo opravit podle serveru. Test `node scripts/responsiveness.mjs` ověřuje sólovou navigaci bez herního API, `npm run smoke` zahrnuje zadrženou síťovou odpověď. Oba potřebují spuštěný server na portu 3000 nebo PORT.

### Herní terminály a přechody

V S11 přiděluješ energii pomocí tlačítek + a −. V S13 a S17 nastavuješ každý okruh zvlášť. Změny zůstávají na zařízení do potvrzení, kdy server ověří celé zapojení. Obnovení stránky před potvrzením vrátí ovladače do výchozí polohy. Už otevřené úkoly z předchozí verze lze dokončit původní volbou.

Animované záběry S10, S15 a S18 používají SVG a respektují omezení pohybu. Ovládání je dostupné i během záběru. Pro kontrolu mobilních obrazovek lze spustit `SHOTS=1 node scripts/festival.mjs` a `CAPTURE=1 node scripts/touch.mjs` proti lokálnímu serveru.

### Postavy a zvuk v Harmony Live

Chůze vychází ze změny souřadnic hráče. V nastavení hlavního menu lze omezit pohyb a nastavit hlasitost efektů včetně nulové hodnoty. Hudba se spouští samostatně v sólové zkoušce a na veřejném displeji. Zvukové efekty vyžadují první interakci v prohlížeči. Test `node scripts/performers.mjs` kontroluje směry, zastavení, omezení animací, setkání s Mirou, generování tónů a ztlumení. Používá `PORT` nebo `BASE_URL`.

### Dějové větve

Ve scéně S04 dostane hráč, který Miru minul, soukromou záložní nahrávku. Nabídka ze S06 ovlivní jeho zprávu v S11. Odpovědi ze S12 a S15 se vrátí v následujících rozhovorech. TV dostává veřejnou verzi. V sólové zkoušce stačí pro ochranu služeb v S11 a svědectví v S12 jeden hráč. Ve skupině je potřeba alespoň polovina hráčů zaokrouhlená nahoru.

Po S18 má skupina 35 sekund na epilog. Pokud všichni potvrdí dočtení, výsledky se otevřou dřív. Hostitel může scénu ukončit. Opakovaná remíza nebo hlasování bez hlasů vede k dočasné dohodě. Rozstřel o dárek začíná až po epilogu.

### Ostrov a Ztracený film

V prvních třech scénách Harmony Live otevři **Batoh · 0/3** klávesou I nebo klepnutím. Záběry můžeš sbírat v libovolném pořadí a cestou změnit cíl. Na mapě můžeš klepnout přímo na cívku. Na ostrov vedou dvě lávky. Tlačítko u názvu místa spustí automatickou chůzi, kterou přerušíš pohybem nebo tlačítkem Zastavit. Vyber **Vzít záběr**. V nabídce **Trasa** se dá kdykoliv vrátit k hlavnímu úkolu. Čas mezitím běží. Sbírka je pro každého hráče soukromá a nemění soutěžní body. V S12 může hráč se třemi záběry nabídnout Lině projekci.

- `node scripts/harbor.mjs` prověří na běžícím serveru průchod ostrovem, uložení a projekci. Proměnná PORT určuje místní port.
- `node scripts/sound-list.mjs > sound-list.json` sestaví produkční seznam replik, jejich variant a požadovaných ruchů. Jména souborů jsou plánované cíle pro Sound. Skript nevytváří zvukové nahrávky.

### Porada a tajné hlasování

Ve společné hře mají hráči v S04, S09, S14 a S18 nejdřív 30 sekund na diskusi, potom 25 sekund na odpověď. V opakované volbě S18 mají 20 sekund. Ťuknutím vyber možnost nebo **Zdržet se**. Výběr můžeš upravit až do stisknutí **Potvrdit hlas**. TV ukazuje počet odpovědí včetně zdržení a stav připojení. Sólová zkouška přeskakuje diskusi.

Hostitel může mimo hlasování svolat poradu. Ta zastaví čas scény, kvízu, terminálů i výpadku. Během hlasování je k dispozici běžná pauza. Při potížích s pohybem zvol **Pauza → Vyprostit**, zkontroluj jméno a potvrď přesun. Hráč s otevřeným úkolem se vrátí ke stanici, ostatní na start dané zóny. Přesun nemění skóre.

Lokální kontrola běžícího serveru pomocí `node scripts/meeting.mjs` vytvoří testovací místnost se čtyřmi hráči. V oddělených kontextech Chromia ověří hostitele, jednu hráčskou obrazovku a veřejnou TV. Zbývající tři hráče připojí přes API.

### Interaktivní úkoly v Harmony Live

Ve scénách 2, 5, 7, 8, 11, 13 a 17 se nejprve řeší interaktivní úloha. Po jejím dokončení následuje otázka, řazení důkazů nebo rozhodnutí o zapojení. Obě části sdílejí čas. Obnovit vrátí původní zadání bez přidání času. Server ověřuje posloupnost tahů. Potvrzené tahy první části se ukládají do sessionStorage podle hry, hráče a scény. Obnovení stejné karty je zachová, dokud úkol běží. Samotný výběr prvního dílku ani rozepsaná odpověď druhé části se neukládají.

Po změně statické kresby Terrain spusťte `node scripts/terrain.mjs` (Node 24, Chromium) a uložte aktualizovaný soubor `public/district.webp`. Při selhání obrázku a během krize hra použije živou kresbu SVG.

Na běžícím produkčním buildu spusťte `node scripts/startup.mjs` pro tři měření startu a pohybu v Chromiu a `node scripts/festival.mjs` pro průchod příběhem. Proměnná PORT určuje místní port, BASE_URL umožňuje ověřit nasazenou verzi. Měření začíná kliknutím na start, nezahrnuje načítání vstupní stránky.

### Vysílačka a zvukové podklady

V multiplayeru ve scénách 5 a 13 předá každý hráč trojici čísel uvedenému spoluhráči. Vlastní hodnoty získá od jiného hráče. Směr předávání se ve druhé misi otočí. Po 20 sekundách od otevření stanice se zobrazí záložní příjem. V sólo zkoušce se objeví okamžitě. TV a moderátor soukromé hodnoty nevidí.

[Seznam nahrávek pro Sound](docs/sound-list.json) obsahuje české texty, mluvčí, scény, názvy souborů a popisy ruchů. Po změně scén jej obnovte příkazem `node scripts/sound-list.mjs > docs/sound-list.json`.

Ve scéně 11 mají dva hráči po rozsvícení rozvodny šest sekund na společné potvrzení tlačítkem Pokračovat. Bonus se započítá pouze jednou při vyhodnocení scény. Ve zkoušce se koordinace nevyžaduje.

Pro nasazení hotových MP3 použijte názvy ze seznamu v adresářích `public/speech/` a `public/effects/`. Build zahrne do přehrávače jen přítomné soubory. Přehrávač podporuje úvodní vyprávění scén, jejich konverzace a události z cueFor. Samostatné volitelné otázky, kvízy a ambientní smyčky nemají automatické přehrávání. Pokud chybí dabing, zůstávají titulky.

### Poslední vysílačka

V prvních třech scénách vyberte ✧ Bára, potom Jít k cíli a Oslovit Báru. Po výběru příjemce použijte Jít k cíli a u kina nebo loděnice stiskněte Předat vysílačku. Zpět k festivalu přeruší cestu a zachová zvoleného příjemce. Čas hlavního úkolu běží dál. Doručení do konce třetí scény odemkne osobní zprávu ve scéně 10. Cestu na dotykovém displeji včetně obnovení stránky ověřuje `node scripts/dispatch.mjs`.

### Archiv ve scéně 8

Volitelná obnova záznamu 417 začíná před otevřením hlavního terminálu. Dva hráči si vyberou různé desky A a B, dojdou k nim a vydrží na místě současně tři sekundy. V sólo zkoušce se první deska po třech sekundách uzamkne a lze dojít ke druhé. Tlačítko Zpět vrací navigaci k hlavnímu úkolu. Obnova přidá týmu jeden bod pravdy až do maxima pěti a ve scéně 9 odhalí zamítnutou žádost. Průchod včetně desek ověří příkaz `VAULT=1 node scripts/festival.mjs`.

### Nouzové chlazení a epilog

Pokud v 17. scéně zůstal některý modul v ručním režimu, před odevzdáním hlasu v prvním kole scény 18 lze otevřít Nouzové chlazení. Diskuse a hlasování běží dál. Tým má jednu zálohu, rozhoduje první platné zapojení. Server přehraje až 48 přelití mezi nádržemi. Rozdělení 4 / 4 / 0 obnoví jeden bod stability, autonomie nebo pravdy podle vybraného modulu. Záloha nemění výsledek ověření ani osobní skóre.

Epilog zohledňuje obnovený záznam 417, využití zálohy i osobní doručení vysílačky. Pro test kombinované cesty na běžícím buildu použijte `VAULT=1 RESERVE=1 node scripts/festival.mjs`.

V batohu najdeš také stav Bářiny zásilky a vstupenku získanou v první scéně. Vstupenku lze jednou procvaknout při práci na terminálu od scény 5. Přidá 15 sekund jen k osobnímu úkolu. Tlačítko se objeví, pokud se do společného času scény vejde celý bonus. Při otevření batohu se chůze zastaví, čas scény běží dál. Batoh zavřeš klávesou I nebo Escape.

### Prázdná židle

Ve scénách 5 a 7 otevři před hlavním terminálem **Batoh · Stopy**. V obou místnostech můžeš hledat v libovolném pořadí. Batoh uchová nalezené části, po zavření se resetuje pouze poloha šablony. Předání kopie Rowanovi do konce pátrání odemkne zprávu ve scéně 9 a přidá týmu jednou bod pravdy až do maxima pěti. Bez předání zůstává snímek soukromý. Dotykový průchod kontroluje `node scripts/darkroom.mjs`.

### Druhá kopie

Předání snímku Rowanovi spustí dobrovolný přenos do přístavu, pokud do konce scény zbývá alespoň 10 sekund. Přenos trvá nejvýše 40 sekund a končí nejpozději s danou scénou. Hráč s negativem skládá pás A podle pokynů spoluhráčů a čte jim vzor B. Ostatní skládají pás B a vidí vzor A. Přenos otevřete v batohu nebo na terminálu. Od poloviny limitu může kdokoli dokončit oba pásy. V sólo zkoušce je tato možnost dostupná ihned.

Potvrzené pásy přežijí obnovení stránky. Neodeslané přesuny jsou místní. Úspěch přidá jednou bod autonomie (nejvýše pět) a Rowanovu zprávu ve scéně 9. Při neúspěchu zůstává původní snímek u Rowana. Test `node scripts/darkroom.mjs` zahrnuje i přenos.

### Hlídka v archivu

Po výběru desky ve scéně 8 sledujte světelný kužel dronu. Regály poskytují kryt. Po sekundě v zorném poli se čtení daného hráče zablokuje na pět sekund a na desce se pak automaticky obnoví. Skrýt se chrání na čtyři sekundy, další použití je možné po dvanácti sekundách od aktivace. Hlídka neblokuje hlavní úkol. Stav volných desek a jméno čekajícího hráče jsou viditelné i ostatním členům týmu.

Příkaz `RELOAD_BOARD=1 VAULT=1 RESERVE=1 node scripts/festival.mjs` ověří průchod včetně skrytí a obnovy první části sedmi úkolů po načtení stránky.
