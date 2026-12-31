// Stable keys keep a player's first answer intact when the street changes.
const topics = {
  Převozník: [
    "Co tě naučil děda?",
    "Než odvážeš lano, podívej se na molo. I kdybys měl plnou loď. Třeba tam někdo zůstal.",
  ],
  Pekařka: [
    "Jak se ti dva potkali?",
    "Oba chodili pro poslední rohlík. Jednou jsem ho schovala. Stáli tu pak spolu až do zavíračky.",
  ],
  Knihovnice: [
    "Co si půjčuješ ty?",
    "Cestopisy. Vždycky si v nich založím stránku s městem, kde bych chtěla bydlet. Moje dcera tomu říká naše dovolená.",
  ],
  Kurátor: [
    "Který obraz bys pověsil ty?",
    "Portrét mé ženy. Je na něm po noční, s otlačenou tváří od polštáře. Porota ho třikrát vrátila k retuši.",
  ],
  Sestra: [
    "Kdy ti končí směna?",
    "Před hodinou. Ale pán na sedmičce se bojí usnout sám. Čtu mu sportovní výsledky. Ani jeden fotbalu nerozumíme.",
  ],
  Radní: [
    "Kdy jsi naposledy změnil názor?",
    "Včera. Jedna holka mi ukázala, jak dlouho čeká na přechodu. Na našem plánu tam žádný přechod není.",
  ],
  Technik: [
    "Proč nosíš ten starý klíč?",
    "Otevírá skříňku pod schody. Když přestane fungovat čtečka, někdo se musí dostat k pojistkám.",
  ],
  Průvodčí: [
    "Kam jezdíš se synem?",
    "Na konečnou. Tam si vždycky přesedne dopředu a jedeme zase zpátky. Prý aby to viděl i z druhé strany.",
  ],
  Asistentka: [
    "Jaký je Voss bez kamer?",
    "Před poradou si sám rovná židle. Jen jednu nechá nakřivo. Tu, na kterou si má sednout host.",
  ],
  Promítač: [
    "Jak poznám chybějící záběr?",
    "Dívej se na vodu. Loď může na okamžik zmizet za sloupem, ale vlna za ní jen tak nezmizí.",
  ],
  Zapisovatelka: [
    "Kdo vybírá, co se zapíše?",
    "Já mám zapsat všechno. Jenže když si někdo vezme slovo bez vyzvání, záznam mi na tu dobu vypne mikrofon.",
  ],
  Archivář: [
    "Co se nevešlo do kroniky?",
    "Vedle seznamu evakuovaných jsem našel dětské míry. Každý měsíc o čárku výš. Někdo tu s dětmi zůstal celé roky.",
  ],
  Mechanik: [
    "Co je to za zvuk?",
    "Voda ve starém potrubí. Malá se mě ptala, jestli tu pod námi dýchá obr. Řekl jsem jí, že jo.",
  ],
  Rin: [
    "Proč jsi přišel na první schůzku?",
    "Chtěl jsem někomu říct, že se bojím. Připravil jsem si na to celou řeč. Pak stačilo, že mi přisunuli židli.",
  ],
  Jon: [
    "Kdy jsi o sobě zapochyboval?",
    "Když jsem vám psal ten vzkaz. Třikrát jsem škrtl slovo musíte. A pak jsem vám přiložil mapu s jedinou cestou.",
  ],
  Leda: [
    "Co jsi o nás nevěděla?",
    "Koho budete cestou hledat očima. V záznamech vidím, kdo se zastavil. Nevidím, na koho čekal.",
  ],
  Teren: [
    "Čeho se bojíš ty?",
    "Že zase budu počítat volná místa ve voze. A venku bude stát o jednoho člověka víc.",
  ],
  Arel: [
    "Kdo směl mluvit za ostatní?",
    "Na stole bylo sedm jmen. Připadalo mi spravedlivé, že má každé jeden hlas. Až teď vidím, jak krátký ten seznam byl.",
  ],
  Oren: [
    "Co bys dnes postavil jinak?",
    "Vypínač. Takový ten obyčejný, co cvakne. Dřív mi přišlo směšné chtít po stroji, aby se dal zastavit rukou.",
  ],
  Sima: [
    "Kdy pomoc bolí?",
    "Když za někoho dokončíš větu, protože se mu těžko mluví. Máš radost, že jsi mu pomohl. A on chtěl říct něco jiného.",
  ],
  Běla: [
    "Co vám sedmi chybělo?",
    "Dveře, kterými se dá odejít a zase se vrátit. Každý nesouhlas nám připadal jako loučení.",
  ],
};

