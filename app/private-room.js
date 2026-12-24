import { Portrait } from "./celebration";
import { useState } from "react";
export default function PrivateRoom({ send, back, initial, recover }) {
  const [code, C] = useState(initial),
    [invite, I] = useState(""),
    [profiles, P] = useState(null),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [host, H] = useState(
      () => !initial && new URLSearchParams(location.search).has("host"),
    );
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    B(true);
    E("");
    try {
      if (host) {
        const file = data.get("pack");
        if (!file?.size || file.size > 120000)
          throw Error("Vyber původní dokument do 120 kB.");
        await send("create", {
          story: true,
          edition: await file.text(),
          categories: data.get("categories"),
          dedication: data.get("dedication"),
          eligible: data.has("eligible"),
        });
      } else {
        const result = await fetch("/api", {
          method: "POST",
          body: JSON.stringify({ action: "profiles", code, invite }),
          signal: AbortSignal.timeout(9000),
        });
        const value = await result.json();
        if (value.error) throw Error(value.error);
        P(value.profiles);
      }
    } catch (err) {
      E(
        err.name === "Error"
          ? err.message
          : "Spojení se nezdařilo. Zkus to znovu.",
      );
    } finally {
      B(false);
    }
  }
  return (
    <form className="privateRoom" onSubmit={submit}>
      <small>HARMONY LIVE　 /　 4–6 HRÁČŮ</small>
      <h2>
        {profiles
          ? "Vyber svůj profil"
          : host
            ? "Založit místnost"
            : "Soukromá hra"}
      </h2>
      {profiles ? (
        <>
          <button type="submit" disabled={busy}>
            {busy ? "Čekej…" : "Obnovit obsazenost"}
          </button>
          {profiles.filter((a) => a.taken).length >= 6 && (
            <p role="status">
              Místnost je plná. Hostitel může uvolnit místa odpojených hráčů.
            </p>
          )}
          {profiles.map((a) => (
            <button
              type="button"
              className="outline"
              key={a.id}
              disabled={
                busy || a.taken || profiles.filter((p) => p.taken).length >= 6
              }
              onClick={async () => {
                B(true);
                try {
                  await send("join", { code, invite, familyProfileId: a.id });
                } finally {
                  B(false);
                }
              }}
            >
              <Portrait profile={a} />
              <b style={{ color: a.color }}>
                {a.badge} {a.name}
              </b>{" "}
              · {a.taken ? "Obsazeno" : a.title}
              {!a.eligible && " · mimo soutěž"}
            </button>
          ))}
        </>
      ) : host ? (
        <>
          <label>
            Dokument D10 v1
            <input
              type="file"
              name="pack"
              required
              accept=".md,text/markdown"
            />
          </label>
          <label>
            Kategorie dárku · nepovinné
            <textarea
              name="categories"
              rows={3}
              maxLength={400}
              placeholder="Každá na vlastní řádek, nejvýš 8. Bez seznamu vítěz vybírá osobně."
            />
          </label>
          <label>
            Vlastní věnování do finále · nepovinné
            <textarea
              name="dedication"
              rows={3}
              maxLength={400}
              placeholder="Prázdné pole zachová původní věnování z dokumentu. Vlastní text podepiš. Uvidí ho všichni po vyhlášení vítěze."
            />
          </label>
          <p>
            Soubor odešleš na server hry. Do databáze místnosti se uloží vybrané
            texty a profily. Pozvánku sdílej jen s hráči.
          </p>
          <label>
            <input type="checkbox" name="eligible" /> Po dohodě se skupinou může
            i sedmý profil vyhrát dárek.
          </label>
          <button disabled={busy}>Vytvořit soukromou hru</button>
        </>
      ) : (
        <>
          <label>
            Kód místnosti
            <input
              required
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => C(e.target.value.trim())}
            />
          </label>
          <label>
            Pozvánka od hostitele
            <input
              required
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              value={invite}
              onChange={(e) => I(e.target.value.toLowerCase().trim())}
            />
          </label>
          <button disabled={busy}>Zobrazit profily</button>
          <button
            type="button"
            className="outline"
            onClick={() => {
              H(true);
              E("");
            }}
          >
            Jsem hostitel
          </button>
          <button
            type="button"
            className="outline"
            disabled={busy}
            onClick={recover}
          >
            Vrátit se osobním kódem
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button
        type="button"
        className="back"
        disabled={busy}
        onClick={() => {
          E("");
          if (profiles) P(null);
          else if (host) H(false);
          else back();
        }}
      >
        ← Zpět
      </button>
    </form>
  );
}
