import SwiftUI

extension Color {
    /// 0xRRGGBB, sRGB.
    init(hex: UInt32) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: 1
        )
    }
}

/// The palette (brief §10). Light mode only for the MVP (`UIUserInterfaceStyle = Light`).
/// Components read these tokens, never literals.
enum DSColor {
    // MARK: Text
    static let ink = Color(hex: 0x191919)
    static let muted = Color(hex: 0x686565)
    static let dark = Color(hex: 0x272421)
    static let white = Color.white
    /// The page behind everything: plain white (light mode only). Modules paint their own `DSSurface` on top.
    static let background = Color.white

    static let textPrimary = ink
    static let textSecondary = muted
    /// Text and icons on a dark inset or over a photograph's scrim.
    static let onDark = Color.white

    /// The legibility scrim behind the transparent top nav, under its `LinearBlur`: a light tint
    /// at the top edge fading to clear. (Figma 20:2633 draws solid black fading to clear with a
    /// 0px blur; with a real blur the tint can be lighter. Tune here.)
    static let scrim = Color.black.opacity(0.3)

    // MARK: Navigation (Figma 20:2633 top nav, 20:2595 bottom nav)
    /// Inactive audience labels over the hero (Figma: white at 80%).
    static let onDarkMuted = Color.white.opacity(0.8)
    /// The active audience block over the hero, and the tint of the main bottom-nav block (Figma: black at 20%).
    static let navTint = Color.black.opacity(0.2)
    /// The tint of the separate Stores block (Figma: black at 50%).
    static let navTintStrong = Color.black.opacity(0.5)
    /// The 1pt frame on the active audience block over the hero (Figma: white at 30%).
    static let navEdge = Color.white.opacity(0.3)

    // MARK: Brand
    /// Nykaa pink, used with restraint.
    static let accent = Color(hex: 0xA3174F)

    // MARK: Lines and placeholders
    /// The only line colour. Hairlines appear on ruled lists and the Flash banner divider only.
    static let hairline = Color(hex: 0xDDD8D2)
    /// Flat neutral shown where photography doesn't exist yet — never a stock photo.
    static let placeholder = Color(hex: 0xECE8E3)
}

/// The light, uniform surfaces a module may sit on. Dark is allowed only as an
/// INSET (`DSInset`), never as a full-bleed module surface.
enum DSSurface: String, CaseIterable, Codable {
    case white, warm, linen, sage, blush, pink, lilac, sky

    var color: Color {
        switch self {
        case .white: Color.white
        case .warm: Color(hex: 0xF7F4F1)
        case .linen: Color(hex: 0xF3EFEA)
        case .sage: Color(hex: 0xE8EDE7)
        case .blush: Color(hex: 0xF5EFEB)
        case .pink: Color(hex: 0xFBEEF1)
        case .lilac: Color(hex: 0xECE6F4)
        case .sky: Color(hex: 0xE2EDF1)
        }
    }
}

/// Dark or saturated colour fields that may sit INSIDE a module: a caption bar,
/// a note, a button.
enum DSInset: String, CaseIterable, Codable {
    case lime, navy, slate, plum, forest, orange, ink

    var color: Color {
        switch self {
        case .lime: Color(hex: 0xE6F4A6)
        case .navy: Color(hex: 0x0F2233)
        case .slate: Color(hex: 0x3A413F)
        case .plum: Color(hex: 0x56243A)
        case .forest: Color(hex: 0x254035)
        case .orange: Color(hex: 0xF08A57)
        case .ink: DSColor.ink
        }
    }

    /// Readable text on this inset (WCAG AA): the two light insets take ink.
    var textColor: Color {
        switch self {
        case .lime, .orange: DSColor.ink
        default: DSColor.onDark
        }
    }
}
