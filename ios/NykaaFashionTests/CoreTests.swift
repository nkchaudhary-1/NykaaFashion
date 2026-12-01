import XCTest
#if canImport(NykaaFashion)
@testable import NykaaFashion
#endif

final class PriceFormatterTests: XCTestCase {
    func testWholeRupeesDropDecimals() {
        XCTAssertEqual(PriceFormatter.string(1_299), "₹1,299")
    }

    func testUsesIndianDigitGrouping() {
        XCTAssertEqual(PriceFormatter.string(100_000), "₹1,00,000")
        XCTAssertEqual(PriceFormatter.string(12_34_567), "₹12,34,567")
    }

    func testPaiseKeepTwoDecimals() throws {
        let amount = try XCTUnwrap(Decimal(string: "1299.5"))
        XCTAssertEqual(PriceFormatter.string(amount), "₹1,299.50")
    }

    func testZero() {
        XCTAssertEqual(PriceFormatter.string(0), "₹0")
    }
}

final class EndpointTests: XCTestCase {
    private let base = URL(string: "https://api.example.com/v1")!

    func testBuildsURLWithPathAndQuery() throws {
        let endpoint = Endpoint(path: "products", query: [URLQueryItem(name: "q", value: "linen shirt")])
        let request = try endpoint.urlRequest(baseURL: base)
        XCTAssertEqual(request.url?.absoluteString, "https://api.example.com/v1/products?q=linen%20shirt")
        XCTAssertEqual(request.httpMethod, "GET")
    }

    func testLeadingSlashDoesNotDoubleUpSeparators() throws {
        let request = try Endpoint(path: "/products").urlRequest(baseURL: base)
        XCTAssertEqual(request.url?.absoluteString, "https://api.example.com/v1/products")
    }

    func testCarriesMethodHeadersAndBody() throws {
        let body = Data("{}".utf8)
        let endpoint = Endpoint(path: "bag", method: .post, headers: ["X-Test": "1"], body: body)
        let request = try endpoint.urlRequest(baseURL: base)
        XCTAssertEqual(request.httpMethod, "POST")
        XCTAssertEqual(request.value(forHTTPHeaderField: "X-Test"), "1")
        XCTAssertEqual(request.httpBody, body)
    }
}

final class FontFaceTests: XCTestCase {
    func testInterFileNamesFollowThePostScriptName() {
        for face in DSFontFace.allCases where face != .playfair {
            XCTAssertEqual(face.fileName, face.postScriptName + ".ttf")
        }
    }

    func testPlayfairIsTheUnmodifiedVariableFont() {
        // Bundled as-is (its licence reserves the name), under a bracket-free file name.
        XCTAssertEqual(DSFontFace.playfair.postScriptName, "PlayfairDisplay-Regular")
        XCTAssertEqual(DSFontFace.playfair.fileName, "PlayfairDisplay-Variable.ttf")
    }

    func testPostScriptNamesAreUnique() {
        let names = DSFontFace.allCases.map(\.postScriptName)
        XCTAssertEqual(Set(names).count, names.count)
    }

    func testNaturalLineHeightIsPerFamily() {
        XCTAssertEqual(DSFontFace.regular.naturalLineHeightRatio, 1.21, accuracy: 0.001)
        XCTAssertEqual(DSFontFace.playfair.naturalLineHeightRatio, 1.333, accuracy: 0.001)
    }
}

