# How to build a widget

For anyone (human or agent) adding a widget to the Nykaa Fashion iOS home. Read it once, then
follow it exactly: every widget has to read as one design system, and nothing here can be
compiled in the environment that wrote it, so the rules do the checking.

## 0. Read first

> `BRIEF.md` and `PRD_TEXT.txt` are **local-only copies** (git-excluded: internal product documents, not committed).
> They are restored from the Figma file / the user's brief if the working environment is rebuilt.

| What | Where |
|---|---|
| The brief (hard rules §0, visual direction §2, PRD guardrails §4, interaction §7, honesty §8, accessibility §12) | `ios/docs/BRIEF.md` |
| The PRD text from the Figma Requirements page (what changed, interaction, handoff notes per widget; sections 01–13) | `ios/docs/PRD_TEXT.txt` — `grep -n` for your widget's words |
| Decisions already made | `ios/docs/DECISIONS.md` |
| An existing widget as a pattern | `ios/NykaaFashion/Widgets/` (once any exist) |

**Order of authority when sources disagree: PRD guardrails → Widgets page → Typography rules →
image library.** Where the Figma draws something the PRD forbids (text on a photo, a sticker tag,
a pill, a dark full-bleed module), build what the PRD says and report the difference.

## 1. Figma workflow (file `uvoPHvlGQ9h6D0hy9bA94q`, page `0:1` "Widgets")

1. Load the tools: `ToolSearch` with `select:mcp__Figma__create_session,mcp__Figma__get_design_context,mcp__Figma__get_screenshot,mcp__Figma__get_metadata`.
2. `create_session` once for the file (`fileKey` above) with a one-line description of your widget.
3. `get_design_context` on your widget's node id, passing `sessionId`, `skillNames: "figma-design-to-code"`,
   `clientFrameworks: "swiftui"`, `clientLanguages: "swift"`. Use its **spacing, type sizes, structure and copy**,
   not only the screenshot. The code it returns is React+Tailwind: a reference to translate, never to copy.
   - If the response is "sparse" or too large (it may be saved to a file), call `get_metadata` for the node's
     children and request each visible child node separately.
   - Design frames are 360 or 390 wide; devices are 375 / 393 / 430. **Build fluid layouts** (fractions of the
     available width, `containerRelativeFrame`, flexible stacks), not fixed pixel widths.
4. `get_screenshot` of the node = your visual target. Compare against it when you finish.
5. Photography: the asset URLs in `get_design_context` are short-lived secrets. Import each right away and
   never write a URL into code or commit it:
   ```
   ./ios/scripts/import-photo.sh <url> nf-<widget>-<n> [max-width=1200]     # → Resources/Photos/<name>.jpg|png
   ./ios/scripts/import-svg.sh   <url> nf-<widget>-<name> original|template  # logos/icons → asset catalogue
   ```
   Names are lowercase-hyphen, unique across the project (use a `nf-<widget>-` prefix). Use ≤ 1200 wide for
   full-width images, ≤ 700 for tiles. If a photo is missing from Figma, use the `Photo` primitive with a name
   that doesn't exist yet — it renders a flat neutral block, which is the honest default. Never a stock photo.

## 2. What you create

One file: `ios/NykaaFashion/Widgets/<Name>Widget.swift`, holding:

```swift
struct <Name>WidgetModel: Codable { … }            // CMS-shaped: plain strings, numbers, ids, Destination
extension <Name>WidgetModel { static let sample = <Name>WidgetModel(…) }   // the Figma copy and prices

struct <Name>Widget: View {
    var model: <Name>WidgetModel = .sample
    var body: some View { ModuleSection(id: "<moduleId>", surface: …) { … } }
}
```

Variants of one widget are ONE view with a `variant` parameter. Split private subviews inside the file.
Do **not** edit any other file (tokens, primitives, registry, home, project) — report what you'd change.
The registry entry is added by the integrator; tell them the line: `case .<moduleId>: <Name>Widget()`.

## 3. The primitives (already built — use only these)

