import SwiftUI

/// The bottom navigation (Figma "Navigation" › Bottom Nav): a custom bar, because
/// the design is square and frosted-dark, which the system tab bar can't be.
/// Home · Search · NF Edits · Wishlist in one bar, and Stores as a separate block.
///
/// The active item is a solid white block that SLIDES to the tapped item
/// (`matchedGeometryEffect`, 0.25s ease-in-out, no spring). Reduce Motion turns
/// the slide into a crossfade. A light haptic marks the change.
struct BottomNav: View {
    @Binding var selection: AppTab
    /// Tapping the item that is already selected (pop to its root).
    var onReselect: (AppTab) -> Void = { _ in }

    @Namespace private var activeBlock
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        HStack(spacing: DSSpacing.sm) {
            HStack(spacing: 0) {
                ForEach(AppTab.mainBar) { item($0) }
            }
            .padding(DSSpacing.xs)
            .background { frosted }

            item(.stores)
                .frame(width: 64)
                .padding(DSSpacing.xs)
                .background { frosted }
        }
        .padding(.horizontal, DSSpacing.sm)
        .padding(.bottom, DSSpacing.sm)
        .animation(reduceMotion ? nil : DSMotion.navSlide, value: selection)
        .sensoryFeedback(.impact(weight: .light), trigger: selection)
    }

    /// Frosted dark: a blur with a dark tint, flat and square.
    private var frosted: some View {
        Rectangle()
            .fill(.ultraThinMaterial)
            .environment(\.colorScheme, .dark)
            .overlay(DSColor.dark.opacity(0.62))
    }

    private func item(_ tab: AppTab) -> some View {
        let selected = tab == selection
        return Button {
            if selected { onReselect(tab) } else { selection = tab }
        } label: {
            VStack(spacing: DSSpacing.xxs) {
                Image(systemName: tab.systemImage)
                    .symbolVariant(selected ? .fill : .none)
                    .font(.system(size: 20))
                Text(tab.title)
                    .dsText(.labelSmall)
                    .lineLimit(1)
            }
            .foregroundStyle(selected ? DSInset.navy.color : DSColor.onDark)
            .frame(maxWidth: .infinity, minHeight: 48)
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
