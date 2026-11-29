import SwiftUI

/// Every widget is a self-contained module with the SAME top and bottom padding
/// (`DSSpacing.module`, 40pt) and a light, uniform surface (brief §4.1).
///
/// Horizontal padding is the widget's call — rails run edge to edge, text sits on
/// the 16pt gutter (`.moduleGutter()`).
///
///     ModuleSection(id: "flash", surface: .warm) { … }
struct ModuleSection<Content: View>: View {
    var id: String
    var surface: DSSurface = .white
    @ViewBuilder var content: Content

    var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.vertical, DSSpacing.module)
            .background(surface.color)
            .accessibilityElement(children: .contain)
            .accessibilityIdentifier("module.\(id)")
    }
}

extension View {
    /// The 16pt screen gutter.
    func moduleGutter() -> some View {
        padding(.horizontal, DSSpacing.gutter)
    }
}

/// Text under an image (brief §4.3: captions go BELOW the photograph or in a
/// flush caption bar — never on it). Always left-aligned.
struct Caption: View {
    var overline: String? = nil
    let title: String
    var titleStyle: DSTextStyle = .subtitleSB2
    var subtitle: String? = nil
    var subtitleStyle: DSTextStyle = .bodySmall1

    var body: some View {
        VStack(alignment: .leading, spacing: DSSpacing.xs) {
            if let overline {
                Text(overline).dsText(.labelLarge).foregroundStyle(DSColor.muted)
            }
            Text(title).dsText(titleStyle).foregroundStyle(DSColor.ink)
            if let subtitle {
                Text(subtitle).dsText(subtitleStyle).foregroundStyle(DSColor.muted)
            }
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// A module's heading: editorial Playfair title, an optional supporting line and
/// an optional UTILITY link ("View all"). Left-aligned.
struct SectionHeading: View {
    let title: String
    var subtitle: String? = nil
    var titleStyle: DSTextStyle = .editorialTitle
    var linkTitle: String? = nil
    var linkAction: (() -> Void)? = nil

    var body: some View {
        HStack(alignment: .top, spacing: DSSpacing.md) {
            VStack(alignment: .leading, spacing: DSSpacing.xs) {
                Text(title)
                    .dsText(titleStyle)
                    .foregroundStyle(DSColor.ink)
                    .accessibilityAddTraits(.isHeader)
                if let subtitle {
                    Text(subtitle).dsText(.bodyLarge2).foregroundStyle(DSColor.muted)
                }
            }
            .multilineTextAlignment(.leading)
            Spacer(minLength: 0)
            if let linkTitle, let linkAction {
                TextLink(title: linkTitle, action: linkAction)
            }
        }
    }
}

/// A former "sticker tag", demoted to an inline label (brief §4.3): plain text in
/// the flow of the copy. Never floats over an image.
struct InlineLabel: View {
    let text: String
    var color: Color = DSColor.accent

    var body: some View {
        Text(text)
            .dsText(.labelLarge)
            .foregroundStyle(color)
    }
}

/// The only line in the system: ruled lists and the Flash banner divider.
struct Hairline: View {
    var body: some View {
        Rectangle()
            .fill(DSColor.hairline)
            .frame(height: 1)
            .accessibilityHidden(true)
    }
}
