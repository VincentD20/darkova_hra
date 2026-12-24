import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const url = "http://localhost:" + (process.env.PORT || 3000);
  async function open(width) {
    const p = await b.newPage({ viewport: { width, height: 820 } });
    p.setDefaultTimeout(15000);
    p.on("pageerror", console.error);
    await p.goto(url);
    await p.waitForTimeout(500);
    return p;
  }
  const tv = await open(1400);
  await tv.getByText("Původní hra", { exact: true }).click();
  const code = (await tv.locator(".panel h2").innerText()).slice(-6);
  const display = await b.newPage();
  await display.goto(
    await tv.locator(".lobby a[href^='/tv']").evaluate((a) => a.href),
  );
  await display.locator(".lobby").waitFor();
  const all = await Promise.all(
    ["Eva", "Pavel", "Jan", "Nina"].map(async (name) => {
      const p = await open(390);
      if (name === "Eva") {
        await p.goto(url + "/?room=" + code);
        await p.locator("input").first().waitFor();
        if ((await p.locator("input").first().inputValue()) !== code)
          throw Error("QR link failed");
      } else await p.getByText("Připojit se", { exact: false }).click();
      await p.locator("input").first().fill(code);
      await p.locator("input").last().fill(name);
      await p.getByText("Vstoupit do hry", { exact: false }).click();
      await p.locator(".panel").waitFor();
      return p;
    }),
  );
  await all[0].getByText("Jsem připraven").click();
  await display.getByText("✓ PŘIPRAVEN").waitFor();
  await tv.getByText("Zahájit přenos").click();
  const p = all[0];
  await p.locator(".map").waitFor();
  await p.reload();
  await p.locator(".map").waitFor();
  await tv.locator(".actor").nth(3).waitFor();
  await p.locator(".stick").waitFor();
  // Hold a real server response until the client reaches the action zone.
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  let entered;
  const waiting = new Promise((resolve) => {
    entered = resolve;
  });
  await p.route(
    "**/api",
    async (route) => {
      const response = await route.fetch();
      entered();
      await gate;
      await route.fulfill({ response });
    },
    { times: 1 },
  );
  await Promise.race([
    waiting,
    p.waitForTimeout(3000).then(() => {
      throw Error("No sync request");
    }),
  ]);
  await p.keyboard.down("ArrowRight");
  await p.waitForFunction(
    () =>
      document
        .querySelector(".controls button")
        ?.textContent.includes("Obnovit záznam"),
    null,
    { timeout: 4000 },
  );
  await p.keyboard.up("ArrowRight");
  await p.getByText("Obnovit záznam").click();
  release();
  await Promise.all(
    all.map((page, i) =>
      page.getByText(i ? "Ano" : "Ne", { exact: true }).click(),
    ),
  );
  await tv.getByText(/Ano 3/).waitFor();
  await display.getByText(/Ano 3/).waitFor();
  console.log("PASS", await tv.locator(".panel").innerText());
} finally {
  await b.close();
}
