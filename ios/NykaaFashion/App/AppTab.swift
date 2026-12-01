import Foundation

/// The bottom navigation (Figma "Navigation" › Bottom Nav): four items in one
/// bar plus a separate Stores block. There is no Bag or Profile tab — the bag
/// lives in the top nav.
enum AppTab: String, CaseIterable, Identifiable, Hashable {
    case home, search, edits, wishlist, stores

    var id: String { rawValue }

    var title: String {
        switch self {
        case .home: "Home"
        case .search: "Search"
        case .edits: "NF Edits"
        case .wishlist: "Wishlist"
        case .stores: "Stores"
        }
    }

    /// The Figma icon: an SVG in the asset catalogue, template-tinted (white, or navy when
    /// the item is selected). One glyph per tab; the selected state is the white block.
    var iconName: String {
        switch self {
        case .home: "nav-home"
        case .search: "nav-search"
        case .edits: "nav-edits"
        case .wishlist: "nav-wishlist"
        case .stores: "nav-stores"
        }
    }

    /// Stores is its own block, apart from the main bar.
    static let mainBar: [AppTab] = [.home, .search, .edits, .wishlist]
}

/// The audience tabs in the top nav: WOMENS · MENS · FOR YOU · KIDS.
enum Audience: String, CaseIterable, Identifiable, Hashable {
    case womens, mens, forYou, kids

    var id: String { rawValue }

    var title: String {
        switch self {
        case .womens: "WOMENS"
        case .mens: "MENS"
        case .forYou: "FOR YOU"
        case .kids: "KIDS"
        }
    }
}
