import Prologue from "./prologue";
import { TicketPrinter, Spotlight } from "./passes";
import { Portrait } from "./celebration";
import PrivateRoom from "./private-room";
import { hasSpeech, readScene } from "./recordings";
import { narration } from "./lines";
import { cueFor, playCue } from "./cues";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Avatar } from "./studio";
import { colors } from "./game";

export function SymbolMark() {
  return (
    <svg
      viewBox="0 0 64 64"
      width="38"
      height="38"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      <path d="M56 19A27 27 0 1 0 59 32" />
      <path stroke="white" d="M34 14A18 18 0 1 1 24 16" />
      <path d="M32 6V58M26 32L32 21L38 32L32 43Z" />
    </svg>
  );
}
function Settings({ close }) {
  const [reduced, setReduced] = useState(
    document.documentElement.dataset.motion === "off",
  );
  const [sound, setSound] = useState(localStorage.effects ?? 40);
  const [buzz, setBuzz] = useState(localStorage.buzz === "yes");
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <small>METROPOLIS / SYSTÉM</small>
      <h2>Nastavení</h2>
      {hasSpeech && (
        <label>
          Hlasitost dialogů
          <input
            type="range"
            min="0"
            max="100"
            defaultValue={localStorage.voices ?? 75}
            onChange={(e) => {
              localStorage.voices = e.target.value;
              document.dispatchEvent(new Event("voicelevel"));
            }}
          />
        </label>
      )}
      <label>
        Hlasitost efektů · {sound} %
        <input
          type="range"
          min="0"
          max="100"
          value={sound}
          onChange={(e) => {
            localStorage.effects = e.target.value;
            setSound(e.target.value);
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={reduced}
          onChange={(e) => {
            setReduced(e.target.checked);
            document.documentElement.dataset.motion = localStorage.motion = e
              .target.checked
              ? "off"
              : "on";
          }}
        />{" "}
        Omezit animace
      </label>
      {"vibrate" in navigator && (
        <label>
          <input
            type="checkbox"
            checked={buzz}
            onChange={(e) => {
              setBuzz(e.target.checked);
              localStorage.buzz = e.target.checked ? "yes" : "no";
            }}
          />{" "}
          Vibrace při výběru
        </label>
      )}
      {document.fullscreenEnabled && (
        <button
          type="button"
          className="outline"
          onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen();
              else await document.documentElement.requestFullscreen();
            } catch {
              setMessage("Celá obrazovka není dostupná.");
            }
          }}
        >
          Přepnout celou obrazovku
        </button>
      )}
      {message && <p>{message}</p>}
      <button>Hotovo</button>
    </form>
  );
}
export function Feedback({ s }) {
  const story = s?.story;
  useEffect(() => {
    if (!hasSpeech || !story || s.paused || story.results) return;
    const intro = narration(story);
    if (intro) return readScene([["Vypravěč", intro]]);
  }, [story?.scene, !!story?.epilogue, !!story?.results, s?.paused, s?.me]);
  const previous = useRef(null);
  const audio = useRef(null);
  useEffect(() => {
    const cue = cueFor(previous.current, s);
    previous.current = s;
    if (cue && audio.current && !document.hidden)
      playCue(audio.current, cue, Number(localStorage.effects ?? 40));
  }, [s]);
  useEffect(() => {
    document.documentElement.dataset.motion = localStorage.motion || "on";
    function feedback(e) {
      const button = e.target.closest("button");
      if (!button && !e.target.closest(".festival .map")) return;
      if (button && localStorage.buzz === "yes") navigator.vibrate?.(15);
      const level = Number(localStorage.effects ?? 40);
      if (!level || !window.AudioContext || document.hidden) return;
      const ctx = (audio.current ??= new AudioContext());
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      if (button && !button.matches(".interact,.commit"))
        playCue(ctx, "click", level);
    }
    document.addEventListener("click", feedback);
    return () => {
      document.removeEventListener("click", feedback);
      audio.current?.close();
      audio.current = null;
    };
  }, []);
  return null;
}
function RecoveryKey({ s }) {
  const [copied, set] = useState(false);
  const key = s.code + "-" + s.recovery.match(/.{6}/g).join("-");
  return (
    <details className="returnKey" onToggle={() => set(false)}>
      <summary>Uložit osobní kód pro návrat</summary>
      <p>
        Jen pro tebe. Kód převede{" "}
        {s.admin ? "ovládání místnosti" : "tvůj profil"} na jiné zařízení.
        Nesdílej ho ani ho neukazuj na TV.
      </p>
      <code>{key}</code>
      <button
        className="exit"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(key);
            set(true);
          } catch {
            const sel = window.getSelection();
            sel.selectAllChildren(document.querySelector(".returnKey code"));
          }
        }}
      >
        {copied ? "Zkopírováno" : "Kopírovat osobní kód"}
      </button>
    </details>
  );
}
export function Entrance({ demo, send, prologue }) {
  useEffect(() => {
    if (!demo || prologue) {
      const texture = new Image();
      texture.src = "/district.webp";
      texture.decode().catch(() => {});
    }
  }, [demo, prologue]);
  const [ready, setReady] = useState(false);
  const [hasSave, setSave] = useState(false);
  const [screen, show] = useState("home");
  const [code, C] = useState(""),
    [name, N] = useState("");
  useEffect(() => {
    setReady(true);
    if (prologue)
      try {
        setSave(!!localStorage.getItem("festivalDemo:local"));
      } catch {}
    const q = new URLSearchParams(location.search).get("room");
    if (!demo && !q && new URLSearchParams(location.search).has("host"))
      show("host");
    if (q && !demo) {
      C(q);
      show(
        new URLSearchParams(location.search).has("private")
          ? "private"
          : "join",
      );
    }
  }, [demo]);
  if (screen === "film")
    return (
      <Prologue host finish={() => send("demo")} back={() => show("home")} />
    );
  return (
    <section className="entrance">
      <article>
        <small>
          <i /> METROPOLIS　 /　 01
        </small>
        <h1>
          THE WORLD
          <br />
          BEYOND THE <em>LIE</em>
        </h1>
        <p>Všechno je tak, jak má být.</p>
      </article>
      {screen === "settings" ? (
        <Settings close={() => show("home")} />
      ) : screen === "recover" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const raw = new FormData(e.currentTarget)
              .get("key")
              .replace(/[\s-]/g, "")
              .toLowerCase();
            send("recover", { code: raw.slice(0, 6), key: raw.slice(6) });
          }}
        >
          <small>OBNOVA SPOJENÍ</small>
          <h2>Zpátky do hry</h2>
          <label>
            Osobní kód z čekárny
            <input
              name="key"
              required
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Vlož celý osobní kód"
            />
          </label>
          <p>Obnovíš svou roli i postup. Původní kartu tím odpojíš.</p>
          <button>Obnovit připojení</button>
          <button type="button" className="back" onClick={() => show("home")}>
            ← Hlavní menu
          </button>
        </form>
      ) : screen === "private" || screen === "host" ? (
        <PrivateRoom
          hosting={screen === "host"}
          recover={() => show("recover")}
          send={send}
          back={() => show("home")}
          initial={code}
        />
      ) : screen === "join" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send("join", { code, name });
          }}
        >
          <small>HRÁČ / 01</small>
          <h2>Připojit se</h2>
          <label>
            Kód místnosti
            <input
              inputMode="numeric"
              required
              pattern="[0-9]{6}"
              maxLength="6"
              placeholder="000000"
              value={code}
              onChange={(e) => C(e.target.value)}
            />
          </label>
          <label>
            Jméno hráče
            <input
              required
              maxLength="16"
              placeholder="Tvoje přezdívka"
              value={name}
              onChange={(e) => N(e.target.value)}
            />
          </label>
          <button>Vstoupit do hry　→</button>
          <button
            type="button"
            className="outline"
            onClick={() => show("recover")}
          >
            Vrátit se osobním kódem
          </button>
          <button type="button" className="back" onClick={() => show("home")}>
            ← Hlavní menu
          </button>
        </form>
      ) : demo ? (
        <div className="menu">
          <h2>{prologue ? "Harmony Live · 19 scén" : "Zkouška pro jednoho"}</h2>
          <p>
            {prologue
              ? "Metropolis slaví výročí obnovy. V rodinném albu zůstala fotografie z poslední noci starého světa."
              : "Ovládej čtyři postavy i TV ve vlastní místnosti. Ostatní hlasy doplní hra."}
          </p>
          {prologue && (
            <small>Klepnutím na mapu dojdeš k cíli. Dalším spustíš úkol.</small>
          )}
          {ready && prologue && hasSave && (
            <button onClick={() => send("resumeSolo")}>
              Pokračovat v uložené hře
            </button>
          )}
          <button
            disabled={!ready}
            onClick={() => {
              if (
                !hasSave ||
                confirm("Spustit novou zkoušku a přepsat uloženou sólo hru?")
              )
                prologue ? show("film") : send("demo");
            }}
          >
            {ready ? "Spustit zkoušku" : "Načítám hru…"}
          </button>
          <a href="/">← Hlavní menu</a>
        </div>
      ) : (
        <div className="menu">
          <button onClick={() => show("host")}>
            ◈ Rodinná hra <small>VLASTNÍ TEXTY</small>
          </button>
          <button
            className="outline"
            onClick={() => send("create", { story: true })}
          >
            ▷ Odraz <small>HRÁT BEZ PROFILŮ</small>
          </button>
          <button className="outline" onClick={() => show("join")}>
            <span>→</span> Připojit se <small>I NÁVRAT</small>
          </button>
          <button className="outline" onClick={() => show("private")}>
            ◈ Soukromá hra <small>POZVÁNKA</small>
          </button>
          <button className="outline" onClick={() => show("settings")}>
            <span>⚙</span> Nastavení
          </button>
          <a href="/solo">Odraz · Zkouška pro jednoho →</a>
          <a href="/pribeh">Původní hra · Harmony Live →</a>
        </div>
      )}
    </section>
  );
}

