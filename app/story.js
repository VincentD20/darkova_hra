export const memories = [
  "Čtyři jedna sedm. Můžeš si to číslo zapamatovat? Když jsem ho ráno zadala do čtečky, ukázala mi cizí jméno.",
  "Podržíte mi dveře? Měla jsem tu být ve dvanáct nula čtyři. Ten vzkaz mi přišel o minutu později!",
  "Tu mapu si nechte. Tady, ta čárka tužkou. V telefonu mi ta cesta pokaždé zmizí.",
  "Vidíte to razítko? Včera mě na něj pustili. Dneska mi tvrdí, že ho nikdy nepoužívali.",
  "Podržte mi to, prosím. Vidíte ten snímek? A teď přepnu zpátky. Vidíte? Je pryč.",
  "Na, pro štěstí. To levé křídlo musíte přehnout dvakrát, jinak vám ptáček padá na nos.",
];
const replies = [
  "Necháš mi tu ten záznam? Já si ho radši pustím doma. Tady se všichni dívají, jestli se rozbrečím.",
  "Díky za nabídku. Můžeme si to pustit spolu? Mám strach, že se na tom videu zasměju a ten smích nepoznám.",
  "Tak jo. Nejdřív bych ráda vypnula tu kameru. Kde se to… Aha. To tlačítko jsem našla i poslepu.",
];
const reactions = [
  "Ty to bereš nějak klidně. Já tenkrát ukradl svou složku a tři dny ji vozil v tramvaji. Zavřenou.",
  "Tak tu cedulku sundej. Já ti ji podržím. Jak ti mám říkat?",
  "Chceš vědět proč? Chyběli mi. A já si namluvil, že když vás nechám vyrůst tady, pochopím, kde jsme tenkrát udělali chybu.",
];
export function dialogue(f, p) {
  switch (f.scene) {
    case 4:
      return p
        ? [
            "Rowan",
            "Psst. Vrať si to o vteřinu. Vidíš? Hodiny běží dál. A ona je pryč. Jsem Rowan. Ten záznam si schovej.",
          ]
        : null;
    case 6:
      return [
        "Rowan",
        f.verified >= 2
          ? "Před půl hodinou bych se s tebou hádal, že je rozbitá kamera. Jenže někdo dal příkaz opravit zrovna tuhle minutu."
          : "Moc toho nemáme. Ale někdo zapomněl smazat žádost o opravu. A dole je podpis.",
      ];
    case 9:
      return [
        "The Fool",
        f.fool
          ? "Ta vstupenka, co mi otevřela archiv… Je na ní včerejší datum. Mám ji v kapse už roky."
          : "Hned pod klikou je škrábanec. Věděl jsem, že tam bude, ještě než jsme otevřeli. Proč si sakra nepamatuju, co je za těmi dveřmi?",
      ];
    case 10:
      return f.publish
        ? [
            "Rowan",
            "Důkazy jsou venku. Počkej, někdo mi volá… Ano? Oba vlaky? Proboha, tak je zastavte!",
          ]
        : [
            "Vale",
            "Volala mi sestra z příjmu. Myslel jsem, že chce další baterie. Ptala se mě, jestli tam včera opravdu měla službu.",
          ];
    case 11:
      if (p?.factionChoice === "free_ports")
        return [
          "Free Ports",
          "Slíbili jsme vám vlastní kanál. Tady je. Slyšíte mě? Mám na peróně dvě stovky lidí a poslední baterku.",
        ];
      if (p?.factionChoice === "public_oversight")
        return [
          "Vale",
          "Máte přístup ke všem příkazům. Chybí druhý podpis? Tak ten příkaz zastavte. Ano, i můj.",
        ];
      if (p?.factionChoice === "unknown")
        return [
          "Neznámý kontakt",
          "Už víš, jak pozdě to vláda podepsala. Teď si dobře prohlédni podpisy na těch nouzových příkazech.",
        ];
      if (p?.factionChoice === "rowan")
        return [
          "Rowan",
          "Haló? Jestli mě ještě slyšíš, zkus nahodit spojení s přístavem. Uprostřed věty mi vypadla celá směna.",
        ];
      return [
        "HARMONY",
        f.publish
          ? "Dva platné rozkazy. Jeden vlak má odjet. Druhý má na stejnou kolej přijet. Výhybky jsem zamkla."
          : "Záložní baterie se vybíjí. Přístav čeká na povolení. Nemocnice čekat nemůže.",
      ];
    case 12:
      return [
        "Lina Sen",
        "Počkejte. Pusťte to ještě jednou. Tady, to levé křídlo. Ona ho taky přehýbá dvakrát.",
      ];
    case 13:
      return [
        "Lina Sen",
        replies[p?.response] ??
          "Můžete mi dát chvilku? Ráda bych si tu nahrávku poslechla jako první.",
      ];
    case 14:
      return [
        "HARMONY",
        "Ty dveře do servisu jsem vám otevřela já. A vysílač taky.",
      ];
    case 15:
      return [
        "The Fool",
        "Do kolonky místo narození jsem vždycky psal nádraží. Přišlo mi to vtipnější než číslo téhle místnosti.",
      ];
    case 16: {
      const answer = p?.decision?.[15];
      return answer == null
        ? [
            "Eiren",
            "Do protokolu jsem napsal, že první pokus selhal. Nikdy jsem se ho nezeptal, jak se mu žije.",
          ]
        : [answer === 2 ? "Eiren" : "The Fool", reactions[answer]];
    }
    case 18:
      return [
        "The Fool",
        "Ve škole jsme jednou napsali na tabuli dvě různá řešení. Než jsem doběhl pro učitelku, jedno zmizelo.",
      ];
    default:
      return null;
  }
}
export function epilogue(f, p) {
  const ending = f.temporary
    ? "Žádný návrh nezískal mandát. Dočasná dohoda udrží služby v chodu do nové volby. Na radnici nechali místo pro datum dalšího hlasování."
    : [
        "Metropolis předává rozhodování čtvrtím. Přístav a severní nádraží se tři noci přou o první společný jízdní řád. Čtvrté ráno vyjede vlak.",
        "Na displeji se objeví návrh HARMONY. Pod ním vůbec poprvé svítí možnost odmítnout. První nesouhlas i odpověď rady zůstanou ve veřejném zápisu.",
        "Centrum dál řídí obnovu. Nucené přepisy zůstávají pozastavené. Vale má za týden předstoupit před lidi a vysvětlit, kdy jim řízení vrátí.",
      ][f.ending];
  return {
    ending,
    power: f.stability >= 3,
    letter:
      p?.delivered === 0
        ? "Bára ti poslala dvě vstupenky. Na zadní straně stojí „Hana tentokrát pustí film až do konce. Sedni si k nám.“"
        : p?.delivered === 2
          ? "Ve schránce leží mosazný klíč. Bára připsala „Táta ti drží místo v lodi. V šest. Vezmi si svetr.“"
          : null,
    rescue: [
      "Díky záloze se čerpadla rozběhla dřív, než na oddělení došla voda.",
      "Záložní chlazení udrželo paměťový modul v chodu. Lidé mohou odmítnout další zásahy do vzpomínek.",
      "Záložní síť přenesla do přístavu poslední kopii protokolu.",
    ][f.backup],
    archive: f.unsealed
      ? f.temporary
        ? "Žádost 417 zůstává na stole volební komise. Tentokrát má číslo jednací."
        : [
            "Čtvrti si předávají opis žádosti 417. První místní rada zve žadatelku k veřejnému slyšení, pokud o ně stojí.",
            "První odvolání podle nové dohody má číslo 417. Pod zamítavým razítkem přibylo jediné slovo. Znovu.",
            "Vale připne žádost 417 k hlášení o obnově. Na poslední straně je ručně dopsaná otázka. Kdo ji zamítl?",
          ][f.ending]
      : null,
    index: f.ending,
    temporary: f.temporary,
    services:
      f.stability >= 3
        ? "Na dětském oddělení zase svítí i noční lampičky."
        : "Dobrovolníci střídají směny u generátorů. Některé ulice ještě čekají na proud.",
    records:
      f.truth >= 3
        ? "Nezávislé redakce uchovávají důkazy. O jejich výkladu se veřejně přou."
        : "V záznamech zůstávají mezery. O tom, co se stalo ve 12:04, kolují různé verze.",
    voices:
      f.autonomy >= 3
        ? "Vznikají místní rádia. Každé vysílá trochu jinou verzi zpráv."
        : "Ve vysílání mají pořád hlavní slovo staré úřady.",
    mira: f.publicStory
      ? "Kameru jsem zapnula sama. Začala jsem třikrát. Nakonec jsem řekla obě jména a ukázala jim, jak se skládá ten pták."
      : "Kamera zůstala vypnutá. Dneska jsem zvládla první minutu. Zítra si možná pustím druhou.",
  };
}
