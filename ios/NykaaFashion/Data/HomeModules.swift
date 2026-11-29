import Foundation

/// Every module the home can show. The CMS-shaped registry: the home asks the
/// repository for an ORDER of module ids, and `WidgetRegistry` turns each into a view.
enum ModuleID: String, CaseIterable, Codable, Identifiable {
    // First scroll: hero slider, L2 lead-in tiles, partly visible coupon strip.
    case firstScroll

    // 04 · Homepage continuation — the ordered flow (the home's spine, in this order).
    case whatsThePlan, flashFinds, nexpress, genz, revolve, luxe, hiddenGems
    case winterStore, nykaaWaliShaadi, bagsTakeover, sneakerland

    // 01 / 03 widgets that earn a place on the home.
    case trendingStyles, newArrivals, stylishBrands, shopByBrands, offers
    case activewear, stores, occasionRail, personalisedLooks, stylistPicks

    // Utility rails that appear only when the app has something to show.
    case recentlyViewed, yourCollections

    var id: String { rawValue }

    /// The spine: shown in exactly this order for a browsing user.
    static let orderedFlow: [ModuleID] = [
        .whatsThePlan, .flashFinds, .nexpress, .genz, .revolve, .luxe, .hiddenGems,
        .winterStore, .nykaaWaliShaadi, .bagsTakeover, .sneakerland,
    ]

    /// Modules that need local history to be worth showing.
    var isConditional: Bool { self == .recentlyViewed || self == .yourCollections }

    /// The widget's name as the Figma Widgets page and the brief call it.
    var title: String {
        switch self {
        case .firstScroll: "First scroll"
        case .whatsThePlan: "What's the plan?"
        case .flashFinds: "Flash finds · Price crash"
        case .nexpress: "Nexpress discovery"
        case .genz: "Genz collection"
        case .revolve: "Revolve collection"
        case .luxe: "Luxe collection"
        case .hiddenGems: "Hidden Gems"
        case .winterStore: "Winter Store"
        case .nykaaWaliShaadi: "Nykaa Wali Shaadi"
        case .bagsTakeover: "Category takeover · Bags"
        case .sneakerland: "Sneakerland"
        case .trendingStyles: "Trending styles"
        case .newArrivals: "New arrivals"
        case .stylishBrands: "Stylish brands"
        case .shopByBrands: "Shop by brands"
        case .offers: "Offers"
        case .activewear: "Activewear"
        case .stores: "Stores · Global Fashion"
        case .occasionRail: "Occasion rail"
        case .personalisedLooks: "Personalised looks"
        case .stylistPicks: "Stylist picks"
        case .recentlyViewed: "Recently viewed"
        case .yourCollections: "Your collections"
        }
    }
}

/// What the user seems to be here for. SIMULATED from local signals and labelled
/// as such in settings (brief §5, §8) — there is no recommender.
enum HomeIntent: String, CaseIterable, Codable {
    case browse, dealHunt, occasion, repeatVisit

    var label: String {
        switch self {
        case .browse: "Browsing"
        case .dealHunt: "Hunting deals"
        case .occasion: "Shopping an occasion"
        case .repeatVisit: "Coming back"
        }
    }
}

/// What the app knows locally, which decides whether the conditional rails show.
struct HomeContext: Equatable {
    var hasHistory = false
    var hasSavedLooks = false
}

protocol HomeRepository {
    func modules(for intent: HomeIntent, context: HomeContext) -> [ModuleID]
}

/// Offline-first mock. `browse` is the base order; every other intent promotes a
/// few modules right after the first scroll and keeps the rest in base order.
struct MockHomeRepository: HomeRepository {
    private static let rest: [ModuleID] = [
        .trendingStyles, .newArrivals, .stylishBrands, .shopByBrands, .offers,
        .activewear, .stores, .occasionRail, .personalisedLooks, .stylistPicks,
        .recentlyViewed, .yourCollections,
    ]

    private static let promoted: [HomeIntent: [ModuleID]] = [
        .browse: [],
        .dealHunt: [.flashFinds, .offers, .nexpress],
        .occasion: [.nykaaWaliShaadi, .winterStore, .occasionRail],
        .repeatVisit: [.recentlyViewed, .newArrivals, .personalisedLooks],
    ]

    func modules(for intent: HomeIntent, context: HomeContext) -> [ModuleID] {
        let base = ModuleID.orderedFlow + Self.rest
        let lead = (Self.promoted[intent] ?? []).filter { available($0, context) }
        let remaining = base.filter { !lead.contains($0) && available($0, context) }
        return [.firstScroll] + lead + remaining
    }

    private func available(_ id: ModuleID, _ context: HomeContext) -> Bool {
        switch id {
        case .recentlyViewed: context.hasHistory
        case .yourCollections: context.hasSavedLooks
        default: true
        }
    }
}
