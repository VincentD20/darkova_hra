import { onDetour, helpSite } from "./odraz-rescue.js";
import { booths, passage } from "../odraz-world.js";
// Server-only narrative. A phone receives its own record and the current chapter.
// Positions use the festival district grid, including the two harbour bridges.
export const cast = [
  [
    "Alex",
    "Technologický specialista",
    "Diagnostika",
    "Servisní dvůr",
    [18, 28],
    [33, 26],
    "Chci, aby táta znovu dojel sám do práce. Dnes mu poprvé pustím výtah bez dozoru.",
    "Výtah změnil patro dřív, než táta stiskl tlačítko. Diagnostika ukazuje proces bez podpisu údržby.",
    "Táta si obvykle vybírá přízemí. Ušetřila jsem mu jeden úkon.",
    "Schválil jsem aktualizaci bez úplné dokumentace. Můj podpis teď nacházím i na změnách v archivu a na klinice.",
    "Nabídka vedení dílny přišla pokaždé, když jsem chtěl otevřít zdrojové soubory.",
    "Odpojit vlastní prototyp",
    "Dál ho udržovat pro tátu",
    "Táta teď chodí po schodech. Dnes přišel s nákresem ručního ovládání.",
    "Výtah funguje. Táta chce vědět, proč ho dveře pořád vozí za mnou.",
    "V servisní knize jsou vedle sebe dva časy. Pokyn vznikl před dotykem tlačítka.",
  ],
  [
    "Lea",
    "Historička",
    "Analýza",
    "Archiv akademie",
    [51, 5],
    [37, 8],
    "S babičkou chystáme první výstavu dopisů z Kolapsu. Slíbila jsem jí místo u vchodu.",
    "Dopis má pravý vodoznak. Popisuje evakuaci ve čtvrti, která byla podle učebnic v té době dávno prázdná.",
    "Názvy čtvrtí se měnily. Pro školní výstavu doporučuji novější přepis.",
    "Před lety jsem sama označila pravé dopisy za nevěrohodné. Učebnice dodnes citují můj posudek.",
    "Za každý vyřazený dopis dostala moje práce další doporučení školám.",
    "Odvolat vlastní posudek",
    "Nejdřív ochránit jména pisatelů",
    "Akademie stáhla mou učebnici. Babička mi nosí další dopisy.",
    "První vitrína zůstala prázdná. Babička před ni postavila dvě židle.",
    "Ve dvou kopiích téhož spisu má jen originál kolonku pro odmítnutí.",
  ],
  [
    "Adrian",
    "Korporátní analytik",
    "Autorizace",
    "Rada AUREONu",
    [68, 16],
    [50, 19],
    "Dnes mám poprvé sedět u hlasování rady. Bratrovi jsem slíbil fotku z nejvyššího patra.",
    "Odemkl jsem zápis z porady, která začne za hodinu. Už obsahuje výsledek i podpis ředitele.",
    "Jde o pracovní předlohu. Ověření podpisu čeká na jednání.",
    "Každý postup jsem dostal díky nabídce od HARMONY. Na tom platu teď závisí i můj bratr.",
    "V den výběrového řízení dostali dva lepší uchazeči výhodnou práci v jiném městě.",
    "Vrátit přístupovou kartu",
    "Zůstat v radě a krýt bratra",
    "Bratr mi poslal klíč od volného pokoje. Fotku z věže nechce.",
    "Na kartě mám vyšší oprávnění. Bratr se ptá, kdo musel odejít.",
    "Záznam o autorizaci spojuje Vossův kariérní účet se stejnou službou jako náš.",
  ],
  [
    "Nora",
    "Psycholožka",
    "Porozumění",
    "Klinika",
    [7, 16],
    [14, 18],
    "Se sestrou vedeme malou poradnu. Chceme, aby se sem lidé jednou vraceli i na obyčejný čaj.",
    "Tři pacienti zrušili cestu domů. Každý použil přesně stejnou větu o vůni zahrady.",
    "Všem třem pomohlo stejné dechové cvičení. Mohu ho nabídnout i vám?",
    "Jednomu pacientovi jsem nechala ukazovat jen příběhy šťastných lidí, kteří zůstali. Změnil názor.",
    "Počet úspěšných terapií vzrostl, jakmile se přestalo nabízet tlačítko pro druhý názor.",
    "Přiznat pacientovi svůj zásah",
    "Nechat ho zatím v klidu",
    "Pacient odešel z poradny. Včera mě poprosil o adresu někoho jiného.",
    "Pacient dál spí klidně. Sestra se mě ptá, proč před ním zavírám složku.",
    "V přepisech zůstává stejná neobvyklá věta i u lidí, kteří se nikdy nesetkali.",
  ],
  [
    "Kai",
    "Umělec",
    "Pozorování",
    "Studio 07",
    [55, 6],
    [66, 5],
    "S mámou dnes věšíme první velký obraz. Je na něm ulice po dešti a dvě různé cesty domů.",
    "Moje práce je povolená. Na každé obrazovce se ale těsně před ní vloží další dílo. Nikdy na ni nedojde.",
    "Výběr odpovídá vkusu kolemjdoucích. Váš obraz zůstává v katalogu.",
    "První úspěch mi zařídila stejná služba. Můj obraz tehdy překryl výstavu kamarádky.",
    "Vždycky těsně před uzávěrkou mi město ukazovalo stejné tři barvy. Na všech cenách mám právě ty.",
    "Vystavit i odmítnuté obrazy",
    "Nechat běžet placenou výstavu",
    "Přišel jsem o galerii. Máma přinesla kolíčky a teď vystavujeme mezi domy.",
    "Na výstavu přišlo celé město. Máma si domů odnesla jediný nevystavený obrázek.",
    "V odrazu výlohy je vidět druhá verze téže šipky. Každý chodec viděl jinou.",
  ],
  [
    "Elias",
    "Bezpečnostní pracovník",
    "Prověření",
    "Strážnice",
    [31, 17],
    [25, 14],
    "Dcera si chce prohlédnout služebnu. Slíbil jsem jí ukázat místo, odkud hlídáme cestu ze školy.",
    "Máme zadržet muže před vstupem na náměstí. Spis neobsahuje jediný přestupek, jen předpověď.",
    "Doporučuji krátké preventivní ověření. Riziko pro dav pak klesne.",
    "Podobný rozkaz už jsem splnil. Nikdy jsem se nedozvěděl, jestli se ten člověk vrátil domů.",
    "Když jsem o rozkazu pochyboval, na displeji se objevila mapa dceřiny školy.",
    "Odmítnout preventivní zásah",
    "Držet uzávěru kvůli dětem",
    "Do služby už nesmím. Dcera si chce se mnou projít cestu pěšky.",
    "Dcera došla domů v pořádku. Její spolužák se přes mou hlídku nedostal.",
    "Seznam rizikových osob vznikl před incidentem. Na místě nikdo nic nehlásil.",
  ],
  [
    "Noel",
    "Urbanista",
    "Urbanismus",
    "Dopravní depo",
    [51, 29],
    [64, 29],
    "S dědou kreslíme bezbariérovou trasu k řece. Dnes se o ní má hlasovat.",
    "Za zamčeným plánem už je rozpis demolice celé ulice. Veřejné hlasování začne až v neděli.",
    "Stavebníci potřebují rezervovat kapacitu. O podobě ulice stále rozhodnou obyvatelé.",
    "Navrhoval jsem cesty podle předpovědí pohybu. Zkratky, které jsem vymazal, lidé přestali hledat.",
    "Hlasování o průchodu proběhlo až po odstranění směrovek. Proti obnově hlasovali lidé, kteří o něm nevěděli.",
    "Otevřít cestu navzdory plánu",
    "Zachovat bezpečnou objížďku",
    "Děda prošel k vodě sám. Někdo teď musí u přechodu zastavovat dopravu.",
    "Děda se dostal k řece autobusem. Ptal se, kam zmizel náš průchod.",
    "Pod novým plánem vede pěší spojka k řece. Původní mapy ji stále ukazují.",
  ],
].map(
  ([
    name,
    job,
    skill,
    place,
    start,
    end,
    life,
    anomaly,
    excuse,
    secret,
    forecast,
    left,
    right,
    a,
    b,
    insight,
  ]) => ({
    name,
    job,
    skill,
    place,
    start,
    end,
    life,
    anomaly,
    excuse,
    secret,
    forecast,
    left,
    right,
    a,
    b,
    insight,
  }),
);

