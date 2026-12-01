import SwiftUI

// MARK: - Model

/// Nexpress discovery: a faster-delivery ENTRY with an inline pincode check.
///
/// Figma file `uvoPHvlGQ9h6D0hy9bA94q`, node `1:1052` ("Nexpress discovery", 390x553),
/// module id `nexpress`. PRD: section "06 / NExpress" ("faster-delivery entry without an
/// artificial countdown"). There is no countdown, no timer and no urgency copy here.
///
/// CMS-shaped: plain strings, ids and `Destination`. The pincode check is SIMULATED with a
/// fixed list of served pincode prefixes (`PincodeCheck.servedPrefixes`); the UI says so.
struct NexpressWidgetModel: Codable {
    /// A bundled photograph (`Resources/Photos/<name>.jpg`) and its VoiceOver description.
    struct PhotoRef: Codable {
        var name: String
        var label: String
    }

    /// An editorial entry into Nexpress (a sub-edit).
    struct Entry: Codable, Identifiable {
        var title: String
        var destination: Destination
        var id: String { title }
    }

    /// Copy and the simulated rule for the inline pincode check.
    struct PincodeCheck: Codable {
        var heading: String
        var helper: String
        var fieldLabel: String
        var fieldPrompt: String
        var buttonTitle: String
        /// The first three digits of every pincode the simulation treats as served.
        var servedPrefixes: [String]
        var availabilityNote: String
        var simulatedNote: String
    }

    var title: String
    var subtitle: String
    var eyebrow: String
    var exploreTitle: String
    /// Where "Explore" opens.
    var destination: Destination
    var leadPhoto: PhotoRef
    var detailPhoto: PhotoRef
    var moodLabel: String
    var moodLines: [String]
    var pincodeCheck: PincodeCheck
    var entries: [Entry]
    var actionTitle: String
}

extension NexpressWidgetModel {
    /// The Figma copy (node 1:1052) plus the delivery-check copy the PRD asks for.
    static let sample = NexpressWidgetModel(
        title: "Nexpress",
        subtitle: "A fresh perspective on your next outfit.",
        eyebrow: "A DISCOVERY EDIT",
        exploreTitle: "Explore",
        destination: .nexpress,
        leadPhoto: PhotoRef(
            name: "nf-nexpress-1",
            label: "A woman in a blue blazer and white wide-leg trousers on a city pavement"
        ),
        detailPhoto: PhotoRef(
            name: "nf-nexpress-2",
            label: "A pale blue handbag and silver earrings on a pale concrete block"
        ),
        moodLabel: "THE MOOD",
        moodLines: ["Cool tones.", "Fresh pairings."],
        pincodeCheck: PincodeCheck(
            heading: "Check faster delivery",
            helper: "Enter your 6-digit pincode to see if Nexpress reaches you.",
            fieldLabel: "Pincode",
            fieldPrompt: "6-digit pincode",
            buttonTitle: "Check",
            servedPrefixes: ["110", "122", "201", "380", "400", "411", "500", "560", "600", "700"],
            availabilityNote: "Delivery availability varies by location.",
            simulatedNote: "Simulated check: it matches a sample list of areas, not live delivery data."
        ),
        entries: [
            Entry(title: "Polished layers", destination: .nexpress),
            Entry(title: "Finishing touches", destination: .nexpress),
        ],
        actionTitle: "Discover Nexpress"
    )
}

// MARK: - The simulated pincode rule

/// Why an entry is not a checkable pincode. Each case says what is wrong.
enum NexpressPincodeProblem: Equatable {
    case empty
    case leadingZero
    case tooShort(digits: Int)

    var message: String {
        switch self {
        case .empty:
            return "Enter your \(NexpressPincodeRule.length)-digit pincode."
        case .leadingZero:
            return "A pincode can't start with 0. Check the first digit."
        case .tooShort(let digits):
            let noun = digits == 1 ? "digit" : "digits"
            return "You entered \(digits) \(noun). A pincode has \(NexpressPincodeRule.length) digits."
        }
    }
}

/// The result of one check. Checking is instant: there is no pending state.
enum NexpressPincodeOutcome: Equatable {
    case invalid(NexpressPincodeProblem)
    case eligible(pincode: String)
    case notEligible(pincode: String)
}

