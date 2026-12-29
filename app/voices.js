// Spoken by the characters only in the player's private conversation.
// A reply pairs a line from the player with the character's reaction.
export const voices={
  iva:{
    name:"Iva", role:"Bývalá převoznice", invite:"Promluvit s Ivou",
    ask:[
      ["Kdo vám svítí v okně?","Ondra. Můj syn. Když byl malý, vydržel u okna tak deset minut. Pak jsem ho našla spát na parapetu."],
      ["Proč lístek tak mačkáte?","Víte, kolik takových jsem sama prodala? A teď mě napadá, kolik lidí se mi večer nevrátilo."],
    ],
    say:[
      ["Zamávejme mu.","Dvakrát. Jednou znamená, že je všechno v pořádku. To bych mu lhala."],
      ["Počkám tu s vámi.","Tak si sedněte z téhle strany. Odtud je vidět až k nám do kuchyně."],
    ],
  },
  seal:{
    name:"Vale", role:"Správce přístavu", invite:"Promluvit s Valem",
    ask:[
      ["Kdy jste si toho všiml?","Tuhle zimu. V čekárně nikdo. A na lavičce teplá termoska."],
      ["Proč jste je nepřevezl?","Jednou jsem v bouřce vyjel navzdory zákazu. Přišel jsem o člun. Od té doby věřím spíš hlášení než vlastním očím."],
    ],
    say:[
      ["Napište to vlastním jménem.","Máte tužku? Tuhle mi dejte. Ta moje se dá vygumovat."],
      ["Zůstaňte dnes u branky.","Dám si sem židli. Z kanceláře na tu lavičku vůbec nevidím."],
    ],
  },
  office:{
    name:"Marta", role:"Pošťačka", invite:"Promluvit s Martou",
    ask:[
      ["Kdo vyrobil vlaštovku?","Jeden kluk z loděnice. Když ji pověsím ven, ví, že si může přijít pro dopis od táty."],
      ["Proč někdo nechce dopis domů?","Moje sestra bydlí s dalšími pěti lidmi. Někdy prostě chce mít zprávu chvilku jen pro sebe."],
    ],
    say:[
      ["Nechte klukovi znamení.","Udělám mu druhou. Pozná ji podle toho křivého zobáku."],
      ["Nechte jim taky místo na odpověď.","Mám tu pár čistých obálek. Jednu si vezmu taky. Sestře už dlužím tři dopisy."],
    ],
  },
  garden:{
    name:"Nela", role:"Pekařka ze zahrad", invite:"Promluvit s Nelou",
    ask:[
      ["Kdy jste poznala, že je voda slaná?","Učeň mi podal čaj. Myslela jsem, že si zase spletl dózy. Vylila jsem mu ho před očima."],
      ["Co máte na zástěře?","To je pec. Učeň mi ji vyšil. Tady ten křivý komín je schválně. Máme ho takový i na střeše."],
    ],
    say:[
      ["Pozvěte učně na čaj.","Po tom, co jsem ho tak neprávem sjela kvůli soli? Máte pravdu. Dneska vařím já."],
      ["Schovejte mu první krajíc.","Patku. Má rád patku. Vždycky tvrdí, že ji ukrojí pro psa."],
    ],
  },
  mine:{
    name:"Ola", role:"Slévačka u zvonice", invite:"Promluvit s Olou",
    ask:[
      ["Jaká byla vaše sestra?","Zpívala falešně. Hrozně. A když jsem druhý den šla sama do práce, zpívala jsem úplně stejně."],
      ["Jak dlouho už takhle pumpujete?","Od jara. Soused se mi nabídl, že mě vystřídá. Včera jsem mu konečně řekla, že jo."],
    ],
    say:[
      ["Zazpíváme si něco cestou?","Znám jednu od ségry. Začíná vysoko. Moc vysoko, proto nám to nikdy nešlo."],
      ["Dáme si chvíli pauzu?","Jo. A jestli teď usnu, tak mě prosím tě nech."],
    ],
  },
  chair:{
    name:"Mira", role:"Úřednice od přepážky", invite:"Promluvit s Mirou",
    ask:[
      ["Co je na druhém plánku?","Na konci ulice je malý křížek. Poznávám svůj rukopis. A vůbec nevím, na koho jsem tam měla čekat."],
      ["Šla byste na smíření znovu?","Včera ano. Dneska jsem měla narozeniny a našla dvě nachystané skleničky. Dneska nevím."],
    ],
    say:[
      ["Půjdu tam s vámi.","Vezmu obě skleničky. Ať to není tak divné, kdyby tam někdo byl."],
      ["Nemusíte tam chodit dnes.","Děkuju. Všichni se mě ptají, jestli už jsem si vzpomněla. Nikdo, jestli se mi tam chce."],
    ],
  },
  debate:{
    name:"HARMONY", role:"Hlas města", invite:"Zeptat se HARMONY",
    ask:[
      ["Jak poznáš, že je člověku líp?","Přestane v noci volat. Podle toho jsme po povodni vybírali domy, kde ještě byla potřeba pomoc."],
      ["Kdy jsi naposledy udělala chybu?","U Ivina poukazu. Řekla „na jednu noc“. Délku pobytu jsem do její nové adresy nezapsala."],
    ],
    say:[
      ["I ticho může znamenat strach.","Mám znovu zavolat do všech tichých domů? Je jich dvanáct tisíc. U kterého mám začít?"],
      ["Zkus se příště zeptat dvakrát.","Podruhé stejnými slovy? Když změním otázku, může se změnit odpověď."],
    ],
  },
  portrait:{
    name:"Ema", role:"Fotografka u Dvou lip", invite:"Promluvit s Emou",
    ask:[
      ["Proč jste si nevyzvedla spoušť?","Tenkrát jsem ty peníze měla dát za boty. Když jsem šla kolem dílny, vždycky jsem radši přešla na druhý chodník."],
      ["Kdo vás učil fotit?","Táta. Měl jedno pravidlo. Když se lidi přestanou snažit vypadat hezky, ještě vteřinu počkej."],
    ],
    say:[
      ["Nechte snímek chvíli tady.","Holky se zatím hádají, po kom mají nos. To bych si měla taky vyfotit."],
      ["Napište na něj dnešní datum.","Dám ho dozadu. A taky kdo se tenkrát schovával za foťákem."],
    ],
  },
};