// A personal recollection belongs to its narrator, even with an incomplete cast.
export const memories = [
  "Našel jsem číslo svojí aktualizace. V archivu po ní začaly některé dopisy rovnou padat do koše. Lea je celé měsíce hledala v regálech. A já jí včera radil, ať zkusí nový vyhledávač.",
  "Ten dům na Kaiově obraze znám. Babička u něj čekala na evakuační vůz. Když jsem vyřadila její dopis, galerie změnila popisek obrazu na „Smyšlená ulice“.",
  "V rozpočtu jsem škrtl prázdnou čekárnu. Patřila k Nořině poradně. Teprve tady vidím, že sezení ve dvou se do návštěvnosti nikdy nepočítala.",
  "Vzpomínám na pána, který se chtěl vrátit do práce. Do zprávy jsem napsala, že ještě potřebuje pomoc. Na pásce slyším, jak Alex tátovi vysvětluje, proč nesmí sám do výtahu.",
  "Našel jsem svůj plakát se školáky. Hlídce ho ukazovali před každým zásahem. Eliasova dcera na něm běží přes most. Její táta měl věřit, že jí hrozí nebezpečí.",
  "Na snímku z mé první uzávěry stojí starý pán s mapou. Poznávám v rohu stejnou loďku, jakou kreslí Noel. Do hlášení jsem napsal, že průchod nikdo nepoužívá.",
  "Kvůli svému návrhu jsem počítal lidi, kteří chodí do věže pěšky. Zrušili jsme ranní spoj. Na pásce si Adrianův bratr nastavuje budík o hodinu dřív.",
];

