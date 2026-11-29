import SwiftUI

/// The ONE button style. Square, flat, full-width by default (brief §2 and §9).
/// A native `Button` with a custom look, so VoiceOver traits, disabled state and
/// the hit area come for free. Disabled is shown with colour, never opacity.
///
///     Button("Add to bag") { … }.buttonStyle(.square(.primary))
struct SquareButtonStyle: ButtonStyle {
    enum Kind {
        case primary    // ink block, white text — the one main action on a screen
        case secondary  // white block, ink border
        case inverse    // white block, ink text — for use ON a dark inset
    }

    var kind: Kind = .primary
    var fullWidth = true

    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .dsText(.subtitleSB2)
            .padding(.horizontal, DSSpacing.lg)
            .frame(minHeight: DSSize.minTap)
            .frame(maxWidth: fullWidth ? .infinity : nil)
            .foregroundStyle(foreground)
            .background(fill(pressed: configuration.isPressed))
            .overlay {
                if kind == .secondary {
                    Rectangle().strokeBorder(isEnabled ? DSColor.ink : DSColor.hairline, lineWidth: 1)
                }
            }
            .contentShape(Rectangle())
            // A tap is an event: a light impact when the finger lifts on the button.
            .sensoryFeedback(.impact(weight: .light), trigger: configuration.isPressed) { old, new in old && !new }
    }

    private var foreground: Color {
        guard isEnabled else { return DSColor.muted }
        switch kind {
        case .primary: return DSColor.onDark
        case .secondary, .inverse: return DSColor.ink
        }
    }

    private func fill(pressed: Bool) -> Color {
        guard isEnabled else { return DSSurface.linen.color }
        switch kind {
        case .primary: return pressed ? DSColor.dark : DSColor.ink
        case .secondary: return pressed ? DSSurface.linen.color : DSColor.white
        case .inverse: return pressed ? DSSurface.linen.color : DSColor.white
        }
    }
}

extension ButtonStyle where Self == SquareButtonStyle {
    static func square(_ kind: SquareButtonStyle.Kind = .primary, fullWidth: Bool = true) -> SquareButtonStyle {
        SquareButtonStyle(kind: kind, fullWidth: fullWidth)
    }
}

/// Selectable square chip (filters, sizes, "Clothing / Bags / Accessories").
/// The visual is compact; the hit area is padded invisibly to 44pt.
struct SquareChip: View {
    let title: String
    var isSelected = false
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .dsText(.subtitleMed2)
                .foregroundStyle(isSelected ? DSColor.onDark : DSColor.ink)
                .padding(.horizontal, DSSpacing.md)
                .padding(.vertical, DSSpacing.sm)
                .background(isSelected ? DSColor.ink : DSColor.white)
                .overlay(Rectangle().strokeBorder(isSelected ? DSColor.ink : DSColor.hairline, lineWidth: 1))
                .padding(.vertical, DSSpacing.sm) // invisible: lifts the hit area to 44pt
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .sensoryFeedback(.selection, trigger: isSelected)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}

/// A utility link: plain text, no arrow. (`EditorialLink` is the ↗ one.)
struct TextLink: View {
    let title: String
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .dsText(.subtitleSB2)
                .foregroundStyle(DSColor.ink)
                .underline()
                .frame(minHeight: DSSize.minTap, alignment: .leading)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

/// An EDITORIAL entry (collection, campaign, look): the only place ↗ appears.
struct EditorialLink: View {
    let title: String
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: DSSpacing.xs) {
                Text(title).dsText(.subtitleSB2)
                Text(verbatim: "↗").dsText(.subtitleSB2)
            }
            .foregroundStyle(DSColor.ink)
            .frame(minHeight: DSSize.minTap, alignment: .leading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}
