# Druhý břeh • přechod na web • 2.6

## Jedna výprava od mola ke stolu

**Pro autora a vývojáře. Obsahuje řešení.** Závazné pořadí pro novou kampaň určuje [D49](D49-Druhy-breh.md). V souborech D28–D48 zůstávají samostatné zkoušky a jejich původní číslování. Nepouštět je za sebou. [Průvodce](TWBTL_Pruvodce_26.html) ukazuje průchod u stolu, dovoluje opravit zápis a spoléhá na papírové dílky a hlasy.

### Web 5 • Album a soutěž

[Pokyny pro hostitele](D51-Web-Album.md) lze sdílet bez prozrazení řešení. Při založení celé výpravy posílá čekárna příznaky `album` a `contest`. Uložené výpravy bez těchto voleb mohou dál pokračovat původní trasou.

- `scraps` před cestou do údolí. Po rozhodnutí Sněmovny, případně po vlaku, následují `studio`, `photo`, `reflection`, `develop`, `portrait` a `sleeve`. Teprve pak přijde `homecoming`. Každý díl má verzi a svého držitele. Nový snímek vyžaduje jednomyslnou dohodu. Změna shody zneplatní stará potvrzení.
- Osobní úkol přijde ve scéně příslušné ke kartě. Jen vlastník dostane její výsledek u stolu a v titulcích.
- V soutěži následují po stole `exam`, při shodě `tiebreak`, pak `awards` a `credits`. Server uzamkne účast a kategorie před vyplutím. Výsledek rozstřelu se nepřičítá do sta bodů. Výběr dárku je konečný.
- Pravidla ověřuje `node --test album.test.js`. V prohlížeči zkusit také `TRIP=album` a `TRIP=campaign CONTEST=1` se skriptem z README.

### Web 4 • rozsah a kontrola závěru

Výpravy `campaign` a `short` pokračují po společném potvrzení na hrázi do Sněmovny. Obě vedou k jednomu ze tří konců bez Alba. Kratší verze vynechá poštovní zastávku i návrat k zásilkám. Volby pro vyzkoušení Sněmovny platí jen při vytvoření nové výpravy.

| Krok ve webové hře | Co vyzkoušet |
|---|---|
| `hall`, `minutes`, `summon` | TV smí přečíst listinu až po předložení. Ověřit i poslední dva držitele při čtyřech hráčích. Vyžádat listiny v jiném pořadí než podle abecedy. |
| `objection`, `ruling`, `chair` | Vyzkoušet chybnou otázku i opravu. Námitka váže původní otázku F k záznamu D podle pravidla C. Samotné datum úmrtí v E nestačí. |
| `wiring`, `cord` | Zkusit obsadit stejné místo ze dvou telefonů. Ověřit rozpojení 5/6, 2/5 a nakonec 4/5. Jen poslední zachová vodu bez zvonu. |
| `debate`, `vote`, `verdictResult` | Studna či tavba spolu s oběma doklady a zkouškou zpřístupní C. S dovozem a celým zvonem zůstávají A a B. Při remíze ověřit omezený výběr i po návratu hráče. |
| `vote` o vlaku, `trainResult` | Jen po volbě B bez zálohy. Zkontrolovat, že součet prvního hlasování nepřejde do druhého. |
| `homecoming`, případně `mailReturn`, `table`, `credits` | Srovnat osud rodin, vody a zvonu s deníkem. S Poštou připočíst tři konkrétní zásilky. Po obnovení zůstane stejný výsledek. |

Pravidla ověřuje `node --test council.test.js`. Spuštění samostatných i průchozích zkoušek v Chromiu popisuje [README](../../README.md). Skutečnou domácí síť a návrat po restartu s databází je potřeba ověřit zvlášť.

### Co má být v každém místě jasné

Na TV nechat jednu situaci a jeden viditelný cíl. Po činu ukázat, komu pomohl a co zůstává otevřené. Čtení nepřerušuje pohyb, připojení ani zvuk. Při návratu stačí poslední změna, obraz místa a další krok. Hráč si může minulý obraz znovu přečíst sám.

| Strany D49 a kroky průvodce | Co má posádka pochopit nebo udělat |
|---|---|
| 1–4 · `home`, `p1` až `p4` | Zvolit délku. Čtyři obrazy vysvětlí, proč lidé předali služby HARMONY. První lidský problém uvidíme u mola. |
| 5–6 · `bell`, `forms`, `seal`, `evidence` | Sestavit zvonek, ověřit, že někdo čeká. Spojit záznamy. Volba převozu či slyšení má okamžitý dopad na Ivu. |
| 7–12 · `paths`, `parcels`, `office` | Jen s Poštou. Rozdělit se, vrátit se se třemi otisky, společně najít dvířka a rozhodnout, jak bude Marta doručovat. |
| 12–15 · `scraps`, `road`, `garden`, `mine`, `supply` | Útržky nabídnout jen s Albem. Zvolit první zastávku, projít obě. Ventily a kotouče odhalí cenu nezávislé vody. Před odjezdem ukázat stav zálohy. |
| 16–18 · `jon`, `machine`, `vote`, případně `train` | Rekonstruovat původní otázku a ověřit, které služby lze oddělit. Rozhodnout o správě. |
| 19–20 · `photo`, `studio`, `portrait` | Jen s Albem. Složit snímek, vrátit se ke stopám a rozhodnout, koho bude vidět. Starší volby načíst z deníku. |
| 21–22, 34 · `homecoming`, `messages`, `table`, `end` | Vrátit se k lidem. Vzkazy doručit jen s Poštou. Jeden společný konec, pak osobní karty a dobrovolná památka. |

