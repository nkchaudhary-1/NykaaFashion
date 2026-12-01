import SwiftUI

// MARK: - Model

/// CMS-shaped content for "Flash finds · Price crash" (Figma node 1:1033, module id `flashFinds`).
///
/// The banner's lead line ("Save up to ₹1,000") is NOT stored: it is worked out from the
/// products, so the headline can never promise more than the rail delivers (PRD guardrail 4/9).
struct FlashFindsWidgetModel: Codable {
    struct Banner: Codable {
        /// Small label above the headline (a former sticker, now plain inline text).
        var label: String
        /// Second line, under the ₹ saving that leads the banner.
        var headline: String
        var detail: String
        /// The utility link: plain text, no arrow.
        var linkTitle: String
        var destination: Destination
    }

    struct Item: Codable, Identifiable {
        var id: String
        var brand: String
        var name: String
        /// Colour and sizes, e.g. "Indigo · XS–XL".
        var detail: String
        /// Selling price, in rupees.
        var price: Decimal
        /// Original price, in rupees. Only meaningful when higher than `price`.
        var mrp: Decimal
        /// Bundled photo name (`Resources/Photos/<name>.jpg`).
        var photo: String
        /// VoiceOver description of the photo.
        var photoLabel: String
    }

    /// The module label in the masthead row.
    var label: String
    /// The honesty line (brief §8): sample prices say so in the UI.
    var disclosure: String
    var banner: Banner
    var products: [Item]
}

extension FlashFindsWidgetModel.Item {
    /// What the shopper saves, in rupees. Zero when there is no real reduction.
    var saving: Decimal { mrp > price ? mrp - price : 0 }

    var destination: Destination { .product(id) }

    /// One sentence for VoiceOver: identity, then the saving, then the prices.
    var spokenLabel: String {
        var parts = ["\(brand), \(name)"]
        if saving > 0 {
            parts.append("Save " + PriceFormatter.string(saving))
        }
        if mrp > price {
            parts.append(PriceFormatter.string(price) + ", was " + PriceFormatter.string(mrp))
        } else {
            parts.append(PriceFormatter.string(price))
        }
        parts.append(detail)
        return parts.joined(separator: ". ")
    }
}

extension FlashFindsWidgetModel {
    /// The biggest single saving on the rail: the figure the banner leads with.
    var maxSaving: Decimal { products.map(\.saving).max() ?? 0 }
}

extension FlashFindsWidgetModel {
    /// The Figma copy and prices (node 1:1033). Illustrative, and labelled as such.
    static let sample = FlashFindsWidgetModel(
        label: "FLASH FINDS",
        disclosure: "Illustrative prices · Not a live sale",
        banner: Banner(
            label: "PRICE CRASH",
            headline: "Big style. Small(er) prices.",
            detail: "The sample price crash: ₹2,000 → ₹1,000.",
            linkTitle: "View all deals",
            destination: .offers
        ),
        products: [
            Item(
                id: "flash-denim-jacket",
                brand: "THE DENIM EDIT",
                name: "Cropped denim jacket",
                detail: "Indigo · XS–XL",
                price: 1_000,
                mrp: 2_000,
                photo: "nf-flash-1",
                photoLabel: "Cropped indigo denim jacket, laid flat on pink"
            ),
            Item(
                id: "flash-ribbed-tank",
                brand: "THE EVERYDAY EDIT",
                name: "Ribbed knit tank",
                detail: "Ivory · XS–XL",
                price: 600,
                mrp: 1_000,
                photo: "nf-flash-2",
                photoLabel: "Ivory ribbed knit tank top, laid flat"
            ),
            Item(
                id: "flash-striped-shirt",
                brand: "THE SHIRT EDIT",
                name: "Striped cotton shirt",
                detail: "Blue / white · XS–XL",
                price: 900,
                mrp: 1_500,
                photo: "nf-flash-3",
                photoLabel: "Blue and white striped cotton shirt, laid flat on pink"
            ),
        ]
    )
}

// MARK: - Widget

/// Flash finds · Price crash.
///
/// Masthead row, a ruled divider, one lime inset that LEADS with the ₹ saving, then a
/// snapping rail of products where "Save ₹X" comes before the selling price and the
/// struck-through original. Text never sits on a photograph; hearts sit in the caption
/// area below it.
struct FlashFindsWidget: View {
    var model: FlashFindsWidgetModel = .sample

    @Environment(\.widgetActions) private var actions

    private static let moduleID = "flashFinds"

    /// One tile's width as a fraction of the rail. Figma draws 156pt on a 390pt frame
    /// (about 0.4): two products and the edge of a third, so the rail visibly continues.
    private static let tileFraction: CGFloat = 0.4

    var body: some View {
        ModuleSection(id: Self.moduleID, surface: .pink) {
            VStack(alignment: .leading, spacing: DSSpacing.lg) {
                masthead
                banner
                rail
            }
        }
    }

    // MARK: Masthead

