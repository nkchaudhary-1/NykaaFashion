import SwiftUI

// Defaults are real, harmless instances (a no-router actions object, a fresh
// favourites store), so previews, the widget gallery and tests never crash on a
// missing environment value.

private struct WidgetActionsKey: EnvironmentKey {
    static let defaultValue = WidgetActions(router: nil)
}

private struct FavouritesKey: EnvironmentKey {
    static let defaultValue = FavouritesStore()
}

extension EnvironmentValues {
    var widgetActions: WidgetActions {
        get { self[WidgetActionsKey.self] }
        set { self[WidgetActionsKey.self] = newValue }
    }

    var favourites: FavouritesStore {
        get { self[FavouritesKey.self] }
        set { self[FavouritesKey.self] = newValue }
    }
}
