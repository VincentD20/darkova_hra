import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  for (let i = 0; i < 3; i++) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    await page.goto(
      (process.env.BASE_URL ||
        "http://localhost:" + (process.env.PORT || 3000)) + "/pribeh",
    );
    const start = page.getByRole("button", { name: "Spustit zkoušku" });
    await start.waitFor();
    console.log(
      await start.evaluate(async (button) => {
        const begin = performance.now();
        button.click();
        const frame = () => new Promise(requestAnimationFrame);
        while (!document.querySelector(".filmActions")) await frame();
        document.querySelector(".filmActions button:last-child").click();
        while (!document.querySelector(".actor.local")) await frame();
        const el = document.querySelector(".actor.local");
        const t = performance.now(),
          initial = el.style.transform;
        let first,
          prev = t,
          last = initial,
          updates = 0;
        const delays = [];
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyD" }));
        while (performance.now() - t < 1500) {
          await frame();
          const now = performance.now();
          delays.push(now - prev);
          prev = now;
          if (el.style.transform !== last) {
            first ??= now - t;
            updates++;
            last = el.style.transform;
          }
        }
        window.dispatchEvent(new KeyboardEvent("keyup", { code: "KeyD" }));
        delays.sort((a, b) => a - b);
        return {
          startMs: Math.round(t - begin),
          firstMs: Math.round(first),
          updates,
          p95: Math.round(delays[Math.floor(0.95 * delays.length)]),
          nodes: document.querySelectorAll(".map *").length,
        };
      }),
    );
    await page.close();
  }
} finally {
  await browser.close();
}