/// The 17 styles are copied from the Figma "Typography" page (node 10:105): the
/// real values of its `font-size/…`, `line-height/…` and `letter-spacing/…`
/// variables, not the rounded numbers in its labels. Pinned so a casual edit
/// can't silently drift from the design. The two 10pt styles are deliberately raised to
/// the PRD's floor (see their comments in DSTextStyle).
final class TextStyleTests: XCTestCase {
    private let figma: [(name: String, weight: String, size: CGFloat, lineHeight: CGFloat, tracking: CGFloat)] = [
        ("Heading H1 : 32", "SemiBold", 32, 39.68, -0.25),
        ("Heading H2 : 24", "SemiBold", 24, 29.76, -0.25),
        ("Heading H3 : 20", "SemiBold", 20, 24, -0.25),
        ("Heading H4 : 16", "SemiBold", 16, 19.2, -0.2),
        ("Heading H5 : 14", "SemiBold", 14, 15.68, -0.2),
        ("Subtitle MED 1 : 16", "Medium", 16, 19.2, -0.25),
        ("Subtitle MED 2 : 14", "Medium", 14, 16.8, -0.25),
        ("Subtitle MED 3 : 12", "Medium", 12, 13.92, -0.25),
        ("Subtitle SB 1 : 16", "SemiBold", 16, 19.2, -0.25),
        ("Subtitle SB 2 : 14", "SemiBold", 14, 16.8, -0.25),
        ("Subtitle SB 3 : 12", "SemiBold", 12, 13.92, -0.25),
        ("Body Large 1 : 16", "Regular", 16, 22.4, -0.25),
        ("Body Large 2 : 14", "Regular", 14, 19.6, -0.25),
        ("Body Small 1 : 12", "Regular", 12, 15.6, 0),
        ("Body Small 2 : 10", "Regular", 12, 15.6, 0), // Figma 10/13; PRD floor: body is never below 12
        ("Label Large", "SemiBold", 12, 15.6, 0),
        ("Label Small", "SemiBold", 11, 14.3, 0), // Figma 10/13; PRD floor: labels are 11-12, never 10
    ]

    func testThereAreSeventeenStylesWithUniqueNames() {
        XCTAssertEqual(DSTextStyle.all.count, 17)
        XCTAssertEqual(Set(DSTextStyle.all.map(\.name)).count, 17)
    }

    func testEveryStyleMatchesTheFigmaValues() throws {
        for row in figma {
            let style = try XCTUnwrap(DSTextStyle.all.first { $0.name == row.name }, "\(row.name) is missing")
            XCTAssertEqual(style.face.weightName, row.weight, row.name)
            XCTAssertEqual(style.size, row.size, accuracy: 0.001, row.name)
            XCTAssertEqual(style.lineHeight, row.lineHeight, accuracy: 0.001, row.name)
            XCTAssertEqual(style.tracking, row.tracking, accuracy: 0.001, row.name)
        }
    }

    func testLineSpacingTurnsTheNaturalLineHeightIntoFigmasExactOne() {
        // Natural line height is 1.21 em: H1 = 32 * 1.21 = 38.72, Figma wants 39.68.
        XCTAssertEqual(DSTextStyle.h1.lineSpacingAdjustment, 0.96, accuracy: 0.001)
        XCTAssertEqual(DSTextStyle.bodyLarge1.lineSpacingAdjustment, 3.04, accuracy: 0.001)
        // A tight style asks for slightly LESS than natural.
        XCTAssertLessThan(DSTextStyle.h4.lineSpacingAdjustment, 0)
    }

    func testSpecificationReadsLikeTheFigmaLabel() {
        XCTAssertEqual(DSTextStyle.h1.specification, "SemiBold · 32 / 39.68 · ls -0.25")
        XCTAssertEqual(DSTextStyle.bodySmall1.specification, "Regular · 12 / 15.6 · ls 0")
    }

    func testTabularCopyChangesOnlyTheFlag() {
        let plain = DSTextStyle.subtitleSB1
        var expected = plain
        expected.tabularFigures = true
        XCTAssertEqual(plain.tabular(), expected)
        XCTAssertFalse(plain.tabularFigures)
    }

    func testWithFaceChangesOnlyTheFace() {
        let base = DSTextStyle.labelSmall
        let medium = base.withFace(.medium)
        XCTAssertEqual(medium.face, .medium)
        XCTAssertEqual(medium.name, base.name)
        XCTAssertEqual(medium.size, base.size)
        XCTAssertEqual(medium.lineHeight, base.lineHeight)
        XCTAssertEqual(medium.tracking, base.tracking)
        XCTAssertEqual(base.face, .semibold, "the token itself is unchanged")
        // The navigation labels chain both: Medium, 11pt (the PRD floor), 0.1 tracking.
        let navLabel = base.withFace(.medium).withTracking(0.1)
        XCTAssertEqual(navLabel.face, .medium)
        XCTAssertEqual(navLabel.tracking, 0.1)
        XCTAssertGreaterThanOrEqual(navLabel.size, 11)
    }