    /// "FLASH FINDS" and the honesty line, over the module's one hairline.
    private var masthead: some View {
        VStack(alignment: .leading, spacing: DSSpacing.md) {
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .firstTextBaseline, spacing: DSSpacing.md) {
                    InlineLabel(text: model.label)
                    Spacer(minLength: DSSpacing.md)
                    disclosure
                }
                VStack(alignment: .leading, spacing: DSSpacing.xs) {
                    InlineLabel(text: model.label)
                    disclosure
                }
            }
            Hairline()
        }
        .moduleGutter()
    }

    private var disclosure: some View {
        Text(verbatim: model.disclosure)
            .dsText(.bodySmall1)
            .foregroundStyle(DSColor.muted)
            .multilineTextAlignment(.leading)
    }

    // MARK: Banner

    /// The price-crash inset. Leads with the ₹ saving, never a percentage.
    private var banner: some View {
        VStack(alignment: .leading, spacing: DSSpacing.md) {
            InlineLabel(text: model.banner.label)
            if model.maxSaving > 0 {
                Text(verbatim: "Save up to " + PriceFormatter.string(model.maxSaving))
                    .dsText(.h1)
                    .foregroundStyle(DSInset.lime.textColor)
                    .accessibilityAddTraits(.isHeader)
            }
            VStack(alignment: .leading, spacing: DSSpacing.xs) {
                Text(verbatim: model.banner.headline)
                    .dsText(.subtitleSB1)
                    .foregroundStyle(DSInset.lime.textColor)
                Text(verbatim: model.banner.detail)
                    .dsText(.bodyLarge2)
                    .foregroundStyle(DSColor.muted)
            }
            TextLink(title: model.banner.linkTitle) {
                actions.open(model.banner.destination, module: Self.moduleID)
            }
        }
        .multilineTextAlignment(.leading)
        .padding(DSSpacing.xl)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(DSInset.lime.color)
        .moduleGutter()
    }

    // MARK: Rail

    /// Snapping rail with the next product partly in view.
    private var rail: some View {
        ScrollView(.horizontal) {
            LazyHStack(alignment: .top, spacing: DSSpacing.tileLarge) {
                ForEach(model.products) { item in
                    FlashFindsTile(item: item) {
                        actions.open(item.destination, module: Self.moduleID)
                    }
                    .containerRelativeFrame(.horizontal) { width, _ in
                        width * Self.tileFraction
                    }
                }
            }
            .scrollTargetLayout()
        }
        .scrollIndicators(.hidden)
        .scrollTargetBehavior(.viewAligned)
        .contentMargins(.horizontal, DSSpacing.gutter, for: .scrollContent)
    }
}

// MARK: - Tile

/// One product. Photo, identity, then "Save ₹X" → selling price → struck-through MRP.
/// The tile is a single Button; the heart is a separate control laid over the
/// bottom-trailing corner of the caption block (below the photo, never on it).
private struct FlashFindsTile: View {
    let item: FlashFindsWidgetModel.Item
    let onOpen: () -> Void

    /// Figma photo frame: 156 × 225.
    private static let photoAspect: CGFloat = 156.0 / 225.0

    var body: some View {
        Button(action: onOpen) {
            VStack(alignment: .leading, spacing: DSSpacing.sm) {
                Photo(item.photo, aspect: Self.photoAspect, contentMode: .fill, label: item.photoLabel)

                VStack(alignment: .leading, spacing: DSSpacing.xs) {
                    Text(verbatim: item.brand)
                        .dsText(.subtitleSB2)
                        .foregroundStyle(DSColor.ink)
                    Text(verbatim: item.name)
                        .dsText(.bodySmall1)
                        .foregroundStyle(DSColor.muted)
                }

                // Savings lead; the trailing inset keeps the heart's corner clear.
                VStack(alignment: .leading, spacing: DSSpacing.xs) {
                    if item.saving > 0 {
                        Text(verbatim: "Save " + PriceFormatter.string(item.saving))
                            .dsText(DSTextStyle.h4.tabular())
                            .foregroundStyle(DSColor.accent)
                    }
                    FlashFindsPrice(price: item.price, mrp: item.mrp)
                    Text(verbatim: item.detail)
                        .dsText(.bodySmall1)
                        .foregroundStyle(DSColor.muted)
                }
                .padding(.trailing, DSSize.minTap)
            }
            .multilineTextAlignment(.leading)
            .frame(maxWidth: .infinity, alignment: .leading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(Text(verbatim: item.spokenLabel))
        .accessibilityHint(Text(verbatim: "Opens the product"))
        .overlay(alignment: .bottomTrailing) {
            SaveButton(id: item.id)
        }
    }
}

/// Selling price and struck-through MRP side by side, or stacked when Dynamic Type
/// leaves no room: a price is never truncated.
private struct FlashFindsPrice: View {
    let price: Decimal
    let mrp: Decimal

    var body: some View {
        ViewThatFits(in: .horizontal) {
            PriceLabel(price: price, mrp: mrp)
            VStack(alignment: .leading, spacing: DSSpacing.xs) {
                Text(verbatim: PriceFormatter.string(price))
                    .dsText(DSTextStyle.subtitleSB1.tabular())
                    .foregroundStyle(DSColor.textPrimary)
                if mrp > price {
                    Text(verbatim: PriceFormatter.string(mrp))
                        .strikethrough()
                        .dsText(.bodySmall1)
                        .foregroundStyle(DSColor.textSecondary)
                }
            }
        }
    }
}

#Preview {
    ScrollView {
        FlashFindsWidget()
    }
}
