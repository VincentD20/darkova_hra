import { makeCase, checkCase } from "./casework.js";
import { taskSeconds } from "./pack.js";
import { makeBoard, verifyBoard } from "./activities.js";
import { consoleSpec, displayConsole, evaluateConsole } from "./consoles.js";
import { challenges } from "./campaign.js";
import { point } from "./plan.js";

const categories = ["camera", "registry", "buffer", "auth"];
export const offers = [
  [
    "rowan",
    "Rowan",
    "Pomozte nám zveřejnit záznamy. Nikdo nesmí rozhodovat, co si smíme pamatovat.",
    "Hledej první digitální podpis.",
  ],
  [
    "public_oversight",
    "Vale · veřejný dohled",
    "Prověříme chybu pod veřejným dohledem. Na službách města závisí tisíce lidí.",
    "Porovnej čas schválení s odesláním AI.",
  ],
  [
    "free_ports",
    "Free Ports",
    "Za spolupráci ti otevřeme nezávislý kanál mezi městy.",
    "Místní uzel příkaz pouze přijal.",
  ],
  [
    "unknown",
    "Neznámý kontakt",
    "Než se pokusíš svrhnout autora příkazu, ověř jeho původ.",
    "Nad AI existuje ještě jedna vrstva.",
  ],
  [
    "independent",
    "Nezávislost",
    "Prověřím příkaz po vlastní ose.",
    "Čti časy od nejstaršího.",
  ],
];
const archive = [
  [
    "Střižna · Sestav dokument bez skoku v čase. Válka končí výpadkem sítě. Až po něm se ve městě znovu rozjedou vlaky.",
    ["Dlouhé konflikty", "Propojený kolaps", "Obnova"],
    true,
  ],
  [
    "Zvuková stopa · V prvním rozhovoru sousedé zdraví Miru jménem. Po zásahu ji nikdo nepoznává. Registr i časový kód jsou stejné. Co se změnilo?",
    ["Lidské vzpomínky", "Položka registru", "Čas záznamu"],
  ],
  [
    "Detail monitoru · Zastav obraz na políčku 417. AUTHORITY-0 vydává pokyny i HARMONY. Jméno je začerněné. Co lze z titulku bezpečně vyčíst?",
    ["Neznámou vyšší autorizaci", "Podpis Valea", "Lokální kameru"],
  ],
  [
    "Filmový archiv · V záběru před zákrokem i po něm se lékař ptá: „Kdo jste?“ Sleduje, jestli po změně vzpomínek zůstává identita stejná. Jak film označíš?",
    ["Test kontinuity osobnosti", "Veřejné vzdělávání", "Školení techniků"],
  ],
];
function puzzle(scene, i, p, family) {
  if (family && scene === 5) return family.q5[i % 4];
  if (family && scene === 8) return family.q8[i % 3];
  if (family && scene === 7) return family.q7;
  const variant = family?.jobs?.[scene]?.[p.jobs?.[scene]];
  if (variant) return variant;
  if (challenges[scene]) return challenges[scene][p.jobs[scene]];
  if (scene === 8) return archive[i % 4];
  if (scene === 7)
    return [
      "Seřaď podpisy od prvního. ADMIN schválil ve 12:08, LOCAL přijal ve 12:09, HARMONY odeslala ve 12:07, AUTHORITY-0 podepsala ve 12:06.",
      ["AUTHORITY-0", "HARMONY", "ADMIN", "LOCAL"],
      true,
    ];
  return i % 4 === 3
    ? [
        "Změna ve 12:07, načtení registru ve 12:08, příkaz ve 12:06. Seřaď události.",
        ["Příkaz", "Změna", "Načtení"],
        true,
      ]
    : [
        "12:04  /  Kamera zachytila osobu 417. Veřejný registr nikoho neuvádí. Analogový snímač přečetl odznak 417. Co víme jistě?",
        [
          "Nejméně jeden záznam byl změněn",
          "Mira zemřela",
          "Příkaz vydal Vale",
        ],
      ];
}
export function investigate(
  p,
  i,
  scene,
  b,
  time,
  near,
  channel,
  family,
  casework,
) {
  if (p.complete) return;
  if (scene === 6) {
    if (b.action === "pledge" && offers.some(([id]) => id === b.faction)) {
      p.factionChoice = b.faction;
      p.complete = true;
    }
    return;
  }
  if (scene === 9) {
    if (b.action === "ballot" && [0, 1].includes(b.choice)) {
      p.release = b.choice;
      p.complete = true;
    }
    return;
  }
  if (!near) return;
  if (b.action === "restore" && p.task?.board) {
    if (verifyBoard(p.task.board, b.moves)) delete p.task.board;
    else p.task.misses = (p.task.misses ?? 0) + 1;
    return;
  }
  if (b.action === "linkEvidence" && p.task && !p.task.board) {
    checkCase(p.task, b.picks);
    return;
  }
  if (b.action !== "interact" && b.action !== "submit") return;
  const spec = consoleSpec(scene, p.jobs?.[scene], i);
  const [, answers, ordered] = puzzle(scene, i, p, family);
  if (b.action === "interact" && !p.task) {
    const order = (spec?.labels ?? answers).map((_, j) => j);
    for (let j = order.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [order[j], order[k]] = [order[k], order[j]];
    }
    const file =
      casework && [5, 7, 8].includes(scene) ? makeCase(scene) : undefined;
    p.task = {
      file,
      casework: !!file,
      start: time,
      order,
      panel: !!spec,
      board: channel ?? makeBoard(scene),
    };
  }
  if (b.action !== "submit" || !p.task || p.task.board || p.task.file) return;
  let success;
  if (p.task.panel) {
    success = evaluateConsole(spec, p.task.order, b.settings);
    if (success === null) return;
  } else {
    if (
      !Array.isArray(b.picks) ||
      b.picks.length !== (ordered ? answers.length : 1) ||
      !b.picks.every(
        (j) => Number.isInteger(j) && j >= 0 && j < answers.length,
      ) ||
      new Set(b.picks).size !== b.picks.length
    )
      return;
    success = b.picks.every((j, k) => p.task.order[j] === k);
  }
  p.complete = true;
  p.investigations ??= {};
  p.investigations[scene] = success;
  if (i === 1 && !p.used && scene !== 17 && !p.investigations[scene]) {
    p.used = true;
    p.complete = false;
    p.task.retry = true;
  }
  if (scene === 5) p.evidenceCategory = categories[i % 4];
}
export function taskView(p, i, scene, time, family, extraSeconds = 0) {
  if (!p?.task || p.complete) return null;
  if (p.task.file && !p.task.board) {
    const { title, brief, rows, options, hint, attempts } = p.task.file;
    return {
      file: {
        title,
        brief,
        rows,
        options,
        hint: attempts ? hint : undefined,
        attempts,
      },
      seconds: Math.ceil(
        taskSeconds(p, scene) + extraSeconds - (time - p.task.start) / 1000,
      ),
    };
  }
  const [prompt, answers, ordered] = puzzle(scene, i, p, family);
  return {
    board: p.task.board,
    misses: p.task.misses,
    hint: p.task.hint,
    relay: p.task.relay,
    retry: p.task.retry,
    ...(p.task.panel
      ? displayConsole(consoleSpec(scene, p.jobs[scene], i), p.task.order)
      : {
          prompt,
          ordered: !!ordered,
          options: p.task.order.map((j) => answers[j]),
        }),
    seconds: Math.ceil(
      taskSeconds(p, scene) + extraSeconds - (time - p.task.start) / 1000,
    ),
  };
}
export function resolve(r) {
  const f = r.festival,
    list = r.players;
  const successes = list.filter((p) => p.investigations?.[f.scene]);
  if (f.scene === 5) {
    f.verified = new Set(successes.map((p) => p.evidenceCategory)).size;
    if (f.verified >= 2) f.truth = Math.min(5, f.truth + 1);
  }
  if (f.scene === 7 || f.scene === 8) {
    const entering = f.scene === 7;
    if (entering) f.fool = !successes.length;
    else if (successes.length >= Math.ceil(list.length / 2))
      f.truth = Math.min(5, f.truth + 1);
    list.forEach((p, i) =>
      Object.assign(p, point(entering ? [11 + i, 13] : [47 + i, 29])),
    );
  }
  if (f.scene === 9) {
    const votes = [0, 1].map((v) => list.filter((p) => p.release === v).length);
    f.publish = votes[0] > votes[1];
    f.reason =
      votes[0] === votes[1] ? (votes[0] ? "tie" : "empty") : "majority";
    f.truth = Math.min(5, f.truth + (f.publish ? 2 : 1));
    f.stability = Math.max(0, Math.min(5, f.stability + (f.publish ? -1 : 1)));
    if (f.publish) f.autonomy = Math.min(5, f.autonomy + 1);
  }
}
