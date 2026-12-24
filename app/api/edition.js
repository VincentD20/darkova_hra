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
export function importEdition(text, eligible = false, categories = "") {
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
      portrait: i,
      id: m[1],
      name,
      title: m[3],
      bio: quotes(24 + i)[1],
      slogan: quotes(24 + i)[2],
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
    if (new Set(parts).size !== 4) fail();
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
    ...extras(rows, quotes, categories),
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
  if (n === 3) {
    lines[0] = p?.metMira
      ? ["Mira", q[6]]
      : [
          "Vypravěč",
          "V davu zahlédneš modrý odznak 417. Žena s papírovým ptákem v ruce se snaží upoutat tvou pozornost.",
        ];
  }
  if (n === 15) {
    if (p)
      lines[0][1] = q[0]
        .replace(/\[[^\]]+\]/, () => p.name)
        .replace(/\[[^\]]+\]/, role);
    else lines.shift();
  }
  if (n === 16) lines.push(["The Fool", q[6]]);
  if (n === 1)
    lines.push([
      "HARMONY",
      pack.profiles.find((a) => a.id === p?.familyProfileId)?.slogan ??
        pack.ads[Math.max(0, i) % pack.ads.length],
    ]);
  return { title: sc.title, lines, pet: n <= 3 ? pack.pet : undefined };
}

