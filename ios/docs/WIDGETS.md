# Widgets

Widget → Figma node (file `uvoPHvlGQ9h6D0hy9bA94q`, page `0:1`) → module id → status → what the PRD changed.
All 53 node ids in the brief were verified to exist. **Status: ⬜ not built · 🟨 built, not compiled · ✅ built and checked in Xcode.**
Nothing on this page has been compiled in Xcode yet.

## 04 · Ordered flow (the home's spine)

| Widget | Figma node | Module / view | Status | What the PRD changed |
|---|---|---|---|---|
| First scroll (hero · L2 lead-ins · coupon strip) | `1:2963 (PRD 11) → 1:3555, 1:426, 6:855` | firstScroll → `FirstScrollWidget` | 🟨 | Hero edge to edge from y = 0 under the status bar and floating nav; caption BELOW the photo (Figma 1:3555 puts it on the photo, PRD guardrail 3). Hero height = viewport − coupon peek (34pt) − measured caption and lead-ins, so the three always add up to one screen and Dynamic Type moves the hero, not the strip (floor 30% of the viewport). Auto-advances every 5s, pauses while touched, crossfades with Reduce Motion, VoiceOver adjustable ("Slide n of m"). Only slide 1 is designed in the Figma; slides 2–3 recombine the luxury banners' own strings and NEED REAL COPY. "Explore offers" is a plain link, no ↗. Slide-1 headline wrap changes the hero height by a few points. Not yet seen on an SE, 15 or Pro Max. |
| What's the plan? | `1:1014 (in 1:1013)` | whatsThePlan → `WhatsThePlanWidget` | 🟨 | Lead plan + staggered pair on one linen surface (Figma: three identical cards on tinted fills); chips are plain squares placed above the plans and act as a selector, no ↗ (Figma: pills with ↗ below); title Playfair 30 Regular (Figma 32 Medium: only Regular is bundled); overlines 12pt (Figma 10). Bags/Accessories link copy and destination ids are invented. |
| Flash finds · Price crash | `1:1033` | flashFinds → `FlashFindsWidget` | 🟨 | Savings lead: banner computes "Save up to ₹X" from the products (Figma: "50% off" sticker + percentage), each tile shows "Save ₹X" before price and struck MRP. Lime band became an inset inside the gutters; "Explore price crash ↗" became a plain "View all deals" link; hearts sit in the caption area, not on the photo; rail-position bar removed (brief §7); title H1 SemiBold (Figma ExtraBold 36 is not bundled). Prices are the Figma node's own, labelled "Illustrative prices · Not a live sale". Tiles are 0.4 of the rail (two and a peek). |
| Nexpress discovery | `1:1052` | nexpress → `NexpressWidget` | 🟨 | Typeset wordmark, tall + small photo and a navy "THE MOOD" bar (caption bar, not text on a photo), inline SIMULATED pincode check (digits only, 6 max, invalid / eligible / not eligible, words + symbol not colour, announced to VoiceOver, labelled "Simulated check"), editorial links, one dark action. Pill chips became editorial links; the action has no ↗ (brief: editorial entries only); title H1 SemiBold (Figma Bold 34 is not bundled). Pincode check is NOT in the Figma: added from PRD §06. Analytics send the 3-digit prefix only. Explore, both links and the button all open `.nexpress`. |
| Genz collection | `1:926 (in 1:925)` | genz | ⬜ | |
| Revolve collection | `1:948` | revolve | ⬜ | |
| Luxe collection | `1:971` | luxe | ⬜ | |
| Hidden Gems | `1:990` | hiddenGems | ⬜ | |
| Winter Store | `1:896 (in 1:895)` | winterStore | ⬜ | |
| Nykaa Wali Shaadi | `1:914` | nykaaWaliShaadi | ⬜ | |
| Category takeover · Bags | `1:825 (in 1:824)` | bagsTakeover | ⬜ | |
| Sneakerland | `1:855` | sneakerland | ⬜ | |