export function Lobby({ s, send, error }) {
  const url =
    location.origin + "/?room=" + s.code + (s.family ? "&private=1" : "");
  const [copy, setCopy] = useState("");
  const [trip, setTrip] = useState("campaign");
  const [lights,setLights]=useState(true);
  const [album,setAlbum]=useState(true);
  const [contest,setContest]=useState(false);
  const full=trip==="campaign" || trip==="short";
  const me = s.players[s.me];
  const online = s.players.filter((p) => p.online).length;
  const offline = s.players.length - online;
  function start() {
    if (!offline || confirm("Zahájit hru i s offline hráči?")) send("cinema");
  }
  const originalStart=<button disabled={online < 4}
    onClick={s.family || s.party ? () => send("presentGift", { open: true }) : start}>
    {s.family || s.party ? "Představit dárek" : "Zahájit přenos"}
  </button>;
  if (s.cinemaMs != null)
    return (
      <Prologue
        elapsed={s.cinemaMs}
        host={s.admin}
        online={online}
        finish={() => send("start")}
        back={
          s.family || s.party
            ? () => send("presentGift", { open: false })
            : null
        }
        error={error}
      />
    );
  return (
    <div className="lobby">
      {s.giftIntro && (
        <GiftIntro
          error={error}
          s={s}
          send={send}
          start={start}
          online={online}
        />
      )}
      <div className="invite">
        <div>
          <small>{me ? "PŘIPOJENO / " + me.name : "KÓD MÍSTNOSTI"}</small>
          <h2>{s.code}</h2>
          {s.invite && (
            <details>
              <summary>Ukázat pozvánku</summary>
              <code>{s.invite}</code>
              <p>
                Pošli ji hráčům zvlášť. QR kód obsahuje jen číslo místnosti.
              </p>
            </details>
          )}
          {!me && <p>Naskenuj QR kód nebo zadej kód na {location.host}</p>}
          {s.admin && (
            <button
              className="exit"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  setCopy("Odkaz zkopírován");
                } catch {
                  setCopy(url);
                }
              }}
            >
              {copy || "Kopírovat odkaz"}
            </button>
          )}
        </div>
        {!me && <QRCodeSVG value={url} size={180} marginSize={4} />}
      </div>
      {s.noTabSave && s.recovery && (
        <p role="alert">
          Prohlížeč neuložil přihlášení. Před startem si zkopíruj osobní kód.
        </p>
      )}
      {s.recovery && <RecoveryKey s={s} />}
      {s.offerShore && (
        <div className="shoreInvite">
          <small>ODRAZ　/　METROPOLIS</small>
          <p>4–7 hráčů · Každý ovládá vlastní postavu. Bez časového limitu. Než začnete, uložte si osobní kódy pro návrat.</p>
          <label><input type="checkbox" checked={contest} onChange={e=>setContest(e.target.checked)}/> Soutěž o dárek</label>
          {contest && <p>Hrají {s.players.filter(p=>p.profile?.eligible!==false).map(p=>p.name).join(", ") || "zatím nikdo"}. Rozhodnou úkoly a kulturní terminály, při shodě los.</p>}
          <button disabled={online<4 || offline>0} onClick={()=>send("sail",{trip:"odraz",contest})}>Začít příběh · Odraz</button>
          {(online<4 || offline>0) && <p>Připojte alespoň čtyři hráče. Všichni přihlášení musí být online.</p>}
          {s.players.length<=6 && <details className="returnKey"><summary>Archiv · Druhý břeh</summary>
          <small>DRUHÝ BŘEH　/　RODINNÁ VÝPRAVA</small>
          <p>4–6 hráčů • 2,5D mapa bez časového limitu. Každý ovládá vlastní postavu na telefonu nebo klávesnicí. Na TV vidíte celou skupinu.</p>
          <label>Rozsah výpravy
            <select value={trip} onChange={e => setTrip(e.target.value)}>
              <option value="campaign">Celý příběh od přístavu</option>
              <option value="short">Celý příběh bez Pošty</option>
              <option value="album">Zkouška Alba · po Sněmovně</option>
              <option value="valley">Jen zahrady a doly</option>
              <option value="council">Zkouška Sněmovny · studna</option>
              <option value="councilDry">Zkouška Sněmovny · dovoz</option>
              <option value="both">Přístav a Pošta beze jmen</option>
              <option value="port">Jen přístav</option>
              <option value="post">Jen Pošta beze jmen</option>
            </select>
          </label>
          {trip.startsWith("council") && <p>Zkouška začne v síni. Iva je doma, oba doklady máte a zvon zůstal celý. {trip==="council" ? "Studna zajistí zálohu." : "Ostrovy nemají zálohu."}</p>}
          {trip==="album" && <p>Začnete v ateliéru. Iva je doma, studna funguje a Sněmovna rozdělila pravomoci.</p>}
          {full && <div className="alSettings">
            <label><input type="checkbox" checked={album} onChange={e=>setAlbum(e.target.checked)}/> Album · záhada fotografie</label>
            <label><input type="checkbox" checked={lights} onChange={e=>setLights(e.target.checked)}/> Světla na řece · společný návrat lodí</label>
            <label><input type="checkbox" checked={contest} onChange={e=>setContest(e.target.checked)}/> Soutěž o dárek</label>
            {contest && <p>Soutěží {s.players.filter(p=>p.profile?.eligible!==false).map(p=>p.name).join(", ") || "zatím nikdo"}. {s.prizeCount?"Počet kategorií dárku · "+s.prizeCount:"Výherce si dárek domluví s rodinou."}</p>}
          </div>}
          <small>Bez časomíry{!(full && contest) && " a soutěže"}</small>
          <p>Než začnete, uložte si osobní kódy pro návrat.</p>
          <button disabled={online < 4 || offline > 0} onClick={() => send("sail", { trip, walk:true, lights:full && lights, album:full && album, contest:full && contest })}>
            Vyplout na Druhý břeh
          </button>
          {(online < 4 || offline > 0) && <p>Potřebujete aspoň čtyři hráče. Všichni přihlášení musí být online.</p>}
          </details>}
        </div>
      )}
      {s.admin && (s.family || s.party) && (
        <details className="returnKey">
          <summary>Kontrola před startem Harmony Live</summary>
          <p>
            Připraveno {s.players.filter((a) => a.online && a.ready).length} z{" "}
            {online} připojených. O výhru hraje{" "}
            {s.players.filter((a) => a.profile?.eligible).length} z{" "}
            {s.players.length} přihlášených.
          </p>
          <p>
            {s.prizeCount
              ? "Počet kategorií dárku: " +
                s.prizeCount +
                ". Vybírá vítěz na vlastním zařízení."
              : "Vítěz si vybere dárek osobně po hře."}
          </p>
          <p>
            Každý si uloží svůj osobní kód včetně hostitele. Na společnou
            obrazovku patří jen karta TV. Před delší přestávkou dej pauzu.
          </p>
        </details>
      )}
      {s.admin && s.tickets && (
        <TicketPrinter
          key={s.tickets.map((t) => t.portrait).join("-")}
          privateRoom={s.family}
          tickets={s.tickets}
          code={s.code}
          url={url}
        />
      )}
      {(s.family || s.party) && <Spotlight players={s.players} me={s.me} />}
      <small>HRÁČI　{online} / 7　 ·　 MINIMUM 4</small>
      <div className="slots">
        {Array.from({ length: 7 }, (_, i) => {
          const a = s.players[i];
          return (
            <div
              key={i}
              style={{ "--tone": a ? colors[i] : "#8293aa" }}
              className={a?.online ? "present" : "vacant"}
            >
              {a?.profile ? (
                <Portrait profile={a.profile} />
              ) : (
                <svg viewBox="-25 -24 50 45">
                  {a ? (
                    <Avatar i={i} />
                  ) : (
                    <path
                      d="M-14 16Q-14 1 0 1T14 16ZM-8 -9a8 8 0 1 0 16 0a8 8 0 1 0 -16 0"
                      fill="#435572"
                    />
                  )}
                </svg>
              )}
              <strong>{a?.name || "Čekání"}</strong>
              {a?.profile && (
                <small style={{ color: a.profile.color }}>
                  {a.profile.badge} {a.profile.title}
                  {!a.profile.eligible && " · mimo soutěž"}
                </small>
              )}
              <small>
                {!a
                  ? "0" + (i + 1)
                  : !a.online
                    ? "× OFFLINE"
                    : a.ready
                      ? "✓ PŘIPRAVEN"
                      : "● ONLINE"}
              </small>
              {s.admin && a?.seat && !a.online && (
                <button
                  className="outline releaseSeat"
                  onClick={() => {
                    if (
                      confirm(
                        "Uvolnit místo pro dalšího hráče? " +
                          a.name +
                          " se pak musí přihlásit znovu.",
                      )
                    )
                      send("releaseSeat", { seat: a.seat });
                  }}
                >
                  Uvolnit místo
                </button>
              )}
            </div>
          );
        })}
      </div>
      {s.admin ? (
        <>
          {offline > 0 && (
            <p role="status">
              Offline hráči zůstanou ve hře a dostanou úkoly. Pokud se nevrátí,
              uvolni jejich místa.
            </p>
          )}
          {s.offerShore?<details className="returnKey legacyStart">
            <summary>Harmony Live · starší hra s časovači</summary>
            <p>Tady spustíš původní hru. Příběh Odraz spustíš nahoře.</p>
            {s.players.length<=6 ? originalStart : "Tato verze podporuje nejvýše šest hráčů."}
          </details>:originalStart}
          <a target="_blank" rel="noopener noreferrer" href={url}>
            Hrát v nové kartě ↗
          </a>
          {s.tvKey && (
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={"/tv#" + s.code + "-" + s.tvKey}
            >
              Otevřít TV bez ovládání ↗
            </a>
          )}
        </>
      ) : me ? (
        <button onClick={() => send("ready")}>
          {me.ready ? "✓ Připraven · zrušit" : "Jsem připraven"}
        </button>
      ) : (
        <p>Čekáme na zahájení přenosu</p>
      )}
    </div>
  );
}