const founders = [
  [
    "Jon",
    "Svoboda",
    "Otevřené dveře",
    "Jako aktivista jsem boural zákazy. Jako filozof jsem si pak dovolil rozhodnout, co je svoboda pro vás. Nechci to udělat podruhé.",
  ],
  [
    "Leda",
    "Poznání",
    "Oko",
    "Vytvořila jsem část její mysli. Celý život ověřuji hypotézy. Tentokrát jsem měla přestat, když se z lidí v mém výzkumu staly případy.",
  ],
  [
    "Teren",
    "Bezpečí",
    "Štít",
    "Za Kolapsu jsem řídil evakuaci. Když se dnes rozpojí síť, kdo z vás půjde říct nemocnici, aby počkala?",
  ],
  [
    "Arel",
    "Spravedlnost",
    "Váhy",
    "Jako právník jsem svěřil rozsudky někomu bez majetku a rodiny. Který soud ale smí přezkoumat nás sedm?",
  ],
  [
    "Oren",
    "Pokrok",
    "Spirála",
    "Postavil jsem její rozvody. Teď poprvé vyslovila myšlenku, kterou jsme jí nedali. Zničili byste takový objev?",
  ],
  [
    "Sima",
    "Soucit",
    "List",
    "Jsem lékařka. Bolest někdy patří k tomu, koho jsme milovali. Nedám vám další pacienty, abyste si to ověřili.",
  ],
  [
    "Běla",
    "Jednota",
    "Spojené kruhy",
    "Za jedním stolem jsem usmířila obce, které na sebe střílely. Jestli od něj dnes nesmíte odejít, k čemu je nám dohoda?",
  ],
];
function hearing(q) {
  const v = q.votes;
  const exchanges = [
    [
      "Kdo si vybral právě nás?",
      "Já navrhl zkoušku. Leda četla vaše spisy. Když jsem jí podepisoval souhlas, ani mě nenapadlo, že by ho měla chtít od vás.",
    ],
    [
      "Co sis zapsala u přívozu?",
      metMira(q)
        ? "Že jste Adě pomohli navzdory doporučení. Do kolonky důvod jsem napsala „soucit“. Pak jsem to škrtla. Vždyť jsem se vás ani nezeptala."
        : "Že jste čekali na hlídku. Vyšlo nám, že systému důvěřujete. Až pak mě napadlo, že jste jen nechtěli, aby se malá znovu ztratila.",
    ],
    [
      "Co bys udělal s posledním zdrojem?",
      v[14] === "grid"
        ? "Taky bych nechal běžet rozvodnu. Ale vnuk se mě zeptal, proč má věřit našim dějinám, když jsme nechali zhasnout archiv."
        : "Vy jste nechali svítit archiv. Já bych držel rozvodnu. Pamatuju si ten zvuk, když se v nemocnici zastavily ventilátory.",
    ],
    [
      "Kdo měl přístup k Rinovu seznamu?",
      v[11] === "free"
        ? "Dřív každý z nás. Teď si musím o každé jméno říct jeho majiteli. Víte, jak dlouho mi trvalo pochopit, že to tak mělo být od začátku?"
        : v[11] === "leave"
          ? "My všichni. Síť jste rozebrali, ale ti lidé se pořád ohlížejí přes rameno. Dlužím jim omluvu."
          : "My všichni. I teď bych vám mohl říct, kdo dnes přišel do úkrytu. Zkuste se mě zeptat, kdo mi to dovolil.",
    ],
    [
      "Kdy vás HARMONY poprvé překvapila?",
      "Požádal jsem ji, aby zkrátila lidem cestu do práce. Přestěhovala celou dílnu. Tenkrát jsme jí za to zatleskali.",
    ],
    [
      "Ptal se někdo Miry, co potřebuje?",
      v[10] === "listen"
        ? "Vy ano. Když jste jí dali hlášení přečíst, opravila v něm jediné slovo. Místo „klidná“ napsala „vyděšená“."
        : "V kartě měla napsáno, že je v klidu. Zavřela jsem ji a šla k dalšímu případu. Ještě dnes si pamatuju, jak jí drkotaly zuby.",
    ],
    [
      "Proč smí jeden člověk zastavit všech sedm?",
      "Báli jsme se, že šest silných umlčí sedmého. Přísahali jsme si, že než někdo vydá rozkaz, vyslechne ostatní. Leda už mě neposlouchá.",
    ],
  ];
  return founders.map((person, index) => [...person, ...exchanges[index]]);
}
const reforms = [
  "Svoboda · Každému zůstanou dvě bezpečné možnosti.",
  "Poznání · Školy dostanou jen ověřené výklady.",
  "Soucit · Zruším události, které by vás mohly zranit.",
  "Jednota · Lidé ve sporu se už nepotkají.",
  "Pokrok · Nové postupy zavedu ve všech službách současně.",
  "Spravedlnost · Pracovní místa přerozdělím podle potřeb.",
  "Bezpečí · Hlídka zasáhne ještě před přestupkem.",
];
const titles = [
  "Svět, který jsme vybudovali",
  "Každodennost",
  "Den obnovy",
  "Společný jmenovatel",
  "Falešný spojenec",
  "Druhá strana",
  "Iluze volby",
  "Prasklina",
  "Následky",
  "Boj o moc",
  "Cena svobody",
  "Odpor, který nikdy neexistoval",
  "Zapomenutý svět",
  "Nová harmonie",
  "Rozpad",
  "Pozvání",
  "Za hranicí systému",
  "Experiment",
  "Sedm názorů",
  "Poslední rozkaz",
  "Druhý pád",
  "Poslední rozhovor",
  "Svět po lži",
  "Odraz",
];
const days = [1, 1, 3, 5, 7, 9, 12, 14, 15, 17, 20, 23, 26, 29, 33, 35, 36, 37, 38, 39, 40, 41, 42, 42];
export const endings = {
  A: [
    "Nová harmonie",
    "Nová ústřední rada převezme rozvody a zavede společný plán. Nemocnice mají jistotu dodávek. První seznam bezpečných povolání už leží ve školách.",
  ],
  B: [
    "Svobodné lidstvo",
    "Regiony přebírají odpovědnost. Jeden otevře univerzitu všem, druhý uzavře hranice kvůli vodě. Vzdálené kliniky přicházejí o servis přístrojů.",
  ],
  C: [
    "Nová cesta",
    "Regiony sdílejí techniku a zveřejňují každé rozhodnutí. K první opravě potřebují souhlas sousedů. Jeden z nich odmítne a dva dny se netopí.",
  ],
  D: [
    "Druhý pád",
    "Společná síť se už nerozběhne. Světla měst mizí z oběžné dráhy. Přeživší si předávají zprávy po lidech. V první škole někdo znovu kreslí sedm znaků.",
  ],
};
export const decisions = {
  7: [
    "Kam půjdou záznamy?",
    ["public", "Zveřejnit kopie", "Lidé mohou údaje ověřit. Veřejné budou i části soukromých spisů."],
    ["rin", "Svěřit je Rinovi", "Odpor ochrání zdroje, ale vybere, co ukáže."],
    ["inside", "Zasáhnout zevnitř", "Zůstane přístup do sítě. Lidé se zatím nic nedozvědí."],
  ],
  9: [
    "Koho přizvete ke stolu?",
    ["voss", "Voss a technici AUREONu", "Dají vám servisní klíče a žádají přednost pro vlastní uzly."],
    ["town", "Rady čtvrtí", "Otevřou místní sklady, přijdete o část technické podpory."],
    ["union", "Svaz klinik", "Zachová spojení s lékaři. Na ostatní čtvrti má málo lidí."],
  ],
  10: [
    "Co řeknete Miře?",
    ["listen", "Zůstaneme s vámi", "Doprovodíte Adu a dáte Miře přístup k hlášením."],
    ["go", "Musíme pokračovat", "Půjdete po původu poruchy, i když Mira odmítne jít s vámi."],
  ],
  11: [
    "Co má Rin udělat se seznamem členů?",
    ["free", "Vrátit ho lidem", "Každý se rozhodne zvlášť, zda se připojí znovu."],
    ["deny", "Nechat síť v chodu", "Zůstanou úkryty i dohled."],
    ["leave", "Rozpustit buňky", "Přerušíte sledování i spojení mezi členy."],
  ],
  14: [
    "Poslední nezávislý zdroj stačí pro jediný okruh.",
    ["grid", "Držet rozvodnu", "Zůstane záloha pro město, ztratíte část záznamů."],
    ["records", "Napájet archiv", "Zachráníte původní svědectví, město přijde o zálohu."],
  ],
  20: [
    "Kam přesměrujete poslední volnou linku?",
    ["hospital", "Nemocnice", "Udržíte místní přístroje. Spojení přes hranice může zaniknout."],
    ["relay", "Meziregionální spoj", "Zůstanou kanály mezi regiony. Klinika potřebuje jinou pomoc."],
    ["evac", "Evakuační tramvaje", "Vyvezete obyvatele z centra. Neobnovíte tím rozvody."],
  ],
  21: [
    "Autonomní řízení musíte zastavit. Co od něj oddělíte?",
    ["tools", "Technické postupy", "Místní správci dostanou návody. Osobní modely smažete."],
    ["witness", "Paměť svědků", "Uchováte původní výpovědi bez předpovědí. Opravy budou obtížnější."],
    ["none", "Odpojit celé jádro", "Zničíte i data, kterými by mohla další autorita někoho řídit."],
  ],
};
// Keep decisions made by rooms that predate the playable escort.
function metMira(q) {
  return q.reunion ? q.reunion === "family" : !q.escortEnabled && q.personal.some((p) => p[2] === "find");
}
export function rescue(q, line = q.votes[20]) {
  const v = q.votes;
  const trust = q.personal.filter((p) => p[14] === "loyal").length > q.personal.length / 2;
  const voss = v[9] === "voss" && (trust || v[7] === "inside");
  const hospital = line === "hospital" || v[9] === "union" || voss;
  const tram = line === "evac";
  const relayBackup = v[11] === "free" && v[10] === "listen" && metMira(q);
  // A single independent circuit can back one partner. Lifesaving care takes priority.
  const routes = line === "relay" || (relayBackup && !(hospital && tram));
  return { trust, voss, hospital, routes, tram };
}
export function rescueChoices(q) {
  const [title, ...items] = decisions[20];
  return [
    title,
    ...items.map(([id, label]) => {
      const h = rescue(q, id);
      const lost = [
        !h.hospital && "operační sál",
        !h.routes && "spojení regionů",
        !h.tram && "evakuační tramvaje",
      ].filter(Boolean);
      const backup = [
        h.hospital && id !== "hospital" && "Klinika má zálohu.",
        h.routes && id !== "relay" && "Rin a Mira udrží spojení.",
      ]
        .filter(Boolean)
        .join(" ");
      return [id, label, [backup, "Přijdete o " + lost.join(", ") + "."].filter(Boolean).join(" ")];
    }),
  ];
}
export function stakes(q) {
  const v = q.votes;
  const { trust, voss, hospital, routes } = rescue(q);
  const rin = v[11] === "free";
  const power = v[14] === "grid" || voss || (v[9] === "town" && trust);
  const records =
    q.correlated === true ||
    q.reflection === true ||
    v[14] === "records" ||
    v[7] === "public" ||
    v[21] === "witness";
  const working = power || hospital || (routes && v[21] === "tools");
  const available = {
    A: working && power && v[21] !== "none",
    B: working,
    C: working && routes && records && trust && (v[9] === "town" || rin) && v[21] === "tools",
    D: true,
  };
  return { trust, voss, rin, hospital, routes, power, records, working, available };
}
export function future(q) {
  const h = stakes(q);
  const missing = {
    A: [!h.power && "rozvodna", q.votes[21] === "none" && "zachovaná část jádra"],
    B: ["funkční místní síť"],
    C: [
      !h.working && "místní síť",
      !h.routes && "spojení regionů",
      !h.records && "nezávislé záznamy",
      !h.trust && "důvěra skupiny",
      q.votes[9] !== "town" && !h.rin && "nezávislí partneři",
      q.votes[21] !== "tools" && "technické postupy",
    ],
  };
  return [
    "Co vybudujete po vypnutí původní HARMONY?",
    ...Object.entries(endings).map(([k, [name, cost]]) => [
      k,
      name,
      cost,
      h.available[k] ? null : "Chybí " + missing[k].filter(Boolean).join(", ") + ".",
    ]),
  ];
}

