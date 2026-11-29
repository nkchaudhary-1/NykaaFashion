import Foundation

/// Spacing (brief §10): multiples of 2. Gutter 16, tile gap 8 / 12, module padding 40.
enum DSSpacing {
    static let xxs: CGFloat = 2
    static let xs: CGFloat = 4
    static let sm: CGFloat = 8
    static let md: CGFloat = 12
    static let lg: CGFloat = 16
    static let xl: CGFloat = 24
    static let xxl: CGFloat = 32
    static let xxxl: CGFloat = 48

    /// Horizontal screen margin.
    static let gutter: CGFloat = 16
    /// Gap between tiles in a grid or rail (the tight setting).
    static let tile: CGFloat = 8
    /// Gap between tiles (the roomier setting).
    static let tileLarge: CGFloat = 12
    /// Top AND bottom padding of every widget module — one constant, on phones.
    static let module: CGFloat = 40
}

/// There is no radius token: the brief sets zero corner radius on everything
/// (cards, buttons, chips, inputs, images, banners, nav, sheets, avatars).
/// `scripts/square_audit.sh` fails the build on any rounded shape.

/// Sizes that are accessibility requirements rather than style.
enum DSSize {
    /// Apple HIG minimum hit target. Visuals stay square and may be smaller; the
    /// hit area is padded invisibly to this.
    static let minTap: CGFloat = 44
}