function GiftIntro({ s, send, start, online, error }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const me = s.players[s.me];
  const back = () => send("presentGift", { open: false });
  return (
    <dialog
      className="giftIntro"
      ref={ref}
      aria-labelledby="giftTitle"
      onCancel={(e) => {
        if (s.admin) {
          e.preventDefault();
          back();
        }
      }}
    >
      <small>HARMONY LIVE　 /　 RODINNÁ PREMIÉRA</small>
      <svg viewBox="0 0 120 86" width="120" aria-hidden="true">
        <path d="M22 40H98V81H22Z" fill="#227472" />
        <path d="M17 28H103V44H17Z" fill="#43b9ab" />
        <path d="M53 28H67V81H53Z" fill="#ffdc97" />
        <path
          d="M60 28C11 24 39 -18 60 28C81 -18 109 24 60 28Z"
          fill="none"
          stroke="#ffdc97"
          strokeWidth="5"
        />
        <path
          d="M12 9V21M6 15H18M107 48V62M100 55H114"
          stroke="#ffdc97"
          strokeWidth="2"
        />
      </svg>
      {error && <p role="alert">{error}</p>}
      <h2 id="giftTitle">Mám pro vás dárek.</h2>
      <p>
        Letos vám dávám jeden společný večer. Hrdinové téhle hry jsme my.
        Schválně, kdo první pozná svou hlášku?
      </p>
      <div className="giftRules">
        <strong>A ještě o něco hrajeme…</strong>
        <p>
          Vítěz bodové soutěže si vybere{" "}
          {s.giftIntro.categories
            ? "ve finále kategorii skutečného dárku."
            : "po hře skutečný dárek osobně."}
        </p>
        <div>
          <span>Až 60 za úkoly</span>
          <span>Až 20 za tým</span>
          <span>Až 20 za cíle role</span>
        </div>
        <p>O osudu Metropolis rozhodnete společně. Tahle volba se neboduje.</p>
        {me?.profile?.eligible === false && (
          <strong>Hraješ celý příběh mimo soutěž o dárek.</strong>
        )}
      </div>
      {s.admin ? (
        <>
          <button disabled={online < 4} onClick={start}>
            {online < 4 ? "Čekáme na 4 hráče" : "Zahájit přenos"}
          </button>
          <button className="outline" onClick={back}>
            Zpět do čekárny
          </button>
        </>
      ) : me ? (
        <button className="outline" onClick={() => ref.current.close()}>
          Rozumím, počkám na start
        </button>
      ) : (
        <p role="status">Hru spustí hostitel.</p>
      )}
    </dialog>
  );
}
