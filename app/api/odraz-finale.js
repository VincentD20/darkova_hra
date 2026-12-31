import { cast, stakes, aftermath, endings } from "./odraz-story.js";

// Participants can ask the same questions. Only a question they asked unlocks its answer.
const questions = [
  [
    "Svobodu jsme ti nedali. Měli jsme.",
    () =>
      "„Takže i já jsem mohla dostat na výběr? Kdybych řekla, že už nechci nikoho chránit… nechali byste mě odejít?“",
  ],
  [
    "Nikdo se tě nezeptal, co chceš ty?",
    () =>
      "„Jon mi dal za úkol chránit život. Leda mi přikázala zničit systém. Umím vám říct, kdo vydal oba pokyny. Nevím, jak bych poznala vlastní přání.“",
  ],
  [
    "Proč jsi nás nechala hledat Adu?",
    (q) =>
      q.reunion === "family"
        ? "„Měla jsem pro vás připravenou hlídku. Vy jste ji vzali za ruku. V mém záznamu je jen to, že přišla domů. Mám tam připsat, s kým šla?“"
        : "„Hlídka ji nakonec dovedla domů. Od chvíle, kdy jsem je obě označila za cestující, do chvíle, kdy se našly, jsem ale Miře tvrdila, že se nemá čeho bát.“",
  ],
  [
    "Co pro tebe znamená někoho zachránit?",
    (q) => {
      const h = stakes(q);
      if (!h.hospital)
        return "„Vím, kolik lidí se podařilo dostat z kliniky. Nevím, jak se jmenoval člověk, který držel dveře. Když jste mi řekli, ať počítám zachráněné, koho jste tím mysleli?“";
      if (!h.routes)
        return "„Na klinice svítí. Za mořem je ticho. Než se odmlčeli, prosili o návod k opravě čerpadla. Jak dlouho mám čekat, než je přestanu počítat mezi živé?“";
      return "„Udrželi jste nemocnici i spojení. Tramvaj zůstala v depu. Kterému z těch lidí na zastávce mám vysvětlit, že to byla správná volba?“";
    },
  ],
];
export const canAsk = (id) => Number.isInteger(id) && id >= 0 && id < questions.length;
export function lastTalk(q, i) {
  const answers = q.personal[i].asked ?? [];
  return questions.map(([prompt, answer], id) => ({
    prompt,
    answer: answers.includes(id) ? answer(q) : undefined,
  }));
}

const home = [
  "Táta si na dveře dílny přibil zvonek. Když přijdu, nechá mě vždycky zazvonit dvakrát.",
  "Babička vytáhla krabici dopisů. „Dneska si přečteme jeden. Ostatní počkají.“",
  "Bratr mi drží místo u stolu. Z okna je vidět celá věž, až na její tmavý vršek.",
  "Se sestrou vaříme v poradně čaj. Dnes poprvé nikdo nevyplňuje dotazník.",
  "Máma přinesla plátno k řece. „Namaluj mi ji takovou, jakou ji vidíš ty.“",
  "Dcera mě vede do školy zkratkou. Prý ji zná už rok. Na žádné z mých map nebyla.",
  "Děda mi podává tužku. Na prázdný kus papíru společně kreslíme cestu k řece.",
];
const city = [
  "Ve škole dnes rozdali seznam doporučených povolání. Můj soused si na konec připsal jedno vlastní.",
  "Na hranici čtvrti se čeká na povolení k průchodu. Dřív tu bývala jen lavička.",
  "Na dveřích rady visí zápis z jednání. Pod ním už třetí den přibývají připomínky.",
  "Od sousedů jsme si půjčili svíčku. Ráno jim půjčíme ruce.",
];
const cities = { A: "festival", B: "train", C: "table", D: "night" };
const saved = {
  tools:
    "V dílnách kolují návody k opravám. Na poslední stránce už nejsou předpovědi o lidech, kteří je budou číst.",
  witness:
    "Ze starých nahrávek se ozývají hlasy svědků. Návod, jak znovu zapojit rozvodnu, si technici píší sami.",
  none: "Paměť jádra je prázdná. Na dveřích dílny přibývají lístky s tím, co si kdo pamatuje.",
};
export const lastPage = 5;
export function closing(q, i) {
  const p = q.personal[i],
    page = (i < 0 || q.sharedEnding ? q.tvPage : p.page) ?? 0;
  const code = q.votes[22],
    dark = code === "D";
  const [mira, rin, voss, clinic, tram, archive] = aftermath(q);
  const h = stakes(q);
  const neighborhood =
    q.bread === 3
      ? ["U pekařky se zase stojí fronta. Novomanželé nosí ještě teplé bochníky od domu k domu."]
      : [];
  const scenes = [
    [endings[code][0], cities[code], [endings[code][1], saved[q.votes[21]]]],
    [
      "Kdo zůstal na příjmu",
      "train",
      [
        clinic,
        tram,
        h.routes
          ? "Z druhého břehu oceánu přišla zpráva těsně před vypnutím jádra. „Slyšíme vás. Teď už to zkusíme sami.“"
          : "Na pobřeží ještě někdo každý večer zkouší navázat spojení.",
      ],
    ],
    [
      "Co přežilo vypnutí",
      "letter",
      [
        dark && h.rin ? "Rin si do sešitu zapisuje zprávy pro příští vysílání. Chybí mu zdroj." : rin,
        voss,
        dark && h.records ? "V bednách LUMENu zůstaly obě verze dějin." : archive,
      ],
    ],
    [
      "Cestou domů",
      "quiet",
      [
        ...neighborhood,
        mira,
        q.votes[10] === "listen"
          ? "Mira nechá Adu vybrat cestu. „Počkám na tebe za rohem.“"
          : "U výlohy Mira na okamžik pustí dceřinu ruku, aby jí zavázala tkaničku.",
      ],
    ],
    [
      "Odraz",
      "fork",
      [
        { A: "Nová rada doporučuje cestu podél vody.", C: "Na tabuli zůstaly obě cesty." }[code] ??
          "Ukazatel mlčí.",
        "Ada se ve výloze podívá sama sobě do očí. Pak vykročí.",
      ],
    ],
    ["THE WORLD BEYOND THE LIE", null, []],
  ];
  if (i >= 0 && page === 3) {
    const k = q.roles[i],
      who = cast[k];
    const choice = p[10] === "left" ? who.a : p[10] === "right" ? who.b : null;
    const detail =
      dark && p[10] === "right"
        ? [
            "Táta sedí u vypnutého výtahu a poprvé mi sám navrhuje, jak ho přestavět.",
            who.b,
            "Kartu z rady nosím v kapse. Bratr s ní dnes podepřel viklavý stůl.",
            who.b,
            "Z placené výstavy zbyl jediný obraz. Máma ho stihla sundat ze zdi.",
            who.b,
            "Autobus už nejezdí. Děda mi ukazuje, kde býval průchod.",
          ][k]
        : choice;
    scenes[3] = [
      who.name + " · Doma",
      "quiet",
      [
        detail ?? home[k],
        ...(detail ? [home[k]] : []),
        ...(p.rescued && p.fixed ? [p.rescued] : []),
        ...(!q.sharedEnding ? [...neighborhood, mira] : []),
      ],
    ];
  }
  if (page === 2) scenes[2][2].push(city["ABCD".indexOf(code)]);
  const [title, art, lines] = scenes[page];
  const lights = page === 1 ? [h.hospital, h.routes, q.votes[20] === "evac"] : undefined;
  return { page, title, art, lines, code, lights, last: page === lastPage, total: lastPage + 1 };
}
