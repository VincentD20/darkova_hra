// Production sheet only. This command never generates or downloads audio.
import { request } from "../app/dispatch.js";
import { dialogue, epilogue, memories } from "../app/story.js";
import { questions, conversation, narration } from "../app/lines.js";
import { frames, restored, screening } from "../app/harbor.js";
import { offers } from "../app/investigation.js";
import { festivalFilms } from "../app/films.js";
import { questions as finalQuiz } from "../app/campaign.js";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const clips = new Map();
function line(scene, [speaker, text]) {
  if (!text) return;
  const key = speaker + "|" + text;
  const id = createHash("sha256").update(key).digest("hex").slice(0, 12);
  if (!clips.has(id))
    clips.set(id, { file: "speech/" + id + ".mp3", speaker, text, scenes: [] });
  const clip = clips.get(id);
  if (clip.text !== text || clip.speaker !== speaker)
    throw Error("Duplicate clip ID");
  if (!clip.scenes.includes(scene)) clip.scenes.push(scene);
}
const intro = readFileSync(
  new URL("../app/entrance.js", import.meta.url),
  "utf8",
).match(/"Vypravěč · ([^"]+)"/)[1];
for (const scene of [1, 2, 3]) line(scene, request);
line(0, ["Vypravěč", intro]);
for (let scene = 1; scene <= 18; scene++) {
  for (const flag of [false, true]) {
    for (let i = 0; i < 7; i++) {
      const f = {
        scene,
        recording: flag,
        servicesHeld: flag,
        delivered: flag ? 0 : 2,
        paired: flag,
        unsealed: flag,
        printShared: flag,
        relayed: flag,
        runoff: flag,
        verified: flag ? 2 : 0,
        independent: flag,
        publish: flag,
        fool: flag,
        publicStory: flag,
        testPassed: flag,
      };
      const p =
        i === 6
          ? null
          : {
              factionChoice: offers[i]?.[0],
              decision: { 15: i % 3 },
              response: i % 3,
            };
      line(scene, ["Vypravěč", narration(f)]);
      for (const pair of conversation({
        ...f,
        memory: memories[i],
        dialogue: dialogue(f, p),
      }))
        line(scene, pair);
      if (scene === 18) {
        const closing = {
          epilogue: epilogue(
            {
              ...f,
              ending: i % 3,
              backup: i % 3,
              temporary: i === 6,
              stability: flag ? 3 : 0,
              truth: flag ? 3 : 0,
              autonomy: flag ? 3 : 0,
            },
            { delivered: flag ? 0 : 2 },
          ),
        };
        for (const text of [
          narration(closing),
          ...[
            "ending",
            "services",
            "records",
            "voices",
            "archive",
            "rescue",
            "letter",
          ].map((k) => closing.epilogue[k]),
        ])
          line("epilog", ["Vypravěč", text]);
        for (const pair of conversation(closing)) line("epilog", pair);
      }
    }
  }
}
for (const [, ...answers] of questions)
  for (const pair of answers) line(16, pair);
for (const [, name, text] of offers.slice(0, 4))
  line(6, [name.split(" · ")[0], text]);
for (const pair of screening) line(12, pair);
for (const frame of frames) line("ostrov", ["Vypravěč", frame.caption]);
line("ostrov", ["Vypravěč", restored]);
line("ostrov", ["Mira", "Nezahazovat, i kdybych to sama chtěla."]);
for (const [prompt] of festivalFilms) line(2, ["Moderátor", prompt]);
for (const [prompt] of finalQuiz) line(19, ["Moderátor", prompt]);
for (const [scene, speaker, text] of [
  [2, "Moderátor", "Dva týmy, jedna planeta, neomezené možnosti! Téměř."],
  [8, "The Fool", "Moje vstupenka otevřela archiv!"],
  [11, "Vale", "Kdo ještě slyší vysílání, ozvěte se rozvodně."],
  [13, "Rowan", "Vysílač ještě běží. Držte ho, dokud nepřijde potvrzení."],
  [13, "Vale", "Změňte pravidla. Nezničte lidi, kterým mají sloužit."],
  [14, "Vale", "A kdo ti dal ta pravidla?"],
  [15, "Rowan", "Hledejte svůj podpis."],
  [
    17,
    "HARMONY",
    "Oddělte paměť, síť a životní služby. Kde se to nepodaří, nastoupí ruční řízení.",
  ],
  ["studio", "Režisérka", "Nejsem pryč. Jen mě vymazali z vašeho včerejška."],
])
  line(scene, [speaker, text]);
const effects = {
  click: "Krátký stisk mechanického tlačítka",
  confirm: "Cvaknutí kleští na vstupenky",
  open: "Odsunutí dveří",
  close: "Dovření dveří",
  terminal: "Spuštění starého monitoru",
  success: "Odemčení západky",
  failure: "Odpor zaseknutého zámku",
  message: "Krátké zapraskání vysílačky",
  meeting: "Přisunutí židle",
  error: "Výpadek televizního signálu",
  alarm: "Tlumená výstražná siréna",
  phase: "Přepnutí filmové klapky",
  reveal: "Náběh projektoru",
  winner: "Potlesk publika",
  reel: "Převinutí filmové cívky",
  paper: "Skládání papíru",
  pier: "Kroky na dřevěném molu",
  water: "Voda u přístavní zdi a lana",
  square: "Vítr v korunách stromů a fontána",
  boat: "Zašustění plachty",
  rail: "Brzdění vlaku v dálce",
};
console.log(
  JSON.stringify(
    {
      language: "cs-CZ",
      speech: [...clips.values()],
      effects: Object.entries(effects).map(([id, description]) => ({
        file: "effects/" + id + ".mp3",
        description,
      })),
    },
    null,
    2,
  ),
);