/// Deterministic, local, SIMULATED eligibility: a pincode is "eligible" when it starts with
/// one of the sample prefixes. Replace with a real SKU x pincode lookup later.
enum NexpressPincodeRule {
    static let length = 6

    /// Keeps ASCII digits only (so "110 001" pastes cleanly) and caps the length.
    static func digits(from raw: String) -> String {
        String(raw.filter { $0 >= "0" && $0 <= "9" }.prefix(length))
    }

    static func outcome(for digits: String, servedPrefixes: [String]) -> NexpressPincodeOutcome {
        if digits.isEmpty { return .invalid(.empty) }
        if digits.hasPrefix("0") { return .invalid(.leadingZero) }
        if digits.count < length { return .invalid(.tooShort(digits: digits.count)) }
        let served = servedPrefixes.contains { digits.hasPrefix($0) }
        return served ? .eligible(pincode: digits) : .notEligible(pincode: digits)
    }
}

// MARK: - Widget

private enum NexpressMetric {
    static let moduleID = "nexpress"
    /// Figma: the lead photograph is 222pt of the 386pt left after the 4pt gap (390 wide).
    static let leadShare: CGFloat = 222.0 / 386.0
    static let leadAspect: CGFloat = 222.0 / 282.0
    static let detailAspect: CGFloat = 164.0 / 170.0
    /// Figma "THE MOOD" label: Inter Semi Bold with 0.9 tracking.
    static let moodTracking: CGFloat = 0.9
    static let fieldBorder: CGFloat = 1
    static let fieldBorderActive: CGFloat = 2
}

struct NexpressWidget: View {
    var model: NexpressWidgetModel = .sample

    @Environment(\.widgetActions) private var actions

    var body: some View {
        ModuleSection(id: NexpressMetric.moduleID, surface: .sky) {
            VStack(alignment: .leading, spacing: DSSpacing.xl) {
                NexpressIdentity(model: model, onOpen: openDestination)
                    .moduleGutter()
                NexpressDiptych(model: model)
                NexpressPincodeCheck(check: model.pincodeCheck)
                    .moduleGutter()
                NexpressEntries(model: model, onOpen: openDestination)
                    .moduleGutter()
            }
        }
    }

    private func openDestination(_ destination: Destination) {
        actions.open(destination, module: NexpressMetric.moduleID)
    }
}

// MARK: - Identity

