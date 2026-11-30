# Prompt — Build the Nykaa Fashion Home on iOS (SwiftUI)

Paste everything below the line into Claude Code (or any coding agent) in an empty Xcode workspace.
The Figma MCP server must be connected. Nothing here depends on the web repo's layouts.

---

You are a senior iOS engineer and product designer. Build the **Nykaa Fashion home page as a native iPhone app in SwiftUI**, from the Figma file below, following every requirement in this prompt. Decide small things yourself, log each decision in `docs/DECISIONS.md`, and do not stop to ask questions unless a requirement here contradicts itself.

## 0. Hard rules (read first)

1. **Do not use any old design layout.** This is a fresh build. Do not port, copy, imitate or "modernise" the earlier Nykaa Fashion screens: the previous home, its header and announcement bar, mega-menu, footer, bottom nav, product card, catalogue grids, the tabbed "What's the plan?" product rail, or anything from the web repo's `components/{home,layout,product,account,ui}`. If a screen is not defined by the Figma Widgets page or by this prompt, design it fresh in the visual direction in section 2. From the web repo you may reuse only **content** (`src/data/nf-home.ts`) and **image files** (`public/img/nf/**`), never layout.
2. **Widgets only (hard rule).** The home is built **only from the widgets on the Figma Widgets page** (page `0:1`), modified per the PRD guardrails in section 4. Nothing else appears on the home. **Use all of them** (inventory in section 3).
3. **Mobile only.** iPhone, portrait. No iPad layout, no landscape, no desktop concerns.
4. **Brand is Nykaa Fashion.** A brief once mentioned Nike; Nike is an interaction reference only.
5. **Square geometry, strictly.** Zero corner radius on everything (section 2).
6. **Honest content.** Anything simulated is labelled as such in the UI (section 8).

## 1. Sources of truth (Figma file `uvoPHvlGQ9h6D0hy9bA94q`, "NFHP26")

| What | Where |
|---|---|
| Widgets (the only widget source) | page `0:1` |
| PRD / guardrails | Requirements page `1:1877` |
| Typography rules (17 styles) | frame `1:3735` |
| Top and bottom navigation | frame `6:853` ("Play Normal") |
| Image library (hero, lead-in cutouts, destination scenes, catalogue photos) | file `Mj8oos8GHlgEeY4fKgrJpY`, "Nykaa Fashion New Look 2027" |

Workflow per widget: `create_session` → `get_design_context` on the frame's node id (use the returned **spacing, type and structure**, not just a screenshot) → `get_screenshot` as the visual target → `download_assets` for the photography. Translate to native SwiftUI layout; never absolute-position. Order of authority when sources disagree: **PRD guardrails → Widgets page → Typography rules → image library.**

If the web repo is available, these save time (content and assets only): `src/data/nf-home.ts` (copy, prices, hotspots, flows), `public/img/nf/w/*` (widget photography), `public/img/nf/logo-nykaa-fashion.svg` (wordmark), `scripts/nf/build-images.py` (how frames map to photos).

## 2. Visual direction (strict, applies to every screen)

