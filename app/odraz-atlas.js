import { useState, useRef, useEffect, useMemo } from "react";
import CityMap from "./odraz-map";
import { cityNames, districtAt, witnesses } from "./odraz-world";
import { point, walkingRoute, inReach } from "./plan";

const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const colors = { goal: "#ffcf73", help: "#ff9079", person: "#82ead4", team: "#bbcbff", self: "#fff" };
function locations(s) {
  const a = s.arc,
    job = a.bakery;
  const list = (s.field?.sites ?? []).map((p, i) => ({
    ...p,
    id: "site" + i,
    type: "goal",
    tag: "Cíl mise",
  }));
  if (a.ping)
    list.push({ ...a.ping, id: "help", type: "help", tag: "SOS", name: a.ping.text.split(" · ")[0] });
  if (job?.target)
    list.push({ ...job.target, id: "bread" + job.step, type: "person", tag: "Pekárna", name: job.name });
  if (a.ch > 0 && a.ch < 23)
    for (const [name, x, y, value] of witnesses(a.deck, a.ch, a.resistance)) {
      if (
        name === job?.name ||
        (name === "Ada" && a.ch === 2 && ["walking", "family", "patrol"].includes(a.escort))
      )
        continue;
      list.push({
        ...point([x, y]),
        id: name,
        type: "person",
        personal: a.mine?.neighbor === name,
        tag:
          a.mine?.neighbor === name
            ? "Osobní"
            : a.mine?.conversations?.[name]
              ? "Osloveno"
              : (value ?? "Rozhovor"),
        name,
      });
    }
  s.players.forEach((p, i) => {
    if (p.deck === a.deck)
      list.push({
        x: p.x,
        y: p.y,
        id: "p" + i,
        name: p.name,
        tag: p.role,
        type: i === s.me ? "self" : "team",
        number: i + 1,
      });
  });
  return list;
}