## 01 · Redesigned widgets

| Widget | Figma node | Module / view | Status | What the PRD changed |
|---|---|---|---|---|
| Discovery — Trending styles | `1:1316` | trendingStyles | ⬜ | |
| Discovery — New arrivals | `1:1341` | newArrivals | ⬜ | |
| Stylish brands — Variant 01 | `1:1381` | stylishBrands (variant) | ⬜ | |
| Stylish brands — Variant 02 · Aachho & August | `1:1646` | stylishBrands (variant) | ⬜ | |
| Stylish brands — Variant 03 | `1:1405` | stylishBrands (variant) | ⬜ | |
| Stylish brands — Editorial spotlight | `1:1682` | stylishBrands (variant) | ⬜ | |
| Shop by brands — Variant 01 | `1:1429` | shopByBrands (variant) | ⬜ | |
| Shop by brands — Variant 02 | `1:1613` | shopByBrands (variant) | ⬜ | |
| Shop by brands — Variant 03 | `1:1568` | shopByBrands (variant) | ⬜ | |
| Previous reference — Luxe and Darveys | `1:1702` | — | ⬜ | |
| Offers — Savings rail | `1:1462` | offers (variant) | ⬜ | |
| Offers — Discount cards | `1:1549` | offers (variant) | ⬜ | |
| Offers — Category editorial | `1:1524` | offers (variant) | ⬜ | |
| Activewear — Movement Inspiration | `1:1766` | activewear | ⬜ | |
| Collection Spotlight — Luxe | `1:1820` | — | ⬜ | |
| Stores — Global Fashion | `1:1853` | stores | ⬜ | |
| Sneakerland — Sneaker Style Guide | `1:1738` | — | ⬜ | |
| Offers Zone — Sneaker Picks | `1:1792` | — | ⬜ | |

## 03 · Homepage concepts

| Widget | Figma node | Module / view | Status | What the PRD changed |
|---|---|---|---|---|
| Homepage opening (In Focus · KAZO) | `1:141` | — | ⬜ | |
| Personalisation / Tabbed rail | `1:82` | — | ⬜ | |
| Homepage discovery | `1:45` | — | ⬜ | |
| Stylist picks preview | `1:36` | stylistPicks | ⬜ | |
| Discover Stores destination | `1:63` | — | ⬜ | |
| Additional destination | `1:76` | — | ⬜ | |
| Personalised looks — Product rail concept | `1:589` | personalisedLooks (variant) | ⬜ | |
| Personalised looks — Full-image concept | `1:653` | personalisedLooks (variant) | ⬜ | |
| Occasion rail — For your next trip | `1:683` | occasionRail | ⬜ | |

## 02 · Source widgets (reference + any widget without a redesign)

| Widget | Figma node | Module / view | Status | What the PRD changed |
|---|---|---|---|---|
| Shop by occasion | `1:386` | → Occasion rail | ⬜ | |
| Previous exploration | `1:361` | → Luxe and Darveys | ⬜ | |
| Your collections | `1:324` | yourCollections | ⬜ | |
| Curated fresh drops | `1:298` | → New arrivals | ⬜ | |
| Top selling categories | `1:267` | → Trending styles | ⬜ | |
| Activewear spotlight | `1:250` | → Activewear | ⬜ | |
| Fast fashion brand rail | `1:167` | → Brands | ⬜ | |
| Fast fashion collection cards | `1:211` | → Offers | ⬜ | |
| Brand in spotlight | `1:479` | → Editorial spotlight | ⬜ | |
| Mehendi ready looks | `1:497` | — | ⬜ | |
| Complete wedding look | `1:660` | — | ⬜ | |
| Aachho product carousel | `1:438` | → Stylish brands 02 | ⬜ | |
| Luxury hero banner (top-level frame) | `1:426` | → Collection Spotlight — Luxe | ⬜ | |
