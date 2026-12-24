// D10 v1 is read as data only. Keep the original file outside the repository.
import { randomBytes, randomInt } from "node:crypto";
const voices = [
  "",
  "Reklamní hlas|Moderátor|HARMONY",
  "Vale|Moderátor",
  "Mira",
  "HARMONY|The Fool",
  "Rowan",
  "Vale|Rowan|Free Ports|Neznámý kontakt|The Fool",
  "Vale|HARMONY|The Fool",
  "Rowan",
  "Vale|HARMONY",
  "HARMONY|The Fool",
  "Vale|HARMONY|The Fool",
  "Lina Sen|Rowan",
  "HARMONY|The Fool",
  "HARMONY|Rowan|HARMONY|Vale|HARMONY",
  "Archiv|HARMONY|The Fool|Eiren",
  "Eiren",
  "Companion|Eiren",
  "Eiren",
];
function fail() {
  throw Error(
    "Soubor neodpovídá formátu D10 Family Edition v1. Použij původní soubor .md.",
  );
}
export function importEdition(text, eligible = false) {
  if (typeof text !== "string" || text.length > 90000) fail();
  const rows = ["", ...text.replace(/\r/g, "").split("\n")];
  const quotes = (n) =>
    Array.from((rows[n] || "").matchAll(/„([^“]+)“/g), (m) => m[1]);
  if (!rows[2]?.startsWith("## D10")) fail();
  const profiles = rows.slice(24, 31).map((s, i) => {
    const m = s.match(/^-[ ]`([a-z]+)` \/ (.+?)\. Titul „([^“]+)“/);
    if (!m) fail();
    const name = m[2].split(" / ").at(-1);
    if (!name || name.length > 16) fail();
    return {
      id: m[1],
      name,
      title: m[3],
      badge: ["◎", "★", "⬡", "♫", "⚿", "◉", "✦"][i],
      color: [
        "#6deaff",
        "#ffd36a",
        "#cfa5ff",
        "#ffa563",
        "#8bebb1",
        "#8ebdff",
        "#ff8d8d",
      ][i],
      eligible: i !== 6 || eligible === true,
    };
  });
  if (
    new Set(profiles.map((v) => v.id)).size !== 7 ||
    new Set(profiles.map((v) => v.name)).size !== 7
  )
    fail();
  const scenes = rows.filter((s) => /^#### S\d\d /.test(s));
  if (scenes.length !== 19) fail();
  const script = [
    null,
    ...scenes.map((s, i) => {
      const n = rows.indexOf(s),
        lines = quotes(n + 1);
      if (
        !s.startsWith("#### S" + String(i + 1).padStart(2, "0") + " ") ||
        lines.length !==
          [5, 5, 7, 4, 1, 5, 3, 1, 2, 2, 4, 3, 2, 5, 4, 9, 2, 5, 7][i]
      )
        fail();
      return { title: s.split("|").at(-1).trim(), lines };
    }),
  ];
  const parse = (n) => {
    const match = rows[n]?.match(/„([^“]+)“\s*(.*)\. Správně/);
    if (!match) fail();
    const [prompt, ...tail] = match.slice(1);
    const parts = tail[0].split(" / ");
    if (parts.length !== 4 || parts.some((x) => !x.trim())) fail();
    return [prompt, parts];
  };
  const quiz = Array.from({ length: 6 }, (_, i) => {
    const [prompt, options] = parse(133 + i);
    const answer = options[0];
    for (let k = 3; k > 0; k--) {
      const j = randomInt(k + 1);
      [options[k], options[j]] = [options[j], options[k]];
    }
    return [prompt, options, answer];
  });
  const q5 = [142, 143, 144].map(parse);
  q5[0][1][3] = "Známe autora zásahu";
  q5.push([
    quotes(145)[0],
    [
      "Příkaz → změna → načtení",
      "Změna → příkaz → načtení",
      "Načtení → příkaz → změna",
      "Příkaz → načtení → změna",
    ],
  ]);
  const q8 = [152, 153, 154].map((n) => {
    const [body, parts] = parse(n),
      [ask, first] = parts[0].split("? ");
    parts[0] = first;
    return [body + " " + ask + "?", parts];
  });
  q8[2][1][2] = "Autorem je správce archivu";
  const ads = [224, 225, 226, 228, 229, 230].map((n) => quotes(n)[0]);
  if (!ads.every(Boolean) || !quotes(145)[0] || !quotes(36)[0]) fail();
  const goals = Array.from({ length: 6 }, (_, i) => quotes(213 + i)[0]);
  if (
    !goals.every(Boolean) ||
    script[19].lines.length !== 7 ||
    script[3].lines.length < 7 ||
    q8.some(([, opts]) => !opts[0])
  )
    fail();
  return {
    invite: randomBytes(6).toString("hex"),
    profiles,
    goals,
    script,
    quiz,
    q5,
    q8,
    pet: quotes(36)[0],
    ads,
    q7: [
      "LOCAL přijímá příkaz od ADMIN. ADMIN jej převzal od HARMONY. Tu autorizovala AUTHORITY-0. Seřaď od nejvyšší autority k vykonavateli.",
      ["AUTHORITY-0", "HARMONY", "ADMIN", "LOCAL"],
      true,
    ],
    jobs: {
      11: [
        null,
        [
          "Sestav vysílání. Neověřená zpráva nesmí do éteru. Příjemce potvrdí až doručenou zprávu.",
          ["Ověřit zprávu", "Odvysílat", "Potvrdit přijetí"],
          true,
        ],
        [
          "Příkaz musí mít podpis P a kontrolu K. Který zastavíš?",
          ["C · P", "A · P + K", "B · P + K", "D · P + K"],
        ],
      ],
      13: [
        [
          "Co můžeš odvysílat jako ověřený důkaz?",
          [
            "A · dva nezávislé zdroje",
            "B · anonymní tvrzení",
            "C · placená reklama",
          ],
        ],
      ],
      17: [
        null,
        null,
        [
          "Seřaď kroky. Přenášet smíš jen ověřená data. Veřejnost čeká na potvrzení přenosu.",
          ["Ověření", "Nezávislý přenos", "Veřejné potvrzení"],
          true,
        ],
      ],
    },
  };
}
export function editionView(pack, n, p, i, role, closing) {
  const sc = pack.script[n],
    q = sc.lines;
  if (n === 19) return { title: sc.title, final: q };
  if (closing) return { title: sc.title, last: q[4], ending: q.slice(1, 4) };
  const lines = voices[n].split("|").map((speaker, k) => [speaker, q[k]]);
  if (n === 3) lines[0][1] = q[6];
  if (n === 15) {
    if (p)
      lines[0][1] = q[0]
        .replace(/\[[^\]]+\]/, () => p.name)
        .replace(/\[[^\]]+\]/, role);
    else lines.shift();
  }
  if (n === 16) lines.push(["Eiren", q[5]], ["The Fool", q[6]]);
  if (n === 1)
    lines.push(["HARMONY", pack.ads[Math.max(0, i) % pack.ads.length]]);
  return { title: sc.title, lines, pet: n <= 3 ? pack.pet : undefined };
}

