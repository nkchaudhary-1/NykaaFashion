import Foundation
import Observation

/// Logs analytics to the unified log. Swap for a real SDK behind `AnalyticsLogger`.
struct ConsoleAnalytics: AnalyticsLogger {
    func log(_ event: AnalyticsEvent) {
        Log.app.info("analytics \(event.name, privacy: .public) \(event.parameters.description, privacy: .public)")
    }
}

/// What a widget can DO. Widgets never build routes or call analytics directly:
///
///     @Environment(\.widgetActions) private var actions
///     Button { actions.open(.collection("luxe"), module: "luxe") } label: { … }
///
/// One instance per tab, bound to that tab's router, so a tap pushes onto the
/// stack of the tab the user is in.
@Observable
final class WidgetActions {
    private let router: Router?
    private let analytics: any AnalyticsLogger

    init(router: Router?, analytics: any AnalyticsLogger = ConsoleAnalytics()) {
        self.router = router
        self.analytics = analytics
    }

    /// Opens a destination and records `home_module_click`.
    func open(_ destination: Destination, module: String) {
        analytics.log(.homeModuleClick(module: module, target: destination.analyticsName))
        router?.push(.destination(destination))
    }

    func track(_ event: AnalyticsEvent) {
        analytics.log(event)
    }
}
