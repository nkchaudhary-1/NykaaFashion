import SwiftUI

/// The top nav wired to the app: audience and bag count from `AppState`, search
/// selects the Search tab, the bag opens the bag, the glyph opens the menu.
struct AppTopNav: View {
    var style: TopNav.Style = .solid

    @Environment(AppState.self) private var appState
    @Environment(\.widgetActions) private var actions

    var body: some View {
        @Bindable var appState = appState
        TopNav(
            style: style,
            audience: $appState.audience,
            bagCount: appState.bagCount,
            onSearch: { appState.selectedTab = .search },
            onBag: { actions.open(.bag, module: "top-nav") },
            onMenu: { appState.showMenu = true }
        )
    }
}