/// The typeset wordmark (the Figma has no logo for Nexpress), a line of copy and the
/// editorial "Explore" entry. Heaviest Inter style in the scale.
private struct NexpressIdentity: View {
    let model: NexpressWidgetModel
    let onOpen: (Destination) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: DSSpacing.sm) {
            Text(verbatim: model.title)
                .dsText(.h1)
                .foregroundStyle(DSColor.ink)
                .accessibilityAddTraits(.isHeader)
            Text(verbatim: model.subtitle)
                .dsText(.bodyLarge2)
                .foregroundStyle(DSColor.muted)
            HStack(alignment: .center, spacing: DSSpacing.md) {
                Text(verbatim: model.eyebrow)
                    .dsText(.bodySmall1)
                    .foregroundStyle(DSColor.muted)
                Spacer(minLength: 0)
                EditorialLink(title: model.exploreTitle) { onOpen(model.destination) }
                    .accessibilityLabel(Text(verbatim: "\(model.exploreTitle) \(model.title)"))
            }
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// MARK: - Diptych

/// A flush, edge-to-edge mosaic: one tall photograph, one small photograph and a navy
/// caption bar. No text sits on a photograph.
private struct NexpressDiptych: View {
    let model: NexpressWidgetModel

    var body: some View {
        HStack(alignment: .top, spacing: DSSpacing.xs) {
            Photo(
                name: model.leadPhoto.name,
                aspect: NexpressMetric.leadAspect,
                contentMode: .fill,
                label: model.leadPhoto.label
            )
            .containerRelativeFrame(.horizontal) { width, _ in
                (width - DSSpacing.xs) * NexpressMetric.leadShare
            }
            VStack(spacing: DSSpacing.xs) {
                Photo(
                    name: model.detailPhoto.name,
                    aspect: NexpressMetric.detailAspect,
                    contentMode: .fill,
                    label: model.detailPhoto.label
                )
                .layoutPriority(1)
                NexpressMoodNote(label: model.moodLabel, lines: model.moodLines)
            }
        }
    }
}

/// The dark caption bar under the small photograph. It fills whatever height is left in
/// the column, so the two columns end on the same line.
private struct NexpressMoodNote: View {
    let label: String
    let lines: [String]

    var body: some View {
        VStack(alignment: .leading, spacing: DSSpacing.xs) {
            Text(verbatim: label)
                .dsText(DSTextStyle.labelSmall.withTracking(NexpressMetric.moodTracking))
            VStack(alignment: .leading, spacing: 0) {
                ForEach(Array(lines.enumerated()), id: \.offset) { _, line in
                    Text(verbatim: line).dsText(.subtitleSB1)
                }
            }
        }
        .foregroundStyle(DSInset.navy.textColor)
        .multilineTextAlignment(.leading)
        .padding(DSSpacing.lg)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(DSInset.navy.color)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("nexpress.note")
    }
}

// MARK: - Inline pincode check

/// A square field and a square button; the result appears right below, with no navigation.
/// States: idle (nothing shown), invalid, eligible, not eligible. Eligible and not eligible
/// differ by words and a symbol, never by colour alone. SIMULATED, and the UI says so.
private struct NexpressPincodeCheck: View {
    let check: NexpressWidgetModel.PincodeCheck

    @Environment(\.widgetActions) private var actions
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @State private var pincode = ""
    @State private var outcome: NexpressPincodeOutcome?
    @FocusState private var isFocused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: DSSpacing.md) {
            VStack(alignment: .leading, spacing: DSSpacing.xs) {
                Text(verbatim: check.heading)
                    .dsText(.subtitleSB1)
                    .foregroundStyle(DSColor.ink)
                    .accessibilityAddTraits(.isHeader)
                Text(verbatim: check.helper)
                    .dsText(.bodyLarge2)
                    .foregroundStyle(DSColor.muted)
            }
            rowLayout {
                pincodeField
                checkButton
            }
            if let outcome {
                NexpressResultRow(outcome: outcome)
            }
            VStack(alignment: .leading, spacing: DSSpacing.xs) {
                Text(verbatim: check.simulatedNote)
                Text(verbatim: check.availabilityNote)
            }
            .dsText(.bodySmall1)
            .foregroundStyle(DSColor.muted)
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .onChange(of: pincode) { _, newValue in
            let cleaned = NexpressPincodeRule.digits(from: newValue)
            if cleaned != newValue { pincode = cleaned }
            // Editing the number makes any earlier result stale.
            outcome = nil
        }
        .toolbar {
            ToolbarItemGroup(placement: .keyboard) {
                Spacer()
                Button { isFocused = false } label: { Text(verbatim: "Done") }
            }
        }
    }

    /// Side by side, stacked at accessibility text sizes. `AnyLayout` keeps the field's
    /// identity (and its focus) when the layout switches.
    private var rowLayout: AnyLayout {
        dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: DSSpacing.sm))
            : AnyLayout(HStackLayout(alignment: .top, spacing: DSSpacing.sm))
    }

    private var showsProblem: Bool {
        guard let outcome else { return false }
        if case .invalid = outcome { return true }
        return false
    }

    private var pincodeField: some View {
        TextField(text: $pincode, prompt: Text(verbatim: check.fieldPrompt)) {
            Text(verbatim: check.fieldLabel)
        }
        .textFieldStyle(.plain)
        .keyboardType(.numberPad)
        .textContentType(.postalCode)
        .autocorrectionDisabled()
        .submitLabel(.done)
        .focused($isFocused)
        .onSubmit { runCheck() }
        .dsText(.bodyLarge1)
        .foregroundStyle(DSColor.ink)
        .padding(.horizontal, DSSpacing.md)
        .frame(maxWidth: .infinity, minHeight: DSSize.minTap, alignment: .leading)
        .background(DSColor.white)
        .overlay {
            Rectangle().strokeBorder(
                showsProblem ? DSColor.accent : DSColor.ink,
                lineWidth: (isFocused || showsProblem) ? NexpressMetric.fieldBorderActive : NexpressMetric.fieldBorder
            )
        }
        .contentShape(Rectangle())
        .onTapGesture { isFocused = true }
        .accessibilityIdentifier("nexpress.pincode")
    }

    private var checkButton: some View {
        let isFullWidth = dynamicTypeSize.isAccessibilitySize
        let labelWidth: CGFloat? = isFullWidth ? CGFloat.infinity : nil
        return Button {
            runCheck()
        } label: {
            // Left-aligned label, also when the button spans the full width.
            Text(verbatim: check.buttonTitle)
                .frame(maxWidth: labelWidth, alignment: .leading)
        }
        .buttonStyle(.square(.secondary, fullWidth: isFullWidth))
        .accessibilityIdentifier("nexpress.check")
    }

    private func runCheck() {
        let entered = NexpressPincodeRule.digits(from: pincode)
        let result = NexpressPincodeRule.outcome(for: entered, servedPrefixes: check.servedPrefixes)
        isFocused = false
        outcome = result
        switch result {
        case .eligible(let pin):
            actions.track(.nexpressCheck(pincodePrefix: String(pin.prefix(3)), eligible: true))
        case .notEligible(let pin):
            actions.track(.nexpressCheck(pincodePrefix: String(pin.prefix(3)), eligible: false))
        case .invalid:
            break
        }
        // The result appears silently for a VoiceOver user, so say it.
        AccessibilityNotification.Announcement(NexpressResultCopy(result).spoken).post()
    }
}

