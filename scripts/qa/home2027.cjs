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

  // the home is the Widgets page's ordered flow — and nothing else
  const mods = await p.$$eval("[data-module]", (els) => els.map((e) => e.getAttribute("data-module")));
  const FLOW = ["plan", "flash", "nexpress", "genz", "revolve", "luxe", "hidden", "winter", "shaadi", "bags", "sneaker"];
  ok(["lead-ins", ...FLOW, "notebook"].every((m) => mods.includes(m)), `all Widgets-page modules render (${mods.length} sections: ${mods.join(" › ")})`);
  ok(FLOW.every((m, i) => i === 0 || mods.indexOf(m) > mods.indexOf(FLOW[i - 1])), "modules follow the Widgets page order: plan › flash › nexpress › genz › revolve › luxe › hidden › winter › shaadi › bags › sneaker");
  // every module is a Widgets-page widget (sections 01 / 03 / 04, plus the 02 originals that have no redesign)
  const NEWM = ["trend", "arrivals", "categories", "stylish", "spotlight", "brands", "wall", "splurge", "active", "lux2", "stores", "discover", "guide", "infocus", "picked", "labels", "looks", "occasion", "occasions", "mehendi", "wedding"];
  const KNOWN = ["lead-ins", ...FLOW, "notebook", "recent", "collections", ...NEWM];
  ok(NEWM.every((m) => mods.includes(m)), `all ${NEWM.length} widgets from Widgets-page sections 01, 02 and 03 render on the home`);
  ok(mods.every((m) => KNOWN.includes(m)), "no module outside the Widgets page");
  ok(mods.length === new Set(mods).size, "no widget is repeated");
  ok(FLOW.every((m, i) => i === 0 || mods.indexOf(m) > mods.indexOf(FLOW[i - 1])), "the 11 ordered-flow widgets keep their relative order after the new ones are woven in");
  const toneOf = await p.$$eval("section[data-module]", (els) => els.map((e) => [e.getAttribute("data-module"), getComputedStyle(e).backgroundColor]));
  ok(toneOf.filter((t) => t[0] !== "lead-ins").every((t, i, a) => i === 0 || t[1] !== a[i - 1][1]), "no two neighbouring modules share a surface colour");
  const unlabeled = await p.$$eval("section[data-module]", (els) => els.filter((e) => !e.getAttribute("aria-labelledby") || !document.getElementById(e.getAttribute("aria-labelledby"))).length);
  ok(unlabeled === 0, "every module section is labelled by a heading");

  // PRD guardrails
  const centred = await p.$$eval("[data-module] *", (els) => els.filter((e) => getComputedStyle(e).textAlign === "center" && e.children.length === 0 && e.textContent.trim() && !e.closest("button")).length);
  ok(centred === 0, "left-alignment guardrail: no centred text in any module");
  const overPhoto = await p.$$eval("[data-module] img", (imgs) => [...new Set(imgs.map((i) => i.closest(".overflow-hidden")).filter(Boolean))].filter((c) => c.textContent.trim().length > 0).map((c) => c.textContent.trim().slice(0, 30)));
  ok(overPhoto.length === 0, `no text sits on a photograph in any module (captions are below) ${overPhoto.join(" | ")}`);
  const floating = await p.$$eval("[data-module] *", (els) => els.filter((e) => e.children.length === 0 && /no rules club|sample|sponsored/i.test(e.textContent) && getComputedStyle(e).position === "absolute").length);
  ok(floating === 0, "no floating sticker tags (Genz 'No rules club' is an inline label)");
  const pads = await p.$$eval("section[data-module]:not([data-module='lead-ins'])", (e) => [...new Set(e.map((x) => getComputedStyle(x).paddingTop + "/" + getComputedStyle(x).paddingBottom))]);
  ok(pads.length === 1, `uniform top/bottom padding on every module (${pads.join(", ")})`);
  ok(!/\d+%\s*off/i.test(await p.locator('[data-module="flash"]').innerText()), "flash sales: the saving is stated in ₹, never as a '% off' headline");

  // top navigation (Figma "Play Normal"): transparent over the hero, audience tabs, solid once scrolled
  const hdr = p.locator("[data-nf-header]");
  ok(await hdr.getAttribute("data-overlay") === "true" && (await hdr.evaluate((e) => getComputedStyle(e).backgroundColor)) === "rgba(0, 0, 0, 0)", "top nav: transparent over the hero at the top of the page");
  ok((await p.locator('nav[aria-label="Audience"] a').allInnerTexts()).join(",").toLowerCase() === "womens,mens,for you,kids", "top nav: audience tabs Womens · Mens · For you · Kids");
  ok((await p.locator('nav[aria-label="Audience"] a[aria-current="page"]').innerText()).toLowerCase() === "womens", "top nav: Womens is the active tab on the home");
  ok(await p.locator('[data-nf-header] button[aria-label="Search"]').isVisible() && await p.locator('[data-nf-header] button[aria-label^="Bag"]').isVisible(), "top nav: search and bag sit beside the wordmark");
  await p.evaluate(() => scrollTo(0, 500)); await p.waitForTimeout(700);
  ok(await hdr.getAttribute("data-overlay") === "false" && (await hdr.evaluate((e) => getComputedStyle(e).backgroundColor)) === "rgb(255, 255, 255)", "top nav: turns solid white once the page scrolls");
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);

  // 01 · What's the plan? (lead ins)
  const plan = p.locator('[data-module="plan"]');
  const planHrefs = await plan.locator("div.grid > a").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  ok(planHrefs.length === 3, "plan: three plan cards (Desk to dinner · Out after hours · Weekend, your way)");
  ok(planHrefs.join() === "/c/women/jackets,/seasonal/party-store,/c/women/tops", `plan: cards link to their edits (${planHrefs.join(", ")})`);
  ok(await plan.locator('a:has-text("Clothing"), a:has-text("Bags"), a:has-text("Accessories")').count() === 3, "plan: Clothing · Bags · Accessories chips");

  // 02 · Flash sales: ₹ savings, sample items, local save
  const flash = p.locator('[data-module="flash"]');
  await flash.scrollIntoViewIfNeeded();
  const fcards = await flash.locator("article").evaluateAll((l) => l.map((x) => x.textContent));
  ok(fcards.length === 3 && fcards.every((t) => /Save ₹[\d,]+/.test(t) && /₹[\d,]+/.test(t)), `flash: 3 cards, each leads with ₹ savings (${fcards.map((t) => t.match(/Save ₹[\d,]+/)?.[0]).join(", ")})`);
  const heart = flash.locator("article").first().locator("button[aria-pressed]");
  await heart.click(); await p.waitForTimeout(250);
  ok(await heart.getAttribute("aria-pressed") === "true", "flash: save heart toggles");
  await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(400);
  ok(await p.locator('[data-module="flash"] article').first().locator("button[aria-pressed]").getAttribute("aria-pressed") === "true", "flash: a saved piece stays saved after reload");
  await p.locator('[data-module="flash"] article').first().locator("button[aria-pressed]").click();
  ok(await flash.locator('a:has-text("Explore price crash")').getAttribute("href") === "/edits/the-offer-edit", "flash: 'Explore price crash' goes to the offer edit");

  // 03 · Nexpress: static, no urgency
  const nx = p.locator('[data-module="nexpress"]');
  const nxText = await nx.innerText();
  ok(!/countdown|ends in|hurry|\d{1,2}:\d{2}|only \d+ left/i.test(nxText), "nexpress: no countdown or manufactured urgency");
  ok(/Availability depends on your location/.test(nxText), "nexpress: availability note present");
  ok(await nx.locator('a:has-text("Discover Nexpress")').first().getAttribute("href") === "/nexpress", "nexpress: 'Discover Nexpress' opens the pincode page");

  // 04–07 · collections
  ok(await p.locator('[data-module="genz"] a[href="/c/women/tops"]').count() === 2, "genz: two looks, each captioned below");
  ok(await p.locator('[data-module="revolve"] a:has-text("Dress the night"), [data-module="revolve"] a:has-text("The final detail")').count() === 2 && /Plans worth dressing for/.test(await p.locator('[data-module="revolve"]').innerText()), "revolve: hero caption sits below the photograph + two tiles");
  const luxe = p.locator('[data-module="luxe"]');
  ok(await luxe.locator('a:has-text("Enter Luxe"), a:has-text("Sculpted to stay"), a:has-text("Objects of desire")').count() >= 3, "luxe: hero + two tiles + Enter Luxe");
  ok(await p.locator('[data-module="hidden"]').locator('a:has-text("Uncover Hidden Gems")').first().getAttribute("href") === "/edits/hidden-gems", "hidden gems: Uncover Hidden Gems → the Hidden Gems edit");

  // 08–09 · seasonal
  const winter = p.locator('[data-module="winter"]');
  ok(await winter.locator('a:has-text("Layer up")').getAttribute("href") === "/seasonal/winter-edit" && await winter.locator('a:has-text("Soft landing"), a:has-text("Outer limits")').count() === 2, "winter: caption block + Layer up + chips + two tiles");
  ok(await p.locator('[data-module="shaadi"] h4').count() === 3, "shaadi: three occasion cards (Mehendi · Sangeet · The big celebration)");

  // 10 · Bags takeover
  const bags = p.locator('[data-module="bags"]');
  ok((await bags.locator("article").evaluateAll((l) => l.map((x) => x.textContent.match(/₹[\d,]+/)?.[0]))).join() === "₹2,490,₹1,890", "bags: two sample pieces with prices (₹2,490, ₹1,890)");
  ok(await bags.locator('a:has-text("Explore all bags")').getAttribute("href") === "/c/women/bags", "bags: Explore all bags → bags category");

  // 11 · Sneakerland
  const sn = p.locator('[data-module="sneaker"]');
  ok(await sn.locator("article").count() === 3, "sneakerland: three sneaker cards");
  await sn.locator("article").nth(2).locator("button[aria-pressed]").click(); await p.waitForTimeout(200);
  ok(await sn.locator("article").nth(2).locator("button[aria-pressed]").getAttribute("aria-pressed") === "true", "sneakerland: save heart toggles");
  await sn.locator("article").nth(2).locator("button[aria-pressed]").click();
  ok(await sn.locator('a:has-text("Enter Sneakerland")').count() === 1 && await sn.locator("ul a:has-text('Retro lows')").count() === 1, "sneakerland: chips + Enter Sneakerland");

  // purposeful interactions only (mobile web)
  ok(await p.locator("[data-scroll-progress]").count() === 0 && await p.locator('[data-module="genz"] [role="img"]').count() === 0, "no decorative motion widgets: no progress hairline, no ticker");
  ok(/^₹1,000/.test((await p.locator('[data-module="flash"] p.type-title').first().innerText()).trim()), "flash: the ₹ saving is plain text, no count-up");
  const serifOk = await p.evaluate(() => { const ff = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).fontFamily : ""; }; return { plan: ff('#nf-plan-title'), flash: ff('[data-module="flash"] h3'), bags: ff('#nf-bags-title') }; });
  ok(/Playfair/i.test(serifOk.plan) && /Playfair/i.test(serifOk.bags) && !/Playfair/i.test(serifOk.flash), `type voice: editorial widgets set in the display serif, the price widget stays sans (${serifOk.plan.slice(0, 24)} | ${serifOk.flash.slice(0, 18)})`);
  const chapters = p.locator('[data-module="shaadi"] h4 button');
  await chapters.first().scrollIntoViewIfNeeded();
  ok(await chapters.nth(0).getAttribute("aria-expanded") === "true" && await chapters.nth(1).getAttribute("aria-expanded") === "false", "shaadi: first chapter open, others closed");
  await chapters.nth(1).click(); await p.waitForTimeout(700);
  ok(await chapters.nth(1).getAttribute("aria-expanded") === "true" && await chapters.nth(0).getAttribute("aria-expanded") === "false" && (await p.locator("#ch-sangeet img").count()) === 1, "shaadi: tapping a chapter opens it and closes the previous one");
  const bagsM = p.locator('[data-module="bags"]');
  await bagsM.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  ok(/Tap a pin/.test(await bagsM.innerText()), "bags: hero hint before any pin is tapped");
  await bagsM.locator('button[aria-label^="Cherry top-handle"]').click(); await p.waitForTimeout(500);
  ok(/Cherry top-handle/.test(await bagsM.locator('[aria-live="polite"]').innerText()) && /₹2,190/.test(await bagsM.locator('[aria-live="polite"]').innerText()), "bags: tapping a pin shows that piece and its price below the photograph");
  const luxeM = p.locator('[data-module="luxe"]');
  await luxeM.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await luxeM.locator('button[aria-label^="Soft drawstring pouch"]').click(); await p.waitForTimeout(300);
  ok(/₹6,900/.test(await luxeM.locator('[aria-live="polite"]').innerText()), "luxe: the same shoppable-pin interaction appears on the Luxe hero");
  const nxm = p.locator('[data-module="nexpress"]');
  await nxm.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await nxm.locator('button:has-text("Check delivery to my pincode"):visible').click(); await p.waitForTimeout(500);
  await nxm.locator('input[placeholder="e.g. 110001"]:visible').fill("110001"); await nxm.locator('button:has-text("Check"):visible').last().click(); await p.waitForTimeout(1000);
  ok(/reaches 110001/.test(await nxm.locator('[role="status"]:visible').innerText()), "nexpress: inline pincode check says Nexpress reaches 110001");
  await nxm.locator('input[placeholder="e.g. 110001"]:visible').fill("795001"); await nxm.locator('button:has-text("Check"):visible').last().click(); await p.waitForTimeout(1000);
  ok(/Not at 795001/.test(await nxm.locator('[role="status"]:visible').innerText()), "nexpress: inline pincode check says 795001 is not served yet");

  // stylist picks preview
  ok(await p.locator('[data-module="notebook"] a:has-text("Explore the city edit")').getAttribute("href") === "/stylists-picks", "stylist picks: the preview opens the feed");


  // bottom nav
  const items = await p.$$eval('[data-nf-shell] nav[aria-label="Primary mobile"] li', (l) => l.map((x) => x.textContent.trim()));
  ok(items.join(",") === "Home,Search,NF Edits,Wishlist,Stores", `bottom nav items match the Figma frame (${items.join(" · ")})`);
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
  const padsAfter = await p.$$eval("section[data-module]:not([data-module='lead-ins'])", (e) => [...new Set(e.map((x) => getComputedStyle(x).paddingTop + "/" + getComputedStyle(x).paddingBottom))]);
  ok(padsAfter.length === 1, `uniform module padding after shuffle (${padsAfter.join(", ")})`);
  // ── the rest of the Widgets page: variants, pagers, tabs, toggles
  console.log("\nHome — widgets from sections 01 / 02 / 03");
  const sty = p.locator('[data-module="stylish"]');
  ok(await sty.locator("ul[aria-label='Stylish brands'] > li").count() === 3 && await sty.locator("button[aria-label^='Show slide']").count() === 3, "stylish brands: three slides (variants 01 / 02 / 03) with three pager dots");
  await sty.locator("button[aria-label='Show slide 2']").click(); await sleep(700);
  ok(await sty.locator("button[aria-label='Show slide 2']").getAttribute("aria-current") === "true" && /August/.test(await sty.innerText()), "stylish brands: the pager dot moves the slider to Aachho & August");
  const spl = p.locator('[data-module="splurge"]');
  ok(await spl.locator("article").count() === 3 && /₹7,999/.test(await spl.innerText()) && /Save ₹3,000/i.test(await spl.innerText()), "splurge: savings rail shows ₹4,999 / ₹7,999 and the ₹3,000 saving");
  await spl.getByRole("button", { name: "Brands" }).click();
  ok(/At 20% off/.test(await spl.innerText()) && await spl.locator("article").count() === 0, "splurge: Brands tab shows the discount cards");
  await spl.getByRole("button", { name: "Categories" }).click();
  ok(await spl.locator("a:has-text('Westernwear'), a:has-text('Indianwear'), a:has-text('Accessories')").count() === 3, "splurge: Categories tab shows the category editorial");
  const lx = p.locator('[data-module="lux2"]');
  const lxA = await lx.locator("article a[href^='/p/']").first().getAttribute("href");
  await lx.getByRole("button", { name: "Darveys" }).click(); await sleep(150);
  ok(/Designer finds/.test(await lx.innerText()) && await lx.locator('a:has-text("Shop Darveys")').getAttribute("href") === "/global/darveys" && (await lx.locator("article a[href^='/p/']").first().getAttribute("href")) !== lxA, "collection spotlight: the Darveys tab swaps hero, copy, products and link");
  const oc = p.locator('[data-module="occasion"]');
  const oc1 = await oc.locator("article").first().innerText();
  await oc.getByRole("button", { name: "Seacation" }).click(); await sleep(150);
  ok((await oc.locator("article").first().innerText()) !== oc1 && await oc.locator("article").count() === 3, "occasion rail: switching occasion swaps the products");
  ok(/Save ₹259/i.test(await oc.innerText()) && !/%/.test(await oc.locator("article").first().innerText()), "occasion rail: ₹ saving, not a percentage");
  const pk = p.locator('[data-module="picked"]');
  ok(await pk.locator("article").count() === 3 && /₹1,799/.test(await pk.innerText()) && /Save ₹1,200/i.test(await pk.innerText()), "picked around you: three picks, ₹ saving");
  await pk.getByRole("button", { name: "Brands" }).click(); await sleep(100);
  ok(/KAZO/.test(await pk.innerText()), "picked around you: the Brands tab swaps the rail");
  await pk.getByRole("button", { name: "Seen recently" }).click(); await sleep(100);
  ok(await pk.locator("article").count() > 0 || /Nothing viewed yet/.test(await pk.innerText()), "picked around you: Seen recently shows the real history or an honest empty state");
  const wd = p.locator('[data-module="wedding"]');
  ok(/₹42,800/.test(await wd.innerText()) && await wd.locator("button[aria-pressed='true']").count() >= 4, "wedding look: four pieces selected, ₹42,800 total");
  await wd.getByRole("button", { name: /Include Gold bracelet watch/ }).click();
  ok(/₹32,900/.test(await wd.innerText()) && /3 of 4/.test(await wd.innerText()), "wedding look: deselecting a piece updates the total (₹32,900)");
  await wd.getByRole("button", { name: /^Save 3/ }).click();
  ok(await wd.getByRole("button", { name: /Saved to wishlist/ }).count() === 1, "wedding look: Save marks the look as saved");
  ok(await p.locator('[data-module="infocus"]').getByText("Sponsored*").count() === 1 && await p.locator('[data-module="infocus"] a:has-text("Explore KAZO")').count() === 1, "in focus: sponsored label and the brand CTA");
  ok(await p.locator('[data-module="arrivals"] a').count() === 8 && await p.locator('[data-module="arrivals"] a[href="/edits/new-in"]').count() === 1, "new arrivals: seven category tiles + See all new");
  ok(await p.locator('[data-module="wall"] li a').count() === 9, "brand wall: eight logos and View all");
  ok(await p.locator('[data-module="active"] li a').count() === 3, "activewear: three bands (Take it easy · Pick up the pace · Find your flow)");
  ok(await p.locator('[data-module="stores"] a[aria-label]').count() === 3 && await p.locator('[data-module="discover"] a:has-text("Enter store")').count() === 2, "stores: three global labels; discover: Occasion Store + Workwear Store");
  ok(await p.locator('[data-module="guide"] li').count() === 7, "sneaker guide: four styles and three offers-zone rows");
  const lib = await mk(390, 844, true);
  await lib.goto(BASE + "/widgets", { waitUntil: "networkidle" });
  const rows = await lib.locator("main section ul li a[href^='#m-']").count();
  const libMods = await lib.locator("[data-library-module]").count();
  ok(rows >= 51 && libMods >= 36, `widget library: ${rows} Figma frames mapped, ${libMods} components shown`);
  ok(await lib.locator('[data-library-module="looks-stack"]').count() === 1, "widget library: the Full-image concept (1:653) is shown");
  await lib.context().close();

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

  console.log("\nStylist's Picks feed — shop the look");
  {
    const s = await mk(390, 844, true);
    await s.goto(BASE + "/stylists-picks", { waitUntil: "networkidle" }); await s.waitForTimeout(500);
    await s.locator('article button:has-text("Shop the look")').first().click(); await s.waitForTimeout(600);
    ok(await s.locator('[role="dialog"]').count() === 1, "feed: Shop the look opens the sheet");
    await s.locator('[role="dialog"] button:has-text("Add to bag")').first().click(); await s.waitForTimeout(250);
    ok(await s.locator('[role="dialog"] [role="alert"]').count() >= 1, "sheet: adding without a size shows an inline error");
    await s.locator('[role="dialog"] [role="radiogroup"]').first().locator('button:not([disabled])').first().click();
    await s.locator('[role="dialog"] button:has-text("Add to bag")').first().click(); await s.waitForTimeout(500);
    const bag = await s.evaluate(() => JSON.parse(localStorage.getItem("nf.bag") || "{}"));
    ok(JSON.stringify(bag).includes('"productId"'), "sheet: size chosen → piece added to the bag store");
    await s.keyboard.press("Escape"); await s.waitForTimeout(400);
    ok(await s.locator('[role="dialog"]').count() === 0, "sheet: Escape closes it");
    await s.context().close();
  }


  console.log("\nDesktop (1440×900)");
  const d = await mk(1440, 900, false);
  await d.goto(BASE + "/", { waitUntil: "networkidle" }); await d.waitForTimeout(500);
  ok(await d.locator('[data-nf-shell] nav[aria-label="Primary mobile"]').isVisible() === false, "desktop: mobile bottom nav hidden");
  await d.click('button[aria-label="Next slide"]'); await d.waitForTimeout(800);
  ok(await d.getAttribute('button[aria-label^="Go to slide 2"]', "aria-current") === "true", "desktop: hero next arrow advances");
  ok(d.errs.length === 0, `desktop: no console errors ${d.errs[0] ?? ""}`);
  await d.context().close();


  console.log("\nElevated interactions — hero motion, rails, drag cursor, links");
  {
    const p = await mk(390, 844, true);
    await p.goto(BASE + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    await p.click('button[aria-label^="Go to slide 2"]'); await p.waitForTimeout(1300);
    const op = await p.evaluate(() => [...document.querySelectorAll("h2")].find((h) => h.textContent.includes("Colour, worn lightly")) && getComputedStyle([...document.querySelectorAll("h2")].find((h) => h.textContent.includes("Colour, worn lightly"))).opacity);
    ok(op === "1", `hero: active slide's headline is revealed (opacity ${op})`);
    // flash + sneakerland are asymmetric grids: one large piece, two small — all visible, no swiping needed
    for (const mod of ["flash", "sneaker"]) {
      const sizes = await p.locator(`[data-module="${mod}"] article`).evaluateAll((a) => a.map((x) => Math.round(x.getBoundingClientRect().width)));
      ok(sizes.length === 3 && sizes[0] > sizes[1] && Math.abs(sizes[1] - sizes[2]) <= 2, `390: ${mod} grid is asymmetric — one large piece, two small (${sizes.join(" / ")}px)`);
    }
    await p.context().close();
  }

  {
    const d = await mk(1440, 900, false);
    await d.goto(BASE + "/", { waitUntil: "networkidle" }); await d.waitForTimeout(600);
    await d.mouse.move(900, 300); await d.waitForTimeout(250);
    ok(await d.evaluate(() => getComputedStyle(document.querySelector("[data-drag-cursor]")).opacity) === "1", "desktop: 'Drag' cursor appears over the hero carousel");
    await d.mouse.move(700, 25); await d.waitForTimeout(250);
    ok(await d.evaluate(() => getComputedStyle(document.querySelector("[data-drag-cursor]")).opacity) === "0", "desktop: 'Drag' cursor hides over the header");
    // flash + sneaker rails are a 3-up grid on desktop: nothing needs scrolling
    for (const mod of ["flash", "sneaker"]) {
      const xs = await d.locator(`[data-module="${mod}"] article`).evaluateAll((a) => a.map((x) => { const r = x.getBoundingClientRect(); return [r.left, r.right]; }));
      ok(xs.length === 3 && xs.every(([l, r]) => l >= 0 && r <= 1440), `desktop: ${mod} shows all three pieces without scrolling`);
    }
    // each desktop module keeps its own structure (two-column editorials)
    const cols = await d.evaluate(() => ["nexpress", "genz", "luxe", "winter", "shaadi", "bags"].map((m) => { const s = document.querySelector(`[data-module="${m}"]`); const imgs = [...s.querySelectorAll("img")].map((i) => i.getBoundingClientRect()); return [m, Math.round(Math.min(...imgs.map((r) => r.left))), Math.round(Math.max(...imgs.map((r) => r.right)))]; }));
    ok(cols.every(([, l, r]) => r - l > 600), `desktop: editorial modules use the full container width (${cols.map((c) => c[0] + " " + (c[2] - c[1])).join(", ")})`);
    // every internal link on the home page resolves
    const hrefs = await d.$$eval("a[href]", (as) => [...new Set(as.map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/") && !h.startsWith("//")).map((h) => h.split("#")[0]))].filter(Boolean));
    const bad = [];
    for (const h of hrefs) { const r = await d.request.get(BASE + h); if (r.status() !== 200) bad.push(`${h} → ${r.status()}`); }
    ok(bad.length === 0, `link crawl: ${hrefs.length} unique internal links on Home all return 200${bad.length ? " — BROKEN: " + bad.join(", ") : ""}`);
    ok(d.errs.length === 0, `desktop: no console errors during interactions ${d.errs[0] ?? ""}`);
    await d.context().close();
  }


  console.log("\nMotion on (not reduced) — everything resolves");
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const m = await c.newPage(); const errs2 = []; m.on("pageerror", (e) => errs2.push(String(e)));
    await m.goto(BASE + "/", { waitUntil: "networkidle" });
    const H = await m.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 420) { await m.evaluate((yy) => scrollTo(0, yy), y); await m.waitForTimeout(140); }
    await m.waitForTimeout(1600);
    const stuck = await m.evaluate(() => [...document.querySelectorAll("[data-module] *")].filter((e) => /inset\(100%/.test(e.style.clipPath || "")).length);
    ok(stuck === 0, `every wipe-open photograph is open after scrolling through the page (${stuck} still closed)`);
    const broken = await m.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length);
    ok(broken === 0 && errs2.length === 0, `no broken images or runtime errors with motion on ${errs2[0] ?? ""}`);
    await c.close();
  }

  console.log("\nSquare geometry — no rounded corner anywhere");
  {
    const p = await mk(390, 844, true);
    for (const path of ["/", "/stylists-picks", "/nexpress", "/classic", "/c/women/dresses", "/p/linen-shirt-dress", "/bag", "/login", "/search"]) {
      await p.goto(BASE + path, { waitUntil: "networkidle" }); await p.waitForTimeout(400);
      const rounded = await p.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => { if (e.matches('input[type="radio"],input[type="checkbox"]')) return false; const s = getComputedStyle(e); return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius].some((r) => r !== "0px"); }).slice(0, 3).map((e) => e.tagName.toLowerCase() + "." + String(e.className).slice(0, 40)));
      ok(rounded.length === 0, `${path}: every element has a 0px corner radius ${rounded.join(" | ")}`);
    }
    await p.context().close();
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
