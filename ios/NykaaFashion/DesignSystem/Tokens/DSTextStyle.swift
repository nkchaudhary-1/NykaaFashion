import Foundation

/// The type scale: the 17 text styles on the Figma "Typography" token page
/// (file Mj8oos8GHlgEeY4fKgrJpY, node 6:2 → 10:105), with Figma's names.
///
/// Sizes, line heights and letter spacing are the exact values of the file's
/// typography variables (`font-size/…`, `line-height/…`, `letter-spacing/…`) —
/// the page's own labels round them ("40px" for a real 39.68). Plain data on
/// purpose, with no SwiftUI import, so the numbers are unit-tested.
///
/// DECIDED: the UI typeface is Inter Display (the app's primary typeface, confirmed
/// earlier). The NFHP26 Typography page says "Inter" and its layers are Inter
/// Semi Bold, so — unlike the earlier file — labels and layers agree on family and
/// weights. Two deliberate deviations, both from the PRD floor: Body Small 2 and
/// Label Small are never 10pt (see their comments).
///
/// Pairing guidance from the file: H1 hero · H2 section · H3 card/dashboard ·
/// H4 widget/compact · H5 label/micro.
struct DSTextStyle: Equatable {
    /// The Figma style name, e.g. "Heading H1 : 32".
    let name: String
    let face: DSFontFace
    /// Point size at the default Dynamic Type setting.
    let size: CGFloat
    /// Line height in points at the default Dynamic Type setting.
    let lineHeight: CGFloat
    /// Letter spacing in points (Figma "ls").
    let tracking: CGFloat
    /// Tabular (fixed-width) figures, for prices and other columns of numbers.
    var tabularFigures = false

    /// Extra spacing between lines that turns the font's natural line height
    /// into Figma's exact one. May be slightly negative for tight styles.
    var lineSpacingAdjustment: CGFloat {
        lineHeight - size * face.naturalLineHeightRatio
    }

    /// This style with tabular figures on.
    func tabular() -> DSTextStyle {
        var copy = self
        copy.tabularFigures = true
        return copy
    }

    /// This style in another face, e.g. a Medium cut of a semibold label. Size, line height
    /// and tracking stay; every Inter face shares the same natural line height.
    func withFace(_ newFace: DSFontFace) -> DSTextStyle {
        DSTextStyle(
            name: name, face: newFace, size: size, lineHeight: lineHeight,
            tracking: tracking, tabularFigures: tabularFigures
        )
    }

    /// This style with other letter spacing, for a spaced-out overline. Goes through the
    /// style (not a separate `.tracking` call) so `dsText` cannot override it.
    func withTracking(_ value: CGFloat) -> DSTextStyle {
        DSTextStyle(
            name: name, face: face, size: size, lineHeight: lineHeight,
            tracking: value, tabularFigures: tabularFigures
        )
    }

    /// "SemiBold · 32 / 39.68 · ls -0.25" — the same shape as the Figma labels.
    var specification: String {
        "\(face.weightName) · \(Self.trimmed(size)) / \(Self.trimmed(lineHeight)) · ls \(Self.trimmed(tracking))"
    }

    private static func trimmed(_ value: CGFloat) -> String {
        String(format: "%g", Double(value))
    }
}

// MARK: - The 17 styles, in the order of the Figma page

extension DSTextStyle {
    // Headings
    static let h1 = DSTextStyle(name: "Heading H1 : 32", face: .semibold, size: 32, lineHeight: 39.68, tracking: -0.25)
    static let h2 = DSTextStyle(name: "Heading H2 : 24", face: .semibold, size: 24, lineHeight: 29.76, tracking: -0.25)
    static let h3 = DSTextStyle(name: "Heading H3 : 20", face: .semibold, size: 20, lineHeight: 24, tracking: -0.25)
    static let h4 = DSTextStyle(name: "Heading H4 : 16", face: .semibold, size: 16, lineHeight: 19.2, tracking: -0.2)
    static let h5 = DSTextStyle(name: "Heading H5 : 14", face: .semibold, size: 14, lineHeight: 15.68, tracking: -0.2)

