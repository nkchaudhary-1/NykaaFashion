import Foundation
import Observation

/// App-wide state more than one screen needs.
@Observable
final class AppState {
    var selectedTab: AppTab = .home
    var audience: Audience = .womens
    /// Items in the bag; drives the count on the top nav's bag icon.
    var bagCount = 0
    /// SIMULATED shopping intent that orders the home (brief §5). There is no
    /// recommender; this is labelled as such wherever it is shown.
    var intent: HomeIntent = .browse
    var showMenu = false
}
