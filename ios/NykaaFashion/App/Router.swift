import SwiftUI
import Observation

/// Every pushable screen, as a value. Widgets don't build these — they hand a
/// `Destination` to `WidgetActions`.
enum Route: Hashable {
    case destination(Destination)
}

/// One router per tab, so each tab keeps its own navigation history. Native
/// `NavigationStack(path:)` underneath; this only holds the path.
@Observable
final class Router {
    var path = NavigationPath()

    func push(_ route: Route) { path.append(route) }
    func popToRoot() { path = NavigationPath() }
}

/// Maps a `Route` to its screen. Screens that aren't built yet land on a labelled
/// placeholder (never a dead tap).
struct RouteView: View {
    let route: Route

    var body: some View {
        switch route {
        case .destination(let destination):
            DestinationScreen(destination: destination)
        }
    }
}

/// A tab's root in its own `NavigationStack`, with the actions bound to its router.
/// The system navigation bar is always hidden: screens draw their own square bars.
struct TabRoot<Content: View>: View {
    let router: Router
    private let content: Content
    @State private var actions: WidgetActions

    init(router: Router, @ViewBuilder content: () -> Content) {
        self.router = router
        self.content = content()
        _actions = State(initialValue: WidgetActions(router: router))
    }

    var body: some View {
        @Bindable var router = router
        NavigationStack(path: $router.path) {
            content
                .toolbar(.hidden, for: .navigationBar)
                .navigationDestination(for: Route.self) { RouteView(route: $0) }
        }
        .environment(\.widgetActions, actions)
        // The default text style for anything that doesn't set its own.
        .dsText(.bodyLarge1)
    }
}
