# Nykaa Fashion — iOS

Native SwiftUI app (iPhone, portrait, **light mode only**, iOS 26.2). The home is built from the
**NFHP26 Figma widgets** (file `uvoPHvlGQ9h6D0hy9bA94q`), square and editorial, following the build brief
in `docs/BRIEF.md`. This folder is self-contained and independent of the web prototype in the repo root.

> **Not compiled yet.** It was written in an environment with no Xcode. The logic layer is compiled and
> tested on Linux; the SwiftUI layer is only syntax-checked. Expect a few compile fixes on the first build.

## Run it (Mac, Xcode 26.2+)

```bash
./ios/scripts/setup-xcode.sh    # checks Xcode, installs XcodeGen, generates the project, opens it
```

Pick an iPhone simulator (iOS 26.2+) and press ⌘R. ⌘U runs the tests. Set your Team and bundle ID in
`project.yml` (both marked `TODO`) before running on a device.

## Structure

```
project.yml                  XcodeGen spec (the .xcodeproj is generated and git-ignored)
Config/Info.plist            PARTIAL plist: UIAppFonts + UIUserInterfaceStyle=Light, merged with generated keys
NykaaFashion/
  App/                       RootView (tab container + custom BottomNav), TopNav, router, WidgetActions
  DesignSystem/
    Tokens/                  DSColor/DSSurface/DSInset · DSTextStyle (Inter + Playfair) · spacing · fonts
    Primitives/              Photo, SquareButtonStyle, SquareChip, TextLink, Caption, ModuleSection, SaveButton …
    Components/              NykaaFashionLogo
  Widgets/                   one SwiftUI view + Codable model per widget, plus WidgetRegistry
  Features/                  Home (the intent-ordered spine) and the screens that follow
  Data/                      Destination, analytics events, module registry + mock repository, FavouritesStore
  Core/                      INR formatting, API client, logging — no UI
  Resources/                 Fonts, Photos (imported from Figma), Assets.xcassets
NykaaFashionTests/           logic tests (Linux-compilable) + font tests (run in Xcode)
docs/                        BRIEF.md · DECISIONS.md · WIDGETS.md · WIDGET_BUILD_GUIDE.md · PRD_TEXT.txt
scripts/                     setup-xcode.sh · import-photo.sh · import-svg.sh · square_audit.sh
```

Dependencies point one way: `Widgets → DesignSystem → Core`, `Features → Widgets`, `App → everything`.

## The design rules (enforced, not just stated)

- **Square.** Zero corner radius on everything. `scripts/square_audit.sh` fails on `RoundedRectangle`, `Capsule`,
  `Circle()`, `.cornerRadius`, glass or bordered button styles. Run it before every commit.
- **Text never sits on a photograph**; captions go below. Left-aligned. No sticker tags, no countdowns.
- **Type**: Inter Display for UI, body and price; Playfair Display (unmodified variable font) for editorial widget
  titles. Always through `.dsText(_:)`. Nothing below 11pt.
- **One module padding** (40pt) and light uniform surfaces; dark only as an inset.
- **Honest content**: illustrative prices and simulated behaviour are labelled in the UI.

## Building a widget

Read `docs/WIDGET_BUILD_GUIDE.md`. In short: read the widget's Figma node, import its photography with
`scripts/import-photo.sh`, build one SwiftUI view from the primitives, add the registry line, update `docs/WIDGETS.md`.

## Where things stand

See `docs/WIDGETS.md` for every widget's Figma node and status, and `docs/DECISIONS.md` for each judgement call
and every conflict between sources (the brief supersedes the earlier One-Moment-style direction). Milestones:

| | | |
|---|---|---|
| M1 | Foundation, navigation, home shell, first scroll + the 11 ordered-flow widgets | in progress |
| M2 | The remaining widgets (sections 01, 03, 02) + the debug Widget Gallery | not started |
| M3 | Other screens: Stylists' feed, destinations, Nexpress, global, search, wishlist, stores, PDP, bag, checkout | not started |
| M4 | Snapshot tests, XCUITest, accessibility audits, CI | not started (needs Xcode) |

## Native frameworks

SwiftUI, UIKit (interop, `UIImage`), ImageIO (photo downsampling), CoreText (font registration), Observation,
Foundation / URLSession, os (logging). More (AuthenticationServices, UserNotifications, PhotosUI …) are added when a
designed feature needs them.