/// What the result says, for the screen and for VoiceOver.
private struct NexpressResultCopy {
    let symbol: String
    let headline: String
    let detail: String
    let isProblem: Bool

    var spoken: String { "\(headline). \(detail)" }

    init(_ outcome: NexpressPincodeOutcome) {
        switch outcome {
        case .invalid(let problem):
            symbol = "exclamationmark"
            headline = "Check the pincode"
            detail = problem.message
            isProblem = true
        case .eligible(let pin):
            symbol = "checkmark"
            headline = "Eligible for Nexpress"
            detail = "Faster delivery is available for \(pin). Simulated result."
            isProblem = false
        case .notEligible(let pin):
            symbol = "xmark"
            headline = "Not eligible for Nexpress"
            detail = "Faster delivery isn't available for \(pin). Simulated result."
            isProblem = false
        }
    }
}

/// One combined element, directly after the Check button in reading order.
private struct NexpressResultRow: View {
    let outcome: NexpressPincodeOutcome

    var body: some View {
        let copy = NexpressResultCopy(outcome)
        VStack(alignment: .leading, spacing: DSSpacing.xs) {
            HStack(alignment: .firstTextBaseline, spacing: DSSpacing.sm) {
                Image(systemName: copy.symbol)
                    .accessibilityHidden(true)
                Text(verbatim: copy.headline)
            }
            .dsText(.subtitleSB1)
            .foregroundStyle(copy.isProblem ? DSColor.accent : DSColor.ink)
            Text(verbatim: copy.detail)
                .dsText(.bodyLarge2)
                .foregroundStyle(DSColor.ink)
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("nexpress.result")
    }
}

// MARK: - Entries

/// The sub-edits (editorial links, so they carry the arrow) and the one dark action.
private struct NexpressEntries: View {
    let model: NexpressWidgetModel
    let onOpen: (Destination) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: DSSpacing.md) {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: DSSpacing.xl) { entryLinks }
                VStack(alignment: .leading, spacing: 0) { entryLinks }
            }
            Button {
                onOpen(model.destination)
            } label: {
                // Utility action, so no ↗ (brief: the arrow is for editorial entries only).
                HStack(spacing: 0) {
                    Text(verbatim: model.actionTitle)
                    Spacer(minLength: 0)
                }
            }
            .buttonStyle(.square(.primary))
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var entryLinks: some View {
        ForEach(model.entries) { entry in
            EditorialLink(title: entry.title) { onOpen(entry.destination) }
        }
    }
}

#Preview {
    ScrollView {
        NexpressWidget()
    }
}
