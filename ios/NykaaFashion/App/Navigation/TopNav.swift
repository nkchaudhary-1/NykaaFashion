import SwiftUI

/// The top navigation (Figma `20:2633`, 360pt wide): the wordmark, search, bag and a
/// four-block menu glyph on one 44pt row, and the audience tabs WOMENS · MENS · FOR YOU ·
/// KIDS on a 42pt row below it, 4pt apart. Everything is square (the Figma's pill and dots
/// are drawn as blocks: brief §2).
///
///  - `.overHero`: transparent over the hero with a `LinearBlur` behind it (strongest at the
///    top edge, held through the type, fading out just below the bar) and white type. The active audience is
///    a dark block with a 1pt frame; the others are white at 80%.
///  - `.solid`: white, ink type, the active audience framed in ink. Every screen except the
///    home's first scroll.
///
/// Type sizes follow the Figma (12pt, tracking 1, uppercase); the label size is capped at the
/// default Dynamic Type size because the rows are fixed-height.
struct TopNav: View {
    enum Style: Equatable { case overHero, solid }

    var style: Style
    @Binding var audience: Audience
    var bagCount: Int
    var onSearch: () -> Void
    var onBag: () -> Void
    var onMenu: () -> Void

    /// Sizes and positions from Figma `20:2633`.
    private enum Metrics {
        static let barHeight: CGFloat = 44
        static let rowGap: CGFloat = 4
        static let audienceRowHeight: CGFloat = 42
        static let logoHeight: CGFloat = 16
        static let searchIcon: CGFloat = 20
        static let bagIcon: CGFloat = 24
        /// The search and bag icon centres are 42pt apart, so their 44pt hit areas overlap by 2.
        static let searchBagOverlap: CGFloat = 2
        /// The menu glyph's 24pt box ends 16pt from the edge, so its 44pt hit area ends 6pt from it.
        static let trailingInset: CGFloat = 6
        /// The menu glyph: four 5pt blocks, 4pt apart, centred in 24pt.
        static let blockSide: CGFloat = 5
        static let blockGap: CGFloat = 4
        /// The audience label block: 38pt tall, 10pt padding each side.
        static let pillHeight: CGFloat = 38
        static let pillPadding: CGFloat = 10
        static let labelTracking: CGFloat = 1
        static let frameWidth: CGFloat = 1
        /// The blur and tint fade out this far BELOW the bar, so the last row of labels does
        /// not sit where the tint has already gone.
        static let blurBleed: CGFloat = 32
        static let blurLayers = 5
        /// Fraction of each blur layer, and of the tint, held at full strength before it fades.
        static let blurHold: CGFloat = 0.6
        /// Space between the label blocks. The Figma fixes the TEXT positions (32, 43 and 33pt
        /// apart); with each label's 10pt padding that is 12, 23 and 13pt between blocks.
        static let audienceGaps: [CGFloat] = [12, 23, 13]
    }

    private var foreground: Color { style == .overHero ? DSColor.onDark : DSColor.ink }
    private var mutedForeground: Color { style == .overHero ? DSColor.onDarkMuted : DSColor.muted }

    var body: some View {
        VStack(spacing: Metrics.rowGap) {
            topRow
            audienceRow
        }
        .frame(maxWidth: .infinity)
        .background { background }
        .dynamicTypeSize(...DynamicTypeSize.large)
        .animation(.easeInOut(duration: 0.2), value: style)
    }

    // MARK: Background

    /// Over the hero: a linear blur, strongest at the top edge, held through the wordmark row
    /// and fading out below the audience row, under a dark scrim. On white: a plain white fill. The white fades in OVER
    /// the blur rather than the blur fading out, because a blur inside a fading group stops
    /// sampling what is behind it. The blur is only built while it can be seen.
    private var background: some View {
        ZStack {
            if style == .overHero {
                LinearBlur(
                    edge: .top,
                    layers: Metrics.blurLayers,
                    material: .thinMaterial,
                    hold: Metrics.blurHold,
                    tint: DSColor.scrim
                )
                .padding(.bottom, -Metrics.blurBleed)
                .transition(.identity)
            }
            DSColor.background.opacity(style == .solid ? 1 : 0)
        }
        .ignoresSafeArea(edges: .top)
    }

