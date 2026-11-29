import SwiftUI

/// App shell. The five tabs are kept alive side by side (each owns its
/// `NavigationStack`, so history survives switching) and the custom square
/// `BottomNav` sits in the bottom safe-area inset, so scroll content clears it.
/// There is no system tab bar.
struct RootView: View {
    @State private var appState = AppState()
    @State private var favourites = FavouritesStore()

    /// One router per tab. Built from `allCases`, so a lookup can't miss.
    @State private var routers: [AppTab: Router] = Dictionary(
        uniqueKeysWithValues: AppTab.allCases.map { ($0, Router()) }
    )

    var body: some View {
        @Bindable var appState = appState
        ZStack {
            ForEach(AppTab.allCases) { tab in
                let isSelected = appState.selectedTab == tab
                TabRoot(router: routers[tab]!) { screen(for: tab) } // safe: see `routers`
                    .opacity(isSelected ? 1 : 0)
                    .allowsHitTesting(isSelected)
                    .accessibilityHidden(!isSelected)
            }
        }
        .safeAreaInset(edge: .bottom, spacing: 0) {
            BottomNav(selection: $appState.selectedTab) { routers[$0]?.popToRoot() }
        }
        .sheet(isPresented: $appState.showMenu) {
            MenuSheet()
                .presentationCornerRadius(0)
        }
        .environment(appState)
        .environment(\.favourites, favourites)
    }

    @ViewBuilder
    private func screen(for tab: AppTab) -> some View {
        switch tab {
        case .home: HomeView()
        case .search: PlaceholderTab(title: "Search", detail: "Search is built in milestone 3.")
        case .edits: PlaceholderTab(title: "NF Edits", detail: "The Stylists' picks feed is built in milestone 3.")
        case .wishlist: PlaceholderTab(title: "Wishlist", detail: "Saved items are built in milestone 3. Hearts already persist.")
        case .stores: PlaceholderTab(title: "Stores", detail: "Stores are built in milestone 3.")
        }
    }
}

#Preview {
    RootView()
}
