import SwiftUI

// MARK: - Model

/// The home's FIRST SCROLL (Figma PRD frame `1:2962`, proposed layout `1:3555`; hero
/// artwork `1:426` and `6:855`): a hero slider, three L2 lead-in tiles and the start
/// of a coupon strip, all inside one phone screen.
///
/// CMS-shaped: plain strings, photo names and `Destination`s.
struct FirstScrollWidgetModel: Codable {
    var slides: [Slide]
    var leadInHeading: String
    var leadInSubtitle: String
    var leadIns: [LeadIn]
    var coupon: CouponStrip

    /// One hero slide: a photograph and the caption that sits BELOW it.
    struct Slide: Codable, Identifiable {
        var id: String
        /// Bundle photo name (see `scripts/import-photo.sh`).
        var photo: String
        /// VoiceOver description of the photograph.
        var photoLabel: String
        /// The photo's width / height. The hero is a wide, short window onto a portrait
        /// photograph; this lets it choose which part to show without re-cropping the file.
        var photoAspect: Double
        /// Which part of a photograph taller than the hero is shown: 0 = its top, 1 = its bottom.
        var focus: Double
        var overline: String
        var headline: String
        var supporting: String
        /// The editorial link under the caption ("Shop the edit"); the arrow is added for you.
        var linkTitle: String
        var destination: Destination
    }

    /// One L2 lead-in tile: a cut-out photograph with its label below.
    struct LeadIn: Codable, Identifiable {
        var id: String
        var title: String
        var photo: String
        var destination: Destination
    }

    /// The coupon strip whose first line peeks above the bottom nav.
    struct CouponStrip: Codable {
        var overline: String
        var title: String
        var destination: Destination
    }
}

extension FirstScrollWidgetModel {
    /// Copy from the Figma proposed frame `1:3555`. The Figma draws one designed slide
    /// ("The new season"; its nav frame shows five indicators). The Luxury campaign banners
    /// `6:855` and `1:426` are the other two photographs; their captions recombine the
    /// banners' own strings ("Discover the luxury edit.", "Redefined for effortless elegance")
    /// and need real copy from the design owner.
    static let sample = FirstScrollWidgetModel(
        slides: [
            Slide(
                id: "new-season",
                photo: "nf-firstscroll-1",
                photoLabel: "Woman in a strapless sequin bodice and a champagne satin skirt",
                photoAspect: 736.0 / 1104.0,
                focus: 0.15,
                overline: "THE NEW SEASON",
                headline: "A fresh point of view",
                supporting: "Discover the pieces defining now",
                linkTitle: "Shop the edit",
                destination: .collection("new-season")
            ),
            Slide(
                id: "luxury-edit",
                photo: "nf-firstscroll-2",
                photoLabel: "Woman in a sage green suede trench coat and tinted sunglasses",
                photoAspect: 720.0 / 1280.0,
                focus: 0.3,
                overline: "LUXURY",
                headline: "Discover the luxury edit",
                supporting: "Redefined for effortless elegance",
                linkTitle: "Shop now",
                destination: .collection("luxe")
            ),
            Slide(
                id: "luxury-redefined",
                photo: "nf-firstscroll-3",
                photoLabel: "Black and white close-up of a woman's face, her hair falling across it",
                photoAspect: 720.0 / 1280.0,
                focus: 0.6,
                overline: "LUXURY",
                headline: "Effortless elegance",
                supporting: "Discover the luxury edit.",
                linkTitle: "Explore",
                destination: .collection("luxe")
            ),
        ],
        leadInHeading: "Find your next favourite",
        leadInSubtitle: "Explore by category",
        leadIns: [
            LeadIn(id: "western", title: "Western", photo: "nf-firstscroll-4", destination: .category("western")),
            LeadIn(id: "indian", title: "Indian", photo: "nf-firstscroll-5", destination: .category("indian")),
            LeadIn(id: "accessories", title: "Accessories", photo: "nf-firstscroll-6", destination: .category("accessories")),
        ],
        coupon: CouponStrip(
            overline: "A LITTLE EXTRA FOR YOU",
            title: "Explore offers",
            destination: .offers
        )
    )
}

// MARK: - Widget

