import Foundation

/// The events the brief names (§11). A protocol, so a real analytics SDK drops in later.
enum AnalyticsEvent: Equatable {
    case homeModuleClick(module: String, target: String)
    case sampleSave(id: String, saved: Bool)
    case lookSave(id: String, saved: Bool)
    case lookAdd(id: String)
    case seasonSwitch(season: String)
    /// Only the first three digits (the delivery region) are ever sent: a full pincode
    /// is personal data, and the check needs nothing finer than the region.
    case nexpressCheck(pincodePrefix: String, eligible: Bool)

    var name: String {
        switch self {
        case .homeModuleClick: "home_module_click"
        case .sampleSave: "sample_save"
        case .lookSave: "look_save"
        case .lookAdd: "look_add"
        case .seasonSwitch: "season_switch"
        case .nexpressCheck: "nexpress_check"
        }
    }

    var parameters: [String: String] {
        switch self {
        case .homeModuleClick(let module, let target): ["module": module, "target": target]
        case .sampleSave(let id, let saved): ["id": id, "saved": String(saved)]
        case .lookSave(let id, let saved): ["id": id, "saved": String(saved)]
        case .lookAdd(let id): ["id": id]
        case .seasonSwitch(let season): ["season": season]
        case .nexpressCheck(let prefix, let eligible): ["pincode_prefix": prefix, "eligible": String(eligible)]
        }
    }
}

protocol AnalyticsLogger {
    func log(_ event: AnalyticsEvent)
}