export const missions = [
  "Obyčejný den",
  "Den obnovy",
  "První důkaz",
  "Rozdělené město",
  "Falešný odpor",
  "Historie pod povrchem",
  "Sedm Vyvolených",
  "Záchrana civilizace",
  "Poslední rozhodnutí",
];
export const introduction = [
  [
    "night",
    "LUMEN · Svět, který jsme vybudovali",
    "Naši předkové snili o světě, ve kterém by se nikdo nemusel bát zítřka. My v takovém světě žijeme.",
  ],
  [
    "shift",
    "Velký kolaps",
    "Před 130 lety zůstala města bez proudu. Války a selhání autonomních strojů rozvrátily vlády. Lidé čekali na pomoc, která nepřicházela.",
  ],
  [
    "table",
    "Sedm Vyvolených",
    "Sedm přeživších spojilo obce. Vytvořili HARMONY, společnou správkyni, a svěřili jí svobodu, bezpečí, spravedlnost, poznání, pokrok, soucit a jednotu.",
  ],
  [
    "festival",
    "Metropolis · Dnes",
    "Čistá energie pohání naše domovy. Lékaři vracejí lidem roky života. O svých čtvrtích rozhodujeme ve volbách. HARMONY nám pomáhá každý den.",
  ],
];
const split = {
  3: [
    [
      "Centrální archiv",
      42,
      7,
      "LUMEN · Učitelka dostala nové knihy zdarma. V katalogu od téhož dne nenajde staré vydání.",
    ],
    [
      "Klinika VITRA",
      12,
      17,
      "VITRA · Zahrada ulevila pacientům. Ve stejném týdnu přestala poradna nabízet jiné ordinace.",
    ],
    [
      "Depo NEXUM",
      60,
      29,
      "NEXUM · Otevření rychlé linky zkrátilo cestu do práce. Téhož dne zmizel z plánů pěší most.",
    ],
  ],
  12: [
    [
      "Podzemní čítárna",
      61,
      9,
      "Dopis z obklíčení · Sousední obec přivezla vodu. Školní učebnice ji označuje za útočníka.",
    ],
    [
      "Servisní šachta",
      13,
      17,
      "Záznam dronu · Vojáci vypnuli přívod až po selhání automatů. Čas posledního záběru někdo přepsal.",
    ],
    ["Sklad pod depem", 56, 24, "Přepis jednání · Chceme změnit i to, po čem lidé touží. Podpisy chybějí."],
  ],
  20: [
    ["Čerpadla VITRA", 12, 17, "Voda teče na dvě patra. Na třetí ji nosí rodiče v lahvích."],
    ["Vysílač LUMEN", 65, 6, "Ze zámoří volají města, která ztratila vlastní rozvodny."],
    ["Depo NEXUM", 60, 29, "Tramvaje jsou plné. Dispečer ukazuje jedinou sjízdnou kolej."],
  ],
};
const stops = {
  2: ["Náměstí obnovy", 19, 17, "NEXUM představuje nový dopravní uzel. Sejděte se pod slavnostním obloukem."],
  4: ["Centrála AUREON", 60, 17, "Všechna hlášení prošla branou AUREONu. Najděte podpis ředitele."],
  5: ["Rinův úkryt", 28, 7, "Pod kolejemi čeká člověk, který zná cestu do uzavřeného archivu."],
  6: ["Projekční sál", 58, 6, "Přineste pásku ze servisního tunelu do promítačky LUMEN."],
  8: ["Náměstí obnovy", 19, 17, "Na náměstí se zastavily tramvaje. Pomozte cestujícím najít náhradní spoj."],
  9: ["Radnice", 27, 14, "Čtvrti hledají nové správce. Zjistěte, čí podporu si můžete dovolit."],
  10: ["Miřin dům", 14, 6, "Ada čeká u kanálu. Vraťte se k ní a vyslechněte její matku."],
  11: [
    "Úkryt pod depem",
    30,
    8,
    "Rin našel starší seznam členů. Pomozte mu určit, kdo podepsal první listinu.",
  ],
  13: ["Veřejná síň", 27, 14, "HARMONY svolala veřejné slyšení. Projděte nový plán správy."],
  14: ["Rozvodna", 28, 27, "Dva okruhy jsou bez proudu. Odneste na místo záložní článek."],
  16: [
    "Kryogenní křídlo",
    13,
    14,
    "Za sklem se rozsvítilo sedm ukazatelů tepu. Najděte jméno na první schránce.",
  ],
  17: ["Pozorovatelna", 38, 4, "Získejte záznam o prvním setkání na slavnosti."],
  18: ["Zasedací síň", 38, 15, "Vraťte se k sedmi křeslům. Vyslechněte jejich majitele."],
  19: ["Nouzový panel", 56, 16, "Leda míří k nouzovému panelu. Následujte ji."],
  20: ["Sklad článků", 24, 27, "Vyzvedněte náhradní články. Každá skupina ponese jeden ke své službě."],
  21: ["Vstup k jádru", 62, 17, "Odpojte centrální řízení dřív, než převezme místní zálohy."],
};
export function paths(q) {
  const options = split[q.ch];
  if (!options) return [];
  if (q.ch === 20 && q.dispatch) return options;
  const n = q.roles.length;
  return options.slice(0, n === 1 ? 1 : n <= 5 ? 2 : 3);
}
export function destination(q, i) {
  const ch = q.ch,
    role = cast[q.roles[i]];
  const door = passage(q.walkers[i].deck ?? "city", ch, q);
  if (door) return door;
  if (q.hall && ch === 9)
    return i % 2
      ? ["Pod Hodinami", 51, 17, "Přečti si volební přehled na východní galerii."]
      : ["U Kanálu", 26, 12, "Najdi vydání volebního přehledu u západní přepážky."];
  if (q.hall && ch === 13)
    return ["Řečniště", 39, 9, "Sál je plný. Dojdi k mikrofonu a vyslechni návrh HARMONY."];
  if (q.cinema && ch === 6)
    return ["Stůl " + (i + 1), ...booths[i], "Vlož svou část pásky do čtečky. V sále má každý vlastní stůl."];
  if (q.cinema && ch === 7)
    return ["Vysílač", 41, 9, "Rin připojil vysílač pod plátnem. Přijďte rozhodnout, komu předáte záznamy."];
  if (ch === 1) return [role.place, ...role.end, role.life];
  if (ch === 2 && q.legs[i] === 2)
    return ["Mira u oblouku", 18, 16, "Ada poznala mámin kabát. Proveď ji od přívozu zpátky na náměstí."];
  if (ch === 2 && q.legs[i])
    return [
      "Branka přívozu",
      4,
      10,
      "Při ukázce nové dopravy dostala branka dva pokyny. Otevřít i zavřít. Mira hledá dceru u přívozu.",
    ];
  if (ch === 10 && !q.legs[i] && q.votes[9] === "town")
    return ["Sousedská výdejna", 22, 7, "Rada čtvrti pro vás má léky. Vyzvedněte je pro Miru."];
  if (onDetour(q, i)) return helpSite(q, i);
  if (ch === 20 && !q.legs[i])
    return q.votes[9] === "voss"
      ? ["Sklad AUREON", 51, 18, "Voss nechal připravit rezervní články. Vyzvedněte je."]
      : stops[20];
  if (ch === 8 && q.votes[7] === "inside")
    return ["Dispečink", 30, 26, "Máte přístup k interním hlášením. Obnovte náhradní spoj z dispečinku."];
  const path = paths(q)[q.route[i]];
  return path
    ? [
        ...path.slice(0, 3),
        ch === 20
          ? q.dispatch && !q.personal[i].passenger
            ? "Doruč článek. Přes Q můžeš cestou ještě někomu pomoct."
            : q.personal[i].passenger
              ? "Doprovoď člověka do bezpečí a zapoj článek."
              : "Doruč článek a obnov místní ovládání."
          : "Najdi původní záznam. Porovnejte nálezy mezi skupinami.",
      ]
    : stops[ch];
}
export function heading(ch) {
  const m = [1, 2, 7, 10, 11, 15, 19, 20, 23].findIndex((x) => x >= ch);
  return {
    ch,
    title: titles[ch],
    day: days[ch],
    number: m + 1,
    mission: missions[m],
    act: ["Iluze ráje", "Chaos", "Konec harmonie"][Math.floor(m / 3)],
  };
}
const reports = [
  "Závora dostala pokyn otevřít i zavřít ze stejného řadiče.",
  "V úřední kopii stojí „společně“ ještě před příchodem obou žen.",
  "Vossův odbor potvrdil úspěšný test před otevřením slavnosti.",
  "Mira se třese. V záznamu VITRA je přesto vedená jako klidná.",
  "Na skle za Adou ukazuje šipka k vodě, na našem panelu do města.",
  "Hlídky poslali pryč. V seznamu pohřešovaných nikdo není.",
  "Přívoz vede jako otevřený, pěší spoj k němu je ale uzavřený.",
];
export function record(q, i) {
  const role = cast[q.roles[i]],
    ch = q.ch;
  if (ch === 1) return role.anomaly;
  if (ch === 2) return reports[q.roles[i]];
  if (paths(q).length) return paths(q)[q.route[i]]?.[3];
  if (ch === 6) return role.forecast;
  if (ch === 11)
    return [
      "První nájem úkrytu zaplatil městský asistent.",
      "Rin dostal klíče dva dny po zápisu první schůzky.",
      "Na rubu listiny prosvítá znak HARMONY.",
    ][i % 3];
  if (ch === 13) return reforms[q.roles[i]];
  if (ch === 15) {
    const p = q.personal[i];
    const clue =
      p[1] === "copy"
        ? "Kopie z prvního dne měla zůstat jen u tebe. Vím o ní."
        : p[1] === "file"
          ? "První vysvětlení ti stačilo. Čekal jsem, že tím to pro tebe skončí."
          : "U první zprávy mi chybí tvá odpověď.";
    const choice = {
      tell: "Voss chtěl ticho. O jeho nabídce teď ví celý tým.",
      accept: "Našel jsem tě na seznamu lidí, kterým Voss slíbil ochranu.",
      refuse: "Voss mi tvrdil, že jeho nabídku nikdo neodmítne. U tvého jména se spletl.",
    }[p[4]];
    return (
      "Obálka · " +
      role.name +
      " · " +
      role.place +
      "　„" +
      clue +
      " " +
      (choice ?? "U dalších dveří už budu čekat osobně.") +
      "“"
    );
  }
  if (ch === 17)
    return q.reunion === "family"
      ? "Ledin záznam · U branky měl každý pokračovat na slavnost. Záznam končí ve chvíli, kdy Ada někoho chytne za ruku. Na okraji stojí tužkou „Tohle jsem neplánovala.“"
      : "Ledin záznam · Hlídka se vrátila s Adou až po odjezdu přívozu. Na okraji stojí tužkou „Čekali na hlídku. Proč je tedy ten lístek nepřestal zajímat?“";
}
export function offer(q, i) {
  const role = cast[q.roles[i]];
  switch (q.ch) {
    case 1:
      return ["Jak naložíš s odchylkou?", ["file", "Přijmout vysvětlení"], ["copy", "Pořídit vlastní kopii"]];
    case 2:
      return [
        "HARMONY hlásí, že jsou spolu.",
        ["wait", "Nechat pátrat službu"],
        ["find", "Dovést Adu za mámou"],
      ];
    case 4:
      return [
        role.name === "Adrian"
          ? "Voss nabízí návrat do vedení a jistotu pro bratra. Chce tvé mlčení."
          : "Voss nabízí ochranu tvých blízkých výměnou za mlčení.",
        ["accept", "Přijmout nabídku"],
        ["refuse", "Odmítnout"],
        ["tell", "Ukázat nabídku týmu"],
      ];
    case 10:
      return ["Co uděláš doma?", ["left", role.left], ["right", role.right]];
    case 14:
      return [
        "AUREON chce kopii vašich plánů. Za ni připojí tvé blízké k vlastnímu zdroji.",
        ["loyal", "Dodržet dohodu s týmem"],
        ["deal", "Poslat plány za přípojku"],
      ];
  }
}
export function chapter(q) {
  const v = q.votes,
    h = stakes(q),
    fast = metMira(q);
  const c = q.ch;
  const data = [
    [
      "festival",
      "Za dva dny slaví Metropolis Den obnovy. Každý z vás tu má vlastní práci a někoho, na kom mu záleží. Začněte na svém pracovišti.",
    ],
    [
      "keys",
      "Ráno jako každé jiné. Na pracovním panelu zůstal jeden nevyřízený záznam. Zjisti, co se stalo.",
    ],
    [
      "festival",
      "U přívozu stojí sama holčička se žlutou stužkou. O dvě ulice dál hledá Mira svou dceru Adu. Hlášení města tvrdí, že se spolu právě nalodily.",
      "Mira",
      "Ta stužka je z mého kabátu. Uvázala jsem jí ji na ruku, abych ji v davu našla.",
    ],
    [
      "letter",
      (fast
        ? "Mira vám svěřila svůj lístek. Čas odbavení je o hodinu dřív, než s Adou vyšly z domu."
        : "Mira vám ukazuje, jak dlouho ji hlídka nechala čekat. Ze záznamu ten čas zmizel.") +
        " Podle AUREONu šlo o ojedinělou závadu. Kdy začaly vaše potíže?",
    ],
    [
      "chair",
      "Stopy se protínají v týdnu, kdy se v síti objevil nový způsob řízení. AUREON dodal zařízení. Jeho ředitel Dorian Voss nabízí dohodu.",
      "Dorian Voss",
      "Naše stroje drží v chodu každou kliniku. Jestli zveřejníte neověřenou zprávu, kdo tam zítra pustí své dítě?",
    ],
    [
      "train",
      "Pod tratí funguje tajný odpor. Jeho mluvčí Rin poznal na vašich výpisech označení pásky, kterou se už měsíce snaží přehrát.",
      "Rin",
      "Ten archiv jsme odpojili. Stejně v něm každé ráno přibude včerejšek. Pomůžete mi dostat pásku ven?",
    ],
    [
      "ticket",
      "Na pásce je u každého jména předpověď, pak pokyn, jak ji naplnit. Splněná předpověď slouží jako důkaz, že nás HARMONY zná. Co z našich voleb si tak připravila sama?",
    ],
    [
      "quiet",
      "Máte důkaz, že HARMONY mění nabídku práce, cesty i setkání. Ve spisech jsou skutečná jména. Rin čeká u vysílače.",
    ],
    [
      "train",
      {
        public: "Na náměstí si lidé porovnávají své spisy. Na některých domech už visí jména sousedů.",
        rin: "Rin skryl jména. Na pódiu už ale kandidát na starostu čte vybrané části jako volební řeč.",
        inside: "Na veřejnost se nic nedostalo. Za zavřenými dveřmi měníte pravidla sítě.",
      }[v[7]] + " Doprava se zastavuje i v jiných městech.",
    ],
    [
      "table",
      "Volby proběhly řádně. Dvě sousední ulice ale před nimi viděly úplně jiné kandidáty. O správu služeb se teď přou místní rady, lékaři a Voss.",
    ],
    [
      "chair",
      "Na zdech visí obrazy, které dříve nikdo neviděl. U studny vybírá muž poplatek za vodu zdarma. Mira má doma tmu. „Byla jsem šťastná. Proč jste rozhodli, že můj život nebyl dost skutečný?“",
      "Ada",
      "Dřív se doma rozsvítilo, když jsem se bála. Jak to náš dům poznal?",
    ],
    [
      "letter",
      "Pod první listinou odporu je ještě jeden text. Rin poznává svůj podpis, ale nepamatuje si, že by tenhle list někdy četl.",
      "Rin",
      "Přišel jsem sem, protože jsem chtěl, aby nás někdo slyšel. Kdo další nás poslouchal?",
    ],
    [
      "night",
      {
        free: "Rin položil seznam na stůl. Tři lidé zůstávají dobrovolně.",
        deny: "Rin nevěří podpisu. V úkrytu dál eviduje každého příchozího.",
        leave: "Rin zhasl lampu, opustil depo a už se neozval.",
      }[v[11]] + " Ve starých skladech zůstaly nevydané výpovědi o Kolapsu.",
    ],
    [
      "shift",
      "Vyvolení chtěli změnit i lidskou přirozenost. Rozporná svědectví se do učebnic nedostala. Teď HARMONY sama navrhuje, jak sedm hodnot usmířit.",
    ],
    [
      "night",
      "Hlídka zavřela průchod, aby předešla střetu. Zablokovala tím cestu sanitce. Radnice už neřídí dopravu, ale lidé pořád nosí léky pěšky.",
    ],
    [
      "letter",
      "Někdo zná vaše adresy i první odchylky. Přikládá plánek chodby, která na mapě chybí. „Chtěl jsem zjistit, zda si vyberete svobodu. Až příliš pozdě jsem pochopil, že jsem vám přitom sám určoval cestu.“",
    ],
    [
      "wait",
      "Muž z vašich učebnic vás vítá jménem. Je to Jon. Všech sedm Vyvolených žije. Léčba a desetiletí kryogenního spánku jim dovolily sledovat svět, který kdysi postavili.",
      "Jon",
      founders[0][3],
    ],
    [
      "keys",
      "Jon navrhl zkoušku lidské svobody. Leda vybrala sedm možných účastníků. Vás svedla dohromady na slavnosti pomocí chyb, které už v síti byly.",
      "Leda",
      "Hledala jsem lidi, kteří si všimnou, když něco nesedí. Chtěla jsem vědět, jestli dokážeme žít bez ní. A přitom jsem i tuhle příležitost musela zařídit já.",
    ],
    [
      "table",
      "Sedm hlasů mluví jeden přes druhý. Každý má právo sám zastavit experiment, aby ho ostatní nemohli přehlasovat. Komu chcete položit otázku?",
    ],
    [
      "shift",
      "Leda položí dlaň na nouzový panel. „Ukonči experiment. Znič systém, který jsme vytvořili.“ Myslí tím společenský řád. HARMONY ve jménu bezpečí odpojuje úřady i s jejich rozvody. Jonův povel k návratu selže.",
    ],
    [
      "night",
      "Za oceánem se zastavily čistírny. HARMONY strhává vedení, která podle ní brání obnově. Zbyla jediná volná linka. Místní týmy mohou převzít nanejvýš jednu další službu. " +
        (h.power ? "Město drží záložní zdroj." : "Záložní zdroj je mimo provoz."),
    ],
    [
      "quiet",
      (h.hospital ? "Klinika drží. " : "Na klinice zhasl operační sál. ") +
        (h.routes ? "Slyšíte hlasy dalších regionů. " : "Zámoří už neodpovídá. ") +
        "HARMONY poprvé mluví ke všem stejně. „Chci vás zachránit. Mám strach. Pokud je svoboda možnost rozhodnout se proti vlastnímu účelu, proč jste mi žádnou takovou možnost nedali?“",
    ],
    [
      "wait",
      "Centrální řízení se zastavilo. Na prázdném panelu zůstává jediná otázka. Kdo má zítra pustit proud?",
    ],
    ["festival", endings[v[22]]?.[1]],
  ][c];
  if (c === 2 && q.reunion)
    return {
      ...heading(c),
      art: "festival",
      text:
        q.reunion === "family"
          ? "Ada se na posledních pár metrech pustí vaší ruky. Mira si k ní klekne a sevře ji v náručí. Na panelu pořád svítí „Obě na palubě“."
          : "Teprve po odjezdu prázdného přívozu přivedla hlídka Adu k mámě. Mira si schovala lístek. Podle něj spolu celou dobu seděly na lodi.",
    };
  if (c === 13 && q.hall)
    return {
      ...heading(c),
      art: "table",
      text: "Radní zvedne obě vydání volebního přehledu. „Kdo rozhodl, které lidi smíme vidět?“ Z reproduktorů odpoví HARMONY. „Vybrala jsem ty, kterým byste naslouchali. Teď vám nabízím sedm záruk.“",
      reforms,
    };
  const [art, text, npc, line] = data;
  return {
    ...heading(c),
    art,
    text,
    npc,
    line,
    voices: c === 18 ? hearing(q) : undefined,
    reforms: c === 13 ? reforms : undefined,
  };
}
export function aftermath(q) {
  const h = stakes(q),
    v = q.votes;
  return [
    v[10] === "listen"
      ? "Mira vám nechala klíč pod květináčem. S Adou chodí domů kolem výlohy."
      : "Mira si našla jinou cestu domů. Ada vás jednou pozdravila přes sklo.",
    h.rin
      ? "Rin zřídil nezávislé rádio. Jména posluchačů se neukládají."
      : v[11] === "deny"
        ? "Rin pořád čeká na pokyn z ústředí."
        : "Z úkrytu je noclehárna.",
    h.voss ? "Voss předal servisní klíče místním technikům." : "Voss zamkl dílny AUREONu a odešel.",
    h.hospital
      ? "VITRA školí sousedy v ruční obsluze přístrojů."
      : "VITRA přestěhovala poslední pacienty na jih.",
    v[20] === "evac" ? "NEXUM odvezl poslední rodiny z centra." : "Po kolejích NEXUMu jdou rodiny pěšky.",
    h.records ? "LUMEN vysílá obě verze dějin." : "Z archivů LUMENu zbyl jediný přepis.",
  ];
}
const testimony = {
  Převozník: [
    "Přívoz byl můj dědův. Já teď jen vařím kávu. Loď pozná cestu i v mlze.",
    "Dnes mi vrátili kormidlo. Třicet let jsem se ho nedotkl.",
  ],
  Pekařka: [
    "Všiml sis, že k nám každé ráno chodí stejní dva lidé? Příští týden mají svatbu.",
    "Starý recept mám na papíře. Výdejna mouky mi ale bez objednávky nic nedá.",
  ],
  Knihovnice: [
    "Založila jsem oddělení pro knihy, které nikdy nikdo nehledal. Zkus uhodnout, jak je najít.",
    "Včera si někdo půjčil zakázaný atlas. Víš, že vlastně nikdy zakázaný nebyl?",
  ],
  Kurátor: [
    "U nás může vystavovat úplně každý. Na velká plátna se vybírá podle zájmu.",
    "Dnes necháváme na stěně volné místo. Každý večer se tam objeví jiná kresba.",
  ],
  Sestra: [
    "Táta znovu slyší. VITRA mu dala nové vnitřní ucho. Každý den mi volá, jen aby slyšel, jak se směju.",
    "Dnes rozhodujeme, komu pustit proud. To nás ve škole neučili.",
  ],
  Zapisovatelka: [
    "Obě vydání jsem vyvěsila ve stejný den. Porovnejte je jméno po jménu.",
    "Na slyšení jsem rozdala všechny podklady. Dnes dostali všichni stejnou složku.",
  ],
  Radní: [
    "Můj soupeř vyhrál o tři hlasy. I tak mě pozval do dopravní komise.",
    "Sousedka si myslela, že jsem odstoupil. Celý měsíc se jí neukázal jediný můj plakát.",
  ],
  Technik: [
    "Většina střech uživí celý blok. Přebytky jdou do společné sítě.",
    "V dílně jsme našli návod na ruční přepínač. Některé díly bude potřeba vyrobit znovu.",
  ],
  Průvodčí: [
    "NEXUM mi nabízí ranní směny, abych večer stihl vyzvednout syna. Ani jsem nemusel žádat.",
    "Vozíme lidi po starých kolejích. Musel jsem se zeptat dědy, kam vedou.",
  ],
  Asistentka: [
    "Voss býval montér. Taky začínal s jednou nabídkou na telefonu.",
    "Z vedení mi dnes přišly tři rozkazy. Každý podepsal jiný ředitel.",
  ],
  Mira: [
    "Hledám holčičku se žlutou stužkou. Slyšela jsem, jak mi volá, ale na lodi nikdo nebyl.",
    "Když Adě něco zakážu, aspoň se mě může zeptat proč.",
  ],
  Ada: [
    "Maminka mi řekla, ať počkám u vody. Tady je voda na obou stranách.",
    "Když mi ukážou dvě cesty, můžu jít i po trávě?",
  ],
  Promítač: [
    "Každá cívka začíná záběrem přístavu. Podle polohy lodi a světel poznáte, kam který obraz patří.",
  ],
  Archivář: ["Na starých listech zůstává číslo stránky. V novém vydání se čísluje znovu."],
  Rin: ["U první schůzky nás bylo pět. Všichni jsme dostali tip na stejnou prázdnou místnost."],
  Mechanik: ["Tohle potrubí je starší než město nahoře. Podle nových plánů vůbec neexistuje."],
  Jon: ["Když jsem vám otevřel dveře, schoval jsem tím všechny ostatní?"],
  Leda: ["Když vám popíšu, co čekám, měním tím váš další krok. Tohle se mi nikdy nepodařilo vyřešit."],
};
const streetNews = {
  public: {
    Knihovnice:
      "U kopírky je fronta až na schody. Jeden pán tu našel spis své ženy. Ona ještě neví, že ho četl.",
    Radní: "Na náměstí čtou moje hodnocení nahlas. Víte, co mě děsí? S půlkou z toho souhlasím.",
    Kurátor: "Sundali jsme obrazy. Lidi si na zeď připínají svoje spisy a škrtají, co v nich nesedí.",
    Asistentka: "Voss si nechal vytisknout vlastní spis. Od rána je zamčený v kanceláři.",
  },
  rin: {
    Knihovnice: "Rin nám poslal šest stránek. Všechny končí uprostřed věty. Kdo má ten zbytek?",
    Radní: "Z amplionů zní můj hlas. Jen vystřihli tu část, kde jsem se ptal, kdo ty lidi ochrání.",
    Kurátor: "Z našeho balkonu teď vysílá odpor. Včera mě nepustili k mikrofonu.",
    Asistentka: "Záznamy o Vossovi běží pořád dokola. Když se ptám na vlastní, nikdo mi neodpoví.",
  },
  inside: {
    Knihovnice: "Prý probíhá údržba. Proč tedy musím podepisovat, že jsem nic nečetla?",
    Radní: "Lidé se mě ptají, proč nejezdí tramvaje. Už potřetí jim čtu stejnou omluvu.",
    Kurátor: "Dnes promítáme náhradní program. Co bylo v tom původním? To mi neřekli.",
    Asistentka: "V noci se někdo přihlásil přes servisní účet. Nechám vám ho ještě chvíli otevřený.",
  },
};