    func testWithTrackingChangesOnlyTheLetterSpacing() {
        let base = DSTextStyle.labelSmall.tabular()
        let spaced = base.withTracking(0.9)
        XCTAssertEqual(spaced.tracking, 0.9)
        XCTAssertEqual(spaced.name, base.name)
        XCTAssertEqual(spaced.face, base.face)
        XCTAssertEqual(spaced.size, base.size)
        XCTAssertEqual(spaced.lineHeight, base.lineHeight)
        XCTAssertTrue(spaced.tabularFigures, "the tabular flag must survive")
        XCTAssertEqual(DSTextStyle.labelSmall.tracking, 0, "the token itself is unchanged")
    }

    func testNoStyleIsSmallerThanTheElevenPointFloor() {
        for style in DSTextStyle.all + [.editorialTitle, .editorialDisplay, .editorialHero] {
            XCTAssertGreaterThanOrEqual(style.size, 11, style.name)
        }
    }

    func testPlayfairStylesUseThe118LineHeight() {
        XCTAssertEqual(DSTextStyle.editorialTitle.lineHeight, 26 * 1.18, accuracy: 0.001)
        XCTAssertEqual(DSTextStyle.editorialDisplay.lineHeight, 30 * 1.18, accuracy: 0.001)
        XCTAssertEqual(DSTextStyle.playfair(28).face, .playfair)
        // Playfair's natural line is taller than 118%, so the adjustment is negative.
        XCTAssertLessThan(DSTextStyle.editorialTitle.lineSpacingAdjustment, 0)
    }

    func testEveryStyleUsesABundledFace() {
        for style in DSTextStyle.all {
            XCTAssertTrue(DSFontFace.allCases.contains(style.face), style.name)
        }
    }
}

final class DestinationTests: XCTestCase {
    func testAnalyticsNamesAreStableAndReadable() {
        XCTAssertEqual(Destination.collection("luxe").analyticsName, "collection:luxe")
        XCTAssertEqual(Destination.season("winter-edit").analyticsName, "season:winter-edit")
        XCTAssertEqual(Destination.nexpress.analyticsName, "nexpress")
        XCTAssertEqual(Destination.search("").analyticsName, "search:")
    }

    func testTitlesAreReadable() {
        XCTAssertEqual(Destination.season("party-store").title, "Party Store")
        XCTAssertEqual(Destination.stylistsPicks.title, "Stylists' picks")
    }

    func testCodableRoundTrip() throws {
        let all: [Destination] = [.collection("a"), .category("b"), .brand("c"), .product("d"), .look("e"),
                                  .season("f"), .global("g"), .stylistsPicks, .nexpress, .offers, .stores, .bag, .search("q")]
        let data = try JSONEncoder().encode(all)
        XCTAssertEqual(try JSONDecoder().decode([Destination].self, from: data), all)
    }
}

final class AnalyticsEventTests: XCTestCase {
    func testEventNamesMatchTheBrief() {
        XCTAssertEqual(AnalyticsEvent.homeModuleClick(module: "m", target: "t").name, "home_module_click")
        XCTAssertEqual(AnalyticsEvent.sampleSave(id: "i", saved: true).name, "sample_save")
        XCTAssertEqual(AnalyticsEvent.lookSave(id: "i", saved: false).name, "look_save")
        XCTAssertEqual(AnalyticsEvent.lookAdd(id: "i").name, "look_add")
        XCTAssertEqual(AnalyticsEvent.seasonSwitch(season: "s").name, "season_switch")
        XCTAssertEqual(AnalyticsEvent.nexpressCheck(pincodePrefix: "400", eligible: true).name, "nexpress_check")
    }

