import SwiftUI

/// Turns a `ModuleID` into its view. Built widgets are wired here as they land;
/// everything else shows an honest, labelled stub (`UnbuiltWidget`) — never a blank.
/// `docs/WIDGETS.md` tracks each widget's status and Figma node.
enum WidgetRegistry {
    @ViewBuilder
    static func view(for id: ModuleID) -> some View {
        switch id {
        case .firstScroll: FirstScrollWidget()
        case .whatsThePlan: WhatsThePlanWidget()
        case .flashFinds: FlashFindsWidget()
        case .nexpress: NexpressWidget()
        default:
            UnbuiltWidget(id: id)
        }
    }
}

/// Placeholder for a module that hasn't been built yet.
struct UnbuiltWidget: View {
    let id: ModuleID

    var body: some View {
        ModuleSection(id: id.rawValue, surface: .linen) {
            VStack(alignment: .leading, spacing: DSSpacing.sm) {
                InlineLabel(text: "NOT BUILT YET", color: DSColor.muted)
                Text(id.title)
                    .dsText(.h3)
                    .foregroundStyle(DSColor.ink)
            }
            .moduleGutter()
        }
    }
}