export function conversation(step,album) {
  if(!Object.hasOwn(voices,step)) return;
  const person=voices[step];
  if(!album || !["garden","mine"].includes(step)) return person;
  const clue=step==="garden"?
    ["Odkud je mouka na obálce?","Od nás. Učeň ji zvedl z pultu, zrovna když jsem válela těsto. Ty dvě se tu fotily. Rozesmála je až máma, když jim za sklem udělala uši."]:
    ["Poznáváte mosaznou sponu?","Je z hadičky k foťáku. Podívej, tady je i balónek. Paní Ema za tu spoušť zaplatila, ale pak už nikdy nepřišla."];
  return {...person,ask:[clue,person.ask[0]]};
}

// Only a reply sent by this player unlocks the note. Public results affect
// the circumstances of the note, never the vote or the contest score.
export function afterword(q,step,reply) {
  if(!["table","credits"].includes(q.step) || ![0,1].includes(reply)) return;
  const c=q.council, first=reply===0;
  switch(step) {
    case "iva": return (q.decision==="ferry"?"Ještě ten večer":"Na prvním spoji po slyšení")+
      (first?" mi Ondra dvakrát zamával. Pořád to umí.":" jsem vám držela místo. Na té straně, odkud je vidět do kuchyně.");
    case "seal": return first?(q.decision==="hearing"?"Ke knize jsem přiložil výpověď. Pod svým jménem.":"Kniha už nemá pečeť. Moje výpověď ale podpis má."):
      "U branky už jsou dvě židle. Tu druhou si přinesl pán s termoskou.";
    case "office": return (q.delivery==="window"?"U okénka":"V brašně")+(first?" už jsou dvě vlaštovky. Obě mají zobák nakřivo.":" už nemám ani jednu prázdnou obálku. Sestra mi odpověděla první.");
    case "garden": return (c.train?"V nové pekárně":"V neděli")+(first?" jsme si dali čaj. Omluvila jsem se. A pak jsme dvě hodiny probírali fotbal.":" jsem mu nechala obě patky. Konečně přiznal, že žádného psa nemá.");
    case "mine": return first?(c.metal==="melt"?"Zvon je pryč. V dílně už tu písničku zpívají tři lidi. Pořád falešně.":"Zvon jsme nerozezněli. Zpívali jsme sami."):
      (c.metal==="melt"?"Pumpa běží. Dneska mě vzbudilo až slunce.":c.train==="hills"?"Nová klika nedře. Konečně můžu spát bez obvazu.":"Soused vzal ranní směnu. Spala jsem do oběda.");
    case "chair": return (first?"U křížku byla lavička. Příště tam vezmu i něco k pití.":"Plánek jsem dala do šuplíku. Až budu chtít, půjdu tam.")+
      ({A:" Další termín mi už přišel.",B:" Poprvé po letech mi nikdo neposlal termín.",C:" Dneska jsem v léčebně řekla, že ještě nevím. Počkají."}[c.ending]);
    case "debate": return {
      A:first?"Začala jsem u nejtiššího domu. Sluchátko zvedl malý kluk. Chtěl si povídat o vlacích.":"Položila jsem otázku dvakrát. Mám dvě různé odpovědi a pořád jen jednu kolonku.",
      B:first?"Poslední záznam před vypnutím. Do seznamu pro obce přidávám i domy, které se neozvaly.":"Poslední záznam před vypnutím. Předávám obcím obě verze otázky.",
      C:first?"Dnes jsem se zeptala, jestli smím zavolat zítra. Poprvé mohu uložit i odpověď „ne“.":"První otázka zní, zda mám položit druhou. Dnes ji šest lidí odmítlo.",
    }[c.ending];
    case "portrait": return (q.album.print==="window"?"Na skle je otisk mého nosu.":"Na klíně mám pořád ten balónek.")+(first?" Holky se na to chodí dívat každý den.":" Datum je vzadu. Tentokrát i se všemi třemi jmény.");
  }
}
