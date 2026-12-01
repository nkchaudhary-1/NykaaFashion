import SwiftUI

/// A navigation icon: the Figma SVG from the asset catalogue (`nav-home`, `nav-search`,
/// `nav-edits`, `nav-wishlist`, `nav-stores`, `nav-bag`), drawn as a template so the
/// surrounding `foregroundStyle` colours it. Decorative: the button that holds it carries
/// the accessibility label.
struct NavIcon: View {
    let name: String
    var size: CGFloat = 20

    var body: some View {
        Image(name)
            .renderingMode(.template)
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}