/// Composition, top to bottom, on one white surface:
///
///  1. the HERO, edge to edge from y = 0 (it runs under the status bar and the floating
///     top nav). A swipeable slider; it advances every `DSMotion.heroInterval` seconds and
///     holds while a finger is on it. With Reduce Motion on there is no auto-advance and the
///     slides crossfade instead of sliding;
///  2. its CAPTION, below the photograph (overline, Playfair headline, supporting line and
///     an editorial link);
///  3. the lead-in heading and three tiles with their labels below;
///  4. the coupon strip, of which only the first line shows above the bottom nav.
///
/// THE FIT RULE. The hero is the only flexible part, and it is whatever is left:
///
///     hero = viewport − strip peek − (caption + lead-ins, measured)
///
/// `viewport` is the home scroll view's height less its bottom safe-area inset (the bottom
/// nav and the home indicator), which is what `containerRelativeFrame(.vertical)` reports.
/// The tile height is a fraction of the same viewport, so the three heights always add up to
/// it. Everything below the hero is measured, not guessed, so Dynamic Type moves the hero
/// instead of pushing the coupon strip off the screen.
struct FirstScrollWidget: View {
    var model: FirstScrollWidgetModel = .sample

    @Environment(\.widgetActions) private var actions
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var scenePhase

    /// The slide on show. `nil` means the first one.
    @State private var selectedID: String? = nil
    /// A finger is on the slider (or it is still coasting): auto-advance waits.
    @State private var isTouching = false
    /// Height of the caption and lead-ins, measured. 0 until the first layout pass.
    @State private var belowHeroHeight: CGFloat = 0

    private static let moduleID = "firstScroll"

    private enum Metrics {
        /// How much of the coupon strip shows above the bottom nav. Enough for its first
        /// line, not its link, so it reads as "there is more".
        static let stripPeek: CGFloat = 34
        /// Tile height as a fraction of the viewport (Figma: 139 of 812 on a 360-wide frame).
        static let tileHeightFraction: CGFloat = 0.18
        /// The hero never shrinks below this share of the viewport, even at accessibility
        /// text sizes (the first-scroll fit rule is for the default text size).
        static let minHeroFraction: CGFloat = 0.3
        /// Caption + lead-ins WITHOUT the tiles, at default Dynamic Type, from the type
        /// scale's line heights. Only used for the first frame, before the real height is measured.
        static let estimatedBelowHeroWithoutTiles: CGFloat = 232
        /// A horizontal drag must travel this far before it counts as a swipe (Reduce Motion).
        static let swipeMinimum: CGFloat = 24
        static let swipeCommit: CGFloat = 48
        static let swipeDominance: CGFloat = 1.5
        static let indicatorStroke: CGFloat = 1
        static let overlineTracking: CGFloat = 0.9

        static func tileHeight(viewport: CGFloat) -> CGFloat {
            viewport * tileHeightFraction
        }

        static func heroHeight(viewport: CGFloat, below: CGFloat) -> CGFloat {
            let measured = below > 0
                ? below
                : estimatedBelowHeroWithoutTiles + tileHeight(viewport: viewport)
            return max(viewport - stripPeek - measured, viewport * minHeroFraction)
        }
    }

    // MARK: Slides

    private var slides: [FirstScrollWidgetModel.Slide] { model.slides }

    private var currentIndex: Int {
        guard let selectedID, let index = slides.firstIndex(where: { $0.id == selectedID }) else { return 0 }
        return index
    }

    private var currentSlide: FirstScrollWidgetModel.Slide? {
        slides.indices.contains(currentIndex) ? slides[currentIndex] : nil
    }

    private func step(_ delta: Int) {
        let target = currentIndex + delta
        guard slides.indices.contains(target) else { return }
        withAnimation(reduceMotion ? DSMotion.quick : DSMotion.navSlide) {
            selectedID = slides[target].id
        }
    }

    /// Auto-advance: after the last slide it goes back to the first.
    private func advance() {
        guard slides.count > 1 else { return }
        let next = (currentIndex + 1) % slides.count
        withAnimation(DSMotion.navSlide) {
            selectedID = slides[next].id
        }
    }

    private struct AdvanceKey: Equatable {
        var index: Int
        var isRunning: Bool
    }

    /// Changes whenever the slide changes or the reasons to wait change, which restarts the
    /// countdown. A user swipe therefore always gets a full interval on the new slide.
    private var advanceKey: AdvanceKey {
        AdvanceKey(
            index: currentIndex,
            isRunning: !reduceMotion && !isTouching && scenePhase == .active && slides.count > 1
        )
    }

    // MARK: Body

    var body: some View {
        ModuleSection(id: Self.moduleID, surface: .white) {
            VStack(alignment: .leading, spacing: 0) {
                hero
                belowHero
                couponStrip
            }
            // `ModuleSection` pads 40pt top and bottom. The hero starts at y = 0 under the
            // status bar, so the top padding is cancelled; the bottom 40 stays.
            .padding(.top, -DSSpacing.module)
        }
    }

