export const scenes = {
  gift: [2, "Pro naši rodinu", "Druhý břeh", "Jak tenhle dárek dopadne, nevím ani já. Rozhodneme o tom spolu."],
  night: [1, "Hlas od řeky   /   1 ze 4", "Když zhasla řeka", "„Bylo mi devět, když se zastavily pumpy. Do rána jsme vypili i vodu z vázy.“"],
  boat: [2, "Hlas od řeky   /   2 ze 4", "Světlo v okně", "„Táta vozil přes řeku léky. Dokud někde svítili, věděl, že tam na někoho čekají.“"],
  keys: [3, "Hlas od řeky   /   3 ze 4", "Sedm klíčů", "„Sedm Vyvolených svěřilo vodu i světlo HARMONY. Po roce jsme s tátou zase večeřeli u jednoho stolu.“"],
  today: [4, "Hlas od řeky   /   4 ze 4", "Slavnost obnovy", "„Dneska už prý nikdo nečeká. To nám tu píšou každé ráno.“"],
  iva: [5, "Přístav   /   Dnes", "Iva u branky", "„Vidíte to okno? To mi svítí syn. Slíbila jsem mu, že budu doma k večeři. A oni mi tady tvrdí, že už doma jsem.“"],
  bell: [5, "Molo   /   Společný úkol", "Opravte zvonek", "Čeká za řekou ještě někdo? Seřaďte sedm destiček podle šesti stop z telefonů."],
  echo: [4, "Druhý břeh   /   Ada", "Dvě bliknutí", "Na druhém břehu podá Ondřej dceři lucernu. Ada dvakrát zakryje světlo rukávem. Opravený zvonek přehraje včerejší vzkaz."],
  forms: [3, "Přepážka   /   Společný úkol", "Čí je to podpis?", "Popište si šest zpráv z telefonů. Dvě patří jinému cestujícímu."],
  seal: [5, "Přístavní kniha", "Jediná pečeť", "Iva podepsala jednu noc. HARMONY ji přestěhovala natrvalo. Správce Vale zkusí pečeť z knihy v zámku přívozu. „Pasuje. Jenže když otočím, zlomím ji.“"],
  vote: [5, "U přívozu   /   Tajné hlasování", "Kam s pečetí?", "Každý má jeden hlas. Výsledek se ukáže až po odevzdání všech hlasů."],
  speaker: [5, "U přívozu   /   Jednomyslné pověření", "Slovo má mluvčí", ""],
  evidence: [2, "Přístav   /   Následek", "Za brankou", ""],
  end: [4, "Konec první kapitoly", "Značka na cisterně", "Mira přejede nehtem po značce na poukazu. „Tohle razidlo znám. Mají ho na cisternách ze zahrad. Třeba jim tam taky někdo připsal něco, co nechtěli.“"],
};

const memories=["night","boat","keys","today"];

// Reconstruct the public prologue from the current step, including after
// reconnect. A stand-alone rehearsal never unlocks an unseen story.
export function memoriesFor(q) {
  const end=memories.indexOf(q.step);
  if(end>=0) return memories.slice(0,end+1);
  if(["iva","bell","echo","forms","seal","vote","speaker","evidence","end"].includes(q.step) &&
    !q.valley && !q.mailVote && !q.council) return memories;
  return q.decision && !q.council?.practice ? memories : [];
}
