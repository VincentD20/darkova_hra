// One transport per reader. Turning the feed reel also drives the take-up reel.
export function transport() {
  return { version: 0, power: true, cover: true, left: 1, right: 3, loose: false };
}

export function operate(t, command) {
  if (!Array.isArray(command) || command.length !== 2 || command[0] !== t.version)
    throw Error("Poloha pásky se změnila. Zkontroluj značky.");
  const key = command[1];
  if (key === "power" && t.power) t.power = false;
  else if (t.power) throw Error("Motor pořád táhne pásku. Odpoj napájení.");
  else if (key === "cover" && t.cover) t.cover = false;
  else if (t.cover) throw Error("Nejdřív povol západku krytu.");
  else if (key === "release" && !t.loose) {
    if (t.left || t.right) throw Error("Páska je napnutá. Obě rysky musí mířit nahoru.");
    t.loose = true;
  } else if (key === "pack" && t.loose) {
    t.version++;
    return true;
  } else if (!t.loose && (key === "left" || key === "right")) {
    if (key === "left") t.left = (t.left + 1) % 4;
    t.right = (t.right + 1) % 4;
  } else throw Error("Zkontroluj polohu západky a cívek.");
  t.version++;
  return false;
}

export function tapeHint(t) {
  if (t.power) return "Vypni motor tlačítkem Napájení.";
  if (t.cover) return "Odklop kryt přehrávače.";
  if (t.loose) return "Ulož svůj díl pásky do pouzdra.";
  if (t.left) return "Nejdřív otáčej levou cívkou, dokud nebude ukazovat nahoru.";
  if (t.right) return "Pravá cívka má volnoběh. Dotoč ji samostatně nahoru.";
  return "Rysky sedí. Uvolni pásku.";
}
