import SwiftUI

/// The heart: a local, persisted toggle (brief §7). Put it in the caption row
/// BELOW the photo rather than floating on it. 44×44 hit area; the glyph is small.
struct SaveButton: View {
    let id: String

    @Environment(\.favourites) private var favourites
    @Environment(\.widgetActions) private var actions

    var body: some View {
        let saved = favourites.contains(id)
        Button {
            let nowSaved = favourites.toggle(id)
            actions.track(.sampleSave(id: id, saved: nowSaved))
        } label: {
            Image(systemName: saved ? "heart.fill" : "heart")
                .font(.system(size: 18))
                .foregroundStyle(saved ? DSColor.accent : DSColor.ink)
                .frame(width: DSSize.minTap, height: DSSize.minTap)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .sensoryFeedback(.selection, trigger: saved)
        .accessibilityLabel(saved ? "Remove from wishlist" : "Save to wishlist")
        .accessibilityAddTraits(saved ? .isSelected : [])
    }
}
