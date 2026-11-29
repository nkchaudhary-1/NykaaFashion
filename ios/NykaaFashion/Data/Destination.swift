import Foundation

/// Where a tap goes. Widgets never build routes themselves — they hand a
/// `Destination` to `WidgetActions.open(_:module:)`, which logs the analytics
/// event and navigates. Destinations whose screens don't exist yet land on a
/// labelled placeholder.
enum Destination: Hashable, Codable {
    case collection(String)   // an editorial collection, campaign or edit
    case category(String)
    case brand(String)
    case product(String)
    case look(String)         // a stylist's look
    case season(String)       // winter-edit, party-store, nykaa-wali-shaadi
    case global(String)       // revolve, darveys, global-store
    case stylistsPicks
    case nexpress
    case offers
    case stores
    case bag
    case search(String)       // the query; "" opens an empty search

    /// A stable, readable name for analytics: "collection:luxe", "nexpress".
    var analyticsName: String {
        switch self {
        case .collection(let id): "collection:\(id)"
        case .category(let id): "category:\(id)"
        case .brand(let id): "brand:\(id)"
        case .product(let id): "product:\(id)"
        case .look(let id): "look:\(id)"
        case .season(let id): "season:\(id)"
        case .global(let id): "global:\(id)"
        case .stylistsPicks: "stylists-picks"
        case .nexpress: "nexpress"
        case .offers: "offers"
        case .stores: "stores"
        case .bag: "bag"
        case .search(let query): "search:\(query)"
        }
    }

    /// What the placeholder screen calls it until the real screen exists.
    var title: String {
        switch self {
        case .collection(let id), .category(let id), .brand(let id), .product(let id),
             .look(let id), .season(let id), .global(let id):
            id.replacingOccurrences(of: "-", with: " ").capitalized
        case .stylistsPicks: "Stylists' picks"
        case .nexpress: "Nexpress"
        case .offers: "Offers"
        case .stores: "Stores"
        case .bag: "Bag"
        case .search: "Search"
        }
    }
}
