import SwiftUI

/// The bottom navigation (Figma `20:2595`, 344pt wide with 8pt side margins): a custom bar,
/// because the design is square and frosted-dark, which the system tab bar can't be.
/// Home · Search · NF Edits · Wishlist in one 56pt block, and Stores as a separate 72pt
/// block 8pt to its right. Each button is 48pt high inside a 4pt inset.
///
/// The active item is a solid white block that SLIDES to the tapped item
/// (`matchedGeometryEffect`, 0.25s ease-in-out, no spring), with a navy icon and label.
/// Reduce Motion turns the slide into a crossfade. A light haptic marks the change.
///
/// Deliberate differences from the Figma: pills are squares (brief §2); the labels are 11pt,
/// not 9 (PRD floor), capped at the default Dynamic Type size because the bar is fixed-height;
/// and there is no 1pt edge or white sheen on the blocks (the brief allows no gradients except
/// the top-nav scrim, and no decorative borders).
struct BottomNav: View {
    @Binding var selection: AppTab
    /// Tapping the item that is already selected (pop to its root).
    var onReselect: (AppTab) -> Void = { _ in }

    @Namespace private var activeBlock
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// Sizes from Figma `20:2595`.
    private enum Metrics {
        static let buttonHeight: CGFloat = 48
        static let storesButtonWidth: CGFloat = 64
        static let iconSize: CGFloat = 20
        /// Icon top at 8pt; label top at 30pt (2pt under the icon); label 12pt high.
        static let iconTop: CGFloat = 8
        static let labelHeight: CGFloat = 12
        static let labelTracking: CGFloat = 0.1
    }

    /// Figma draws 9pt Medium; the PRD floor is 11pt.
    private static let labelStyle = DSTextStyle.labelSmall
        .withFace(.medium)
        .withTracking(Metrics.labelTracking)

    var body: some View {
        HStack(spacing: DSSpacing.sm) {
            HStack(spacing: 0) {
                ForEach(AppTab.mainBar) { item($0) }
            }
            .padding(DSSpacing.xs)
            .background { frosted(tint: DSColor.navTint) }

            item(.stores)
                .frame(width: Metrics.storesButtonWidth)
                .padding(DSSpacing.xs)
                .background { frosted(tint: DSColor.navTintStrong) }
        }
        .padding(.horizontal, DSSpacing.sm)
        .padding(.bottom, DSSpacing.sm)
        .dynamicTypeSize(...DynamicTypeSize.large)
        .animation(reduceMotion ? nil : DSMotion.navSlide, value: selection)
        .sensoryFeedback(.impact(weight: .light), trigger: selection)
    }

    /// Frosted dark: a blur with a dark tint, flat and square. The Stores block is darker.
    private func frosted(tint: Color) -> some View {
        Rectangle()
            .fill(.ultraThinMaterial)
            .environment(\.colorScheme, .dark)
            .overlay(tint)
    }

    private func item(_ tab: AppTab) -> some View {
        let selected = tab == selection
        return Button {
            if selected { onReselect(tab) } else { selection = tab }
        } label: {
            VStack(spacing: DSSpacing.xxs) {
                NavIcon(name: tab.iconName, size: Metrics.iconSize)
                Text(tab.title)
                    .dsText(Self.labelStyle)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                    .frame(height: Metrics.labelHeight)
            }
            .foregroundStyle(selected ? DSInset.navy.color : DSColor.onDark)
            .padding(.top, Metrics.iconTop)
            .frame(maxWidth: .infinity, minHeight: Metrics.buttonHeight, maxHeight: Metrics.buttonHeight, alignment: .top)
            .background { if selected { activeBackground } }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(tab.title)
        .accessibilityAddTraits(selected ? [.isSelected, .isButton] : .isButton)
        .accessibilityIdentifier("bottomnav.\(tab.rawValue)")
    }

    @ViewBuilder
    private var activeBackground: some View {
        if reduceMotion {
            Rectangle().fill(DSColor.white).transition(.opacity)
        } else {
            Rectangle().fill(DSColor.white).matchedGeometryEffect(id: "active", in: activeBlock)
        }
    }
}
