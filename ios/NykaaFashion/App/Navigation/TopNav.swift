import SwiftUI

/// The top navigation (Figma "Navigation" › Bar): wordmark, search, bag, a
/// four-block menu glyph, and the audience tabs WOMENS · MENS · FOR YOU · KIDS.
/// Everything is square; the active audience is a hairline-framed block.
///
///  - `.overHero`: transparent over the hero, white type, a legibility scrim — the
///    one gradient the brief allows.
///  - `.solid`: white, ink type. Every screen except the home's first scroll.
struct TopNav: View {
    enum Style: Equatable { case overHero, solid }

    var style: Style
    @Binding var audience: Audience
    var bagCount: Int
    var onSearch: () -> Void
    var onBag: () -> Void
    var onMenu: () -> Void

    private var foreground: Color { style == .overHero ? DSColor.onDark : DSColor.ink }

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
                NykaaFashionLogo(height: 18, tint: foreground)
                Spacer(minLength: DSSpacing.md)
                iconButton("magnifyingglass", label: "Search", action: onSearch)
                bagButton
                menuButton
            }
            .padding(.horizontal, DSSpacing.gutter)

            audienceTabs
        }
        .padding(.bottom, DSSpacing.sm)
        .frame(maxWidth: .infinity)
        .background { background }
        .animation(.easeInOut(duration: 0.2), value: style)
    }

    // MARK: Background

    /// Both fills are always present and crossfade — no hard switch.
    private var background: some View {
        ZStack {
            DSColor.background.opacity(style == .solid ? 1 : 0)
            LinearGradient(colors: [DSColor.scrim, .clear], startPoint: .top, endPoint: .bottom)
                .opacity(style == .overHero ? 1 : 0)
        }
        .ignoresSafeArea(edges: .top)
    }

    // MARK: Icons

    private func iconButton(_ symbol: String, label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol)
                .font(.system(size: 20))
                .foregroundStyle(foreground)
                .frame(width: DSSize.minTap, height: DSSize.minTap)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }

    private var bagButton: some View {
        Button(action: onBag) {
            Image(systemName: "bag")
                .font(.system(size: 20))
                .foregroundStyle(foreground)
                .frame(width: DSSize.minTap, height: DSSize.minTap)
                .overlay(alignment: .topTrailing) { bagCountBadge }
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(bagCount > 0 ? "Bag, \(bagCount) items" : "Bag")
    }

    /// A square count (not a circle), only when the bag has something in it.
    @ViewBuilder
    private var bagCountBadge: some View {
        if bagCount > 0 {
            Text(verbatim: "\(min(bagCount, 99))")
                .dsText(.labelSmall)
                .foregroundStyle(DSColor.onDark)
                .padding(.horizontal, DSSpacing.xs)
                .frame(minWidth: 16, minHeight: 16)
                .background(DSColor.accent)
                .offset(x: -4, y: 6)
                .accessibilityHidden(true)
        }
    }

    private var menuButton: some View {
        Button(action: onMenu) {
            FourBlocksGlyph(color: foreground)
                .frame(width: DSSize.minTap, height: DSSize.minTap)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Menu")
    }

    // MARK: Audience tabs

    private var audienceTabs: some View {
        HStack(spacing: 0) {
            ForEach(Audience.allCases) { item in
                let active = item == audience
                Button { audience = item } label: {
                    Text(item.title)
                        .tracking(1.2)
                        .dsText(.labelLarge)
                        .foregroundStyle(foreground)
                        .padding(.horizontal, DSSpacing.md)
                        .padding(.vertical, DSSpacing.sm)
                        .overlay { if active { Rectangle().strokeBorder(foreground, lineWidth: 1) } }
                        .padding(.vertical, DSSpacing.xs) // invisible: hit area to 44pt
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(active ? .isSelected : [])

                if item != Audience.allCases.last { Spacer(minLength: 0) }
            }
        }
        .padding(.horizontal, DSSpacing.gutter)
        .sensoryFeedback(.selection, trigger: audience)
    }
}

/// The menu glyph: four square blocks (Figma draws four dots; this is square).
private struct FourBlocksGlyph: View {
    var color: Color

    var body: some View {
        VStack(spacing: 3) {
            HStack(spacing: 3) { block; block }
            HStack(spacing: 3) { block; block }
        }
        .accessibilityHidden(true)
    }

    private var block: some View {
        Rectangle().fill(color).frame(width: 7, height: 7)
    }
}
