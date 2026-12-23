// Display order is stored with the attempt, never taken from the submission.
export function consoleSpec(scene, job, i) {
  if (scene === 11 && job === 0) {
    const needs = [
      [3, 2, 1],
      [4, 3, 1],
      [4, 3, 2],
    ][i % 3];
    return {
      kind: "power",
      labels: ["Nemocnice", "Spojení", "Rezerva"],
      answer: needs,
      prompt:
        "Rozděl energii podle minimální potřebné kapacity každého okruhu.",
    };
  }
  if (scene === 13 && job === 2)
    return {
      kind: "routing",
      labels: ["Přepis paměti", "Nemocnice", "Veřejné informace"],
      modes: ["Izolovat", "Zachovat", "Auditovat"],
      answer: [0, 1, 2],
      prompt:
        "Zastav přepisy, udrž zdravotní péči v provozu a zpřístupni informace kontrole.",
    };
  if (scene === 17 && job === 0)
    return {
      kind: "routing",
      labels: ["Čerpadla", "Rozvod tepla", "Nemocnice", "Centrální donucení"],
      modes: ["Zachovat", "Izolovat"],
      answer: [0, 0, 0, 1],
      prompt:
        "Odpoj donucovací systém. Voda, teplo i zdravotní péče musí zůstat dostupné.",
    };
  if (scene === 17 && job === 1)
    return {
      kind: "routing",
      labels: ["Dobrovolný přístup", "Nucený přepis", "Veřejný audit"],
      modes: ["Zachovat", "Izolovat"],
      answer: [0, 1, 0],
      prompt:
        "Zachovej přístup se souhlasem a veřejnou kontrolu. Zabraň nedobrovolným zásahům.",
    };
  return null;
}
export function displayConsole(spec, order) {
  const { kind, labels, modes, prompt, answer } = spec;
  return {
    kind,
    prompt,
    modes,
    labels: order.map((j) => labels[j]),
    needs: kind === "power" ? order.map((j) => answer[j]) : undefined,
  };
}
export function evaluateConsole(spec, order, settings) {
  if (!Array.isArray(settings) || settings.length !== order.length) return null;
  const sum = spec.answer.reduce((a, b) => a + b, 0);
  const max = spec.modes ? spec.modes.length - 1 : sum;
  if (!settings.every((x) => Number.isInteger(x) && x >= 0 && x <= max))
    return null;
  if (!spec.modes && settings.reduce((a, b) => a + b, 0) !== sum) return null;
  return order.every((j, k) => spec.answer[j] === settings[k]);
}
