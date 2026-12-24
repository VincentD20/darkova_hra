import { test } from "node:test";
import assert from "node:assert/strict";
test("Přehrávání řadí dostupné repliky a zastaví se po odchodu ze scény", async (t) => {
  const clips = [];
  process.env.GAME_RECORDINGS = JSON.stringify({
    "A|první": "/a",
    "B|další": "/b",
    "effects/open.mp3": "/door",
  });
  globalThis.document = new EventTarget();
  globalThis.localStorage = { voices: "35" };
  globalThis.Audio = class {
    constructor(url) {
      this.url = url;
      clips.push(this);
    }
    async play() {}
    pause() {
      this.paused = true;
    }
  };
  t.after(() => {
    delete process.env.GAME_RECORDINGS;
    delete globalThis.Audio;
    delete globalThis.localStorage;
    delete globalThis.document;
  });
  const { readScene, effect } = await import("./app/recordings.js?test");
  const stop = readScene([
    ["A", "první"],
    ["A", "chybí"],
    ["B", "další"],
    ["A", "první"],
  ]);
  assert.equal(clips[0].volume, 0.35);
  clips[0].onended();
  assert.equal(clips[1].url, "/b");
  stop();
  clips[1].onended();
  assert.equal(clips.length, 2);
  assert.ok(clips[1].paused);
  assert.equal(effect("missing", 30), false);
  assert.equal(effect("open", 30), true);
  assert.equal(clips[2].url, "/door");
});
