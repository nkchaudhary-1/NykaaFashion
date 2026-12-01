import SwiftUI

// MARK: - Model

/// "What's the plan?" — the first widget of the ordered home flow (Figma `1:1014`,
/// "Lead ins"). Three occasion plans, and a Clothing / Bags / Accessories switch
/// that decides which destination each plan opens.
///
/// CMS-shaped: plain strings, photo names and `Destination`s.
/// `plans[0]` is the LEAD plan (shown large); the next two are the supporting pair.
struct WhatsThePlanWidgetModel: Codable {
    var overline: String
    var title: String
    var subtitle: String
    /// The chips. The first one is selected when the widget appears.
    var lenses: [Lens]
    var plans: [Plan]

    /// One chip: Clothing, Bags or Accessories.
    struct Lens: Codable, Identifiable {
        var id: String
        var title: String
        /// The utility link under the plans while this chip is selected ("View all bags").
        var allTitle: String
        var all: Destination
    }

    /// One occasion: a photo, its copy, and where it goes for each chip.
    struct Plan: Codable, Identifiable {
        var id: String
        var overline: String
        var title: String
        var tagline: String
        /// Bundle photo name (see `scripts/import-photo.sh`).
        var photo: String
        /// VoiceOver description of the photograph.
        var photoLabel: String
        var entries: [Entry]
    }

    /// Where a plan goes while a given chip (`lens`) is selected.
    struct Entry: Codable {
        var lens: String
        var title: String
        var destination: Destination
    }
}

extension WhatsThePlanWidgetModel.Plan {
    /// The entry for a chip; falls back to the plan's first entry if the CMS left one out.
    func entry(for lensID: String) -> WhatsThePlanWidgetModel.Entry? {
        entries.first { $0.lens == lensID } ?? entries.first
    }
}

extension WhatsThePlanWidgetModel {
    /// Copy from the Figma "Lead ins" frame. The Clothing links are the Figma ones
    /// (Workwear / Going out / Off-duty); the Bags and Accessories links are sample
    /// copy written for the chip behaviour, which the Figma does not draw.
    static let sample = WhatsThePlanWidgetModel(
        overline: "THE STYLE SWITCHBOARD",
        title: "What’s the plan?",
        subtitle: "A good outfit starts with a little inspiration.",
        lenses: WhatsThePlanWidgetModel.sampleLenses,
        plans: WhatsThePlanWidgetModel.samplePlans
    )

    private static let sampleLenses: [Lens] = [
        Lens(id: "clothing", title: "Clothing", allTitle: "View all clothing", all: .category("clothing")),
        Lens(id: "bags", title: "Bags", allTitle: "View all bags", all: .category("bags")),
        Lens(id: "accessories", title: "Accessories", allTitle: "View all accessories", all: .category("accessories")),
    ]

    private static let samplePlans: [Plan] = [
        Plan(
            id: "desk-to-dinner",
            overline: "DRESS FOR YOUR DAY",
            title: "Desk to dinner",
            tagline: "Sharp shirts. Softer plans.",
            photo: "nf-whats-the-plan-1",
            photoLabel: "Woman in a cream linen shirt and grey trousers, seated on a cane chair holding a mug",
            entries: [
                Entry(lens: "clothing", title: "Workwear", destination: .collection("workwear")),
                Entry(lens: "bags", title: "Work bags", destination: .collection("work-bags")),
                Entry(lens: "accessories", title: "Work accessories", destination: .collection("work-accessories")),
            ]
        ),
        Plan(
            id: "out-after-hours",
            overline: "DRESS FOR YOUR DAY",
            title: "Out after hours",
            tagline: "A little shimmer goes a long way.",
            photo: "nf-whats-the-plan-2",
            photoLabel: "Woman in a black satin slip dress and drop earrings against a plum backdrop",
            entries: [
                Entry(lens: "clothing", title: "Going out", destination: .collection("going-out")),
                Entry(lens: "bags", title: "Evening bags", destination: .collection("evening-bags")),
                Entry(lens: "accessories", title: "Evening accessories", destination: .collection("evening-accessories")),
            ]
        ),
        Plan(
            id: "weekend-your-way",
            overline: "DRESS FOR YOUR DAY",
            title: "Weekend, your way",
            tagline: "Easy denim. Zero dress codes.",
            photo: "nf-whats-the-plan-3",
            photoLabel: "Woman in a striped knit top and wide-leg jeans carrying a tan tote, leaning on a terracotta wall",
            entries: [
                Entry(lens: "clothing", title: "Off-duty", destination: .collection("off-duty")),
                Entry(lens: "bags", title: "Weekend bags", destination: .collection("weekend-bags")),
                Entry(lens: "accessories", title: "Weekend accessories", destination: .collection("weekend-accessories")),
            ]
        ),
    ]
}

// MARK: - Widget

