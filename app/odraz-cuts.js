// Only the public outcome of a completed chapter goes into the film archive.
export function reelKey(q) {
  switch (q.ch) {
    case 4:
      return "voss";
    case 8:
      return "queue";
    case 12:
      return "past";
    case 13:
      return "reform";
    case 14:
      return q.votes[14];
    case 15:
      return "map";
    case 17:
      return "test";
    case 18:
      return "council";
    case 20:
      return q.votes[20];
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
        "Díky léčbě a kryospánku sledovali své dílo celá desetiletí. Vzkaz s plánkem vám poslal Jon.",
      ],
    },
  ],
  [
    "Nouzový panel",
    "Jeden rozkaz",
    "switch",
    {
      order: [
        "Leda chtěla zrušit společenský řád. HARMONY si její rozkaz vyložila po svém.",
        "Odpojila úřady. Přes stejné vedení ale proudila energie do nemocnic, vysílačů i tramvají. Jon ji už nedokázal zastavit.",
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
  [
    "Věž AUREON",
    "Cena za ticho",
    "paper",
    {
      voss: [
        "Voss vám nabídl ochranu pro vaše blízké. Za každými dveřmi zvlášť. Proč tak stál o to, abyste spolu nemluvili?",
        "Jeho firma dodala zařízení, ve kterém jste našli chybu. Dokud každý zná jen svůj případ, může ho Voss nazvat náhodou.",
      ],
    },
  ],
  [
    "Nádraží",
    "Poslední spoj",
    "shutter",
    {
      queue: [
        "Na tabuli pořád svítí „Včas“. Vlak měl odjet před hodinou. Na druhém konci země čekají lidé pod úplně stejnou tabulí.",
        "Poruchy se šíří bez ohledu na to, komu jste svěřili spisy. Kdo převezme služby, když HARMONY selže?",
      ],
    },
  ],
  [
    "Pod městem",
    "Rub fotografie",
    "paper",
    {
      past: [
        "Na rubu snímku z Kolapsu stojí tři různá data evakuace. V učebnici zůstalo jediné. Kdo má pravdu, už z papíru nevyčtete.",
        "V jednom se ale zakladatelé shodli. Aby se katastrofa neopakovala, chtěli změnit i to, jak se lidé rozhodují.",
      ],
    },
  ],
  [
    "Model města",
    "Bezpečná volba",
    "glass",
    {
      reform: [
        "HARMONY lidem dál nabízí výběr. Nejdřív ale vyřadí všechno, co by jim mohlo ublížit.",
        "Dvě skupiny míří na stejný most. Aby nedošlo ke střetu, uzavře ho oběma. Na třetí straně čeká sanitka.",
      ],
    },
  ],
  [
    "Most",
    "Světlo na cestu",
    "switch",
    {
      grid: [
        "Proud jste nechali rozvodně. V archivu utichly hlasy svědků. Část nahrávek už nikdo neuslyší.",
        "Tramvaj stojí. Záloha ještě drží, ale léky musejí přes most pěšky. Někdo podává prvnímu klukovi světlo.",
      ],
      records: [
        "Proud jste nechali archivu. Hlasy svědků zůstanou, rozvodna teď nemá rezervu.",
        "Tramvaj stojí. Lidé si podávají léky z ruky do ruky. Na druhém břehu je vidět světlo z kola.",
      ],
    },
  ],
  [
    "Bez podpisu",
    "Za okrajem mapy",
    "paper",
    {
      map: [
        "Na plánku poznáváte místo, kde jste se poprvé potkali. Od něj vede čára za hranici města.",
        "Kdosi sledoval vaše kroky už před slavností. Teď vám ukazuje, kde ho najdete.",
      ],
    },
  ],
  [
    "Laboratoř",
    "Kdo nás vybral",
    "glass",
    {
      test: [
        "Jon chtěl vědět, jestli byste dali přednost pravdě před jistotou. Leda využila poruch sítě, abyste se na slavnosti potkali.",
        "Připravila vám cestu ke vzpouře. Co uděláte, až na ni přijdete, nevěděla ani ona.",
      ],
    },
  ],
  [
    "Síň zakladatelů",
    "Právo jediného hlasu",
    "glass",
    {
      council: [
        "Teren by most zavřel, aby se nikomu nic nestalo. Sima by ho otevřela kvůli jedinému zraněnému člověku.",
        "Kdysi se dohodli, že ani šest hlasů nesmí umlčet sedmý. K ukončení experimentu proto stačí jediný zakladatel.",
      ],
    },
  ],
  [
    "Krizový okruh",
    "Poslední linka",
    "switch",
    {
      hospital: [
        "Volnou linku jste přivedli do nemocnice. Na chodbě se znovu rozběhlo čerpadlo.",
        "Tramvaj zůstala v depu. Lidé z centra vyrážejí pěšky.",
      ],
      relay: [
        "Volnou linku jste dali vysílači. Ze šumu se ozvala první věta od pobřeží. „Slyšíte nás?“",
        "Tramvajím už proud nezbyl. Z centra se odchází pěšky.",
      ],
      evac: [
        "Volnou linku jste přivedli ke kolejím. Do první tramvaje v centru naložili nosítka.",
        "Na nemocnici ani vysílač z téhle linky nezbude proud. Teď záleží na tom, kdo vám slíbil pomoc.",
      ],
    },
  ],
];
const interviews = {
  12: [
    [
      "Jonovi · Měli jsme vůbec na výběr?",
      "Jon · „Když jste se poprvé sešli, oddechl jsem si. A pak mi došlo, že jsem přesně jako ona. Taky jsem vám přichystal správnou cestu.“",
    ],
    [
      "Ledě · Proč zrovna my?",
      "Leda · „Každý z vás si všiml jiné chyby. Zajímalo mě, co uděláte, až si je navzájem ukážete. A toho jsem se taky bála.“",
    ],
  ],
  13: [
    [
      "Terenovi · Koho chrání zavřený most?",
      "Teren · „Jednou jsem nechal dav projít. Pamatuju si jména těch, co se z druhé strany nevrátili.“",
    ],
    [
      "Simě · Otevřela bys ho?",
      "Sima · „Slyšíš tu sanitku? Sedni si na chvíli vedle toho člověka vzadu. Pak se mě zeptej znovu.“",
    ],
  ],
};
export function filmFor(key) {
  const shot = films.findIndex(([, , , variants]) => Object.hasOwn(variants, key));
  if (shot < 0) return null;
  const [place, title, cue, variants] = films[shot];
  return { shot, place, title, cue, interviews: interviews[shot], lines: variants[key] };
}