export function decorateRoom(r, v) {
  const pack = r.family;
  v.family = true;
  if (v.admin && v.phase === "lobby") v.invite = pack.invite;
  v.players.forEach((a, i) => {
    const { badge, color, title, eligible } = pack.profiles.find(
      (x) => x.id === r.players[i].familyProfileId,
    );
    a.profile = { badge, color, title, eligible };
  });
  const f = v.story;
  if (!f) return;
  const ed = editionView(
    pack,
    f.scene,
    r.players[v.me],
    v.me,
    f.role,
    !!f.epilogue,
  );
  f.editionTitle = ed.title;
  f.pet = ed.pet;
  if (ed.lines) {
    f.editionLines = ed.lines;
    f.dialogue = ed.lines[0];
  }
  if (f.goal) f.goal = pack.goals[v.me] + " · " + f.goal;
  if (f.memory) f.memory = pack.script[3].lines[v.me];
  if (f.epilogue) {
    f.finalThought = ed.last;
    if (!f.epilogue.temporary)
      f.epilogue.ending = ed.ending[f.epilogue.index] + " " + f.epilogue.ending;
  }
  if (ed.final && f.results?.winner != null)
    f.gift = ed.final.map((t) =>
      t
        .replace("[N]", String(v.players.length))
        .replace("[Jméno]", () => v.players[f.results.winner].name),
    );
}