- **Square corners everywhere.** Radius 0 on cards, buttons, chips, inputs, images, banners, nav, sheets, alerts, toasts, avatars. In code: `Rectangle()` / `.clipShape(Rectangle())` only. Forbidden: `RoundedRectangle`, `Capsule`, `Circle` as a container, `.cornerRadius`, `UnevenRoundedRectangle`, default rounded `Button` styles. Sheets use `.presentationCornerRadius(0)`. The Figma nav draws pills; build them as squares. Native radio / checkbox glyphs may keep their platform shape.
- **Flat, editorial, image-led.** Large photography, big type, captions **below** images. Asymmetric and variable grids (one large piece and two small, a flush mosaic, a full-bleed hero with text on the grid, a sticky text column beside a tall image, a ruled numbered list, staggered tiles). No two adjacent widgets share a composition.
- **Avoid:** shadows, gradients (except a legibility scrim behind the top nav), floating cards, decorative overlays, repetitive grids, pills, unnecessary borders (hairlines only on ruled lists and the Flash banner divider), sticker tags, gradient CTAs, emoji as icons.
- **Unslop.** No generic AI-template defaults: no centred hero + three identical cards, no gradient blobs, no uniform rounded panels, no decorative motion. Keep what is brand-mandated (wordmark, Nykaa pink accent, Figma copy) and what accessibility requires.
- **Applies to all screens** — home, PDP, bag/cart, checkout, search, wishlist, stores — while keeping standard e-commerce functionality: flat list rows (image left, text right, hairline between), square full-width buttons, flat order summary, no card-on-card nesting.
- **Different composition per widget, one design system.** Same tokens, spacing and type scale everywhere.
- **References the user supplied:** modern fashion-app mockups and editorial long-form layouts (Mango, YEBOUN, SIR, Moderne, Infini): oversized type, uneven image sizes, captions under photographs, generous negative space, flat colour fields.

## 3. Widgets inventory (build all)

Build each as its own SwiftUI view in `Widgets/`, driven by a Codable model (CMS-shaped, mirror `nf-home.ts`). Home composition is described in section 5. Treat the **redesigned (01)** version as canonical when an original (02) is the same widget; build the 02 widgets that have no redesign too. Every widget, including 02, must also appear in the **Widget Gallery** (a debug-only screen listing all of them, one per row), so none is dropped.

### 04 · Homepage continuation — Ordered flow (this is the home's spine, in this order)
| # | Widget | Node |
|---|---|---|
| 1 | What's the plan? (lead-ins, 3 plan cards + Clothing / Bags / Accessories chips) | `1:1014` (in `1:1013`) |
| 2 | Flash finds · Price crash | `1:1033` |
| 3 | Nexpress discovery | `1:1052` |
| 4 | Genz collection | `1:926` (in `1:925`) |
| 5 | Revolve collection | `1:948` |
| 6 | Luxe collection | `1:971` |
| 7 | Hidden Gems | `1:990` |
| 8 | Winter Store | `1:896` (in `1:895`) |
| 9 | Nykaa Wali Shaadi | `1:914` |
| 10 | Category takeover · Bags | `1:825` (in `1:824`) |
| 11 | Sneakerland | `1:855` |

### 01 · Nykaa Fashion — Redesigned widgets (section `2:212`)
| Widget | Node |
|---|---|
| Discovery — Trending styles | `1:1316` |
| Discovery — New arrivals | `1:1341` |
| Stylish brands — Variant 01 | `1:1381` |
| Stylish brands — Variant 02 · Aachho & August | `1:1646` |
| Stylish brands — Variant 03 | `1:1405` |
| Stylish brands — Editorial spotlight | `1:1682` |
| Shop by brands — Variant 01 | `1:1429` |
| Shop by brands — Variant 02 | `1:1613` |
| Shop by brands — Variant 03 | `1:1568` |
| Previous reference — Luxe and Darveys | `1:1702` |
| Offers — Savings rail | `1:1462` |
| Offers — Discount cards | `1:1549` |
| Offers — Category editorial | `1:1524` |
| Activewear — Movement Inspiration | `1:1766` |
| Collection Spotlight — Luxe | `1:1820` |
| Stores — Global Fashion | `1:1853` |
| Sneakerland — Sneaker Style Guide | `1:1738` |
| Offers Zone — Sneaker Picks | `1:1792` |

Variants of one widget become **one view with a `variant` parameter** (Stylish brands 01 / 02 / 03 / editorial; Shop by brands 01 / 02 / 03; Offers rail / cards / category editorial).

