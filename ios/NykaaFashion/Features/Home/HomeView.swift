import SwiftUI

/// The home: the intent-ordered modules in a `LazyVStack`, with the top nav over
/// the hero.
///
/// Top nav behaviour (brief §6): transparent over the hero; turns solid white once
/// scrolled past ~48pt; HIDES scrolling down and RETURNS scrolling up. Reduce
/// Motion swaps the slide for a crossfade.
///
/// Only a coarse scroll state is published (solid or not, plus a 24pt bucket for
/// direction), never the raw offset, so scrolling doesn't redraw the screen every frame.
struct HomeView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var navStyle: TopNav.Style = .overHero
    @State private var navHidden = false
    @State private var navHeight: CGFloat = 0

    private let repository: any HomeRepository = MockHomeRepository()

    private var modules: [ModuleID] {
        repository.modules(for: appState.intent, context: HomeContext())
    }

    var body: some View {
        ZStack(alignment: .top) {
            ScrollView {
                LazyVStack(spacing: 0) {
                    ForEach(modules) { id in
                        WidgetRegistry.view(for: id)
                    }
                }
            }
            // A module can hold a text field (the Nexpress pincode check); scrolling puts the
            // number pad away, because that keypad has no return key.
            .scrollDismissesKeyboard(.interactively)
            // The hero runs behind the status bar; the nav floats over it.
            .ignoresSafeArea(.container, edges: .top)
            .onScrollGeometryChange(for: NavScrollState.self) { geometry in
                let offset = max(0, geometry.contentOffset.y + geometry.contentInsets.top)
                return NavScrollState(scrolled: offset > Self.solidAfter, bucket: Int(offset / Self.bucketSize))
            } action: { old, new in
                navStyle = new.scrolled ? .solid : .overHero
                if !new.scrolled {
                    navHidden = false
                } else if new.bucket > old.bucket {
                    navHidden = true
                } else if new.bucket < old.bucket {
                    navHidden = false
                }
            }
            .accessibilityIdentifier("home.scroll")

            AppTopNav(style: navStyle)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { navHeight = $0 }
                .offset(y: reduceMotion || !navHidden ? 0 : -navHeight)
                .opacity(reduceMotion && navHidden ? 0 : 1)
                .allowsHitTesting(!navHidden)
                .animation(reduceMotion ? DSMotion.quick : DSMotion.navSlide, value: navHidden)
                .accessibilityIdentifier("home.topnav")
        }
        .background(DSColor.background)
    }

    /// Scroll distance after which the nav turns solid (brief §6: ~48pt).
    static let solidAfter: CGFloat = 48
    /// Direction is read from a 24pt bucket, so tiny jitters don't toggle the nav.
    static let bucketSize: CGFloat = 24
}

private struct NavScrollState: Equatable {
    var scrolled: Bool
    var bucket: Int
}

#Preview {
    TabRoot(router: Router()) { HomeView() }
        .environment(AppState())
}
