const { chromium } = require("playwright");
const routes = ["/", "/stylists-picks", "/seasonal/winter-edit", "/seasonal/nykaa-wali-shaadi", "/global/revolve", "/global/darveys", "/nexpress", "/widgets", "/brands", "/wishlist"];
const widths = [360, 390, 430, 820, 1024, 1280, 1366, 1440, 1920];
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  for (const w of widths) {
    const ctx = await b.newContext({ viewport: { width: w, height: w < 600 ? 800 : 900 }, isMobile: w < 600, hasTouch: w < 600 });
    const p = await ctx.newPage();
    for (const r of routes) {
      await p.goto("http://localhost:3000" + r, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
      await p.waitForTimeout(350);
      const res = await p.evaluate(() => {
        const vw = window.innerWidth, doc = document.documentElement;
        const off = [];
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.width && r.right > vw + 1 && !el.closest("[aria-hidden='true'], .sr-only") && getComputedStyle(el).position !== "fixed") {
            let a = el.parentElement, scroll = false; while (a && a !== document.body) { const o = getComputedStyle(a).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") { scroll = true; break; } a = a.parentElement; }
            if (!scroll) off.push(el.tagName.toLowerCase() + "." + String(el.className).slice(0, 50) + " r=" + Math.round(r.right));
          }
        }
        return { vw, sw: doc.scrollWidth, off: off.slice(0, 3) };
      });
      n++;
      if (res.sw > res.vw + 1 || res.off.length) { bad++; console.log(`OVERFLOW ${w} ${r}: scrollWidth ${res.sw} > ${res.vw}`, res.off.join(" | ")); }
    }
    await ctx.close();
  }
  console.log(`checked ${n} page×width combos, ${bad} with overflow`);
  await b.close();
})();
