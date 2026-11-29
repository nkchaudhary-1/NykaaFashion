// Home 2027 interaction QA — every control on the new home + destinations does what it says.
//   node scripts/qa/home2027.cjs [baseUrl]      (needs a running server; uses Playwright)
const { chromium } = require("playwright");
const BASE = process.argv.find((a) => a.startsWith("http")) ?? "http://localhost:3000";
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? "  ✓" : "  ✗ FAIL"} ${m}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch();
  const mk = async (w, h, mobile) => { const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" }); const p = await c.newPage(); p.errs = []; p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160))); p.on("console", (m) => m.type() === "error" && p.errs.push(m.text().slice(0, 160))); return p; };

  console.log("\nFirst scroll — phones");
  for (const [w, h] of [[360, 640], [390, 844], [430, 932]]) {
    const p = await mk(w, h, true);
    await p.goto(BASE + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    const m = await p.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const hero = r('[aria-roledescription="carousel"]'), lead = r('[data-module="lead-ins"]'), strip = [...document.querySelectorAll('a[href="/offers"]')].find((a) => /A little extra/i.test(a.textContent))?.getBoundingClientRect(), nav = r('[data-nf-shell] nav[aria-label="Primary mobile"]');
      return { heroB: hero.bottom, leadB: lead.bottom, stripT: strip.top, stripB: strip.bottom, navT: nav.top, vh: innerHeight };
    });
    ok(m.heroB <= m.navT && m.leadB <= m.navT + 2, `${w}×${h}: hero and L2 lead-ins sit above the bottom nav (hero ends ${Math.round(m.heroB)}, lead-ins end ${Math.round(m.leadB)}, nav top ${Math.round(m.navT)})`);
    ok(m.stripT < m.navT - 8, `${w}×${h}: coupon strip starts inside the first screen (top ${Math.round(m.stripT)}, nav top ${Math.round(m.navT)})`);
    ok(m.stripB > m.navT - 1 || m.stripB <= m.navT, `${w}×${h}: coupon strip is ${m.stripB > m.navT ? "partially visible (runs under the nav)" : "fully visible"}`);
    ok(p.errs.length === 0, `${w}×${h}: no console errors ${p.errs[0] ?? ""}`);
    await p.context().close();
  }

  console.log("\nHome — interactions (390×844, reduced motion so timing is deterministic)");
  const p = await mk(390, 844, true);
  await p.goto(BASE + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);

  // hero dots
  await p.click('button[aria-label^="Go to slide 2"]'); await p.waitForTimeout(700);
  ok(await p.getAttribute('button[aria-label^="Go to slide 2"]', "aria-current") === "true", "hero: dot 2 selects slide 2");
  ok((await p.textContent('[aria-roledescription="carousel"]')).includes("Colour, worn lightly"), "hero: slide 2 content present");

  // modules are in DOM, in order, each a labelled section
  const mods = await p.$$eval("[data-module]", (els) => els.map((e) => e.getAttribute("data-module")));
  ok(["lead-ins", "trending", "plan", "splurge", "nexpress", "guides", "spotlight", "luxe", "notebook", "seasonal", "global", "brands"].every((m) => mods.includes(m)), `all 12 modules render (${mods.length} sections)`);
  const unlabeled = await p.$$eval("section[data-module]", (els) => els.filter((e) => !e.getAttribute("aria-labelledby") || !document.getElementById(e.getAttribute("aria-labelledby"))).length);
  ok(unlabeled === 0, "every module section is labelled by a heading");

  // alignment guardrail: no centred text inside modules
  const centred = await p.$$eval("[data-module] *", (els) => els.filter((e) => getComputedStyle(e).textAlign === "center" && e.children.length === 0 && e.textContent.trim() && !e.closest("button")).length);
  ok(centred === 0, "left-alignment guardrail: no centred text in any module");

  // price widget: savings in rupees, struck MRP, 3 cards
  const cards = await p.$$eval('[data-module="splurge"] li', (l) => l.map((x) => x.textContent));
  ok(cards.length === 3 && cards.every((t) => /Save ₹[\d,]+/.test(t) && /₹[\d,]+/.test(t)), `price difference: 3 cards, each leads with ₹ savings (${cards.map((t) => t.match(/Save ₹[\d,]+/)?.[0]).join(", ")})`);
  const href = await p.getAttribute('[data-module="splurge"] li a', "href");
  ok(/^\/p\//.test(href), `price difference: card links to a PDP (${href})`);

  // seasonal tabs
  await p.click('[data-module="seasonal"] button[role="tab"]:has-text("Party Store")'); await p.waitForTimeout(500);
  ok((await p.textContent('[data-module="seasonal"] [role="tabpanel"]')).includes("After dark"), "seasonal: Party Store tab swaps the creative");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(500);
  ok((await p.textContent('[data-module="seasonal"] [role="tabpanel"]')).includes("For every celebration"), "seasonal: ArrowRight moves to the next tab (keyboard)");

  // notebook: save + shop the look
  const saveBtn = p.locator('[data-module="notebook"] button[aria-pressed]').first();
  await saveBtn.scrollIntoViewIfNeeded(); await saveBtn.click(); await p.waitForTimeout(300);
  ok(await saveBtn.getAttribute("aria-pressed") === "true", "notebook: Save toggles pressed");
  await p.locator('[data-module="notebook"] button:has-text("Shop the look")').first().click(); await p.waitForTimeout(600);
  ok(await p.locator('[role="dialog"]').count() === 1, "notebook: Shop the look opens the sheet");
  await p.locator('[role="dialog"] button:has-text("Add to bag")').first().click(); await p.waitForTimeout(250);
  ok(await p.locator('[role="dialog"] [role="alert"]').count() >= 1, "sheet: adding without a size shows an inline error");
  await p.locator('[role="dialog"] [role="radiogroup"]').first().locator('button:not([disabled])').first().click();
  await p.locator('[role="dialog"] button:has-text("Add to bag")').first().click(); await p.waitForTimeout(500);
  const bag = await p.evaluate(() => JSON.parse(localStorage.getItem("nf.bag") || "{}"));
  ok((bag.lines?.length ?? bag.data?.lines?.length ?? 0) >= 1 || JSON.stringify(bag).includes('"productId"'), "sheet: size chosen → piece added to the bag store");
  await p.keyboard.press("Escape"); await p.waitForTimeout(400);
  ok(await p.locator('[role="dialog"]').count() === 0, "sheet: Escape closes it");

  // bottom nav
  const items = await p.$$eval('[data-nf-shell] nav[aria-label="Primary mobile"] li', (l) => l.map((x) => x.textContent.trim()));
  ok(items.join(",") === "Home,Search,Wishlist,Stores", `bottom nav items match the Figma (${items.join(" · ")})`);
  await p.click('[data-nf-shell] nav[aria-label="Primary mobile"] >> text=Search'); await p.waitForTimeout(500);
  ok(await p.locator('[role="dialog"]').count() >= 1, "bottom nav: Search opens the search overlay");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.click('[data-nf-shell] nav[aria-label="Primary mobile"] >> text=Stores'); await p.waitForURL("**/brands"); ok(true, "bottom nav: Stores → /brands");
  // /brands is a legacy page: its own header + bottom nav must be back (Next keeps the previous route alive, hidden — the chrome swap must release)
  await p.waitForTimeout(700);
  ok(await p.locator('[data-legacy-chrome] header').first().isVisible(), "leaving the new home: the legacy header is visible again on /brands");
  ok(await p.locator('[data-nf-shell] nav[aria-label="Primary mobile"]').first().isVisible() === false, "leaving the new home: the new shell is not painted on a legacy page");
  await p.goBack(); await p.waitForURL(BASE + "/"); await p.waitForTimeout(500);
  ok(await p.locator('[data-nf-shell] nav[aria-label="Primary mobile"]').first().isVisible() && !(await p.locator('[data-legacy-chrome] header').first().isVisible()), "back on the new home: new chrome shown, legacy chrome hidden again");
  await p.click('[data-nf-shell] nav[aria-label="Primary mobile"] >> text=Wishlist'); await p.waitForURL("**/wishlist"); ok(true, "bottom nav: Wishlist → /wishlist");
  await p.goto(BASE + "/stylists-picks", { waitUntil: "networkidle" });
  await p.click('[data-nf-shell] nav[aria-label="Primary mobile"] >> text=Home'); await p.waitForURL(BASE + "/"); ok(true, "bottom nav: Home → /");
  ok(await p.locator('button[aria-label="Open menu"]').count() === 1, "header: menu button present on phones (categories stay reachable)");

  // shuffle: the footer control on the new home
  await p.goto(BASE + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
  const before = await p.$$eval("[data-module]", (e) => e.map((x) => x.getAttribute("data-module")).join());
  const shuffleBtn = p.locator('[data-nf-shell] footer button:has-text("Shuffle home modules")');
  await shuffleBtn.scrollIntoViewIfNeeded(); await shuffleBtn.click(); await p.waitForTimeout(900);
  const after = await p.$$eval("[data-module]", (e) => e.map((x) => x.getAttribute("data-module")).join());
  ok(before !== after && before.split(",").sort().join() === after.split(",").sort().join(), "shuffle (footer control): order changes, same modules");
  const pads = await p.$$eval("section[data-module]:not([data-module='lead-ins'])", (e) => [...new Set(e.map((x) => getComputedStyle(x).paddingTop + "/" + getComputedStyle(x).paddingBottom))]);
  ok(pads.length === 1, `uniform module padding after shuffle (${pads.join(", ")})`);
  await p.context().close();

  console.log("\nStylist's Picks feed");
  const f = await mk(390, 844, true);
  await f.goto(BASE + "/stylists-picks", { waitUntil: "networkidle" }); await f.waitForTimeout(500);
  const n0 = await f.locator("article").count();
  ok(n0 === 4, `feed: first page shows 4 looks (${n0})`);
  await f.locator("article").last().scrollIntoViewIfNeeded(); await f.mouse.wheel(0, 1200); await f.waitForTimeout(1400);
  ok(await f.locator("article").count() === 8, "feed: scrolling loads the next 4 (infinite scroll)");
  await f.click('button:has-text("Occasions")'); await f.waitForTimeout(300);
  ok(await f.locator("article").count() === 2, "feed: Occasions filter → 2 looks");
  await f.click('button:has-text("Saved")'); await f.waitForTimeout(300);
  ok(await f.locator("article").count() === 0 && await f.locator('[role="status"]:has-text("No saved looks yet")').count() === 1, "feed: Saved with none → empty state");
  await f.click('button:has-text("All looks")'); await f.waitForTimeout(300);
  await f.locator("article").first().locator('button[aria-pressed]').click(); await f.waitForTimeout(300);
  await f.click('button:has-text("Saved")'); await f.waitForTimeout(300);
  ok(await f.locator("article").count() === 1, "feed: saved look appears under Saved (persisted)");
  await f.context().close();

  console.log("\nNExpress");
  const n = await mk(390, 844, true);
  await n.goto(BASE + "/nexpress", { waitUntil: "networkidle" });
  await n.fill("#nx-pin", "12"); await n.click('button:has-text("Check")'); await n.waitForTimeout(200);
  ok(await n.locator('#nx-msg:has-text("6-digit")').count() === 1, "nexpress: invalid pincode → error");
  await n.fill("#nx-pin", "110001"); await n.click('button:has-text("Check")'); await n.waitForTimeout(1100);
  ok(await n.locator('#nx-msg:has-text("reaches 110001")').count() === 1, "nexpress: served pincode → success");
  await n.fill("#nx-pin", "795001"); await n.click('button:has-text("Check")'); await n.waitForTimeout(1100);
  ok(await n.locator('#nx-msg:has-text("isn’t available at 795001")').count() === 1, "nexpress: unserved pincode → clear message");
  await n.context().close();

  console.log("\nDesktop (1440×900)");
  const d = await mk(1440, 900, false);
  await d.goto(BASE + "/", { waitUntil: "networkidle" }); await d.waitForTimeout(500);
  ok(await d.locator('[data-nf-shell] nav[aria-label="Primary mobile"]').isVisible() === false, "desktop: mobile bottom nav hidden");
  await d.click('button[aria-label="Next slide"]'); await d.waitForTimeout(800);
  ok(await d.getAttribute('button[aria-label^="Go to slide 2"]', "aria-current") === "true", "desktop: hero next arrow advances");
  const sb = await d.$$eval('[data-module="spotlight"] li', (l) => l.length);
  ok(sb === 3, "desktop: brand spotlight has 3 placements");
  ok(d.errs.length === 0, `desktop: no console errors ${d.errs[0] ?? ""}`);
  await d.context().close();


  console.log("\nElevated interactions — plan switchboard, hero motion, price cards, drag cursor, links");
  {
    const p = await mk(390, 844, true);
    await p.goto(BASE + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    // hero copy reveals on the active slide
    await p.click('button[aria-label^="Go to slide 2"]'); await p.waitForTimeout(1300);
    const op = await p.evaluate(() => [...document.querySelectorAll("h2")].find((h) => h.textContent.includes("Colour, worn lightly")) && getComputedStyle([...document.querySelectorAll("h2")].find((h) => h.textContent.includes("Colour, worn lightly"))).opacity);
    ok(op === "1", `hero: active slide's headline is revealed (opacity ${op})`);

    // plan switchboard
    const plan = p.locator('[data-module="plan"]');
    await plan.scrollIntoViewIfNeeded();
    ok(await plan.locator('[role="tab"]').count() === 3, "plan: three occasion tabs");
    ok((await plan.locator('[role="tab"][aria-selected="true"]').textContent()).includes("Desk to dinner"), "plan: first tab selected by default");
    ok(await plan.locator('[role="tabpanel"] article').count() === 6, "plan: 6 pieces for Desk to dinner");
    await plan.locator('[role="tab"]:has-text("Out after hours")').click(); await p.waitForTimeout(700);
    ok((await plan.locator('[role="tabpanel"]').textContent()).includes("Sequin Slip Mini"), "plan: Out after hours shows its own pieces (Sequin Slip Mini)");
    ok(await plan.locator('a:has-text("Shop party looks")').getAttribute("href") === "/seasonal/party-store", "plan: 'Shop' link follows the selected plan");
    await plan.locator('[role="tab"][aria-selected="true"]').focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(700);
    ok((await plan.locator('[role="tab"][aria-selected="true"]').textContent()).includes("Weekend your way"), "plan: ArrowRight moves to the next tab (keyboard)");
    await p.keyboard.press("Home"); await p.waitForTimeout(500);
    ok((await plan.locator('[role="tab"][aria-selected="true"]').textContent()).includes("Desk to dinner"), "plan: Home key returns to the first tab");
    const align = async (page, label) => {
      for (const mod of ["plan", "notebook"]) {
        const m = page.locator(`[data-module="${mod}"]`); await m.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
        const r = await m.evaluate((e) => ({ h: e.querySelector("h2").getBoundingClientRect().left, c: e.querySelector("ul[data-drag] li").getBoundingClientRect().left }));
        ok(Math.abs(r.h - r.c) <= 2, `${label}: first ${mod} card aligns with the heading (heading ${Math.round(r.h)}px, card ${Math.round(r.c)}px)`);
      }
    };
    await align(p, "390");
    await p.context().close();

    // failure + slow-network states, switched on through the real Prototype panel
    const toggle = async (page, name) => { await page.goto(BASE + "/prototype", { waitUntil: "networkidle" }); await page.click('button:has-text("Open prototype controls")'); await page.waitForTimeout(500); await page.getByRole("switch", { name }).click(); await page.keyboard.press("Escape"); await page.waitForTimeout(300); };
    const f = await mk(390, 844, true);
    await toggle(f, /Fail the next request/);
    await f.goto(BASE + "/", { waitUntil: "networkidle" }); await f.waitForTimeout(900);
    const alert = f.locator('[data-module="plan"] [role="alert"]');
    ok(await alert.count() === 1 && (await alert.textContent()).includes("couldn’t load these pieces"), "plan: forced failure → inline error (left-aligned, with message)");
    const al = await alert.evaluate((e) => getComputedStyle(e).textAlign);
    ok(al !== "center", `plan: error state respects the left-alignment guardrail (text-align ${al})`);
    await alert.locator('button:has-text("Try again")').click(); await f.waitForTimeout(900);
    ok(await f.locator('[data-module="plan"] [role="alert"]').count() === 0 && await f.locator('[data-module="plan"] [role="tabpanel"] article').count() === 6, "plan: Try again recovers and shows the rail");
    await f.context().close();

    const s = await mk(390, 844, true);
    await toggle(s, /Slow network/);
    await s.goto(BASE + "/", { waitUntil: "domcontentloaded" }); await s.waitForTimeout(700);
    ok(await s.locator('[data-module="plan"] [role="tabpanel"][aria-busy="true"] .skeleton').count() >= 1, "plan: slow network → skeleton cards with aria-busy");
    await s.waitForSelector('[data-module="plan"] [role="tabpanel"][aria-busy="false"] article', { timeout: 8000 });
    ok(true, "plan: skeleton resolves to the rail");
    await s.context().close();
  }

  {
    const d = await mk(1440, 900, false);
    await d.goto(BASE + "/", { waitUntil: "networkidle" }); await d.waitForTimeout(600);
    // drag cursor
    await d.mouse.move(900, 300); await d.waitForTimeout(250);
    ok(await d.evaluate(() => getComputedStyle(document.querySelector("[data-drag-cursor]")).opacity) === "1", "desktop: 'Drag' cursor appears over the hero carousel");
    await d.mouse.move(700, 25); await d.waitForTimeout(250);
    ok(await d.evaluate(() => getComputedStyle(document.querySelector("[data-drag-cursor]")).opacity) === "0", "desktop: 'Drag' cursor hides over the header");
    for (const mod of ["plan", "notebook"]) { const m = d.locator(`[data-module="${mod}"]`); await m.scrollIntoViewIfNeeded(); await d.waitForTimeout(500); const r = await m.evaluate((e) => ({ h: e.querySelector("h2").getBoundingClientRect().left, c: e.querySelector("ul[data-drag] li").getBoundingClientRect().left })); ok(Math.abs(r.h - r.c) <= 2, `1440: first ${mod} card aligns with the heading (heading ${Math.round(r.h)}px, card ${Math.round(r.c)}px)`); }
    // price card
    const card = d.locator('[data-module="splurge"] li').first();
    await card.scrollIntoViewIfNeeded(); await card.hover(); await d.waitForTimeout(700);
    const altOpacity = await card.evaluate((li) => getComputedStyle(li.querySelector("a span")).opacity);
    ok(altOpacity === "1", `price card: hover swaps to the second photograph (opacity ${altOpacity})`);
    const heart = card.locator('button[aria-pressed]');
    await heart.click(); await d.waitForTimeout(250);
    ok(await heart.getAttribute("aria-pressed") === "true", "price card: save heart toggles");
    await card.hover(); await card.locator('button:has-text("Quick view")').click(); await d.waitForTimeout(700);
    ok(await d.locator('[role="dialog"]').count() >= 1, "price card: Quick view opens");
    await d.keyboard.press("Escape"); await d.waitForTimeout(400);
    ok(await d.locator('[role="dialog"]').count() === 0, "price card: Escape closes Quick view");

    // every internal link on the home page resolves
    const hrefs = await d.$$eval("a[href]", (as) => [...new Set(as.map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/") && !h.startsWith("//")).map((h) => h.split("#")[0]))].filter(Boolean));
    const bad = [];
    for (const h of hrefs) { const r = await d.request.get(BASE + h); if (r.status() !== 200) bad.push(`${h} → ${r.status()}`); }
    ok(bad.length === 0, `link crawl: ${hrefs.length} unique internal links on Home all return 200${bad.length ? " — BROKEN: " + bad.join(", ") : ""}`);
    ok(d.errs.length === 0, `desktop: no console errors during interactions ${d.errs[0] ?? ""}`);
    await d.context().close();
  }


  console.log("\nLegacy design is intact (the new home must not leak into it)");
  {
    const p = await mk(390, 844, true);
    await p.goto(BASE + "/classic", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    ok(await p.locator("[data-nf-shell]").count() === 0, "/classic: no new-home shell");
    ok(/Block-?\s*Print/i.test(await p.locator("h1").first().innerText()), "/classic: the original editorial home renders");
    ok((await p.$$eval('nav[aria-label="Primary mobile"] li', (l) => l.map((x) => x.textContent.trim()).join(","))) === "Home,Discover,Edits,Shop,Bag", "/classic: original bottom nav (Home · Discover · Edits · Shop · Bag)");
    ok(await p.evaluate(() => getComputedStyle(document.body).fontFamily.includes("Geist")), "/classic: original typeface (Geist) — Inter does not leak");
    ok(await p.locator('footer:has-text("Taste, not discount")').count() === 1, "/classic: original footer copy");
    await p.goto(BASE + "/c/women/dresses", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    const src = await p.locator("article img").first().getAttribute("src");
    ok(/products%2Ftwd-01|products%2F/.test(src ?? "") && !/%2Fnf%2F/.test(src ?? ""), `/c/women/dresses: product cards still use the original catalogue images (${(src ?? "").slice(0, 60)}…)`);
    ok(await p.locator("[data-nf-shell]").count() === 0, "/c/women/dresses: legacy chrome, no new shell");
    await p.goto(BASE + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(400);
    await p.click('[data-nf-shell] a[href="/c/women/dresses"] >> nth=0').catch(() => {}); await p.waitForURL("**/c/women/dresses", { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(600);
    // Next keeps the previous route mounted but hidden, so "gone" means "not painted", not "not in the DOM".
    const painted = await p.evaluate(() => {
      const shown = (e) => !!e && getComputedStyle(e).display !== "none" && e.getClientRects().length > 0;
      return { shell: shown(document.querySelector("[data-nf-shell]")), legacyHeader: shown(document.querySelector("[data-legacy-chrome] header")), legacyFooter: shown(document.querySelector("[data-legacy-chrome] footer")) };
    });
    ok(!painted.shell && painted.legacyHeader && painted.legacyFooter, `navigating from the new home to a legacy page restores the legacy header + footer and hides the new shell (${JSON.stringify(painted)})`);
    await p.context().close();
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
