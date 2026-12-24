import { readFileSync, existsSync } from "node:fs";
const sheet = JSON.parse(readFileSync("docs/sound-list.json", "utf8"));
const recorded = ({ file }) => existsSync("public/" + file);
const tracks = Object.fromEntries(
  [...sheet.speech, ...sheet.effects]
    .filter(recorded)
    .map(({ speaker, text, file }) => [
      speaker ? speaker + "|" + text : file,
      "/" + file,
    ]),
);
export default {
  env: { GAME_RECORDINGS: JSON.stringify(tracks) },
  outputFileTracingIncludes: {
    "/api": ["./certs/supabase-root-2021.crt"],
  },
};
