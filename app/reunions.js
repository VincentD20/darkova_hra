// Reconstruct the same exchange at the encounter and in the private archive.
// Use only decisions that were final at the time of the encounter.
export function reunion(q,from,reply) {
  const first=reply===0, c=q.council??q.valley;
  switch(from) {
    case "iva": {
      const home=q.decision==="ferry";
      return {
        where:home?"Vzkaz z druhého břehu":"Na lavičce u vody",
        line:first?(home?"Ondra se ptal, kdo mi tam pomáhal mávat. Co mu mám říct?":
          "Ondra nám zamával dvakrát. I když ví, že dneska nepřijedu. Co mu mám vzkázat?"):
          (home?"V kuchyni mám teď u okna židli navíc. Však víte, na které straně. Stavíte se?":
          "Díky, že tu se mnou sedíte. Ondra chce vědět, co mi má schovat od večeře."),
        choices:!home&&!first?[
          ["Tu nejkřupavější patku.","Tu mi schovává už od školky. Půlku cestou sní.","Na talíři byl samý drobek. Tak jsem snědla i ty."],
          ["Ať na vás počká aspoň s čajem.","S medem. Napíšu mu to, jinak mi ho zase osolí.","Čaj vystydl. Dali jsme si ho stejně."],
        ]:[
          ["Přijdu k vám na večeři.","Tak jo. Jen vás varuju, u nás se loupe cibule.","Nůž jsem vám nabrousila. Cibuli už má na starosti Ondra."],
          ["Stačí, když Ondra nechá svítit.","On tu lampu stejně nikomu nedá.","Lampu jsme posunuli k oknu. Je vidět až od branky."],
        ],
      };
    }
    case "seal":
      return {
        where:"Vzkaz od přístavní branky",
        line:first?"Podepsal jsem to tou vaší tužkou. Teď mi tu zbyla jedna prázdná stránka. Komu ji necháme?":
          "Dal jsem si židli k brance, jak jste říkali. Zrovna přišel pán s termoskou. Chce něco zapsat.",
        choices:[
          ["Ať napíše, na koho čeká.","Chvíli nic. Pak napsal jméno přes půl stránky.","Ten pán se dneska vrátil. Ve dvou."],
          ["Nechte ho napsat to po svém.","Nakreslil lavičku. A pod ní psa. Tohle se mi do kolonky nevejde.","Našli jsme pro tu kresbu celou nástěnku."],
        ],
      };
    case "office":
      return {
        where:q.delivery==="window"?"Pod poštovním okénkem":"Na cestě s brašnou",
        line:first?"Druhá vlaštovka už má zobák. Teď mi ten kluk donesl dopis pro tátu. Chtěl by ho poslat přes řeku.":
          "Zkusila jsem to s těmi obálkami. Tři dopisy pro ségru, a teď koukám, že mi došly známky.",
        choices:[
          ["Poskládáme z papíru malou loď.","Jako děti jsme je pouštěly se ségrou pod mostem.","Dneska mi po vodě připlula odpověď."],
          ["Půjčím vám svou poslední známku.","Tu s velrybou? No počkejte, to je škoda ji olíznout.","Velryba doplula v pořádku. Prý jestli nemáte ještě jednu."],
        ],
      };
    case "garden":
      return {
        where:c.water==="well"?"U rozpisu směn u studny":"U cisterny za pekárnou",
        line:first?"Postavila jsem před něj druhý hrnek. Místo omluvy jsem ze sebe dostala jenom „cukr?“.":
          "Schovala jsem mu patku. Přijde ke mně a povídá, že jestli nedostanu taky jednu, tak ji nechce.",
        choices:[
          ["Sedněte si k němu. Já vezmu pec.","Chňapky jsou pod stolem. A neotvírat, dokud to nezavoní.","Ten trochu připálený bochník se prodal první."],
          ["Řekněte mu, že vám na něm záleží.","To se vám řekne. Kdybych tak uměla mluvit, jak umím péct.","Povedlo se. Jen se mě pak zeptal, jestli neumírám."],
        ],
      };
    case "mine":
      return {
        where:c.metal==="melt"?"U prázdného háku":"Pod zvonem",
        line:first?(c.metal==="melt"?"Po sestře mi zůstala ta písnička, co jsme zkoušeli cestou. Začátek mi pořád utíká.":
          "Nahoře mám hlas ségry. Ale tu písničku bych radši zkusila znovu s tebou."):
          "Pamatuješ na tu naši přestávku? Dneska jsem si o ni řekla sama. Sedneš si?",
        choices:[
          ["Začnu potichu. Přidej se, kdy chceš.","Počkej. O kousek níž. Jo, takhle to zvládnu.","Už si troufnu i na druhou sloku."],
          ["Dneska můžeme jen tak sedět.","Tak ještě chvilku. Aspoň dokud mi nevychladnou ruce.","Nechala jsem u dveří dvě židle."],
        ],
      };
    case "chair":
      return {
        where:"O několik týdnů později",
        line:first?"Vzpomínáte na tu lavičku u křížku? Donesla jsem tam obě skleničky. Je zvláštní sedět na místě, které bych měla poznávat.":
          "Pamatuju si, že jste mi řekli, že nemusím nikam chodit. Ten plánek mám pořád v šuplíku.",
        choices:[
          ["Chcete si dnes něco zapsat?","Jo. Jak dneska voněly lípy. Jen to.","Na rub plánku jsem nalepila jeden lístek."],
          ["Necháme to být. Jaké byly narozeniny?","Dort se propadl. Dala jsem do té díry jahody.","Dort už peču rovnou s dírou."],
        ],
      };
    case "debate":
      return {
        where:c.ending==="B"?"Poslední spojení před vypnutím":"Na lince města",
        line:first?"Řekli jste mi, že ticho může znamenat strach. Co mám předat člověku, který půjde k zavřeným dveřím?":
          "Při druhém dotazu se odpověď změnila. Kterou mám považovat za platnou?",
        choices:first?[
          ["Ať počká a zaklepe znovu.","Jak dlouho? Vlastně… to může poznat sám.","Do pokynů přibyla mezera na čekání."],
          ["Ať řekne, kdo je.","To mě nenapadlo. Já mám na každé obrazovce svoje jméno.","První řádek pokynů teď zní „Představte se“."],
        ]:[
          ["Ulož obě. I s otázkami.","Pak půjde poznat, co jsem změnila já.","Obě odpovědi mají u sebe přesné znění otázky."],
          ["Ať si to ten člověk rozhodne sám.","Takže můžu odejít i s prázdným formulářem?","Prázdné místo už neznamená souhlas."],
        ],
      };
    case "portrait":
      return {
        where:q.album.print==="window"?"Ve výloze u Dvou lip":"U nového rodinného snímku",
        line:first?"Chvíli jsem ten snímek nechala venku. Holky mi pod něj připsaly, že se na ně mračím. Já se přitom snažila nekýchnout.":
          "Datum už tam mám. Jen si říkám, co si holky za dvacet let vybaví, až to otočí.",
        choices:[
          ["Napište tam i to, čemu jste se smály.","To se tam nevejde. Moment, mám ještě jednu fotku.","Popsaly jsme obě fotky až do rohů."],
          ["Nechte kousek volný i pro ně.","Tak každé jednu půlku. A tužku někde mezi.","Našly tam místo i pro otisk kočičí tlapky."],
        ],
      };
  }
}
