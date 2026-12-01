# Decisions

Every judgement call, and every conflict between sources with the call made. Order of
authority when sources disagree (brief §1): **PRD guardrails → Widgets page → Typography
rules → image library**, then the brief's own text, then earlier direction in this project.

| # | Decision | Why / what it replaces |
|---|---|---|
| D1 | **The brief supersedes the earlier iOS direction.** The One-Moment-style top bar (glass search circle, collapsing logo, blur gradient), the rounded components, the five placeholder tabs and the type-scale gallery were removed. | The brief sets square geometry, no glass, a different nav (wordmark · search · bag · menu glyph · audience tabs) and a custom bottom bar. They remain in git history at `2b40216`. |
| D2 | **Custom bottom nav, no system tab bar.** Five tabs are kept alive side by side in a `ZStack` (each with its own `NavigationStack`); `BottomNav` sits in the bottom safe-area inset. | The design is square and frosted-dark; the system bar can't be. Avoids relying on hiding the tab bar. |
| D3 | **One app target, module boundaries as folders** (`DesignSystem/`, `Widgets/`, `Features/`, `Data/`) instead of Swift Package modules. | The brief asks for packages. Without Xcode here, `public` access boilerplate across modules is the likeliest source of unverifiable compile errors. Folders keep the same dependency direction; extraction to packages is mechanical later. |
| D4 | **Deployment target stays iOS 26.2** (brief says iOS 17+). | Earlier decision, a superset of the brief's floor. |
| D5 | **UI typeface is Inter Display**, not plain Inter. | Earlier decision (the app's primary typeface). The Typography page says Inter, and its layers are Inter Semi Bold. |
| D6 | **Playfair Display is bundled as the UNMODIFIED variable font**, Regular instance only. | Its licence reserves the name "Playfair Display", so re-cutting static instances would be a modification. The Widgets page only uses Regular. File renamed to `PlayfairDisplay-Variable.ttf` (no brackets). |
| D7 | **No text below 11pt.** Body Small 2 (Figma 10/13) → 12/15.6; Label Small (10/13) → 11/14.3. | PRD: "minimum body 12pt, labels 11–12pt, never 10". The PRD ranks above the Typography page. |
| D8 | **Light mode only** (`UIUserInterfaceStyle = Light` in the partial Info.plist). | Brief §10. Resolves the earlier open question about the white logo (it is tinted white over the hero, ink on the solid bar). |
| D9 | **The home hero keeps its caption BELOW the image**, even though the Figma Navigation frame puts "LUXURY / Shop now" on the photograph. | PRD guardrail 3 (text never sits on a photograph). The Navigation frame only governs the nav. |
| D10 | **The web repo's content files are not available** (`nf-home.ts`, `public/img/nf/**`, `scripts/nf/` do not exist in this repo or its branches). Copy, prices, pins and photography come from the Figma file. | The brief makes them optional ("if the web repo is available"). |
| D11 | **Offer / save / MRP / expiry colours** (brief: "take from the web `globals.css` `--color-nf-*`") default to ink and the accent `#a3174f`. | The web stylesheet is not in this repo. Replace when the values are available. |
| D12 | **Navy `#0f2233`** (brief §10) is used for the "navy" inset; the Figma widgets draw their actions in `#001325`. | The brief's token table is authoritative; the two are visually near-identical. |
| D13 | **Photography pipeline**: Figma asset → `scripts/import-photo.sh` → `Resources/Photos/<name>.jpg`, loaded by `Photo` with ImageIO downsampling to display size. Missing photos render a flat neutral block, never a stock image. | Brief §5 and §8. |
| D14 | **Fonts are registered twice**: `UIAppFonts` in the partial plist, plus a launch-time fallback (`DSFontRegistry`). A Debug row used to show the result; `FontTests` check the built plist. | Font registration fails silently. |
| D15 | **Home ordering is simulated** (`MockHomeRepository`): `browse` is the base order; other intents promote a few modules after the first scroll. Recently viewed / Your collections appear only with history. | Brief §5. Labelled as simulated wherever shown (settings, milestone 3). |
| D16 | **The "Home Page Old" frame (`20:2091`) is ignored.** | Brief hard rule 1: no old layouts. |
| D17 | **Square audit** (`scripts/square_audit.sh`) bans `RoundedRectangle`, `Capsule`, `Circle()`, `.cornerRadius`, `UnevenRoundedRectangle`, glass and bordered button styles. The system back button (a glass circle) is replaced by a square `ScreenBar`; sheets set `presentationCornerRadius(0)`. | Brief §2 and §13.1. |
| D18 | **Savings lead, computed.** Flash finds' banner headline ("Save up to ₹X") is derived from the products on the rail, never typed in, so it cannot promise more than the rail shows. Sample prices are the Figma node's own (₹1,000 / ₹400 / ₹600 off), not the PRD §05 triples. | PRD guardrails: ₹ savings lead, no percentage stickers, no overstated claims. The §05 numbers belong to the Aachho and Offers rails and would contradict a ₹1,000 banner. |
| D19 | **↗ is for editorial entries only.** Utility links ("View all deals") are plain `TextLink`s; the Nexpress "Discover" action carries no arrow. "Explore" and the two Nexpress sub-edits keep it. | Brief §7 rule 5. The Figma button draws an arrow; the brief ranks above it. |
| D20 | **Analytics never carry a full pincode.** `nexpressCheck` takes `pincodePrefix` (first 3 digits, the delivery region). | A 6-digit pincode is personal data and the check needs nothing finer. |
| D21 | **The Nexpress pincode check is simulated and says so.** A fixed list of ten sample prefixes decides "eligible"; the UI states "Simulated check" and each result says "Simulated result." The home scroll view dismisses the keyboard on scroll because the number pad has no return key. | Brief: no fake behaviour presented as real. |

## Open

- Hero slide content and count (the nav frame shows 5 indicators; only the luxury campaign is fully designed).
- Playfair hero size (`editorialHero` is 56pt, a starting value).
- Real `--color-nf-*` values (D11).