export function questions(q, i, name) {
  const ch = q.ch,
    v = q.votes;
  const heard = q.personal[i].follow ?? {};
  const knows = heard["2-Ada-signal"] || heard["2-Mira-signal"];
  if (name === "Ada" || name === "Mira") {
    const ada = name === "Ada";
    if (ch === 2)
      return ada
        ? [
            [
              "signal",
              "Jak tě maminka pozná v davu?",
              "Takhle. Dvakrát zaťukám na zábradlí. Ona mi ťukne jednou zpátky. Zkus to.",
            ],
            ...(heard["2-Ada-signal"]
              ? [
                  [
                    "practice",
                    "Zaklepat na zábradlí",
                    "Ťuk! Teď jsem máma já. Zkusíme to i pak, až bude všude hluk?",
                    2,
                  ],
                ]
              : []),
            [
              "wait",
              "Mám tu s tebou počkat?",
              "Jo. A můžeš stát tady? Když stojíš přede mnou, nevidím na loď.",
            ],
          ]
        : [
            [
              "signal",
              "Jak jí dáš vědět, že jsi tady?",
              "Ada vždycky dvakrát klepne na zábradlí. Já jí odpovím jednou. Dneska jsem přes ten motor nic neslyšela.",
            ],
            [
              "ticket",
              "Můžu se podívat na lístek?",
              "Tady. Dvě odbavení ve stejnou vteřinu. Přitom jí vždycky trvá celou věčnost, než ho vyloví z kapsy.",
            ],
          ];
    if (ch === 10)
      return ada
        ? [
            knows
              ? [
                  "tap",
                  "Jednou klepnout na zábradlí",
                  "Ty si to pamatuješ! Počkej, teď já. Ťuk, ťuk. A teď už vím, že jsi tady.",
                ]
              : [
                  "signal",
                  "Proč klepeš na zábradlí?",
                  "Dvakrát já, jednou máma. I když na sebe nevidíme, víme o sobě.",
                ],
            [
              "home",
              "Co ti doma chybí?",
              "To malý světlo na chodbě. Teď nechává máma otevřený dveře, abych na ni viděla.",
            ],
          ]
        : [
            [
              "pier",
              "Co si pamatuješ z mola?",
              q.reunion === "family"
                ? "Tu ruku, co držela Adu. Pamatuju si úplně přesně, jak ji pustila, aby ke mně mohla běžet."
                : "Hlídka mi řekla, že je všechno v pořádku. Musela jsem si sednout. Ještě dlouho potom jsem nedokázala vstát.",
            ],
            [
              "need",
              "Co pro tebe můžeme udělat?",
              "Zůstaňte, než se setmí. Nechci Adě zase říkat, že všichni museli někam jinam.",
            ],
          ];
    const familiar = knows || heard["10-Ada-signal"] || heard["10-Ada-tap"];
    return [
      familiar
        ? [
            "tap",
            "Zaklepat na trubku",
            ada
              ? "Ťuk. Dneska odpovídám já. Máma má plný ruce a někdo to přece dělat musí."
              : "Ťuk. Slyšíš? To byla Ada. Naučila to celý dům. Od přízemí až nahoru víme, kdo je v pořádku.",
            2,
          ]
        : [
            "stairs",
            "Jak se tu ve tmě najdete?",
            "Dvakrát klepneme na trubku. Když sousedi odpoví, jdeme o patro dál.",
          ],
      [
        "help",
        "Kdo vám pomáhá?",
        v[10] === "listen"
          ? "Od té doby, co jste nám nechali hlášení, se u dveří střídá půl ulice. Každý si vezme jedno patro."
          : "Začali jsme sami. Pak se na schodech objevila první svíčka. A za ní další.",
      ],
    ];
  }
  if (name === "Rin" && ch >= 12)
    return [
      [
        "chair",
        "Co se stalo s tou první židlí?",
        v[11] === "free"
          ? "Stojí u dveří. Kdo si na ni sedne, dosáhne na kliku. Na tom mi teď záleží."
          : "Je pořád tady. Dneska se mě jeden kluk zeptal, jestli se musí podepsat, než si sedne.",
      ],
    ];
  if (name === "Průvodčí" && ch === 20)
    return [
      [
        "son",
        heard["1-Průvodčí-first"] ? "Sedí zase vepředu?" : "Vidíš odtud na syna?",
        "Dneska si sedl dozadu. Prý abych ho viděl, až půjdu podél vozu. Každou chvíli mi mává.",
      ],
    ];
  if (name === "Leda" && ch >= 20)
    return [
      [
        "after",
        "Co jsi chtěla zastavit?",
        "Chtěla jsem, aby přestala lidem plánovat život. Když mi začali hlásit první výpadky, ještě jsem jim říkala, že se spletli.",
      ],
    ];
  return topics[name] ? [["first", ...topics[name]]] : [];
}
