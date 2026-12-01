import ImageIO
import SwiftUI
import UIKit

/// Loads bundled photography, downsampled to the size it is shown at (brief §5:
/// "images are downsampled to display size"). Photos live in `Resources/Photos/`
/// as `<name>.jpg` (or .png when they need transparency) and are imported with
/// `scripts/import-photo.sh`.
enum PhotoLoader {
    static let extensions = ["jpg", "png", "webp"]

    private static let cache: NSCache<NSString, UIImage> = {
        let cache = NSCache<NSString, UIImage>()
        cache.countLimit = 160
        return cache
    }()

    static func url(for name: String, in bundle: Bundle = .main) -> URL? {
        for fileExtension in extensions {
            if let url = bundle.url(forResource: name, withExtension: fileExtension) { return url }
        }
        return nil
    }

    static func exists(_ name: String) -> Bool { url(for: name) != nil }

    /// Decodes off the main thread; results are cached per (name, size bucket).
    static func load(_ name: String, maxPixel: CGFloat) async -> UIImage? {
        let bucket = max(100, Int((maxPixel / 100).rounded(.up)) * 100)
        let key = "\(name)@\(bucket)" as NSString
        if let hit = cache.object(forKey: key) { return hit }

        let image = await Task.detached(priority: .userInitiated) {
            decode(name, maxPixel: CGFloat(bucket))
        }.value
        if let image { cache.setObject(image, forKey: key) }
        return image
    }

    private static func decode(_ name: String, maxPixel: CGFloat) -> UIImage? {
        guard let url = url(for: name),
              let source = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceShouldCacheImmediately: true,
            kCGImageSourceThumbnailMaxPixelSize: maxPixel,
        ]
        guard let cgImage = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary) else { return nil }
        return UIImage(cgImage: cgImage)
    }
}

/// THE image primitive. Square (no corner radius), fixed aspect, flat neutral
/// placeholder when the photo doesn't exist yet (never a stock photo).
///
///     Photo("nf-flash-1", aspect: 4.0 / 5.0, label: "Cream sport sneaker")
///
/// - `aspect` is width / height. `nil` lets the parent decide the height.
/// - `label` is the VoiceOver description. Omit it only for a purely decorative image.
/// - Text never sits on a photograph: put captions BELOW with `Caption`.
struct Photo: View {
    let name: String
    var aspect: CGFloat? = 4.0 / 5.0
    var contentMode: ContentMode = .fill
    var label: String? = nil

    @Environment(\.displayScale) private var displayScale
    @State private var image: UIImage?

    var body: some View {
        DSColor.placeholder
            .aspectRatio(aspect, contentMode: .fit)
            .overlay {
                GeometryReader { proxy in
                    ZStack {
                        if let image {
                            Image(uiImage: image)
                                .resizable()
                                .aspectRatio(contentMode: contentMode)
                                .frame(width: proxy.size.width, height: proxy.size.height)
                                .clipped()
                        }
                    }
                    .frame(width: proxy.size.width, height: proxy.size.height)
                    .task(id: "\(name)-\(Int(proxy.size.width))") {
                        guard proxy.size.width > 0 else { return }
                        image = await PhotoLoader.load(name, maxPixel: proxy.size.width * displayScale)
                    }
                }
            }
            .clipped()
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(label ?? "")
            .accessibilityHidden(label == nil)
            .accessibilityIdentifier("photo.\(name)")
    }
}

extension Photo {
    /// The unlabelled form the docs use: `Photo("nf-flash-1", aspect: 4.0 / 5.0, label: "…")`.
    /// (In an extension so the memberwise `Photo(name:…)` stays available too.)
    init(_ name: String, aspect: CGFloat? = 4.0 / 5.0, contentMode: ContentMode = .fill, label: String? = nil) {
        self.init(name: name, aspect: aspect, contentMode: contentMode, label: label)
    }
}
