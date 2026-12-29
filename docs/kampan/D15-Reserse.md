# Rešerše a rozhodnutí

## Kde se hráči ztrácejí

**D15 · vazba na původní verzi.** První sloupec popisuje pozorovatelnou vlastnost současné hry. Propojení se zkušeností rodiny je pracovní hypotéza. Architekturu ani technologie neměnit jen podle dojmu.

| Nález ve verzi 2abc6a6 | Proč stojí za pozornost | Co porovnat |
|---|---|---|
| Prolog běží po šestisekundových úsecích. S03 potvrzuje vyslechnutí Miry podle délky repliky. | Zařízení mohlo text zobrazit hráči, který právě sledoval jinou obrazovku. | Tentýž obraz po ručním potvrzení, s přehráním a přepisem. |
| V S02 se pod jeden limit vejde přiřazení filmů a rodinná otázka. | Pravidla se změní uprostřed činnosti. Skupina nemusí chápat souvislost s městem. | Jedna činnost, jeden důvod, pozorovatelná odpověď z druhého břehu. |
| Cíl role kombinuje delší zadání D10 a aktuální pokyn. | Budoucí cíl může soupeřit s tím, co se dá udělat právě teď. | Aktivní sloveso na mapě, dlouhodobý záměr až v deníku. |
| Některé tajné cíle odměňují konkrétní postoj. | Výhra může přebít přesvědčení hráče. | Se stejnou kvalitou pátrání musí oba názory získat stejné body. |
| Polohy přicházejí v jiném rytmu než běží obraz. | Pohyb může vypadat přerušovaně i při vysokém počtu snímků. | Záznam poloh a času snímků odděleně podle D05. |

### Co si z výzkumu nepřebíráme

Keep Talking používá tlak hodin jako záměrnou překážku domluvy. Tady potřebujeme ověřit, že se hráči domluví v klidu. Z her typu Soulsborne přebíráme možnost domýšlet si minulost. Základní pokyn k pohybu, riziko volby a možnost odpočinku zůstávají výslovné.

### Jak vybrat grafickou technologii

Vedle sebe postavit stejnou trasu s vrstvami ilustrované mapy a s nízkopolygonovou scénou. Zachovat stejné postavy, měřítko, ovládání a počet hráčů. Porovnat rozpoznání cíle z gauče, počet chybných odboček, dobu načtení a nejhorší snímky. Pokud obě verze testem projdou, vybrat tu s jednodušší výrobou dalších čtvrtí.

## Zdroje, které změnily návrh

U GDC byly podkladem zveřejněné prezentace. Odkazy vedou na zdroje, kde si lze otevřít původní materiály. Závěry pro Druhý břeh jsou návrhové úsudky.

### Prostředí, rozhovor a čtení

- [Lisette Titre-Montgomery · The Art Direction of Psychonauts 2](https://www.gdcvault.com/play/1027613/The-Art-Direction-of-Psychonauts) — výtvarnou proměnu prostředí lze odvodit od prožitku postavy. U mola se proto mění týž pohled podle osudu Ivy.
- [CD Projekt RED · Behind the Scenes of Cinematic Dialogues](https://www.gdcvault.com/play/1022988/Behind-the-Scenes-of-Cinematic) — ustavení prostoru, pohled postav a kontinuita směru kamery. D02 a D03.
- [Naoki Urasawa · rozhovor o záhadách](https://blog.alltheanime.com/interview-naoki-urasawa/) a [Hidetaka Miyazaki · rozhovor pro The Guardian](https://www.theguardian.com/technology/2015/mar/31/bloodborne-dark-souls-creator-hidetaka-miyazaki-interview) — obyčejné setkání může být zdrojem záhady. Obraz dává prostor pro vlastní úsudek.
- [Game Accessibility Guidelines · vlastní tempo čtení](https://gameaccessibilityguidelines.com/allow-players-to-progress-through-text-prompts-at-their-own-pace/) a [W3C · omezení pohybu](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) — D02 a přechody v D05.

### Úkoly, komunikace a volby

- [Jolie Menzel · Solving Puzzle Design](https://www.gdcvault.com/play/1023139/Level-Design-Workshop-Solving-Puzzle) — stálá pravidla, vazba na téma, sledování cizího řešení. D13 a D14.
- [Ben Kane · Designing Asymmetric Gameplay](https://www.gdcvault.com/play/1023113/Designing-Asymmetric-Gameplay-For-Keep) a [Charlie Mackin · Décorum](https://www.gdcvault.com/play/1028766/Tabletop-Summit-Encouraging-Emergent-Narratives) — různé informace a společný cíl mají vyvolat skutečnou domluvu.
- [Cass Phillipps · Efficiently Branch Your Game’s Narrative](https://www.gdcvault.com/play/1023072/All-Choice-No-Consequence-Efficiently) a [Mateusz Tomaszkiewicz · úkoly Zaklínače 3](https://www.gamespot.com/articles/how-the-side-quests-in-the-witcher-3-can-change-th/1100-6426897/) — známé riziko, okamžitá reakce a pozdější dopad v D04.
- [Brandon Sanderson · první zákon](https://www.brandonsanderson.com/blogs/blog/sandersons-first-law) a [Justin Alexander · Three Clue Rule](https://thealexandrian.net/wordpress/1118/roleplaying-games/three-clue-rule) — pravidla ozvěny a více zdrojů pro zásadní závěr.

### Síť a obraz

- [Gabriel Gambetta · predikce a opravy](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html) a [Glenn Fiedler · Snapshot Interpolation](https://gafferongames.com/post/snapshot_interpolation/) — vlastní a vzdálené postavy vyžadují odlišné zacházení.
- [web.dev · Rendering performance](https://web.dev/articles/rendering-performance) a [Supabase · Broadcast](https://supabase.com/docs/guides/realtime/broadcast) — rozpočet snímku a možnost odděleného kanálu. Samotná dostupnost technologie nezaručuje zlepšení.