export function decorateRoom(r, v) {
  const pack = r.family;
  v.family = true;
  if (v.phase === "lobby" && r.presentingGift) {
    v.giftIntro = { categories: pack.gifts?.length ?? 0 };
  }
  if (v.admin && v.phase === "lobby") {
    v.invite = pack.invite;
    v.tickets = pack.profiles.map(
      ({ name, title, badge, color, portrait, bio }) => ({
        name,
        title,
        badge,
        color,
        portrait,
        bio,
      }),
    );
    v.prizeCount = pack.gifts?.length ?? 0;
  }
  v.players.forEach((a, i) => {
    const { badge, color, title, eligible, portrait, bio, slogan } =
      pack.profiles.find((x) => x.id === r.players[i].familyProfileId);
    a.profile = { badge, color, title, eligible, portrait };
    if (v.phase === "lobby") Object.assign(a.profile, { bio, slogan });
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
  if (v.me >= 0 && [1, 2, 5, 6, 7].includes(f.scene))
    f.personalChallenge = pack.secretTasks?.[v.me];
  f.pet = ed.pet;
  if (f.scene === 16) {
    const q = pack.script[16].lines;
    f.interview = [
      [q[1], ["Eiren", q[5]]],
      [
        q[2],
        [
          "Eiren",
          "Když vás něco bolí, nemůžu to vyškrtnout z protokolu a čekat, že vás to bolet přestane. To jsem pochopil příliš pozdě.",
        ],
      ],
      [q[3], ["Eiren", q[7]]],
      [
        q[4],
        [
          "The Fool",
          "Nejdřív se mě ptali, co chci. Když jsem jim odpověděl, že chci odejít, začali hledat chybu.",
        ],
      ],
    ];
  }
  if (ed.lines) {
    // Retain the consequences of private choices when replacing the shared script.
    if (
      f.dialogue &&
      ([4, 6, 9, 10].includes(f.scene) ||
        (v.me >= 0 && [11, 13, 16].includes(f.scene)))
    )
      ed.lines.unshift(f.dialogue);
    if (f.scene === 15 && v.me < 0 && v.players.length < 6)
      ed.lines.unshift([
        "Archiv",
        "Aktivní záznamy v komplexu: " +
          v.players.length +
          " ze šesti. Ostatní linie jsou mimo dosah.",
      ]);
    if (f.scene === 18)
      ed.lines.push([
        "The Fool",
        "Jako malí jsme s kamarádkou nakreslili na tabuli dvě různá řešení. Než jsme zavolali učitelku, systém jedno smazal. Dodnes nevím, čí bylo.",
      ]);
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
  if (ed.final && f.results?.winner != null) {
    f.gift = ed.final.map((t) =>
      t
        .replace("[N]", String(v.players.length))
        .replace("[Jméno]", () => v.players[f.results.winner].name),
    );
    if (pack.dedication) f.gift[5] = pack.dedication;
    const state = r.festival;
    if (state.modules?.some((ok, i) => !ok && state.backup !== i))
      f.gift[3] =
        "Některé služby zatím běží ručně. Díky vám ale město ví, kdo o nich bude rozhodovat.";
  }
}

export function remix(pack) {
  shuffle(pack.quiz);
  for (const [, options] of pack.quiz) shuffle(options);
  if (pack.cards) shuffle(pack.cards);
  if (pack.sayings) shuffle(pack.sayings);
  if (pack.secretTasks) shuffle(pack.secretTasks);
}

export function shuffle(items) {
  for (let k = items.length - 1; k > 0; k--) {
    const j = randomInt(k + 1);
    [items[k], items[j]] = [items[j], items[k]];
  }
  return items;
}

function extras(rows, quotes, categories) {
  if (typeof categories !== "string" || categories.length > 400) fail();
  const gifts = [
    ...new Set(
      categories
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ];
  if (gifts.length > 8 || gifts.some((x) => x.length > 48))
    throw Error("Zadej nejvýš 8 kategorií po 48 znacích.");
  const cards = rows.slice(172, 194).map((row) => {
    const [prompt, correct, others] = row.slice(2).split(" | ");
    if (!correct || !others) fail();
    return {
      prompt,
      correct,
      options: shuffle([correct, ...others.split("; ")]),
    };
  });
  function topics(n) {
    const choices = rows[n]?.match(/\(([^()]+)\)/)?.[1].split(", ");
    if (!choices?.length) fail();
    return shuffle(choices);
  }
  const halves = quotes(196);
  const sayings =
    halves.length >= 10
      ? shuffle(
          Array.from({ length: 5 }, (_, i) => ({
            prompt: halves[2 * i],
            correct: halves[2 * i + 1],
          })),
        )
      : [];
  const tasks = rows[219]?.split(": ")[1]?.split(". Nezakládat")[0].split("; ");
  const secretTasks =
    tasks?.length === 6 && tasks.every(Boolean) ? shuffle(tasks) : [];
  const live = [
    {
      prompt:
        "Začněte slovem „" +
        quotes(202)[0] +
        "“. Další slovo vždy začíná posledním písmenem předchozího. Kolik jich dáte za 30 sekund?",
    },
    {
      prompt:
        "Vymyslete během 15 sekund reklamu na svůj výrobek. Kdo chce, může ji předvést ostatním.",
      products: topics(199),
    },
    {
      prompt:
        "Zkuste si navzájem říct, čím vám někdo ze skupiny doma pomáhá. Stačí jedna věta.",
    },
    {
      prompt:
        "Jeden dobrovolník beze slov předvede hledání ovladače. Ostatní mají půl minuty na hádání.",
      mime: topics(200),
    },
  ];
  return {
    gifts,
    cards: shuffle(cards),
    sayings,
    secretTasks,
    live,
    petLines: quotes(230),
    petName: rows[36].split("**")[1],
    posters: [224, 225, 226, 227, 228, 229, 231, 232].map((i) => quotes(i)[0]),
  };
}

// Only send the current activity. Personal choices never enter the TV snapshot.
export function familyActions(r, v, b) {
  const pack = r.family ?? r.party,
    f = r.festival,
    s = v.story;
  if (!s || !f) return;
  if (s.scene === 19 && s.results?.winner != null) {
    const gifts = pack.gifts ?? [];
    if (b.action === "claim") {
      if (
        b.scene !== 19 ||
        v.me !== f.winner ||
        f.claim != null ||
        !Number.isInteger(b.index) ||
        !gifts[b.index]
      )
        throw Error("Tuto volbu už nelze potvrdit.");
      f.claim = b.index;
    }
    s.reward = {
      selected: gifts[f.claim],
      count: gifts.length,
      options: v.me === f.winner && f.claim == null ? gifts : undefined,
    };
  }
  if (!pack.cards) return;
  if (s.pet)
    s.home = {
      name: pack.petName,
      lines: pack.petLines,
      posters: pack.posters,
    };
  if (!v.paused) {
    delete f.breakCard;
    return;
  }
  if (s.epilogue || [4, 9, 14, 18, 19].includes(s.scene)) return;
  s.canPlayExtra = true;
  s.canSay = !!pack.sayings?.length;
  if (
    b.scene === s.scene &&
    v.admin &&
    b.action === "extra" &&
    ["live", "cards", "sayings"].includes(b.kind) &&
    pack[b.kind]?.length
  ) {
    const n = f[b.kind] ?? 0;
    f[b.kind] = n + 1;
    f.breakCard = {
      kind: b.kind,
      index: n % pack[b.kind].length,
      id: (f.extraId ?? 0) + 1,
      votes: {},
    };
    f.extraId = f.breakCard.id;
  }
  const current = f.breakCard;
  if (!current) return;
  const { kind, index, id, votes } = current;
  const card = pack[kind][index];
  if (b.scene === s.scene && b.id === id) {
    if (v.admin && b.action === "dismissExtra") {
      delete f.breakCard;
      return;
    }
    if (v.admin && b.action === "revealExtra") current.open = true;
    if (
      b.action === "extraVote" &&
      v.me >= 0 &&
      !current.open &&
      card.options?.includes(b.answer)
    )
      votes[v.me] ??= b.answer;
  }
  s.extra = {
    id,
    prompt: card.mime
      ? "Jeden hráč předvádí pantomimu vsedě. Ostatní hádají."
      : card.prompt,
    saying: kind === "sayings",
    options: card.options,
    answer: votes[v.me],
    count: Object.keys(votes).length,
    solution: current.open ? card.correct : undefined,
    personal:
      card.products?.[v.me] ??
      (card.mime && v.me === 0
        ? card.mime[index % card.mime.length]
        : undefined),
  };
}
