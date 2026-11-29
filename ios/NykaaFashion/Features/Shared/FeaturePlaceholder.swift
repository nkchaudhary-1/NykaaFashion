import SwiftUI

/// Stand-in for a screen that isn't built yet — labelled, never a dead tap.
/// Delete usages as real screens land.
struct FeaturePlaceholder: View {
    let title: String
    var detail: String = "This screen is not built yet."

    var body: some View {
        VStack(alignment: .leading, spacing: DSSpacing.md) {
            InlineLabel(text: "NOT BUILT YET", color: DSColor.muted)
            Text(title)
                .dsText(.editorialDisplay)
                .foregroundStyle(DSColor.ink)
                .accessibilityAddTraits(.isHeader)
            Text(detail)
                .dsText(.bodyLarge1)
                .foregroundStyle(DSColor.muted)
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(DSSpacing.gutter)
    }
}

/// A tab that isn't built yet: the solid top nav over a labelled placeholder.
struct PlaceholderTab: View {
    let title: String
    var detail: String

    var body: some View {
        VStack(spacing: 0) {
            AppTopNav(style: .solid)
            FeaturePlaceholder(title: title, detail: detail)
            Spacer(minLength: 0)
        }
        .background(DSColor.background)
    }
}

/// A square back bar for pushed screens (the system back button is a glass circle).
struct ScreenBar: View {
    var title: String? = nil
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        HStack(spacing: 0) {
            Button { dismiss() } label: {
                Image(systemName: "chevron.left")
                    .font(.system(size: 18, weight: .medium))
                    .foregroundStyle(DSColor.ink)
                    .frame(width: DSSize.minTap, height: DSSize.minTap)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Back")

            if let title {
                Text(title)
                    .dsText(.subtitleSB1)
                    .foregroundStyle(DSColor.ink)
                    .accessibilityAddTraits(.isHeader)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, DSSpacing.xs)
        .background(DSColor.background)
    }
}

/// Where a `Destination` lands until its real screen exists.
struct DestinationScreen: View {
    let destination: Destination

    var body: some View {
        VStack(spacing: 0) {
            ScreenBar()
            FeaturePlaceholder(
                title: destination.title,
                detail: "Opens “\(destination.analyticsName)”. The destination screens are built in milestone 3."
            )
            Spacer(minLength: 0)
        }
        .background(DSColor.background)
        .toolbar(.hidden, for: .navigationBar)
    }
}

/// The hamburger menu, until it is designed.
struct MenuSheet: View {
    var body: some View {
        VStack(spacing: 0) {
            ScreenBar(title: "Menu")
            FeaturePlaceholder(title: "Menu", detail: "The menu is not designed yet.")
            Spacer(minLength: 0)
        }
        .background(DSColor.background)
    }
}