### Dvě tempa

**První zkouška** může vynechat obě odbočky. **Celou výpravu** lze rozdělit po přístavu, před odjezdem k hrázi a po hlasování. Uložit i přesný krok uvnitř úlohy. Na délce hry nezávisí žádný výsledek.

## Co musí platit při každém přechodu

### Rozdělení práce

- **TV** ukazuje společný obraz, cíl, obsazenost cest a počet připravených. Osobní úkol, odpověď postavy na soukromý dotaz a rozepsaný hlas patří jen dotyčnému. Vypravěč patří všem.
- **Telefon** nabízí příslušnou stopu, možnost požádat o postupnou nápovědu a nezávislé „Dočteno“. Po přečtení se čeká na ostatní bez odpočtu. Připravenost nikdy nenahrazuje hlas.
- **Server** drží verzi kampaně, vybrané části, seznam účastníků, krok a jeho revizi, sestavy cest, rozložení dílů, doložené výsledky a společná rozhodnutí. Soukromá data filtruje před odesláním. Nápověda nemění nárok na konce.

### Odchod od hodin

Každý ze 4–6 hráčů si vybírá sám právě jednu cestu. V Poště jsou tři. Před odchodem musí mít každá aspoň jednoho člena. Rozdělení 4 + 1 + 1 je v pořádku. Změna před odchodem ruší připravenost. Po návratu potřebujete tři různé otisky a tři dárky. První hotová skupina nemůže dokončit práci ostatních. Při vynechání Pošty přeskočte rozdělení i všechny její následky.

### Kdy nabídnout kterou větev

| Rozhodnutí | Pravidlo pro server |
|---|---|
| Doklady | Slyšení zachová doklad řeky. Po převozu vyžadovat nezávislé svědectví. U ostrovů ověřit obě listiny. Chybějící ověření lze dohnat před hlasováním. |
| Voda | Záloha existuje při studni nebo tavbě. Při odjezdu uzamknout vodu. Už provedenou tavbu nelze vzít zpět. |
| A, B, C | A a B vždy po dokončení hlavních úloh. C vyžaduje zálohu, oba doklady a funkční oddělení okruhů. U zamčené možnosti ukázat konkrétní příčinu. |
| Vlak | Právě při B s dovozem a uchovaným zvonem. Zobrazit dopady ještě před volbou B. Později vyžádat pouze směr. |
| Album | Volba fotografie nemění správu, vodu ani vlak. Bez Pošty začíná stopa k fotografii přímo v přístavu. |

Vyhodnotit až po odevzdání všech hlasů včetně výslovného zdržení. Samé abstence nic neuzavřou. Při remíze nová volba mezi shodnými návrhy. Při další shodě rozhodne jednomyslně pověřený mluvčí, jinak se výprava pozastaví.

## Jak bezpečně převést první kapitolu

### První hratelný úsek

Za samostatným přepínačem nové místnosti nabídnout strany 4–6. Zachovat stávající připojení z TV a telefonů i původní import D10 v1. Staré uložené místnosti zůstávají na své verzi i po vypnutí přepínače. Záznam z místního HTML ani papírové potvrzení nepřebírat jako důkaz na serveru.

1. Na TV otevřít první obraz. Na každém telefonu samostatně potvrdit přečtení. Po návratu posledního telefonu se obraz sám neposune.
2. U mola nechat lidi přesouvat destičky a mluvit o stopách. Hra vyhodnotí rozložení. Pokud nesedí, zachová práci a nabídne první nápovědu. Po úspěchu Ada odpoví lucernou.
3. Po spojení lístku, poukazu a žádosti ukázat dvě ceny pečeti. Odehrát hlasování, zapsat následek, znovu připojit místnost. Ověřit shodný deník a správný stav Iviných dokladů.

### Co má přežít výpadek

Každý příkaz nese místnost, hráče, krok, revizi zadání a jedinečné ID pokusu. V jedné transakci ověřit členství, aktuální zadání, výsledky a všechna požadovaná potvrzení. Duplicitní příkaz vrátí původní výsledek. Změna podkladů vytvoří novou revizi a zruší stará potvrzení i hlasy. Samotné přijetí hlasu revizi zadání nemění. Odpojení hráče nezmenšuje počet potřebných odpovědí.

| Stav ověření | Co přesně pokrývá |
|---|---|
| Ověřeno v průvodci | Průchody A, B s vlakem do delty a C pro 5, 4 a 6 míst. Návrat po obnovení, zrušení připravenosti při opravě a nová výprava. |
| Výpočet pravidel | 1 053 rozdělení na tři trasy, z nich 726 přípustných. 2 304 kombinací pořadí, odboček, zásobování, důkazů, zkoušky, počtu míst a verdiktu. |
| Další rodinná zkouška | U mola se zeptat „Proč Iva čeká?“ Před odjezdem „Co udrží vodu v chodu?“ Nechat odpovědět někoho jiného než čtenáře. Zapsat první místo, kde musel autor napovědět. |
| Teprve na webu | TV a 4–6 skutečných mobilů, souběžné potvrzení, ztráta sítě při hlasování, soukromí odpovědí, plynulost pohybu a návrat další den. |

Soutěž a výhra zůstávají mimo tuto stolní zkoušku. Pro samostatné webové předání odměny a síťové testy platí [D05–D09](D05-D09-Implementace.md).