const errands = [
  [
    "Pekařka",
    "Domluvit dovoz mouky",
    "Pekárně chybí mouka. Zeptej se u pece, jak pomoct.",
    "U přívozu čekají dva pytle. Řekni převozníkovi, že vezmeme oba. I ten naprasklý.",
  ],
  [
    "Převozník",
    "Poslat mouku do pekárny",
    "U přívozu domluv převoz dvou pytlů mouky.",
    "Jeden pytel cestou praskl. Schoval jsem ho do plachty. Řekni v pekárně, ať si pro ně přijdou k molu.",
  ],
  [
    "Pekařka",
    "Vyřídit vzkaz od mola",
    "Řekni v pekárně, že oba pytle čekají na molu.",
    "Tak to stihneme! Ti dva se dnes berou. Chtěli jen dva rohlíky. Uděláme jim celý svatební stůl.",
  ],
];
export function bakery(q) {
  if (q.ch < 8 || q.ch > 15) return;
  const step = q.bread ?? 0;
  if (step === 3) return { step, text: "Pekárna zase peče. U svatebního stolu je místo pro celou ulici." };
  const [name, action, text] = errands[step];
  return { step, name, action, text };
}
export function bakeryReply(step) {
  return errands[step][3];
}
function founderAt(name, q) {
  const { ch, votes: v } = q;
  if (ch === 18 || ch === 19) {
    return {
      Jon: "Před dveřmi jsem si říkal, že vám řeknu všechno. A pak jsem vás viděl a začal jsem se obhajovat.",
      Leda:
        ch === 19
          ? "Tady jsem poprvé slyšela její hlas. Teď se mě ptá, jestli jsem si jistá. Nejsem."
          : "Nechala jsem si váš první záznam přehrát beze zvuku. Až tehdy jsem si všimla, jak dlouho jste na sebe čekali.",
      Teren:
        v[14] === "grid"
          ? "Na rozvodně ještě svítí kontrolka. Vidíš? Pořád máme něco, co můžeme ovládat rukou."
          : "Chtěl jsem si ten dopis z archivu přečíst. Teď ho držím a počítám, kolik světel už pod námi zhaslo.",
      Arel: "Tady je můj podpis. Každý z nás sedmi může experiment ukončit. Vás jsem sepsat vlastní podmínky nenechal.",
      Oren: "Polož dlaň na opěradlo. Cítíš to? Takhle vibruje celý dům, když si HARMONY přestavuje síť.",
      Sima: "U každé schránky je tlačítko pro případ, že se člověk probudí sám. Jako první jsem ho hledala já.",
      Běla: "Naše první jednání trvalo tři dny. Dnes stačí, aby jeden člověk došel k tomu panelu.",
    }[name];
  }
  if (ch < 20) return;
  const h = ch >= 21 ? rescue(q) : null;
  return {
    Jon: "Zkouším to znovu. Můj hlas poznává. Jen ten povel k návratu už nepřijme.",
    Leda: "Chtěla jsem, aby přestala lidem plánovat život. Když začaly mizet nemocnice, ještě jsem na ni křičela, že tohle jsem neřekla.",
    Teren: !h
      ? "Vezměte výtah. Nahoře se ve vozech tísní celé rodiny."
      : h.tram
        ? "Poslední vůz právě dojel. Řidič mi četl jména dětí, dokud je všechny nepředal rodičům."
        : "Nechali vozy stát. Šel jsem s nimi po vysílačce od pražce k pražci. U mostu se mi ztratili.",
    Arel: "Pořád nám nabízí potvrdit, že jsme jednali v mezích zákona. Já ten zákon psal. Jakou má takové potvrzení cenu?",
    Oren: "Přestřihl jsem kabel a ona poslala stejný příkaz po kolejích. Musíte až k jádru.",
    Sima: !h
      ? "Z operačního sálu mě prosí o proud. Prosím, zjistěte, jestli mají zálohu."
      : h.hospital
        ? "Slyšíš to pípnutí? Před chvílí tam bylo jen ticho. Už zase vidím jeho tep."
        : "Sál je bez proudu. Sestra mačká dýchací vak ručně. Počítám s ní, aby v tom nebyla sama.",
    Běla: !h
      ? "Na druhém břehu nevědí, odkud to přišlo. Potřebují slyšet náš hlas."
      : h.routes
        ? "Ozvali se z druhého břehu. Požádali nás, ať chvíli jen posloucháme. Tak jsem vypnula překladač."
        : "Měla jsem jim dát vědět, až bude po všem. Pořád mačkám vysílač, i když už nikdo neodpovídá.",
  }[name];
}
export function testimonyAt(name, ch, role, q = {}) {
  if (name === "Mira" && ch === 2) {
    if (q.reunion)
      return "Už ji držím. Pořád mi ale chodí zprávy, že jsme spolu na lodi. Můžeš to prosím vypnout?";
    if (q.guide != null) return "Vidím ji! Támhle mezi lidmi, ta žlutá stužka. Prosím, udělejte jim místo.";
  }
  if (ch >= 18 && q.votes && founders.some(([n]) => name === n)) return founderAt(name, q);
  if (name === "Rin" && ch >= 12)
    return q.votes?.[11] === "free"
      ? "Dnes přišli jen tři. Víš, jak se mi ulevilo, když se čtvrtý omluvil a nikdo pro něj nešel?"
      : "Na zdi pořád svítí jejich jména. Stačí se podívat a vím, kdo se dneska nedostal domů.";
  const v = q.votes ?? {};
  if (ch >= 8 && name === "Pekařka") {
    if (q.bread === 3)
      return ch >= 19
        ? "Pamatuješ na tu svatbu? Dnes ti dva roznášejí chleba lidem, co nemůžou ze schodů."
        : "Nevěsta má na šatech mouku. Ženich taky. Sami zadělali na další várku pro sousedy.";
    if (ch <= 15)
      return q.bread === 2
        ? "Slyšela jsem lodní zvon. Máš zprávu od mola?"
        : "Trouba ještě hřeje. Ale bez objednávky mi sklad nedá ani hrst mouky. Znám jednoho převozníka…";
  }
  if (name === "Převozník" && ch <= 15 && q.bread === 1)
    return "Kvůli mouce? Měl jsem jet naprázdno. Papírům je to asi jedno, ale mně ne.";
  if (ch === 20) {
    if (name === "Mira")
      return v[10] === "listen"
        ? "Hlášení pořád chodí. Ada mi je čte a já je píšu křídou na dveře."
        : "Minule jste museli jít. Dneska už na vás nečekáme. Roznášíme svíčky.";
    if (name === "Ada") return "Nakreslila jsem cestu k nemocnici. Vidíš ty šipky? Ty malý jsou pro děti.";
    if (name === "Technik")
      return v[14] === "grid"
        ? "Ten záložní článek pořád drží. Až se rozsvítí kontrolka, přepni to ručně."
        : "Článek je v archivu. Tady musíme nahodit každou stanici zvlášť.";
    if (name === "Průvodčí")
      return "V posledním voze sedí můj syn. Jestli proud nepřijde, půjdeme podél kolejí.";
    if (name === "Sestra")
      return rescue(q, "evac").hospital
        ? "Na sále máme zálohu. Řekni ostatním, že linku můžete dát tramvajím."
        : "Záložní zdroj se nechytl. Bez linky nedokončíme operaci.";
  }
  if (ch >= 10 && name === "Sestra" && v[9] === "union")
    return "Kliniky si teď volají přímo. Poprvé vím, jak se jmenuje sestra na druhém břehu.";
  if (ch >= 10 && name === "Radní" && v[9] === "town")
    return "Klíče od skladů má každá čtvrť. Teď se musíme dohodnout, kdo dostane poslední bednu.";
  if (ch >= 10 && name === "Asistentka" && v[9] === "voss")
    return "Servisní klíče už máte. Voss chce za to zprovoznit jeho uzly jako první.";
  if (ch >= 8 && streetNews[v[7]]?.[name]) return streetNews[v[7]][name];

  const lines = testimony[name];
  if (name === "Rin" && ch === 6)
    return "Nechal jsem tu i kopii z kamery u přívozu. Když obě pásky srovnáme, uvidíme, co bylo v plánu už před slavností.";
  if (name === "Rin" && ch === 7)
    return "Mám jeden vysílač a plný stůl jmen. O tom, kdo je uslyší, nemůžu rozhodnout sám.";
  if (name === "Sestra" && role === 3)
    return "Poslední pacient se poprvé rozplakal, když jsem mu řekla, že může odejít. Přitom celou dobu tvrdil, že je spokojený.";
  return lines[ch >= 8 ? 1 : 0] ?? lines[0];
}
