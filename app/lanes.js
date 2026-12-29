// Local models are shared with the server, which replays a completed attempt.
export const relics=["Filmový kotouč","Lampa","Čočka"];
export const lanes=[
  {id:"market",title:"Pod plátěnou střechou",work:"Rózina váha",places:["Váha","Vývěska","Závěs"],points:[[22,57],[56,36],[83,60]],
    goal:"Vyvaž závoru, aby se uvolnil kotouč. Čím dál od středu závaží visí, tím víc táhne.",
    hint:"Zkus čtyřku na čtvrtém háčku. Pak dolaď druhé závaží.",
    clue:"Na vývěsce je plán přístavu. V loděnici musí modrá loď až k dolnímu okraji.",
    memory:"Za látkou je dětská vstupenka. Místo ceny je na ní napsáno „Přines židli“. Na rubu stojí písmeno M."},
  {id:"dock",title:"Za přílivovou zdí",work:"Zátoka člunů",places:["Můstek","Lodní deník","Okénko"],points:[[52,66],[21,47],[83,38]],
    goal:"Dostaň zlatou loď s lampou k šipce. Táhni čluny po délce nebo použij tlačítka.",
    hint:"Nejdřív posuň krátký červený člun doprava. Velká modrá loď pak může dolů.",
    clue:"Na stránce pro skleníky stojí „První zrcadlo nasměruj dolů. U dna pošli paprsek doprava.“",
    memory:"Za okénkem leží krabice dřevěných židliček. Jarek na ně vyryl jména. Na jedné je malá poštovní brašna."},
  {id:"glass",title:"Citronová oranžerie",work:"Sluneční zámek",places:["Zrcadla","Sešit","Citroník"],points:[[78,54],[45,68],[17,39]],
    goal:"Natoč zrcadla tak, aby paprsek zasáhl slunce napravo. Teplo uvolní čočku z vosku.",
    hint:"Ze spodní řady pošli světlo nahoru, pak doprava. Nepotřebuješ všechna zrcadla.",
    clue:"V sešitě je Rózin výpočet. Na tržnici má vyjít 22. Vynásob každé závaží číslem háčku a obě hodnoty sečti.",
    memory:"Na kůře je do srdíčka vyryto „Marta a kino“. Pod tím jinou rukou „Emil a koláč“."},
];

export function torque([a,b]) { return 4*a+3*b; }

// [axis, fixed lane, length, starting offset, colour, accessible name]
export const boats=[
  ["x",2,2,0,"#ffbe4f","Zlatá"],["y",2,3,0,"#5089c1","Modrá"],
  ["x",4,2,1,"#d75944","Červená"],["y",4,2,2,"#bd88bd","Fialová"],
  ["x",1,3,3,"#4ba992","Zelená"],["y",0,3,3,"#e4d8b7","Bílá"],
];
export const moorings=boats.map(b=>b[3]);
export function slide(board,id,dir) {
  if(!Number.isInteger(id) || !boats[id] || ![1,-1].includes(dir)) return null;
  const [axis,lane,size]=boats[id];
  const edge=board[id]+(dir===1?size:-1);
  if(edge<0 || edge>=6) return null;
  const blocked=boats.some(([ax,fixed,len],i)=>{
    const variable=axis===ax?edge:lane;
    return i!==id && fixed===(axis===ax?lane:edge) && variable>=board[i] && variable<board[i]+len;
  });
  return blocked?null:board.map((v,i)=>i===id?v+dir:v);
}
export function replay(moves) {
  let pos=moorings;
  for(const m of moves) {
    if(!Number.isInteger(m)) return null;
    pos=slide(pos,Math.abs(m)-1,Math.sign(m));
    if(!pos) return null;
  }
  return pos;
}

// Only 200 reachable arrangements. Erase loops in long logs without
// restricting play or accepting an unbounded replay on the server.
export const maxLog=256;
export function compactLog(moves) {
  let pos=moorings;
  const path=[], states=[pos.join()];
  for(const m of moves) {
    pos=slide(pos,Math.abs(m)-1,Math.sign(m));
    const key=pos.join(), previous=states.indexOf(key);
    if(previous<0) {
      path.push(m);
      states.push(key);
    } else {
      path.length=previous;
      states.length=previous+1;
    }
  }
  return path;
}

// 0 = /, 1 = backslash. Trace from left to right, stopping on a repeated ray.
export const mirrors=[[1,1],[1,4],[3,4],[3,2],[5,4],[5,0],[1,0]];
export const initialMirrors=[0,0,1,1,0,1,1];
export function traceLight(turns) {
  const seen=new Set(), points=[[-.5,1]];
  let x=0,y=1,dx=1,dy=0;
  while(x>=0 && x<7 && y>=0 && y<5) {
    if(x===6 && y===2) return {points:[...points,[x,y]],lit:true};
    const k=mirrors.findIndex(([u,v])=>x===u && y===v);
    if(k>=0) {
      points.push([x,y]);
      const key=[k,dx,dy].join();
      if(seen.has(key)) return {points,lit:false};
      seen.add(key);
      [dx,dy]=turns[k]?[dy,dx]:[-dy,-dx];
    }
    x+=dx; y+=dy;
  }
  return {points:[...points,[x-dx/2,y-dy/2]],lit:false};
}
export function restored(route,data) {
  if(!Array.isArray(data)) return false;
  if(route===0) return data.length===2 && data.every(v=>Number.isInteger(v)&&v>=1&&v<=5) &&
    data[0]!==data[1] && torque(data)===22;
  if(route===1) return data.length<=maxLog && replay(data)?.[0]===4;
  return route===2 && data.length===mirrors.length && data.every(v=>v===0 || v===1) && traceLight(data).lit;
}