export default function Atlas({ s, go }) {
  const a = s.arc,
    me = s.players[s.me],
    moving = me && s.field?.active;
  const items = locations(s);
  const [picked, pick] = useState(null),
    [tab, setTab] = useState("Cíle");
  const dest = items.find((p) => p.id === picked) ?? items[0];
  const canvas = useRef(null),
    drag = useRef(null);
  const [[width, height], resize] = useState([640, 400]);
  const [camera, set] = useState(null);
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      if (w && h) resize([w, h]);
    });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);
  const path = useMemo(
    () => (moving && dest ? [me, ...walkingRoute(me, dest, a.zone)] : []),
    [moving, me?.x, me?.y, dest?.x, dest?.y, a.zone],
  );
  const near = moving && dest && inReach(me, dest, a.zone);
  const rooms = ["hall", "lumen"].includes(a.deck);
  const fit = Math.min(width / (rooms ? 1370 : 2660), height / 1220);
  const overview = { x: 1250, y: 510, z: 1 };
  // Keep the entire walk visible on narrow phones, including detours around closures.
  const xs = path.map((p) => p.x),
    ys = path.map((p) => p.y);
  const mid = (arr) => (Math.min(...arr) + Math.max(...arr)) / 2;
  const span = (arr) => Math.max(...arr) - Math.min(...arr);
  const routeZoom = path.length
    ? Math.min(0.42, (width - 72) / Math.max(1, span(xs)), (height - 126) / Math.max(1, span(ys))) / fit
    : 0;
  const { x, y, z } =
    camera ??
    (routeZoom > 1.1 ? { x: mid(xs), y: mid(ys) + 24 / (fit * routeZoom), z: routeZoom } : overview);
  const scale = fit * z;
  const center = (x, y, z) =>
    set({ x: clamp(x, rooms ? 560 : 0, rooms ? 1950 : 2560), y: clamp(y, 0, 1088), z: clamp(z, 1, 7) });
  function focus(p) {
    pick(p.id);
    center(p.x, p.y, Math.max(1.7, 0.58 / fit));
  }
  const visible = items.filter((p) =>
    tab === "Tým"
      ? p.number
      : tab === "Lidé"
        ? p.type === "person"
        : p.personal || p.type === "goal" || p.type === "help" || p.id.startsWith("bread"),
  );
  const pins = items.filter(
    (p) =>
      p.number ||
      p.personal ||
      p.id === dest?.id ||
      p.type !== "person" ||
      tab === "Lidé" ||
      p.id.startsWith("bread"),
  );
  const tagline = me ? districtAt(a.zone, me) : a.mission;
  return (
    <section className="odAtlas">
      <div className="odChart">
        <svg
          ref={canvas}
          aria-label="Mapa města"
          viewBox={[x - width / scale / 2, y - height / scale / 2, width / scale, height / scale].join(" ")}
          onPointerDown={(e) => {
            drag.current = { id: e.pointerId, x, y, left: e.clientX, top: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d?.id === e.pointerId)
              center(d.x + (d.left - e.clientX) / scale, d.y + (d.top - e.clientY) / scale, z);
          }}
          onLostPointerCapture={() => (drag.current = null)}
          onWheel={(e) => center(x, y, z * (e.deltaY < 0 ? 1.2 : 0.83))}
        >
          <CityMap
            zone={a.zone}
            ch={a.ch}
            links={a.links}
            resistance={a.resistance}
            small
            news={a.news}
            ally={a.ally}
            bread={a.bread}
          />
          {path.length > 1 && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline
                points={path.map((p) => p.x + "," + p.y).join(" ")}
                stroke="#0c2539"
                strokeWidth={7 / scale}
              />
              <polyline
                points={path.map((p) => p.x + "," + p.y).join(" ")}
                stroke={colors[dest.type]}
                strokeWidth={3 / scale}
                strokeDasharray={8 / scale + " " + 6 / scale}
              />
            </g>
          )}
          {pins.map((p) => {
            const active = dest === p;
            const same = p.number
              ? pins.filter((q) => q.number && Math.hypot(q.x - p.x, q.y - p.y) * scale < 20)
              : [];
            const offset = same.length > 1 ? (same.indexOf(p) - (same.length - 1) / 2) * 17 : 0;
            return (
              <g
                key={p.id}
                transform={`translate(${p.x} ${p.y}) scale(${1 / scale}) translate(${offset} ${p.number ? -19 : 0})`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => focus(p)}
                style={{ cursor: "pointer" }}
              >
                <title>{p.name}</title>
                {active && <circle r="17" stroke={colors[p.type]} fill="#0c203866" strokeWidth="2" />}
                <circle r={p.number ? 10 : 11} stroke="#0a1a2a" strokeWidth="2" fill={colors[p.type]} />
                <text textAnchor="middle" fill="#081c2e" y="4" fontSize="12" fontWeight="bold">
                  {p.number ?? (p.type === "help" ? "!" : p.type === "goal" ? "◆" : "…")}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="odZoom">
          <button aria-label="Přiblížit" onClick={() => center(x, y, z * 1.5)}>
            +
          </button>
          <button aria-label="Oddálit" onClick={() => center(x, y, z / 1.5)}>
            −
          </button>
          <button onClick={() => set(overview)}>Celek</button>
          {me && <button onClick={() => center(me.x, me.y, Math.max(2, 0.52 / fit))}>Moje poloha</button>}
        </div>
      </div>
      <div className="odCompass">
        <div className="odWaypoint">
          <small>
            {cityNames[a.deck]} · {tagline}
          </small>
          {a.links && (
            <div className="odNetwork">
              <small>{a.feeds ? "Napájení po hlasování" : "Místní opravy"}</small>
              <div>
                {["Nemocnice", "Vysílač", "Tramvaje"].map((name, i) => (
                  <span key={name} data-link={a.links[i]}>
                    {a.links[i] === "1" ? "✓" : a.links[i] === "-" ? "·" : a.feeds ? "×" : "○"} {name}
                  </span>
                ))}
              </div>
              {a.links.includes("-") && <small>· Řeší místní tým</small>}
            </div>
          )}
          {dest && (
            <>
              <strong style={{ color: colors[dest.type] }}>{dest.name}</strong>
              {dest.id.startsWith("bread") && <p>{a.bakery.text}</p>}
              {moving &&
                dest.type !== "self" &&
                (near ? (
                  <p>Jsi na místě. Zavři mapu a pokračuj v ulici.</p>
                ) : path.length > 1 ? (
                  <button onClick={() => go(dest)}>Dojít · {dest.name}</button>
                ) : (
                  <p>Tudy se teď nedá projít.</p>
                ))}
            </>
          )}
        </div>
        <nav>
          {["Cíle", "Lidé", "Tým"].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </nav>
        <div className="odPlaces" key={tab}>
          {visible.map((p) => (
            <button key={p.id} aria-pressed={dest === p} onClick={() => focus(p)}>
              <b style={{ color: colors[p.type] }}>
                {p.number ?? (p.type === "help" ? "!" : p.type === "goal" ? "◆" : "…")}
              </b>
              <span>{p.name}</span>
              <em>{p.tag}</em>
            </button>
          ))}
          {tab === "Tým" &&
            s.players.map(
              (p, i) =>
                p.deck !== a.deck && (
                  <p key={i}>
                    {i + 1} · {p.name} · {cityNames[p.deck]}
                  </p>
                ),
            )}
          {tab === "Cíle" && a.bakery?.step === 3 && <p>{a.bakery.text}</p>}
          {!visible.length && (
            <p>{tab === "Lidé" ? "Tady teď nikdo nečeká." : "V této části mapy není další cíl."}</p>
          )}
        </div>
      </div>
    </section>
  );
}
