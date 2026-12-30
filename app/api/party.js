// Public defaults contain no material from a private room.
const cast = [
  [
    "Lovec stop",
    "Všimne si i toho, co někdo vystřihl z titulků.",
    "Ztráty a nálezy hledají svého vedoucího.",
  ],
  [
    "Hlas vysílání",
    "Dokáže i z výpadku proudu udělat přímý přenos.",
    "Mikrofon je vypnutý. Snad.",
  ],
  [
    "Strážce času",
    "Vždycky ví, kolik času zbývá. Obvykle o minutu méně.",
    "Dnes prodáváme včerejší noviny se zítřejším datem.",
  ],
  [
    "Mistr střihu",
    "Když ostatní vidí chaos, už skládá závěrečnou scénu.",
    "Druhé pokusy nyní v ceně prvního.",
  ],
  [
    "Tichý svědek",
    "Nechá ostatní domluvit. Pak položí tu jedinou otázku, které se všichni báli.",
    "Ticho na přání. Objednávejte šeptem.",
  ],
  [
    "Režie náhod",
    "Má plán i pro případ, že někdo najde původní plán.",
    "Náhody hlaste tři dny předem.",
  ],
  ["Průvodce", "V hlavě nosí mapu města.", "Ztratit se lze i podle plánu."],
];
export function partyPack(shuffle) {
  const cards = [
    [
      "Kdo na place označí začátek záběru?",
      "Klapka",
      "Komparz",
      "Maskér",
      "Divák",
    ],
    [
      "Jak se říká návratu do minulosti ve filmu?",
      "Retrospektiva",
      "Trailer",
      "Dabing",
      "Premiéra",
    ],
    [
      "Co udělá střihač při prolínačce?",
      "Překryje dva obrazy",
      "Vypne zvuk",
      "Změní jazyk",
      "Zastaví čas",
    ],
    [
      "Jak se označuje krátká role známé osobnosti?",
      "Cameo",
      "Remake",
      "Pilot",
      "Casting",
    ],
  ].map(([prompt, correct, ...rest]) => ({
    prompt,
    correct,
    options: shuffle([correct, ...rest]),
  }));
  return {
    quiz: [],
    cards: shuffle(cards),
    secretTasks: shuffle([
      "předpovědět další zvrat",
      "propašovat do věty slovo „střih“",
      "okomentovat obyčejnou věc jako sportovní finále",
      "zastat se podezřelé postavy",
      "vymyslet společné krycí jméno",
      "pochválit něčí dobrý postřeh",
    ]),
    sayings: shuffle(
      [
        ["Bez práce…", "nejsou koláče."],
        ["Dvakrát měř…", "jednou řež."],
        ["Kdo jinému jámu kopá…", "sám do ní padá."],
        ["Ráno…", "moudřejší večera."],
        ["Co se doma upeče…", "to se doma sní."],
      ].map(([prompt, correct]) => ({ prompt, correct })),
    ),
    live: [
      {
        prompt:
          "Předveďte beze slov oblíbený film. Ostatní mají půl minuty na hádání.",
      },
      {
        prompt:
          "Vymyslete během patnácti sekund reklamu na neviditelný předmět.",
      },
      {
        prompt:
          "Každý přidejte jednu větu do zprávy o tom, co se dnes stalo v Metropolis.",
      },
    ],
    petName: "Rekvizitář",
    petLines: [
      "Nalezená hračka čeká na svého člověka.",
      "Konec směny. Čas na drbání.",
    ],
    posters: [
      ...cast.map((a) => a[2]),
      "Zprávy zítra už dnes.",
      "Na střechách se dnes promítá.",
    ],
  };
}
export function decorateParty(r, v) {
  const pack = r.party;
  v.party = true;
  v.players.forEach((a, i) => {
    const portrait = r.players[i].portrait;
    const [title, bio, slogan] = cast[portrait];
    a.profile = {
      portrait,
      title,
      eligible: true,
      badge: ["◎", "★", "⬡", "♫", "⚿", "◉", "✦"][portrait],
      color: ["#6deaff", "#ffd36a", "#cfa5ff", "#ffa563", "#8bebb1", "#8ebdff","#c5e87d"][
        portrait
      ],
    };
    if (v.phase === "lobby") Object.assign(a.profile, { bio, slogan });
  });
  if (v.phase === "lobby") {
    if (r.presentingGift) v.giftIntro = { categories: 0 };
    if (v.admin && v.players.length)
      v.tickets = v.players.map((p) => ({ name: p.name, ...p.profile }));
  }
  const s = v.story;
  if (!s) return;
  if (s.scene <= 3) s.pet = pack.petLines[0];
  if (v.me >= 0 && [1, 2, 5, 6, 7].includes(s.scene))
    s.personalChallenge = pack.secretTasks[v.me];
  if (s.scene === 19 && s.results?.winner != null)
    s.gift = [
      "VYSÍLÁNÍ UKONČENO.",
      "Kamera ještě běží.",
      "Na posledním záběru jste všichni. Tentokrát se nikdo nevystřihuje.",
      "Metropolis si bude pamatovat vaše rozhodnutí.",
      v.players[s.results.winner].name + " získává první volbu dárku.",
      "Díky za společný večer. Nejradši bych si nechal právě ten okamžik, kdy jsme všichni mluvili najednou a přesto jsme si rozuměli.",
      "A teď už vážně… střih!",
    ];
}