/// Composition: a Playfair heading, the three chips, one LARGE plan across the
/// gutters, then the two supporting plans side by side with the second one
/// staggered down. Every caption sits BELOW its photograph.
///
/// Chip behaviour (local state): the chip picks the category lens. The photographs
/// stay (they are the occasions); each plan's link and destination switches to that
/// category's edit for the occasion, and a plain "View all …" link opens the whole
/// category. Clothing is selected first, which is what the Figma draws.
struct WhatsThePlanWidget: View {
    var model: WhatsThePlanWidgetModel = .sample

    @Environment(\.widgetActions) private var actions
    @State private var selectedLensID: String? = nil

    private static let moduleID = "whatsThePlan"

    private var activeLens: WhatsThePlanWidgetModel.Lens? {
        model.lenses.first { $0.id == selectedLensID } ?? model.lenses.first
    }

    var body: some View {
        ModuleSection(id: Self.moduleID, surface: .linen) {
            VStack(alignment: .leading, spacing: DSSpacing.lg) {
                header
                lensChips
                if let lens = activeLens {
                    plans(for: lens)
                    TextLink(title: lens.allTitle) {
                        actions.open(lens.all, module: Self.moduleID)
                    }
                    .moduleGutter()
                }
            }
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: DSSpacing.sm) {
            InlineLabel(text: model.overline)
            SectionHeading(title: model.title, subtitle: model.subtitle, titleStyle: .editorialDisplay)
        }
        .moduleGutter()
    }

    /// Clothing / Bags / Accessories. Scrolls sideways only if Dynamic Type is
    /// large enough that the three no longer fit.
    private var lensChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: DSSpacing.sm) {
                ForEach(model.lenses) { lens in
                    let hint: String = "Shows \(lens.title.lowercased()) for each plan"
                    SquareChip(title: lens.title, isSelected: lens.id == activeLens?.id) {
                        selectedLensID = lens.id
                    }
                    .accessibilityHint(hint)
                }
            }
        }
        .contentMargins(.horizontal, DSSpacing.gutter, for: .scrollContent)
    }

    @ViewBuilder
    private func plans(for lens: WhatsThePlanWidgetModel.Lens) -> some View {
        if let lead = model.plans.first {
            let supporting = Array(model.plans.dropFirst().prefix(2))
            VStack(alignment: .leading, spacing: DSSpacing.lg) {
                card(lead, lens: lens, isLead: true)
                HStack(alignment: .top, spacing: DSSpacing.tileLarge) {
                    ForEach(Array(supporting.enumerated()), id: \.element.id) { index, plan in
                        card(plan, lens: lens, isLead: false)
                            .padding(.top, index == 0 ? 0 : DSSpacing.xxl)
                    }
                }
            }
            .moduleGutter()
        }
    }

    @ViewBuilder
    private func card(
        _ plan: WhatsThePlanWidgetModel.Plan,
        lens: WhatsThePlanWidgetModel.Lens,
        isLead: Bool
    ) -> some View {
        if let entry = plan.entry(for: lens.id) {
            PlanCard(plan: plan, entry: entry, isLead: isLead) {
                actions.open(entry.destination, module: Self.moduleID)
            }
        }
    }
}

// MARK: - Plan card

/// A photograph with its caption below and an editorial link. The photograph and
/// caption are one button (a big tap target); the visible link is the same action,
/// so it is hidden from VoiceOver to avoid reading the destination twice (the card
/// button's hint names it).
private struct PlanCard: View {
    let plan: WhatsThePlanWidgetModel.Plan
    let entry: WhatsThePlanWidgetModel.Entry
    var isLead = false
    var onOpen: () -> Void

    /// Figma draws the plan photographs 4:5 (96 × 120).
    private static let photoAspect: CGFloat = 4.0 / 5.0
    /// Figma card titles are Playfair 22; the lead plan steps up to the 26 token.
    private static let supportingTitleStyle = DSTextStyle.playfair(22)

    private var titleStyle: DSTextStyle {
        isLead ? DSTextStyle.editorialTitle : Self.supportingTitleStyle
    }

    private var taglineStyle: DSTextStyle {
        isLead ? DSTextStyle.bodyLarge2 : DSTextStyle.bodySmall1
    }

    var body: some View {
        let hint: String = "Opens \(entry.title)"
        VStack(alignment: .leading, spacing: 0) {
            Button(action: onOpen) {
                VStack(alignment: .leading, spacing: DSSpacing.md) {
                    Photo(
                        name: plan.photo,
                        aspect: Self.photoAspect,
                        contentMode: .fill,
                        label: plan.photoLabel
                    )
                    Caption(
                        overline: plan.overline,
                        title: plan.title,
                        titleStyle: titleStyle,
                        subtitle: plan.tagline,
                        subtitleStyle: taglineStyle
                    )
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityHint(hint)

            EditorialLink(title: entry.title, action: onOpen)
                .accessibilityHidden(true)
        }
        .frame(maxWidth: .infinity, alignment: .topLeading)
    }
}

#Preview {
    ScrollView {
        WhatsThePlanWidget()
    }
}