```swift
ModuleSection(id: "flash", surface: .warm) { … }     // 40pt top+bottom, full-width surface, left-aligned
.moduleGutter()                                      // 16pt horizontal padding for text
Photo("nf-flash-1", aspect: 4.0/5.0, contentMode: .fill, label: "Cream sport sneaker")   // aspect = width/height
Caption(overline:, title:, titleStyle: .subtitleSB2, subtitle:, subtitleStyle: .bodySmall1)   // text BELOW an image
SectionHeading(title:, subtitle:, titleStyle: .editorialTitle, linkTitle:, linkAction:)       // Playfair heading + utility link
Button("Add to bag") { … }.buttonStyle(.square(.primary | .secondary | .inverse, fullWidth: true))
SquareChip(title: "Clothing", isSelected: …) { … }
TextLink(title: "View all") { … }                    // utility link: plain text, no arrow
EditorialLink(title: "Shop the edit") { … }          // collection / campaign / look: the ONLY place ↗ appears
InlineLabel(text: "NO RULES CLUB")                   // a former sticker tag, as plain inline text
Hairline()                                           // ruled lists and the Flash banner divider ONLY
SaveButton(id: "sneaker-cream-1")                    // heart: persisted; put it in the caption row, not on the photo
```

Tokens: `DSColor.ink / muted / dark / white / onDark / accent / hairline / placeholder`, `DSSurface` (`.white .warm
.linen .sage .blush .pink .lilac .sky` — module backgrounds), `DSInset` (`.lime .navy .slate .plum .forest
.orange .ink` — dark or saturated fields INSIDE a module; use `.color` and `.textColor`), `DSSpacing.gutter(16) /
.tile(8) / .tileLarge(12) / .module(40)` and `.xs/.sm/.md/.lg/.xl`, `DSSize.minTap(44)`.

Type — only through `.dsText(_:)` (it carries face, size, tracking and exact line height):
`.h1 … .h5`, `.subtitleSB1/2/3`, `.subtitleMed1/2/3`, `.bodyLarge1/2`, `.bodySmall1/2`, `.labelLarge/.labelSmall`
(Inter), and the editorial Playfair styles `.editorialTitle (26)`, `.editorialDisplay (30)`, `.editorialHero (56)`,
`.playfair(size)` for a one-off size the design sets. Prices: `.subtitleSB1.tabular()` with
`PriceFormatter.string(Decimal)` (₹, Indian grouping). `Text(verbatim:)` or a `String` — never a localized key.
Add `.tracking(n)` to the `Text` BEFORE `.dsText` if the design needs extra tracking.

Actions — never build routes or call analytics yourself:
```swift
@Environment(\.widgetActions) private var actions
actions.open(.collection("luxe"), module: "luxe")      // Destination: .collection .category .brand .product .look
                                                       // .season .global .stylistsPicks .nexpress .offers .stores .bag .search
actions.track(.nexpressCheck(pincode: pin, eligible: ok))   // also .lookSave .lookAdd .seasonSwitch .sampleSave
```

Layout idioms: rails = `ScrollView(.horizontal)` + `LazyHStack` + `.scrollTargetLayout()` +
`.scrollTargetBehavior(.viewAligned)` + `.contentMargins(.horizontal, DSSpacing.gutter, for: .scrollContent)`, with a
partly visible next card; tile width as a fraction via `containerRelativeFrame(.horizontal) { w, _ in w * 0.78 }`.
Grids = `Grid`/`LazyVGrid`/`HStack` with `DSSpacing.tile`.

## 4. Hard rules (the audit and review check every one)

1. **Square.** No `RoundedRectangle`, `Capsule`, `Circle()`, `.cornerRadius`, `UnevenRoundedRectangle`, glass or bordered
   button styles. `Rectangle()` / `.clipShape(Rectangle())` only. `./ios/scripts/square_audit.sh` must pass.
2. **Left-aligned text.** No centred text blocks.
3. **Text never sits on a photograph.** Captions go below the image, or in a flush caption bar (a `DSInset` or
   surface block directly under/against the image). No overlays, no floating sticker tags, no gradients.
