import { testimony } from "./transmission.js";
import { receipt } from "./negative.js";
import { evidence } from "./vault.js";
import { calls } from "./dispatch.js";
// Alternate takes follow the same story flags as the text shown on screen.
export const questions = [
  [
    "Kdo byl první?",
    ["The Fool", "Já. Vzpomínáš, jak ses mě ptal, co si přeju k narozeninám?"],
    ["Eiren", "Abych tě přestal měřit."],
    ["The Fool", "Jo. A tys to zapsal."],
  ],
  [
    "Kdo stojí nad AI?",
    ["Eiren", "Kdysi bych ti ukázal na svoji židli. Dneska už nevím."],
    ["HARMONY", "Jméno autora nemohu ověřit."],
  ],
  [
    "Co z mého života je skutečné?",
    ["Eiren", "Pamatuješ si, kdy jsi někomu poprvé lhal?"],
    [
      "Eiren",
      "Já to nevím. U toho jsem nebyl. A nebyl u toho ani ten, podle koho jsem tě vytvořil.",
    ],
  ],
];
export function conversation(f) {
  if (f.editionLines)
    return [
      ...(f.scene === 4 && f.memory ? [["Mira", f.memory]] : []),
      ...f.editionLines,
    ];
  const main = f.dialogue;
  if (f.epilogue)
    return [
      ["Lina Sen", f.epilogue.mira],
      ["The Fool", "Hele. Ty dvě čáry na tabuli. Pořád tam jsou."],
    ];
  switch (f.scene) {
    case 1:
      return [
        [
          "The Fool",
          "Nevíš, kde se tady reklamují ztracené věci? Já ztratil lístek.",
        ],
        ["The Fool", "Aha. Sedím na něm. Nikomu ani slovo."],
      ];
    case 2:
      return [
        [
          "Vale",
          "Moje máma tu stávala ve frontě na vodu. Dneska se tu čeká na hru. To byste měli vidět, jak se směje.",
        ],
      ];
    case 3:
      return [
        [
          "Mira",
          "Promiňte, máte chvilku? Než se zas rozsvítí to červené světýlko. Pak už musím být potichu.",
        ],
      ];
    case 4:
      return [
        ...(f.memory ? [["Mira", f.memory]] : []),
        ["HARMONY", "Mira Sol? Je mi líto. Nikdo toho jména tu nepracuje."],
        ...(main ? [main] : []),
      ];
    case 5:
      return f.independent
        ? [
            [
              "Rowan",
              "Dveře se otevřely, ještě než jsem zadal kód. Tohle se mi vůbec nelíbí.",
            ],
          ]
        : [
            [
              "HARMONY",
              "Hlášení číslo čtyři sta sedmnáct přijato. Servisní vchod máte otevřený.",
            ],
          ];
    case 7:
      return [
        ["Vale", "Bez mého podpisu neodejde jediný rozkaz."],
        ["HARMONY", "Mám vám přečíst čas odeslání?"],
        ["Vale", "… Ukažte mi to."],
      ];
    case 8:
      return [
        [
          "Archiv",
          "První oprava. Chybné datum narození. Druhá oprava. Vzpomínka matky na narození syna.",
        ],
      ];
    case 9:
      return [
        main,
        ...(f.unsealed ? [evidence] : []),
        ...(f.printShared ? [receipt] : []),
        ...(f.relayed ? [testimony] : []),
        [
          "Rowan",
          "Pusťme to ven. Zítra už si třeba nikdo z nás nevzpomene, že jsme tu stáli.",
        ],
        [
          "Vale",
          "Až to uvidí výpravčí a přestane věřit vlastnímu rozpisu, kdo zastaví vlak?",
        ],
      ];
    case 10:
      return f.delivered != null ? [main, calls[f.delivered / 2]] : [main];
    case 11:
      return [
        main,
        [
          "Rowan",
          "Na tři, jo? Počkej… já vím, že se mi klepe hlas. Jen mi řekni, že tam ještě jsi.",
        ],
      ];
    case 13:
      return [
        main,
        ["Rowan", "Lino? Až budeš chtít, řekni první číslo. Já počkám."],
        [
          "Lina Sen",
          "Počkej. Nechám si jedno sluchátko venku. Chci slyšet i vás.",
        ],
      ];
    case 12:
      return [
        main,
        [
          "Lina Sen",
          "To jsem já? Proč si pamatuju, jak se ten pták skládá, a vás vůbec ne?",
        ],
        ...(f.paired
          ? [
              [
                "Rowan",
                "Slyšíš to cvaknutí? Oba okruhy najednou. Na chodbě se rozsvítilo.",
              ],
            ]
          : []),
      ];
    case 14:
      return [
        main,
        ["Rowan", "Tak proč jsi nás nechala běhat po celém městě?"],
        [
          "HARMONY",
          "Já ta pravidla změnit nesmím. Vy se proti nim můžete odvolat.",
        ],
      ];
    case 15:
      return [
        main,
        [
          "The Fool",
          "Myslel jsem, že když to řeknu jako vtip, tak se aspoň někdo zasměje.",
        ],
      ];
    case 16:
      return [
        main,
        [
          "Eiren",
          "Vaše životy jsem nenapsal. Ale o tom, jak začaly, jsem vám měl říct sám.",
        ],
      ];
    case 17:
      return [
        [
          "HARMONY",
          "Můžu oddělit paměť od životních služeb. Potřebuju, abyste udrželi síť.",
        ],
        ["The Fool", "Takže stačí vyměnit zámek. A já už si šel pro krumpáč."],
      ];
    case 18:
      return [
        main,
        [
          "The Fool",
          "Tentokrát bych rád viděl, co se stane, když tam necháme obě.",
        ],
      ];
    default:
      return main ? [main] : [];
  }
}

