import Foundation

/// The font files bundled with the app.
///
///  - **Inter Display** (SIL OFL 1.1) carries UI, body and price.
///  - **Playfair Display** (SIL OFL 1.1) carries editorial widget titles — a
///    deliberate, reversible departure from the Typography rules (see
///    docs/DECISIONS.md). It is bundled as the UNMODIFIED variable font: its
///    licence reserves the name "Playfair Display", so it is not re-cut into
///    static instances. Only the default (Regular) instance is used, which is the
///    weight the design specifies.
///
/// The raw value is the font's PostScript name, which is what `Font.custom` and
/// `UIFont(name:)` look up. A wrong name does not fail — it silently falls back
/// to the system font — so `FontTests` (⌘U) checks every face is really loaded.
///
/// Adding a weight takes four agreeing steps: the file in `Resources/Fonts/`,
/// its name in `Config/Info.plist` (`UIAppFonts`), a case here, a use in a style.
enum DSFontFace: String, CaseIterable {
    case regular = "InterDisplay-Regular"
    case medium = "InterDisplay-Medium"
    case semibold = "InterDisplay-SemiBold"
    case playfair = "PlayfairDisplay-Regular"

    var postScriptName: String { rawValue }

    /// The file's name in the bundle, as listed under `UIAppFonts`.
    var fileName: String {
        switch self {
        case .playfair: "PlayfairDisplay-Variable.ttf"
        default: rawValue + ".ttf"
        }
    }

    /// The weight's name as the type scale documents it.
    var weightName: String {
        switch self {
        case .regular, .playfair: "Regular"
        case .medium: "Medium"
        case .semibold: "SemiBold"
        }
    }

    /// Natural line height as a multiple of the font size:
    /// (ascender − descender + line gap) / units-per-em, read from the font files.
    /// SwiftUI can't set an exact line height, so `DSTextStyle` adds the
    /// difference as line spacing. `FontTests` checks this against the real `UIFont`.
    ///   Inter Display: (1984 + 494) / 2048 = 1.21 — identical in hhea, typo and win.
    ///   Playfair Display: 1.333.
    var naturalLineHeightRatio: CGFloat {
        switch self {
        case .playfair: 1.333
        default: 1.21
        }
    }
}
