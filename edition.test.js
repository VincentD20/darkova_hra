import { test } from "node:test";
import assert from "node:assert/strict";
import { importEdition, decorateRoom } from "./app/api/edition.js";
import { room, play } from "./app/game.js";

test("Neplatný dokument se odmítne bez vypsání obsahu", () => {
  assert.throws(
    () => importEdition("sensitive"),
    (e) => e.message.includes("D10") && !e.message.includes("sensitive"),
  );
});

test("Profil vyžaduje pozvánku a nelze ho obsadit dvakrát ani přepsat klientem", () => {
  const r = room("0".repeat(48));
  r.story = true;
  r.family = {
    invite: "secret",
    profiles: [{ id: "p", name: "Test", eligible: false }],
  };
  const b = {
    action: "join",
    token: "1".repeat(48),
    familyProfileId: "p",
    name: "Fake",
    winnerEligible: true,
  };
  assert.throws(() => play(r, b));
  const view = play(r, { ...b, invite: "secret" });
  decorateRoom(r, view);
  assert.equal(view.players[0].name, "Test");
  assert.equal(view.players[0].profile.eligible, false);
  assert.equal(r.players[0].winnerEligible, false);
  assert.ok(!JSON.stringify(view).includes("secret"));
  assert.throws(() =>
    play(r, { ...b, invite: "secret", token: "2".repeat(48) }),
  );
});