### 03 · Homepage concepts — Editorial & personalisation (section `2:214`)
| Widget | Node |
|---|---|
| Homepage opening | `1:141` |
| Personalisation / Tabbed rail | `1:82` |
| Homepage discovery | `1:45` |
| Stylist picks preview (opens the Stylists' feed) | `1:36` |
| Discover Stores destination | `1:63` |
| Additional destination | `1:76` |
| Personalised looks — Product rail concept | `1:589` |
| Personalised looks — Full-image concept | `1:653` |
| Occasion rail — For your next trip | `1:683` |

### 02 · Source widgets — Original explorations (section `2:213`) — reference + any widget without a redesign
| Widget | Node | Redesigned counterpart (by name; confirm visually) |
|---|---|---|
| Shop by occasion | `1:386` | Occasion rail `1:683` |
| Previous exploration | `1:361` | Luxe and Darveys `1:1702` |
| Your collections | `1:324` | none: build it (utility rail, shows only when the user has saved looks) |
| Curated fresh drops | `1:298` | New arrivals `1:1341` |
| Top selling categories | `1:267` | Trending styles `1:1316` |
| Activewear spotlight | `1:250` | Activewear `1:1766` |
| Fast fashion brand rail | `1:167` | Stylish / Shop by brands variants |
| Fast fashion collection cards | `1:211` | Offers variants |
| Brand in spotlight | `1:479` | Stylish brands — Editorial spotlight `1:1682` |
| Mehendi ready looks | `1:497` | none: build it (Shaadi family) |
| Complete wedding look | `1:660` | none: build it (Shaadi family) |
| Aachho product carousel | `1:438` | Stylish brands Variant 02 `1:1646` |
| Luxury hero banner (top-level frame) | `1:426` | Collection Spotlight — Luxe `1:1820` |

Also: **Recently viewed** (utility rail, appears only when there is history) from the app's own logic.

## 4. PRD guardrails (apply to every widget)

1. Each widget is a **self-contained module** with the **same top and bottom padding** (one constant, 40 pt on phones) and **light, uniform surfaces**. Dark is allowed only as an **inset** (caption bar, note, button), never as a full-bleed module surface. Surfaces: white, warm, linen, sage, blush, pink, lilac, sky.
2. **Left-aligned** text. No centred text blocks.
3. **Text never sits on a photograph.** Captions go below the image or in a flush caption bar. **No floating sticker tags**; a former sticker becomes an inline label.
4. **₹ savings lead** ("Save ₹1,000" with the struck MRP), not "% off" headlines.
5. **↗ only for editorial entries** (collection, campaign, look). Utility links ("View all deals", "Find your sole mate", "View all") are plain text links.
6. **No countdown, no GIF, no urgency** on Nexpress or anywhere else.
7. **First scroll** (hero + L2 lead-ins + a partly visible coupon strip) must fit one phone screen on iPhone SE (375×667), 15 (393×852) and Pro Max (430×932), with the caption below the hero image.
8. One consistent hierarchy; **Inter** carries UI, body and price. Editorial widget titles (What's the plan?, Revolve, Luxe, Hidden Gems, Winter, Shaadi, Bags, Stylist picks) use **Playfair Display**, a deliberate, reversible departure from the Typography rules (one token to revert). Heavy sans for Flash, Nexpress, Genz, Sneakerland. Brand wordmarks (Genz, Revolve, Luxe, Sneaker Land) are logos, not UI type.
9. **Different surface treatments from the Figma where the PRD asks**: Hidden Gems full dark green becomes pale sage with a dark inset note; Sneakerland navy header becomes white (the orange caption bar stays as an inset); Revolve's title box moves from the photo to **below** it; Genz "No rules club" becomes an inline label; the "50% off" banner leads with "Save up to ₹1,000".

## 5. Home composition

- **First scroll:** transparent top nav over the hero (hero slider, auto-advance, user-swipeable), L2 lead-in tiles, coupon strip partly visible.
- **Then, in order:** the 11 ordered-flow widgets (section 3 · 04), then the 01 and 03 widgets that earn a place (Trending styles, New arrivals, Stylish brands, Shop by brands, Offers, Activewear, Stores, Occasion rail, Personalised looks, Stylist picks preview, Recently viewed, Your collections). The order is **intent-driven** (registry of module ids with a base order per intent: browse, deal-hunt, occasion, repeat); the intent is simulated from local signals and labelled in settings.
- Below-the-fold modules are lazy (`LazyVStack`); images are downsampled to display size.

## 6. Navigation (Figma `6:853`)

**Top nav.** Transparent over the hero. NYKAA FASHION wordmark (SVG/PDF asset exported from the frame), search, bag, a four-block menu glyph, and the audience tabs **WOMENS · MENS · FOR YOU · KIDS** (active tab = hairline-framed block). Turns solid white once scrolled past ~48 pt, hides on scroll down and returns on scroll up. Non-home screens use the solid bar.
**Bottom nav.** Custom bar (hide the system tab bar): frosted dark bar (`.ultraThinMaterial` + dark tint) with **Home · Search · NF Edits · Wishlist** and a **separate Stores block**. The active item is a **solid white block** that slides to the tapped item (`matchedGeometryEffect`, 0.25 s ease-in-out, no spring). Light haptic on tap. Square, not pills. Respect the home-indicator safe area.

## 7. Interaction (high-end, purposeful)

Interaction must mean something. Allowed:
- **Shoppable pins** on the Luxe and Bags heroes: tap a pin to open a detail sheet (name, ₹ price, add to bag) with `.presentationDetents([.medium, .large])`. This is the signature move.
- **Tap-to-open chapters** in Nykaa Wali Shaadi (accordion).
- **Inline pincode check** in Nexpress (simulated result, no navigation).
- **Swipe rails** with snap (`scrollTargetBehavior(.viewAligned)`), partial next-card peek, in Flash finds, Sneakerland, Shop by brands, Occasion rail, Personalised looks.
- **Hearts** on sample and catalogue items: local, persisted toggle.
- **Nav block** sliding to the active item; **hero auto-advance** with pause on touch.
- **Haptics:** `.sensoryFeedback(.selection / .impact(weight: .light))` on taps and toggles.
- **Reduce Motion:** if `accessibilityReduceMotion` is on, disable auto-advance and slides; crossfade only.

Removed as decoration (do not build): parallax, kinetic wordmarks, tickers, count-up numbers, per-module fade-ups, hover/press zoom on images, bounce springs, scroll-progress bars, wipe-open images, invented section numbers.

## 8. Content honesty

Illustrative sample items (Flash, Bags, Sneakers) are labelled **"Illustrative prices"**. Simulated: delivery eligibility by pincode, personalisation order, saved looks, all commerce. Say so in the UI, not only in docs. Product photography exists for part of the catalogue; remaining products use a flat neutral placeholder, never a stock photo.

## 9. Other screens (fresh, flat, square — same system)

MVP screens: Home · Stylists' picks feed (saveable looks, Shop the look sheet, Trends / Occasions / Festive filter) · Seasonal destinations (winter-edit, party-store, nykaa-wali-shaadi) · Nexpress · Global collections (revolve, darveys, global-store) · Search · Wishlist · Stores · PDP · Bag · Checkout.
- **PDP:** full-bleed gallery with a counter below, then brand, name, ₹ price + saving, size and colour as square selectable blocks, a sticky full-width "Add to bag" bar, delivery note.
- **Bag:** flat rows, quantity steppers as square controls, flat summary, one primary full-width button.
- **Checkout:** address, delivery, payment as stacked flat sections; failure and recovery states for payment; order confirmation and tracking.
- Include edge, empty and error states only where they apply (empty bag, empty wishlist, no network, sold-out tile without opacity tricks).

## 10. Design tokens

- **Colours:** ink `#191919`, muted `#686565`, dark `#272421`, warm `#f7f4f1`, linen `#f3efea`, sage `#e8ede7`, blush `#f5efeb`, pink `#fbeef1`, lilac `#ece6f4`, sky `#e2edf1`, accent `#a3174f`, inset: lime `#e6f4a6`, navy `#0f2233`, slate `#3a413f`, plum `#56243a`, forest `#254035`, orange `#f08a57`. Offer, save, MRP and expiry colours: take from the web `globals.css` `--color-nf-*`.
- **Spacing (multiples of 2):** gutter 16, tile gap 8 / 12, module padding 40.
- **Type:** the 17 Typography-rules styles (`h1–h5`, `stb1–3`, `stm1–3`, `bl1–2`, `bs1–2`, `label-lg/sm`) plus `display`, `title`, `hero` for campaign titles. Take exact sizes and line heights from frame `1:3735` and the web `globals.css` `type-*` classes. Bundle Inter and Playfair Display, register in `UIAppFonts`, and use `Font.custom(_, size:, relativeTo:)` so Dynamic Type works. Minimum body 12 pt; labels 11–12 pt, never 10.
- Light mode only (`UIUserInterfaceStyle = Light`) for the MVP.

## 11. Architecture

SwiftUI, **iOS 17+**, Swift 5.10+, `@Observable`, `NavigationStack`, Swift Package modules: `DesignSystem` (tokens, type, square primitives, `ModuleSection`), `Widgets` (one view per widget, `WidgetRegistry`), `Features` (Home, Feed, Destinations, Search, Wishlist, Stores, PDP, Bag, Checkout), `Data` (Codable models, mock repository seeded from `home.json`, local stores for hearts / saved looks / bag). A single `SquareButtonStyle`, `SquareChip`, `Photo(aspect:)` and `Caption` primitive; **no widget draws its own rounded shape**. Offline-first mock data; a repository protocol so a real API drops in later. Analytics events as a protocol with a logging implementation: `home_module_click`, `sample_save`, `look_save`, `look_add`, `season_switch`, `nexpress_check`.

## 12. Accessibility and performance

VoiceOver labels on every image-led control, 44×44 pt minimum hit targets (pads are invisible; visuals stay square), Dynamic Type up to AX3 without truncating prices, contrast WCAG AA (no `opacity` tricks on text; sold-out is a label), logical focus order, Reduce Motion honoured. Targets: hero visible < 1.0 s from launch on iPhone 12, 60 fps scroll, no layout thrash.

## 13. Verification (build it, then prove it)

1. **Square audit (CI script):** fail the build on `RoundedRectangle`, `Capsule`, `.cornerRadius(`, `Circle()` used as a container, `UnevenRoundedRectangle` in app code.
2. **Snapshot tests** of every widget in the Gallery on iPhone SE, 15 and Pro Max.
3. **XCUITest:** first scroll fits one screen on three sizes; the 11 ordered widgets appear in order; no centred text, no text over photos, no floating tags (assert via accessibility identifiers on photo containers); Flash shows "Save ₹…"; Nexpress has no countdown; pins open the sheet; chapters expand; pincode states; nav block follows taps; top nav turns solid after scrolling; bottom nav has 5 items.
4. `performAccessibilityAudit()` on Home, PDP, Bag, Checkout.
5. Compare each widget to its Figma screenshot at the same width and fix every in-scope mismatch.

## 14. Scope

**MVP:** everything above with mock data, all widgets from sections 01, 03, 04 on the Home, the Gallery for section 02, PDP / Bag / Checkout flows with mock commerce.
**Later:** real API and CMS, real delivery eligibility (SKU × pincode), real personalisation, push, deep links and universal links, approved brand logos, iPad, dark mode, localisation, widget extension / Live Activities, manual VoiceOver and device-matrix passes.

## 15. Deliverables

A building Xcode project, `README.md` (run instructions), `docs/DECISIONS.md` (every judgement call and any conflict between sources with the call made), `docs/WIDGETS.md` (table: widget → Figma node → view → what the PRD changed), the CI lint script, and a short list of what is **not** built. Report honestly: if a check fails or a widget is approximated, say so.

Working style: be concise, challenge assumptions that weaken the outcome, flag blind spots, and keep MVP and later-phase scope separate.
