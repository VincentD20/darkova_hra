// Port order is north, east, south, west. Fields use row-major addresses 1–6.
export const pieces = ["SW", "NS", "ES", "NEW", "EW", "NW"];
export const cuts = ["4/5", "5/6", "2/5"];
export const directions = "NESW";
export const labels = {
  verdict: { A:"HARMONY", B:"Obce", C:"Rozdělení" },
  train: { delta:"Delta", hills:"Hory" },
};
export const seals = ["A","B","C","D","E","F"];
export const offices = ["Zápis","Návrh","Pravidlo","Nahrávka","Matrika","Telegram"];
export function ports(id, turn) {
  return [...pieces[id]].map(d => directions[(directions.indexOf(d)+turn)%4]);
}

// Test every facing pair, the three external terminals, and connectivity.
// A powered outlet alone is insufficient if an open end or a loose piece remains.
export function trace(tiles, cut = null) {
  const cells = Array.from({length:6},(_,i)=>tiles.findIndex(t=>t.cell===i+1));
  const links = cells.map(id=>id<0 ? [] : ports(id,tiles[id].turn));
  const neighbors = links.map(()=>[]);
  const faults = [];
  const terminals = ["W","","E","","","E"];
  for (const [i,list] of links.entries()) {
    const near = [i-3, i%3===2 ? -1 : i+1, i+3, i%3===0 ? -1 : i-1];
    for (const d of list) {
      const k=directions.indexOf(d), j=near[k];
      if (j<0 || j>5) {
        if (terminals[i]!==d) faults.push([i,d]);
      } else if (!links[j].includes(directions[(k+2)%4])) faults.push([i,d]);
      else if (cut !== [Math.min(i,j)+1,Math.max(i,j)+1].join("/")) neighbors[i].push(j);
    }
  }
  const live = new Set(links[5].includes("E") ? [5] : []);
  for (const i of live) for (const j of neighbors[i]) live.add(j);
  const bell=live.has(0) && links[0].includes("W");
  const pump=live.has(2) && links[2].includes("E");
  return {bell,pump,live:[...live],faults,connected:live.size===6 && !faults.length && bell && pump};
}