    func testParametersCarryTheDetails() {
        XCTAssertEqual(AnalyticsEvent.nexpressCheck(pincodePrefix: "400", eligible: false).parameters,
                       ["pincode_prefix": "400", "eligible": "false"])
        XCTAssertEqual(AnalyticsEvent.homeModuleClick(module: "luxe", target: "collection:luxe").parameters,
                       ["module": "luxe", "target": "collection:luxe"])
    }
}

final class HomeModulesTests: XCTestCase {
    private let repository = MockHomeRepository()

    func testFirstScrollAlwaysLeads() {
        for intent in HomeIntent.allCases {
            XCTAssertEqual(repository.modules(for: intent, context: HomeContext()).first, .firstScroll, "\(intent)")
        }
    }

    func testBrowseShowsTheElevenOrderedFlowWidgetsInOrder() {
        let modules = repository.modules(for: .browse, context: HomeContext())
        let spine = modules.filter { ModuleID.orderedFlow.contains($0) }
        XCTAssertEqual(spine, ModuleID.orderedFlow)
        XCTAssertEqual(ModuleID.orderedFlow.count, 11)
        // The spine is contiguous and right after the first scroll.
        XCTAssertEqual(Array(modules[1...11]), ModuleID.orderedFlow)
    }

    func testConditionalRailsAppearOnlyWithHistory() {
        let none = repository.modules(for: .browse, context: HomeContext())
        XCTAssertFalse(none.contains(.recentlyViewed))
        XCTAssertFalse(none.contains(.yourCollections))

        let some = repository.modules(for: .browse, context: HomeContext(hasHistory: true, hasSavedLooks: true))
        XCTAssertTrue(some.contains(.recentlyViewed))
        XCTAssertTrue(some.contains(.yourCollections))
    }

    func testEveryIntentShowsTheSameModulesJustReordered() {
        let context = HomeContext(hasHistory: true, hasSavedLooks: true)
        let browse = Set(repository.modules(for: .browse, context: context))
        for intent in HomeIntent.allCases {
            let modules = repository.modules(for: intent, context: context)
            XCTAssertEqual(Set(modules), browse, "\(intent)")
            XCTAssertEqual(modules.count, Set(modules).count, "\(intent) has a duplicate")
        }
    }

    func testDealHuntPromotesDealsRightAfterTheFirstScroll() {
        let modules = repository.modules(for: .dealHunt, context: HomeContext())
        XCTAssertEqual(Array(modules[1...3]), [.flashFinds, .offers, .nexpress])
    }

    func testEveryModuleHasATitle() {
        for id in ModuleID.allCases { XCTAssertFalse(id.title.isEmpty, id.rawValue) }
    }
}

final class FavouritesStoreTests: XCTestCase {
    private func makeDefaults() -> UserDefaults {
        let suite = "nf.tests.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defaults.removePersistentDomain(forName: suite)
        return defaults
    }

    func testToggleSavesThenRemoves() {
        let store = FavouritesStore(defaults: makeDefaults())
        XCTAssertFalse(store.contains("a"))
        XCTAssertTrue(store.toggle("a"))
        XCTAssertTrue(store.contains("a"))
        XCTAssertFalse(store.toggle("a"))
        XCTAssertFalse(store.contains("a"))
    }

    func testHeartsPersistAcrossInstances() {
        let defaults = makeDefaults()
        let first = FavouritesStore(defaults: defaults)
        first.toggle("sneaker-1")
        first.toggle("bag-2")
        let second = FavouritesStore(defaults: defaults)
        XCTAssertEqual(second.ids, ["sneaker-1", "bag-2"])
    }
}

final class ProductTests: XCTestCase {
    func testCodableRoundTrip() throws {
        let original = Product.samples[2]
        let data = try JSONEncoder().encode(original)
        let decoded = try JSONDecoder().decode(Product.self, from: data)
        XCTAssertEqual(decoded, original)
    }
}