    // MARK: Wordmark, search, bag, menu

    private var topRow: some View {
        HStack(spacing: 0) {
            NykaaFashionLogo(height: Metrics.logoHeight, tint: foreground)
            Spacer(minLength: DSSpacing.md)
            iconButton(name: "nav-search", size: Metrics.searchIcon, label: "Search", action: onSearch)
                .padding(.trailing, -Metrics.searchBagOverlap)
            bagButton
            menuButton
        }
        .padding(.leading, DSSpacing.gutter)
        .padding(.trailing, Metrics.trailingInset)
        .frame(height: Metrics.barHeight)
    }

    private func iconButton(name: String, size: CGFloat, label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            NavIcon(name: name, size: size)
                .foregroundStyle(foreground)
                .frame(width: DSSize.minTap, height: DSSize.minTap)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }

    private var bagButton: some View {
        Button(action: onBag) {
            NavIcon(name: "nav-bag", size: Metrics.bagIcon)
                .foregroundStyle(foreground)
                .frame(width: DSSize.minTap, height: DSSize.minTap)
                .overlay(alignment: .topTrailing) { bagCountBadge }
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(bagCount > 0 ? "Bag, \(bagCount) items" : "Bag")
    }

    /// A square count (not a circle), only when the bag has something in it. The Figma frame
    /// draws no count; the bag needs one to be useful.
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
            FourBlocksGlyph(color: foreground, side: Metrics.blockSide, gap: Metrics.blockGap)
                .frame(width: DSSize.minTap, height: DSSize.minTap)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Menu")
    }

    // MARK: Audience tabs

    private var audienceRow: some View {
        HStack(spacing: 0) {
            ForEach(Array(Audience.allCases.enumerated()), id: \.element) { index, item in
                audienceButton(item)
                if index < Metrics.audienceGaps.count {
                    Color.clear.frame(width: Metrics.audienceGaps[index], height: 1)
                }
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, DSSpacing.gutter)
        .frame(height: Metrics.audienceRowHeight)
        .sensoryFeedback(.selection, trigger: audience)
    }

    /// Active: semibold, full strength, in a framed block. Others: medium, softer.
    private func audienceButton(_ item: Audience) -> some View {
        let active = item == audience
        let labelStyle = (active ? DSTextStyle.labelLarge : DSTextStyle.subtitleMed3)
            .withTracking(Metrics.labelTracking)
        return Button { audience = item } label: {
            Text(item.title)
                .dsText(labelStyle)
                .foregroundStyle(active ? foreground : mutedForeground)
                .padding(.horizontal, Metrics.pillPadding)
                .frame(height: Metrics.pillHeight)
                .background { if active { activeBlock } }
                // Invisible: grows the hit area from the 38pt block to 44pt.
                .padding(.vertical, (DSSize.minTap - Metrics.pillHeight) / 2)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(active ? .isSelected : [])
    }

    /// Over the hero: Figma's dark 20% block with a faint frame. On white: an ink frame.
    @ViewBuilder
    private var activeBlock: some View {
        switch style {
        case .overHero:
            Rectangle()
                .fill(DSColor.navTint)
                .overlay { Rectangle().strokeBorder(DSColor.navEdge, lineWidth: Metrics.frameWidth) }
        case .solid:
            Rectangle().strokeBorder(DSColor.ink, lineWidth: Metrics.frameWidth)
        }
    }
}

/// The menu glyph: four square blocks. The Figma draws four dots (`Categories Icon`, 5pt
/// ellipses on a 14pt grid); the brief says four-block and square, so these are 5pt squares
/// on the same grid.
private struct FourBlocksGlyph: View {
    var color: Color
    var side: CGFloat
    var gap: CGFloat

    var body: some View {
        VStack(spacing: gap) {
            HStack(spacing: gap) { block; block }
            HStack(spacing: gap) { block; block }
        }
        .accessibilityHidden(true)
    }

    private var block: some View {
        Rectangle().fill(color).frame(width: side, height: side)
    }
}