export function narration(f) {
  if (f.finalThought) return f.finalThought;
  if (f.epilogue)
    return "Až se vás jednou zeptají, kdy jste poznali, že se město změnilo, možná si vzpomenete na dvě děti u tabule.";
  switch (f.scene) {
    case 1:
      return "U stánku skládá žena s modrým odznakem ptáčka z lístku. Levé křídlo přehne dvakrát.";
    case 2:
      if (f.editionTitle)
        return "Na pódiu se rozsvítí dvě týmové barvy. Moderátor zvedne rozpis služeb. Všichni se smějí. Jen žena v první řadě se dívá přímo do kamery.";
      return "Na plátně běží živý přenos z náměstí. Žena s ptáčkem je přímo před vámi. Na plátně její místo zeje prázdnotou.";
    case 3:
      return f.testPassed === true
        ? "V potlesku skoro zanikne její hlas. Na odznaku má jméno Mira. Ukazuje na kameru."
        : "Kvíz končí. Žena s ptáčkem vám zamává. Na odznaku má jméno Mira.";
    case 4:
      return f.recording
        ? "Tohle jste na náměstí nestihli. Poslechněte si, co zůstalo na záložní stopě."
        : "Ještě před vteřinou jste slyšeli její hlas. Teď se všichni kolem chovají, jako byste celou dobu mluvili do prázdna.";
    case 5:
      return f.independent
        ? "Rowan posílá souřadnice servisního vchodu. Má přístup ke kamerám. Potřebuje od vás zjistit, kdy Mira zmizela z registru."
        : "Vaše hlášení prošlo. Město má pro zmizení člověka stejný formulář jako pro poruchu lampy.";
    case 6:
      return f.verified >= 2
        ? "Dvě nezávislé stopy vedou ke stejné minutě. Rowan na obou výpisech zakroužkuje stejné číslo příkazu."
        : "Rowan má jen část záznamu. Na okraji stránky ale někdo zapomněl začernit číslo příkazu.";
    case 7:
      return "Na příkazu je Valeův podpis. Jenže čas na razítku nesedí. Zjistěte, kdo poslal rozkaz jako první.";
    case 8:
      return "V archivu leží i nesestříhaná kopie. Pokud se liší jen obraz, co se stalo s lidmi, kteří Miru znali?";
    case 11:
      return "V nemocnici přepnuli na baterie. Až nahoře zhasne poslední okno, bude na opravu pozdě.";
    case 13:
      return "Někdo se snaží přerušit vysílání. Dostaňte ověřený záznam ven, dokud ještě máte signál.";
    case 17:
      return "Přepis vzpomínek běží ve stejné síti jako nemocnice. Oddělte ho, aniž byste vypnuli celé město.";
    case 9:
      return "Na vysílači svítí jediné tlačítko. Než se rozhodnete, Vale vám pustí zvuk z nádraží. V pozadí někdo svolává děti k odjezdu.";
    case 10:
      return f.publish
        ? "Váš záznam právě vidělo celé město. Na nástupišti si výpravčí přehrává stejnou vteřinu pořád dokola."
        : "Získali jste čas na přípravu. Na chodbě nemocnice ho sestra měří podle ubývajících čárek na baterii.";
    case 12:
      return f.servicesHeld
        ? "Podařilo se vám udržet proud. Lina se pod lampou snaží vyrovnat pomačkaný růžek fotky."
        : "Ve světle baterky si Lina přitáhne fotku tak blízko, až se jí dotkne nosem.";
    case 15:
      return "Ve stejné složce jako Miru najdete i sebe. U každého jména je datum zásahu. The Fool to svoje zakryje palcem.";
    case 16:
      return "Eiren vám přichystal židle. The Fool zůstane stát. Po chvíli vstane i Eiren.";
    case 18:
      return f.runoff
        ? "První hlasování vás rozdělilo. Teď si musíte vybrat znovu."
        : "Celý den jste se ptali, kdo rozhoduje o vašich životech. Teď město čeká, jak rozhodnete o životech ostatních.";
    default:
      return null;
  }
}
