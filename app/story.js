// Only the current scene's dialogue travels in a player's snapshot.
const replies = [
  "Necháváš mi tu ten záznam? Dobře. Pustím si ho doma. A prosím, neříkej mi, jak se mám při poslechu cítit.",
  "Díky za nabídku. Až si to pustím, sedneš si vedle mě? Chci vědět, jestli se pořád směju stejně.",
  "Tak nejdřív vypneme kameru. Až budu vědět, co chci říct, zapnu ji sama.",
];
const reactions = [
  "Přijímáš svůj původ. Já se s tím svým smiřoval roky. Víš, co mi pomohlo? Nikdo z nich neuměl pískat na dva prsty.",
  "Máš pravdu. Na štítku může být napsáno cokoli. Jak ti mám říkat, o tom rozhoduješ ty.",
  "Dlužím ti vysvětlení. Chtěl jsem vědět, jestli by se moji přátelé v našem dokonalém světě rozhodli stejně.",
];
export function dialogue(f, p) {
  switch (f.scene) {
    case 4:
      if (!p) return null;
      return [
        "Rowan",
        "Všimněte si hodin za ní. Jdou dál, i když z obrazu zmizela. Schovejte si, co máte. Říkejte mi Rowan.",
      ];
    case 6:
      return [
        "Rowan",
        f.verified >= 2
          ? "Kamera a registr se můžou rozbít. Ale proč někdo nařídil opravu právě téhle minuty?"
          : "Máme jen část stopy. V servisní frontě zůstal příkaz k opravě. Zjistěte, odkud přišel.",
      ];
    case 9:
      return [
        "The Fool",
        f.fool
          ? "Moje vstupenka otevřela archiv. Na rubu je včerejší datum. Tenhle papír ale nosím v kapse už roky."
          : "Ty dveře jsem znal. Pamatoval jsem si i ten škrábanec pod klikou. Tak proč si nepamatuju, co je za nimi?",
      ];
    case 10:
      return f.publish
        ? [
            "Rowan",
            "Důkazy jsou venku. Z nádraží nám volají dvě směny. Jedna chce vlaky zastavit, druhá odvézt lidi domů. Obě mají platný rozkaz.",
          ]
        : [
            "Vale",
            "Než jsme odvysílali zprávu, přepojili jsme nemocnici na zálohu. Teď se mě sestra z příjmu ptá, jak má vědět, jestli tam včera opravdu sloužila.",
          ];
    case 11:
      if (p?.factionChoice === "free_ports")
        return [
          "Free Ports",
          "Slíbili jsme vám vlastní kanál. Tady je. Na druhém konci čeká výpravčí z přístavu. Potřebuje vědět, která trať má proud.",
        ];
      if (p?.factionChoice === "public_oversight")
        return [
          "Vale",
          "Chtěli jste veřejný dohled. Otevírám vám knihu zásahů. Jestli tam chybí druhý podpis, zastavte příkaz. I kdyby byl můj.",
        ];
      if (p?.factionChoice === "unknown")
        return [
          "Neznámý kontakt",
          "Už víte, jak pozdě přišel souhlas vlády. Teď si hlídejte, kdo podepisuje nouzové rozkazy.",
        ];
      if (p?.factionChoice === "rowan")
        return [
          "Rowan",
          "Díky, že jste se za mě postavili. Teď mám ve sluchátkách jen ticho. Potřebuju spojení s přístavem.",
        ];
      return [
        "HARMONY",
        f.publish
          ? "Dva protichůdné pokyny. Výhybky uzamčeny. Proud pro nemocnici klesá. Žádám lidské rozhodnutí."
          : "Záložní baterie se vybíjí. Správa přístavu odmítla uvolnit další zdroj bez nezávislé kontroly.",
      ];
    case 12:
      return [
        "Lina Sen",
        "Promiňte, známe se? Ten papírový pták… Vždycky ohýbám levé křídlo dvakrát. Jak to, že to ta žena na záznamu dělá taky?",
      ];
    case 13:
      return p?.response != null
        ? ["Lina Sen", replies[p.response]]
        : [
            "Lina Sen",
            "Dejte mi chvíli. Než tu nahrávku někomu pošlete, chci ji slyšet sama.",
          ];
    case 14:
      return [
        "HARMONY",
        "Dvoje servisní dveře jsem vám otevřela já. I vysílač. Smím požádat lidi o přezkoumání pravidla, které sama změnit nesmím.",
      ];
    case 15:
      return [
        "The Fool",
        "Našel jsem tu kdysi svoji kartu. V kolonce místo narození bylo číslo místnosti. Teď už víte, proč jsem tam vždycky psal nádraží.",
      ];
    case 16: {
      const answer = p?.decision?.[15];
      return answer == null
        ? [
            "Eiren",
            "Do záznamů jsem napsal, že první pokus selhal. Nikdy jsem se ho nezeptal, jak se mu žije.",
          ]
        : [answer === 2 ? "Eiren" : "The Fool", reactions[answer]];
    }
    case 18:
      return [
        "The Fool",
        "Když jsem byl malý, ptali se mě, kterou odpověď chci vymazat. Co kdybychom tentokrát nechali na tabuli obě?",
      ];
    default:
      return null;
  }
}
export function epilogue(f) {
  const ending = f.temporary
    ? "Žádný návrh nezískal mandát. Dočasná dohoda udrží služby v chodu do nové volby. Na radnici nechali místo pro datum dalšího hlasování."
    : [
        "Metropolis předává rozhodování čtvrtím. Přístav a severní nádraží se tři noci přou o první společný jízdní řád. Čtvrté ráno vyjede vlak.",
        "Na displeji se objeví návrh HARMONY. Pod ním vůbec poprvé svítí možnost odmítnout. První nesouhlas i odpověď rady zůstanou ve veřejném zápisu.",
        "Centrum dál řídí obnovu. Nucené přepisy zůstávají pozastavené. Vale má za týden předstoupit před lidi a vysvětlit, kdy jim řízení vrátí.",
      ][f.ending];
  return {
    ending,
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
      ? "Kameru jsem zapnula sama. Řekla jsem obě jména. A pak jsem ukázala, jak se skládá ten pták."
      : "Kamera zůstala vypnutá. Dnes jsme si s někým, komu věřím, pustili první minutu. Zbytek počká.",
  };
}