4. **₹ savings lead**: "Save ₹1,000" with the struck-through MRP — not "% off" headlines.
5. **↗ only for editorial entries**; utility links are plain text. **No countdowns, GIFs or urgency.**
6. **Module padding is the `ModuleSection` constant (40).** Light surfaces only; dark only as an inset.
7. **Different composition from the widgets next to it** (asymmetric grids, one large + two small, a flush mosaic,
   a ruled numbered list, staggered tiles) — never "a centred hero + three identical cards".
8. **Honest content.** Illustrative prices are labelled "Illustrative prices"; simulated behaviour says so in the UI.
9. **Accessibility.** `label:` on every `Photo` that carries meaning; every tappable thing is ≥ 44×44pt (the visual
   may be smaller — pad invisibly); Dynamic Type must not truncate prices; sold-out is a label, not reduced opacity;
   no text below 11pt; WCAG AA contrast (check text on every inset colour); a button is a real `Button`.
10. **Interaction only where it means something**: the signature moves in the brief (shoppable pins, accordion
    chapters, inline pincode, snapping rails, hearts). No parallax, tickers, count-ups, bounce springs, hover zoom,
    per-module fade-ups. Honour `@Environment(\.accessibilityReduceMotion)`.
11. **Fully offline**; copy and prices from Figma in `sample`.

### Lessons from the pilot widgets (read before you start)

- **Letter spacing goes through the style:** `.dsText(DSTextStyle.labelSmall.withTracking(0.9))`. A separate
  `.tracking(_:)` next to `.dsText` can be overridden by the style's own tracking.
- **Never put personal data in analytics.** A pincode, name or address is not an event parameter. Send the coarsest
  useful value (the 3-digit pincode prefix) or nothing.
- **A utility button carries no ↗**, just like a utility link. Only editorial entries (collection, campaign, look) do,
  even when the Figma draws an arrow on a button.
- **Hearts** are `SaveButton(id:)`, overlaid bottom-trailing on the caption block of a tile, never on the photo. Give
  the caption `.padding(.trailing, DSSize.minTap)` so the text clears it.
- **Savings are computed, not typed.** A headline like "Save up to ₹1,000" is derived from the products so it can't
  promise more than the rail shows; use the Figma node's own numbers for the sample.
- **A text field inside a module** needs a way to put the number pad away: the home scroll view already sets
  `.scrollDismissesKeyboard(.interactively)`, and a numeric field gets a keyboard "Done" button.
- **Repeated destinations are a smell.** If four controls open the same place, say so in your report so the design
  owner can drop some.
- **Price rows use `PriceLabel`**, wrapped in `ViewThatFits` with a stacked fallback so Dynamic Type never truncates one.
- **Pseudo-state in a lazy stack** (a typed pincode) can be lost if the module is recycled; mention it, don't work around it.

## 5. Check your own work before reporting

- `swiftc -parse ios/NykaaFashion/Widgets/<Name>Widget.swift` must pass (syntax only — there is no Xcode here). swiftc lives in a downloaded toolchain, so put it on PATH first:
  `export PATH="$(ls -d /tmp/claude-0/*/49fdff6a-4d5f-5caf-bd65-1644d161ccf1/scratchpad/swift-toolchain/swift-*/usr/bin | head -1):$PATH"`
  (if that directory doesn't exist yet, the toolchain is still downloading: do everything else first and retry; if it never appears, say so in your report).
- `./ios/scripts/square_audit.sh` must pass.
- Re-read your file against the screenshot and against §4, line by line. **A swiftc parse does not type-check
  SwiftUI** — so be conservative: use APIs you are certain exist on iOS 26, no invented modifiers, no unverified
  initialisers. If unsure whether something compiles, use the simpler construct.
- Do not run a build, commit, or push. The integrator does.

## 6. Report (keep it short — a table, not prose)

- Files created / photos imported (name, pixel size, KB).
- Figma node → view, and the module id.
- Every place you deviated from the Figma because of the PRD or a hard rule, and why.
- Every type style used that is NOT an existing token (e.g. a one-off `.playfair(34)`), with the Figma value.
- Any colour in the Figma you couldn't map to a token (value + where).
- Interactions built, and anything simulated (and the label you put in the UI).
- Anything approximated or unverified, and any question for the design owner.
