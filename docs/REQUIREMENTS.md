# Nykaa Fashion Home 2027 — all requirements

Everything asked for in this project, in one place, with where it stands. Source files: Figma `uvoPHvlGQ9h6D0hy9bA94q` (NFHP26), image library `Mj8oos8GHlgEeY4fKgrJpY`, `docs/PRD.md`, `docs/HOME_2027.md`.

Status: **Done** · **Partial** · **Open** (not yet built). Last updated after the all-widgets build (141/141 home checks, 90/90 preview checks).

## A. Scope and sources

| # | Requirement | Status |
|---|---|---|
| A1 | Build a premium, mobile-first, highly interactive Nykaa Fashion home from the Figma file, using the image library and the PRD photos | Done (first version); widened by A3 |
| A2 | Work in the existing Next 16 / Tailwind v4 / Framer Motion codebase | Done |
| A3 | **Hard rule: use only the widgets on the Figma Widgets page (`0:1`) and modify them per the PRD. Use all of them** (4 sections, 51 frames; inventory below) | **Done**: all 51 frames are accounted for in `/widgets`; 35 modules on the home. Eleven frames are folded into a sibling (original vs redesign) and one concept (1:653) is library-only, as listed in the spec |
| A4 | **Do not touch or conflict with the older design.** The new home is a fresh, isolated build; the old home is kept at `/classic` | Done |
| A5 | Brand is Nykaa Fashion (the brief once said Nike; Nike is an interaction reference only) | Done |
| A6 | **Mobile web only** (desktop is out of scope) | Done (desktop still works, not tuned) |
| A7 | Publish an Artifact of the new home | Done (v5, https://claude.ai/artifact/CcX1jXSNF1CC9HWBeAmwYk), with all 33 home modules; the widget library route exists in the app only |
| A8 | Build the same on **iOS** | Prompt written (`docs/IOS_BUILD_PROMPT.md`); app not built |
| A9 | iOS: **do not use any old design layout** | In the prompt |

## B. Visual direction (design update brief)

| # | Requirement | Status |
|---|---|---|
| B1 | **Square corners everywhere, strict**: no pills, no rounded cards, images, banners, search, nav, modals or chips (radius 0) | Done (global rule + 9-page scan) |
| B2 | Flat, editorial, image-led compositions; asymmetric / variable grids | Done |
| B3 | Avoid excessive shadows, gradients, decorative floating cards, repetitive grids, unnecessary borders | Done |
| B4 | Apply to **all screens**: home, PDP, cart, checkout | **Partial**: squared by the global rule; PDP, bag and checkout hierarchy not redesigned |
| B5 | Preserve existing components and functionality; evolve their visual expression | Done |
| B6 | Cart and checkout as flat rows with square buttons | Partial (global rule only) |
| B7 | Reference-led: modern fashion-app mockups and editorial long-form layouts (Mango, YEBOUN, SIR, Moderne, Infini) | Done on the home |
| B8 | "Looks very basic / non-modern" and "boring UI and interaction" → richer, high-end feel | Done, then tempered by C-section unslop |
| B9 | **Unslop**: remove generic AI defaults, keep brand-mandated and accessibility-required things | Done (v4 pass) |

## C. Navigation

| # | Requirement | Status |
|---|---|---|
| C1 | Top nav like Figma `6:853` (transparent over hero, wordmark, search, bag, menu glyph, audience tabs; solid on scroll; hides on scroll down) | Done |
| C2 | Bottom nav like `6:853` (frosted dark bar, Home · Search · NF Edits · Wishlist, separate Stores block, active = solid block), square | Done |

## D. Interaction

| # | Requirement | Status |
|---|---|---|
| D1 | High-end interaction **inside the Widgets-page widgets** | Done, narrowed to purposeful motion |
| D2 | Kept: shoppable pins (Luxe, Bags), Shaadi chapters, inline pincode check, nav block, hero auto-advance, persisted hearts | Done |
| D3 | Removed as decoration: parallax, kinetic wordmarks, ticker, count-up, hover zoom, bounce springs, progress bar, per-module fade-ups | Done |
| D4 | Reduced motion respected | Done |

## E. PRD guardrails

| # | Requirement | Status |
|---|---|---|
| E1 | Each widget is a self-contained module with uniform top and bottom padding, light uniform surfaces; dark only as an inset | Done |
| E2 | Left-aligned text | Done |
| E3 | Text never on photographs; captions below; no floating sticker tags | Done |
| E4 | ₹ savings lead, not "% off" | Done |
| E5 | ↗ only on editorial entries; utility links are plain text | Done |
| E6 | No countdown, GIF or urgency on Nexpress | Done |
| E7 | First scroll = hero + L2 lead-ins + partly visible coupon strip, on one phone screen | Done (360×640, 390×844, 430×932) |
| E8 | One type hierarchy (17 Typography-rules styles, Inter); editorial widget titles in Playfair Display as a flagged, reversible deviation | Done |
| E9 | PRD changes on specific widgets: Hidden Gems green → sage with dark inset; Sneakerland navy header → white; Revolve title box below the photo; Genz sticker → inline label; "Save up to ₹1,000" banner | Done |

## F. Honesty and quality

| # | Requirement | Status |
|---|---|---|
| F1 | Simulated things labelled in the UI (illustrative prices, pincode check, personalisation, saved looks) | Done |
| F2 | Verified: typecheck, lint, data checks, 115-check home QA, journeys, overflow, keyboard, axe, vitals | Done (re-run after each change) |
| F3 | Report outcomes faithfully; say what is not built | Ongoing |

## G. How to work (standing preferences)

Senior product and design partner, not task executor. Concise, structured, no filler. Challenge assumptions, flag blind spots, keep suggestions proportional. MVP vs later-phase scope always separated. For UX work state flow, primary / secondary actions and edge, empty and error states (only where they apply). Technical recommendations carry the tradeoff.

## H. Widgets-page inventory (the "use all" requirement)

| Section | Frames | Node ids |
|---|---|---|
| **04 · Ordered flow** (built) | What's the plan?, Flash finds, Nexpress, Genz, Revolve, Luxe, Hidden Gems, Winter Store, Nykaa Wali Shaadi, Bags takeover, Sneakerland | `1:1014` `1:1033` `1:1052` `1:926` `1:948` `1:971` `1:990` `1:896` `1:914` `1:825` `1:855` |
| **01 · Redesigned** (18) | Trending styles, New arrivals, Stylish brands 01 / 02 (Aachho & August) / 03 / Editorial spotlight, Shop by brands 01 / 02 / 03, Luxe and Darveys, Offers (Savings rail / Discount cards / Category editorial), Activewear, Collection Spotlight Luxe, Stores Global Fashion, Sneakerland Style Guide, Offers Zone Sneaker Picks | `1:1316` `1:1341` `1:1381` `1:1646` `1:1405` `1:1682` `1:1429` `1:1613` `1:1568` `1:1702` `1:1462` `1:1549` `1:1524` `1:1766` `1:1820` `1:1853` `1:1738` `1:1792` |
| **03 · Concepts** (9) | Homepage opening, Personalisation / Tabbed rail, Homepage discovery, Stylist picks preview (built), Discover Stores, Additional destination, Personalised looks (product rail / full-image), Occasion rail | `1:141` `1:82` `1:45` `1:36` `1:63` `1:76` `1:589` `1:653` `1:683` |
| **02 · Original explorations** (12 + banner) | Shop by occasion, Previous exploration, Your collections, Curated fresh drops, Top selling categories, Activewear spotlight, Fast fashion brand rail, Fast fashion collection cards, Brand in spotlight, Mehendi ready looks, Complete wedding look, Aachho product carousel, Luxury hero banner | `1:386` `1:361` `1:324` `1:298` `1:267` `1:250` `1:167` `1:211` `1:479` `1:497` `1:660` `1:438` `1:426` |

Section 01 is the redesign of most of section 02. Where both exist, the redesign is the canonical version; the originals without a redesign are built too.

## MVP vs later

**MVP (now):** every widget above on mweb (home + `/widgets` library); square, flat, editorial; PRD guardrails; nav from `6:853`; hosted Artifact preview; iOS prompt.
**Later:** deeper PDP / bag / checkout redesign; real SKUs, pricing, eligibility and personalisation; approved brand logos; the iOS app itself; desktop tuning; manual screen-reader and device-matrix passes.