    // Subtitles — Medium
    static let subtitleMed1 = DSTextStyle(name: "Subtitle MED 1 : 16", face: .medium, size: 16, lineHeight: 19.2, tracking: -0.25)
    static let subtitleMed2 = DSTextStyle(name: "Subtitle MED 2 : 14", face: .medium, size: 14, lineHeight: 16.8, tracking: -0.25)
    static let subtitleMed3 = DSTextStyle(name: "Subtitle MED 3 : 12", face: .medium, size: 12, lineHeight: 13.92, tracking: -0.25)

    // Subtitles — SemiBold
    static let subtitleSB1 = DSTextStyle(name: "Subtitle SB 1 : 16", face: .semibold, size: 16, lineHeight: 19.2, tracking: -0.25)
    static let subtitleSB2 = DSTextStyle(name: "Subtitle SB 2 : 14", face: .semibold, size: 14, lineHeight: 16.8, tracking: -0.25)
    static let subtitleSB3 = DSTextStyle(name: "Subtitle SB 3 : 12", face: .semibold, size: 12, lineHeight: 13.92, tracking: -0.25)

    // Body
    static let bodyLarge1 = DSTextStyle(name: "Body Large 1 : 16", face: .regular, size: 16, lineHeight: 22.4, tracking: -0.25)
    static let bodyLarge2 = DSTextStyle(name: "Body Large 2 : 14", face: .regular, size: 14, lineHeight: 19.6, tracking: -0.25)
    static let bodySmall1 = DSTextStyle(name: "Body Small 1 : 12", face: .regular, size: 12, lineHeight: 15.6, tracking: 0)
    /// Figma defines this at 10 / 13. The PRD sets a hard floor — body 12pt, labels
    /// 11–12pt, "never 10" — and ranks above the Typography page, so it is 12 / 15.6
    /// here (identical to Body Small 1). Logged in docs/DECISIONS.md.
    static let bodySmall2 = DSTextStyle(name: "Body Small 2 : 10", face: .regular, size: 12, lineHeight: 15.6, tracking: 0)

    // Labels
    static let labelLarge = DSTextStyle(name: "Label Large", face: .semibold, size: 12, lineHeight: 15.6, tracking: 0)
    /// Figma: 10 / 13. PRD floor for labels is 11, so 11 / 14.3 (130%).
    static let labelSmall = DSTextStyle(name: "Label Small", face: .semibold, size: 11, lineHeight: 14.3, tracking: 0)

    // MARK: Editorial — Playfair Display Regular, line height 118%
    // The Widgets page sets widget titles in Playfair Display Regular with a line
    // height of 1.18 (26 "In Focus", 30 "Up to 50% off", 28 brand plates). These
    // are NOT on the Typography page: a deliberate, reversible departure — to revert,
    // point `face` at an Inter style (one place).

    /// Playfair at an arbitrary size with the Widgets page's 118% line height.
    /// Prefer the named styles below; use this only for a one-off size the design sets.
    static func playfair(_ size: CGFloat) -> DSTextStyle {
        DSTextStyle(name: "Playfair : \(Int(size))", face: .playfair, size: size, lineHeight: size * 1.18, tracking: 0)
    }

    static let editorialTitle = playfair(26)
    static let editorialDisplay = playfair(30)
    /// Campaign hero titles ("LUXURY"). 56pt is a starting value; confirm against the hero.
    static let editorialHero = playfair(56)

    /// All 17 Typography-page styles, in the order of that page — what the component gallery shows.
    static let all: [DSTextStyle] = [
        h1, h2, h3, h4,
        subtitleMed1, bodyLarge1, subtitleSB1,
        h5, subtitleMed2, bodyLarge2, subtitleSB2,
        subtitleMed3, bodySmall1, subtitleSB3,
        labelLarge, bodySmall2, labelSmall,
    ]
}
