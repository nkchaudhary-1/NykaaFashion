import SwiftUI

/// Motion. Interaction must mean something (brief §7): no bounce springs, no
/// parallax, no per-module fade-ups. Everything honours Reduce Motion — where it
/// is on, slides become crossfades and auto-advance stops.
enum DSMotion {
    /// The bottom nav's active block sliding to the tapped item, and the top nav
    /// hiding / returning: 0.25s ease-in-out, no spring.
    static let navSlide = Animation.easeInOut(duration: 0.25)
    /// Small state changes (a heart filling, a chapter opening).
    static let quick = Animation.easeOut(duration: 0.18)
    /// Seconds each hero slide holds before it advances.
    static let heroInterval: TimeInterval = 5
}