    // MARK: Hero

    private var hero: some View {
        // Read here, in `body`, so a new measurement re-runs the layout closure below.
        let below = belowHeroHeight
        return GeometryReader { proxy in
            if reduceMotion {
                crossfadePager(size: proxy.size)
            } else {
                slidingPager(size: proxy.size)
            }
        }
        .containerRelativeFrame(.vertical) { viewport, _ in
            Metrics.heroHeight(viewport: viewport, below: below)
        }
        .overlay(alignment: .bottomLeading) {
            if slides.count > 1 { indicators }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(heroAccessibilityLabel)
        .accessibilityValue(heroAccessibilityValue)
        .accessibilityAdjustableAction { direction in
            switch direction {
            case .increment: step(1)
            case .decrement: step(-1)
            @unknown default: break
            }
        }
        .accessibilityIdentifier("firstscroll.hero")
        .task(id: advanceKey) {
            guard advanceKey.isRunning else { return }
            try? await Task.sleep(for: .seconds(DSMotion.heroInterval))
            guard !Task.isCancelled else { return }
            advance()
        }
    }

    private var heroAccessibilityLabel: String {
        currentSlide?.photoLabel ?? ""
    }

    private var heroAccessibilityValue: String {
        "Slide \(currentIndex + 1) of \(slides.count)"
    }

    /// Motion allowed: a paging scroll view. Touching it pauses auto-advance.
    private func slidingPager(size: CGSize) -> some View {
        ScrollView(.horizontal) {
            HStack(spacing: 0) {
                ForEach(slides) { slide in
                    slideButton(slide, size: size)
                }
            }
            .scrollTargetLayout()
        }
        .scrollIndicators(.hidden)
        .scrollTargetBehavior(.paging)
        .scrollPosition(id: $selectedID)
        .onScrollPhaseChange { _, phase in
            // Touching, dragging or coasting all count; our own animated advance does not.
            isTouching = phase != .idle && phase != .animating
        }
    }

    /// Reduce Motion: nothing slides. The slides sit on top of each other and the current one
    /// fades in; a horizontal swipe (or the VoiceOver adjust gesture) changes it.
    private func crossfadePager(size: CGSize) -> some View {
        ZStack {
            ForEach(slides) { slide in
                let isCurrent = slide.id == currentSlide?.id
                slideButton(slide, size: size)
                    .opacity(isCurrent ? 1 : 0)
                    .allowsHitTesting(isCurrent)
            }
        }
        .frame(width: size.width, height: size.height)
        .animation(DSMotion.quick, value: selectedID)
        .simultaneousGesture(swipeGesture)
    }

    private var swipeGesture: some Gesture {
        DragGesture(minimumDistance: Metrics.swipeMinimum)
            .onEnded { value in
                let across = value.translation.width
                let down = value.translation.height
                guard abs(across) > Metrics.swipeCommit,
                      abs(across) > abs(down) * Metrics.swipeDominance else { return }
                step(across < 0 ? 1 : -1)
            }
    }

    /// The photograph is a real button: it opens the slide's edit (PRD: the hero can link).
    private func slideButton(_ slide: FirstScrollWidgetModel.Slide, size: CGSize) -> some View {
        Button {
            actions.open(slide.destination, module: Self.moduleID)
        } label: {
            slideImage(slide, size: size)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .frame(width: size.width, height: size.height)
    }

    /// The portrait photograph at the hero's width, shifted so `focus` of its overflow is
    /// hidden above the window, then clipped to the window.
    private func slideImage(_ slide: FirstScrollWidgetModel.Slide, size: CGSize) -> some View {
        let aspect = max(CGFloat(slide.photoAspect), 0.1)
        let imageHeight = max(size.width / aspect, size.height)
        let overflow = imageHeight - size.height
        let focus = CGFloat(min(max(slide.focus, 0), 1))
        return Photo(slide.photo, aspect: nil, contentMode: .fill, label: slide.photoLabel)
            .frame(width: size.width, height: imageHeight)
            .offset(y: -overflow * focus)
            .frame(width: size.width, height: size.height, alignment: .top)
            .clipped()
    }

    /// A column of squares on the left edge, bottom-aligned so it stays below the floating nav.
    /// Active = white with an ink edge, inactive = ink with a white edge: one of the two reads
    /// on any photograph. Decorative for VoiceOver (the hero announces "Slide n of m").
    private var indicators: some View {
        VStack(spacing: DSSpacing.xs) {
            ForEach(slides) { slide in
                indicator(isCurrent: slide.id == currentSlide?.id)
            }
        }
        .padding(.leading, DSSpacing.gutter)
        .padding(.bottom, DSSpacing.lg)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private func indicator(isCurrent: Bool) -> some View {
        let side = isCurrent ? DSSpacing.md : DSSpacing.sm
        return Rectangle()
            .fill(isCurrent ? DSColor.white : DSColor.ink)
            .frame(width: side, height: side)
            .overlay(
                Rectangle().strokeBorder(
                    isCurrent ? DSColor.ink : DSColor.white,
                    lineWidth: Metrics.indicatorStroke
                )
            )
    }

    // MARK: Below the hero

    /// Measured, so the hero can take exactly what is left of the screen.
    private var belowHero: some View {
        VStack(alignment: .leading, spacing: 0) {
            caption
            leadIns
        }
        .onGeometryChange(for: CGFloat.self) { proxy in
            proxy.size.height
        } action: { newHeight in
            belowHeroHeight = newHeight
        }
    }

    /// Below the photograph, never on it. Every slide's caption has the same four lines, so
    /// the height does not change from slide to slide.
    @ViewBuilder
    private var caption: some View {
        if let slide = currentSlide {
            ZStack(alignment: .topLeading) {
                VStack(alignment: .leading, spacing: 0) {
                    Caption(
                        overline: slide.overline,
                        title: slide.headline,
                        titleStyle: .editorialTitle,
                        subtitle: slide.supporting,
                        subtitleStyle: .bodySmall1
                    )
                    EditorialLink(title: slide.linkTitle) {
                        actions.open(slide.destination, module: Self.moduleID)
                    }
                }
                .id(slide.id)
                .transition(.opacity)
            }
            .animation(DSMotion.quick, value: slide.id)
            .moduleGutter()
            .padding(.top, DSSpacing.lg)
        }
    }

    private var leadIns: some View {
        VStack(alignment: .leading, spacing: DSSpacing.md) {
            SectionHeading(
                title: model.leadInHeading,
                subtitle: model.leadInSubtitle,
                titleStyle: .playfair(21)
            )
            HStack(alignment: .top, spacing: DSSpacing.tile) {
                ForEach(model.leadIns) { leadIn in
                    leadInTile(leadIn)
                }
            }
        }
        .moduleGutter()
        .padding(.top, DSSpacing.xs)
        .padding(.bottom, DSSpacing.lg)
    }

    /// A cut-out photograph on the neutral placeholder field, its label below. The whole
    /// tile is the button. `.fit` so a cut-out figure is never cropped.
    private func leadInTile(_ leadIn: FirstScrollWidgetModel.LeadIn) -> some View {
        Button {
            actions.open(leadIn.destination, module: Self.moduleID)
        } label: {
            VStack(alignment: .leading, spacing: DSSpacing.sm) {
                Photo(leadIn.photo, aspect: nil, contentMode: .fit)
                    .containerRelativeFrame(.vertical) { viewport, _ in
                        Metrics.tileHeight(viewport: viewport)
                    }
                Text(verbatim: leadIn.title)
                    .dsText(.subtitleMed3)
                    .foregroundStyle(DSColor.ink)
                    .multilineTextAlignment(.leading)
            }
            .frame(maxWidth: .infinity, alignment: .topLeading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(leadIn.title)
        .accessibilityIdentifier("firstscroll.leadin.\(leadIn.id)")
    }

    // MARK: Coupon strip

    /// The whole strip is one button. "Explore offers" is a utility link (it opens the offers
    /// page, not a collection or campaign), so it carries no ↗ although the Figma draws one.
    private var couponStrip: some View {
        let label: String = "\(model.coupon.overline). \(model.coupon.title)"
        return Button {
            actions.open(model.coupon.destination, module: Self.moduleID)
        } label: {
            VStack(alignment: .leading, spacing: DSSpacing.sm) {
                Text(verbatim: model.coupon.overline)
                    .dsText(DSTextStyle.labelLarge.withTracking(Metrics.overlineTracking))
                    .foregroundStyle(DSColor.ink)
                Text(verbatim: model.coupon.title)
                    .dsText(.subtitleSB2)
                    .foregroundStyle(DSColor.ink)
                    .underline()
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(DSSpacing.md)
            .background(DSSurface.pink.color)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
        .accessibilityIdentifier("firstscroll.coupon")
        .moduleGutter()
    }
}

#Preview {
    ScrollView {
        FirstScrollWidget()
    }
    .ignoresSafeArea(.container, edges: .top)
}
