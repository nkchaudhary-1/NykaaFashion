import SwiftUI

/// A linear (progressive) blur: strongest at one edge, fading to none at the other, with an
/// optional tint that fades the same way. Put it behind a bar so content scrolling under the
/// bar dissolves into it instead of meeting a hard edge.
///
/// SwiftUI has no public variable-blur API, so this uses public ones only: a stack of
/// materials, each masked to a shorter stretch from the edge. A material blurs everything
/// beneath it, including the layers below, so the blur adds up where the layers overlap:
/// every layer is present at the edge, only the first reaches the far side.
///
///  - Fill the space you want blurred (`.background { LinearBlur() }`); it ignores touches
///    and is hidden from VoiceOver.
///  - `layers` trades smoothness for cost. Each layer is a backdrop blur that re-renders as
///    content scrolls under it; 4 is smooth enough for a bar of ~150pt. Fewer than 1 is
///    treated as 1. `material` sets how strong each layer is (`.thinMaterial` blurs more
///    than `.ultraThinMaterial`).
///  - `hold` keeps each layer, and the tint, at full strength for that fraction of its reach
///    before it fades. 0 is a pure linear fade; a bar whose type sits in its lower half wants
///    about 0.6, so the fade starts below the type instead of under it.
///  - The materials are dark (`colorScheme` is forced), because this sits under light type.
///    With Reduce Transparency on, the system turns them into plain fills, so type stays legible.
struct LinearBlur: View {
    /// The edge where the blur is strongest.
    var edge: VerticalEdge = .top
    var layers = 4
    /// How strong each blur layer is.
    var material: Material = .ultraThinMaterial
    /// 0...1: the fraction of its reach each layer (and the tint) stays at full strength.
    var hold: CGFloat = 0
    /// The tint at the strong edge, fading to clear at the far one. `.clear` for blur alone.
    var tint: Color = .clear

    private var start: UnitPoint { edge == .top ? .top : .bottom }
    private var end: UnitPoint { edge == .top ? .bottom : .top }
    private var held: CGFloat { min(max(hold, 0), 0.95) }

    var body: some View {
        let count = max(layers, 1)
        ZStack {
            ForEach(0..<count, id: \.self) { index in
                Rectangle()
                    .fill(material)
                    .mask { fade(reach: Self.reach(layer: index, of: count)) }
            }
            LinearGradient(
                stops: [
                    Gradient.Stop(color: tint, location: 0),
                    Gradient.Stop(color: tint, location: held),
                    Gradient.Stop(color: .clear, location: 1),
                ],
                startPoint: start,
                endPoint: end
            )
        }
        .environment(\.colorScheme, .dark)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    /// How far from the edge layer `index` reaches, as a fraction of the height: the first
    /// layer reaches all the way (1), the last reaches `1 / count`.
    static func reach(layer index: Int, of count: Int) -> CGFloat {
        let total = max(count, 1)
        let clamped = min(max(index, 0), total - 1)
        return 1 - CGFloat(clamped) / CGFloat(total)
    }

    /// Opaque from the edge to `held` of the way to `reach`, fading to clear at `reach`, and
    /// clear beyond it.
    private func fade(reach: CGFloat) -> some View {
        LinearGradient(
            stops: [
                Gradient.Stop(color: .black, location: 0),
                Gradient.Stop(color: .black, location: reach * held),
                Gradient.Stop(color: .clear, location: reach),
            ],
            startPoint: start,
            endPoint: end
        )
    }
}

#Preview {
    ZStack(alignment: .top) {
        LinearGradient(colors: [DSSurface.sage.color, DSSurface.blush.color], startPoint: .top, endPoint: .bottom)
            .ignoresSafeArea()
        VStack(spacing: 0) {
            ForEach(0..<14, id: \.self) { row in
                Text(verbatim: "Row \(row + 1): content scrolls under the blur")
                    .dsText(.bodyLarge1)
                    .padding(.vertical, DSSpacing.sm)
            }
        }
        LinearBlur(tint: DSColor.scrim)
            .frame(height: 160)
            .ignoresSafeArea(edges: .top)
    }
}
