import Foundation
import Observation

/// Hearts on sample and catalogue items: a local, persisted toggle (brief §7).
/// Ids are free-form strings the widgets choose ("sneaker-cream-sport").
@Observable
final class FavouritesStore {
    private(set) var ids: Set<String>

    private let defaults: UserDefaults
    private let key = "nf.favourites"

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        self.ids = Set(defaults.stringArray(forKey: key) ?? [])
    }

    func contains(_ id: String) -> Bool { ids.contains(id) }

    /// Flips the heart and persists. Returns whether the item is now saved.
    @discardableResult
    func toggle(_ id: String) -> Bool {
        if ids.contains(id) { ids.remove(id) } else { ids.insert(id) }
        defaults.set(ids.sorted(), forKey: key)
        return ids.contains(id)
    }
}
