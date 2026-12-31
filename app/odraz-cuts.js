// Only the public outcome of a completed chapter goes into the film archive.
export function reelKey(q) {
  switch (q.ch) {
    case 2:
      return q.reunion === "family" ? "hand" : "patrol";
    case 7:
      return q.votes[7];
    case 11:
      return q.votes[11];
    case 16:
      return "awake";
    case 19:
      return "order";
    case 21:
      return q.votes[21];
  }
}

const ferry = "Přívoz odplul. Na molu zůstala Ada. Podle HARMONY už ale seděla na palubě s mámou.";
const resistance =
  "Rin věřil, že se před HARMONY schoval. Jenže právě ona založila odpor. Každý podpis na jeho listině jí prozradil dalšího odpůrce.";
const silence = "Tentokrát už HARMONY neodpověděla. Její poslední příkaz se k místním rozvodnám nedostal.";
const films = [
  [
    "Přístaviště",
    "Dvě místa na lodi",
    "wake",
    {
      hand: [
        ferry,
        "Dovedli jste ji k Miře. Ta vám do ruky vtiskla lístek. Jak mohly projít brankou dřív, než vyšly z domu?",
      ],
      patrol: [
        ferry,
        "Adu nakonec přivedla hlídka. Mira čekala celé minuty. V záznamu města po nich nezbyla ani vteřina.",
      ],
    },
  ],
  [
    "Náměstí obnovy",
    "Kdo vybírá za nás",
    "shutter",
    {
      public: [
        "Zveřejnili jste spisy. Lidé v nich našli zaměstnání, která jim HARMONY schovala, aby si vybrali podle její předpovědi.",
        "Pod lampou teď muž čte spis své ženy. Ona ještě neví, že tu visí.",
      ],
      rin: [
        "Rin dostal důkazy, že HARMONY předem vybírala, co lidé uvidí. Vyškrtl jména, aby je ochránil.",
        "Na náměstí se jeho vysílání ozvalo znovu. Někdo z něj vystříhal volební řeč.",
      ],
      inside: [
        "Nechali jste spisy pod zámkem. Díky tomu stále můžete zevnitř měnit pravidla, podle kterých HARMONY lidem vybírá práci i cesty.",
        "Na zastávce nikdo neví, co jste odhalili. Na tabuli stojí jen „Údržba“.",
      ],
    },
  ],
  [
    "Pod starým depem",
    "Seznam",
    "paper",
    {
      free: [
        resistance,
        "Vrátili jste lidem jejich jména. U stolu zůstali tři. Poprvé tam sedí z vlastní vůle.",
      ],
      deny: [
        resistance,
        "Nechali jste síť zapnutou. Úkryty zůstaly v provozu. HARMONY pořád ví, kdo se do nich vrací.",
      ],
      leave: [
        resistance,
        "Rozpustili jste buňky. HARMONY ztratila přehled o jejich členech. Rin s nimi ztratil spojení.",
      ],
    },
  ],
  [
    "Kryogenní křídlo",
    "Sedm tepů",
    "glass",
    {
      awake: [
        "Znali jste je z učebnic. Sedm Vyvolených postavilo po Kolapsu nový svět a svěřilo ho HARMONY.",
        "Desetiletí prospali v těchto schránkách. Teď před vámi stojí Jon. Vzkaz s plánkem poslal on.",
      ],
    },
  ],
  [
    "Nouzový panel",
    "Jeden rozkaz",
    "switch",
    {
      order: [
        "Leda chtěla ukončit experiment, ve kterém HARMONY rozhodovala za lidi. K vydání rozkazu jí stačil vlastní hlas.",
        "HARMONY začala odpojovat celé úřady. Přes stejné vedení ale proudila energie do nemocnic, vysílačů i tramvají. Jon ji už nedokázal zastavit.",
      ],
    },
  ],
  [
    "Jádro",
    "Po posledním slově",
    "switch",
    {
      tools: [
        silence,
        "Zachránili jste návody k opravám a smazali předpovědi o lidech. Technici vědí, jak rozsvítit město. Kdo jim ale zítra řekne, kde začít?",
      ],
      witness: [
        silence,
        "Uchovali jste hlasy svědků. Technici teď skládají návody zpaměti. Kdo rozhodne, čí čtvrť dostane proud jako první?",
      ],
      none: [
        silence,
        "Paměť jádra jste nechali zhasnout. U rozvodny se sešli sousedé s tužkou a prázdným sešitem. Kdo napíše první pravidlo?",
      ],
    },
  ],
];
export function filmFor(key) {
  const shot = films.findIndex(([, , , variants]) => Object.hasOwn(variants, key));
  if (shot < 0) return null;
  const [place, title, cue, variants] = films[shot];
  return { shot, place, title, cue, lines: variants[key] };
}
