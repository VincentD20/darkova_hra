// Final shots follow both decisions. The new photograph and the original
// print have separate histories, even if the scanner confuses them.
export function sleeveLine(ending,print) {
  const reflection=print==="window";
  if(ending==="A") return reflection?
    "Čtečka zase napočítá dvě tváře. Ema na obal připíše „Tři“. Týna si přisune židli. „Dej mi taky tužku, mami. Máme jich celou bednu.“":
    "Na novém snímku čtečka pozná všechny tři. Na starém trvá na dvou. Týna napíše na oba obaly „S mámou“.";
  if(ending==="B") return reflection?
    "Týna ukáže na odraz ve skle. „Koho mám napsat jako třetího?“ Ema se zasměje. „Napiš tam tu, co ti ráno žehlila límeček.“":
    "Do obecní knihy se mají podepsat všechny tři. Pod posledním jménem je šmouha. Ema drží tužku i balónek v jedné ruce.";
  return reflection?
    "Archiv se ptá, jestli má připsat i ženu v odrazu. Týna podá tužku mámě. „Na téhle jo,“ řekne Ema.":
    "Archiv se ptá, jestli má připsat Emu i na starou fotku. „Na tuhle ano. Na tu první mi dej ještě den.“";
}

export const finalShots={
  A:{art:"quiet",title:"Druhá sklenička",place:"Ráno u přepážky",
    line:"Mira bez zaváhání nakreslí cestu k přívozu. Pak se zarazí. „Nevíte, proč mám na stole dvě skleničky?“",
    detail:"První loď odjíždí včas. HARMONY už Miře vybrala další termín smíření."},
  B:{art:"shift",title:"Kdo mě vystřídá?",place:"Za svítání na molu",
    line:"Mira drží tužku oběma rukama, aby se jí netřásla. „Už nemůžu.“ Z druhé strany přepážky se ozve Iva. „Já vím. Pusť mě k tomu.“",
    detail:"Obce převzaly služby. Poprvé za celou noc si Mira sedne na stranu pro cestující."},
  C:{art:"wait",title:"Ještě chvíli",place:"Odpoledne v léčebně",
    line:"„Přejete si smíření?“ Mira se zadívá na křížek v plánku. „Ještě nevím.“ Čeká na další otázku. Žádná nepřijde.",
    detail:"Pumpa pod oknem běží dál. Na koho měla tenkrát čekat, si Mira pořád nepamatuje."},
};
