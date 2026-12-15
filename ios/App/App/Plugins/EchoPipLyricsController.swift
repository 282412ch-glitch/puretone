import Foundation
import UIKit
import AVFoundation
import AVKit
import CoreMedia
import CoreVideo

/// Native iOS 15+ Picture-in-Picture (PiP) Floating Bilingual Lyrics Engine.
/// Renders crisp Apple Liquid Glass lyric frames (720x160 @ 2x) into an `AVSampleBufferDisplayLayer`
/// wrapped in `AVPictureInPictureController`, enabling true floating lyrics over any iOS app.
final class EchoPipLyricsController: NSObject, AVPictureInPictureControllerDelegate, AVPictureInPictureSampleBufferPlaybackDelegate {
    static let shared = EchoPipLyricsController()

    private let renderWidth = 720
    private let renderHeight = 160

    private var hostView: UIView?
    private var displayLayer: AVSampleBufferDisplayLayer?
    private var pipController: AVPictureInPictureController?
    private var previewTimer: Timer?

    // Configuration persisted in UserDefaults
    private var enabled: Bool = false
    private var locked: Bool = false
    private var dualLine: Bool = true
    private var fontSize: String = "standard" // standard | large | xlarge
    private var colorPreset: String = "dynamic" // dynamic | white | gold | cyan
    private var style: String = "glass" // glass | clean
    private var showInForeground: Bool = false

    // Live lyric & playback state
    private var currentLine: String = "弥音 · MELUNE"
    private var nextLine: String = ""
    private var translationLine: String = ""
    private var timelineLines: [[String: Any]] = []
    private var timelineOffsetMs: Int = 0
    private var showTranslation: Bool = true
    private var isPlaying: Bool = false
    private var currentPositionMs: Int = 0
    private var trackTitle: String = "弥音 · MELUNE"
    private var trackArtist: String = ""
    private var lastRenderedSignature: String = ""

    var onPlaybackToggle: ((Bool) -> Void)?
    var onSkipTrack: ((Bool) -> Void)?

    private override init() {
        super.init()
        loadConfig()
    }

    private func loadConfig() {
        let ud = UserDefaults.standard
        enabled = ud.bool(forKey: "melune.pip.enabled")
        locked = ud.bool(forKey: "melune.pip.locked")
        dualLine = ud.object(forKey: "melune.pip.dualLine") as? Bool ?? true
        fontSize = ud.string(forKey: "melune.pip.fontSize") ?? "standard"
        colorPreset = ud.string(forKey: "melune.pip.colorPreset") ?? "dynamic"
        style = ud.string(forKey: "melune.pip.style") ?? "glass"
        showInForeground = ud.bool(forKey: "melune.pip.showInForeground")
    }

    private func saveConfig() {
        let ud = UserDefaults.standard
        ud.set(enabled, forKey: "melune.pip.enabled")
        ud.set(locked, forKey: "melune.pip.locked")
        ud.set(dualLine, forKey: "melune.pip.dualLine")
        ud.set(fontSize, forKey: "melune.pip.fontSize")
        ud.set(colorPreset, forKey: "melune.pip.colorPreset")
        ud.set(style, forKey: "melune.pip.style")
        ud.set(showInForeground, forKey: "melune.pip.showInForeground")
    }

    /// Attaches the invisible sample-buffer display host view into the root view controller.
    func attachHostView(to parentView: UIView) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            if self.hostView?.superview != nil { return }

            let container = UIView(frame: CGRect(x: 0, y: 0, width: 1, height: 1))
            container.alpha = 0.01
            container.isUserInteractionEnabled = false
            container.clipsToBounds = true
            parentView.insertSubview(container, at: 0)

            let layer = AVSampleBufferDisplayLayer()
            layer.frame = CGRect(x: 0, y: 0, width: 360, height: 80)
            layer.videoGravity = .resizeAspect
            container.layer.addSublayer(layer)

            self.hostView = container
            self.displayLayer = layer

            if AVPictureInPictureController.isPictureInPictureSupported() {
                let source = AVPictureInPictureController.ContentSource(
                    sampleBufferDisplayLayer: layer,
                    playbackDelegate: self
                )
                let pip = AVPictureInPictureController(contentSource: source)
                pip.delegate = self
                pip.canStartPictureInPictureAutomaticallyFromInline = self.enabled
                self.pipController = pip
            }

            self.renderCurrentFrame(force: true)
        }
    }

    func getConfig() -> [String: Any] {
        return [
            "enabled": enabled,
            "locked": locked,
            "dualLine": dualLine,
            "fontSize": fontSize,
            "colorPreset": colorPreset,
            "style": style,
            "showInForeground": showInForeground,
            "posY": 0,
            "hasPermission": AVPictureInPictureController.isPictureInPictureSupported(),
            "needsOverlayPermission": false,
        ]
    }

    func updateConfig(_ dict: [String: Any]) -> [String: Any] {
        if let v = dict["enabled"] as? Bool { enabled = v }
        if let v = dict["locked"] as? Bool { locked = v }
        if let v = dict["dualLine"] as? Bool { dualLine = v }
        if let v = dict["fontSize"] as? String, !v.isEmpty { fontSize = v }
        if let v = dict["colorPreset"] as? String, !v.isEmpty { colorPreset = v }
        if let v = dict["style"] as? String, !v.isEmpty { style = v }
        if let v = dict["showInForeground"] as? Bool { showInForeground = v }
        saveConfig()

        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.pipController?.canStartPictureInPictureAutomaticallyFromInline = self.enabled
            self.renderCurrentFrame(force: true)
            if self.enabled {
                if self.showInForeground {
                    self.startPipIfPossible()
                }
            } else {
                self.stopPipIfActive()
            }
        }
        return getConfig()
    }

    func unlock() -> Bool {
        locked = false
        saveConfig()
        return true
    }

    func preview(durationMs: Int) -> Bool {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.previewTimer?.invalidate()
            if self.currentLine.isEmpty || self.currentLine == "弥音 · MELUNE" {
                self.currentLine = "弥音画中画悬浮歌词预览"
                self.translationLine = "Liquid Glass PiP Floating Lyrics"
                self.nextLine = "支持锁屏后台与切出其他应用持续悬浮"
            }
            self.renderCurrentFrame(force: true)
            self.startPipIfPossible()

            let sec = max(2.0, min(20.0, Double(durationMs) / 1000.0))
            if !self.enabled {
                self.previewTimer = Timer.scheduledTimer(withTimeInterval: sec, repeats: false) { [weak self] _ in
                    self?.stopPipIfActive()
                }
            }
        }
        return AVPictureInPictureController.isPictureInPictureSupported()
    }

    func updateLines(current: String, next: String, translation: String) {
        currentLine = current.trimmingCharacters(in: .whitespacesAndNewlines)
        nextLine = next.trimmingCharacters(in: .whitespacesAndNewlines)
        translationLine = translation.trimmingCharacters(in: .whitespacesAndNewlines)
        DispatchQueue.main.async { [weak self] in
            self?.renderCurrentFrame(force: false)
        }
    }

    func updateTimeline(lines: [[String: Any]], offsetMs: Int, showTranslation: Bool) {
        timelineLines = lines
        timelineOffsetMs = offsetMs
        self.showTranslation = showTranslation
        resolveTimeline(at: currentPositionMs)
    }

    func updatePlayback(positionMs: Int, isPlaying: Bool, trackTitle: String, trackArtist: String) {
        let playStateChanged = (self.isPlaying != isPlaying)
        self.currentPositionMs = positionMs
        self.isPlaying = isPlaying
        if !trackTitle.isEmpty { self.trackTitle = trackTitle }
        self.trackArtist = trackArtist

        if !timelineLines.isEmpty {
            resolveTimeline(at: positionMs)
        } else if currentLine.isEmpty {
            currentLine = self.trackTitle
            nextLine = self.trackArtist
        }

        if playStateChanged {
            DispatchQueue.main.async { [weak self] in
                self?.pipController?.invalidatePlaybackState()
            }
        }
    }

    private func resolveTimeline(at posMs: Int) {
        guard !timelineLines.isEmpty else { return }
        let adjusted = posMs + timelineOffsetMs
        var activeIdx = -1
        for (idx, item) in timelineLines.enumerated() {
            let start = (item["startMs"] as? NSNumber)?.intValue ?? 0
            if start <= adjusted {
                activeIdx = idx
            } else {
                break
            }
        }
        if activeIdx < 0 { activeIdx = 0 }
        let active = timelineLines[activeIdx]
        let text = (active["text"] as? String) ?? ""
        let trans = showTranslation ? ((active["translation"] as? String) ?? "") : ""
        let nextText = (activeIdx + 1 < timelineLines.count) ? ((timelineLines[activeIdx + 1]["text"] as? String) ?? "") : ""
        if !text.isEmpty {
            currentLine = text
            translationLine = trans
            nextLine = nextText
            DispatchQueue.main.async { [weak self] in
                self?.renderCurrentFrame(force: false)
            }
        }
    }

    private func startPipIfPossible() {
        guard let pip = pipController, pip.isPictureInPicturePossible else { return }
        if !pip.isPictureInPictureActive {
            pip.startPictureInPicture()
        }
    }

    private func stopPipIfActive() {
        guard let pip = pipController else { return }
        if pip.isPictureInPictureActive {
            pip.stopPictureInPicture()
        }
    }

    // MARK: - CoreGraphics Glass Lyric Frame Renderer -> CMSampleBuffer

    private func renderCurrentFrame(force: Bool) {
        guard let layer = displayLayer else { return }
        let primary = currentLine.isEmpty ? trackTitle : currentLine
        let secondary: String
        if !translationLine.isEmpty && showTranslation {
            secondary = translationLine
        } else if dualLine && !nextLine.isEmpty {
            secondary = nextLine
        } else {
            secondary = trackArtist
        }

        let signature = "\(primary)|\(secondary)|\(fontSize)|\(colorPreset)|\(style)|\(dualLine)"
        if !force && signature == lastRenderedSignature { return }
        lastRenderedSignature = signature

        guard let pixelBuffer = renderPixelBuffer(primary: primary, secondary: secondary),
              let sampleBuffer = createSampleBuffer(from: pixelBuffer) else { return }

        if layer.status == .failed {
            layer.flush()
        }
        layer.enqueue(sampleBuffer)
    }

    private func renderPixelBuffer(primary: String, secondary: String) -> CVPixelBuffer? {
        var pb: CVPixelBuffer?
        let attrs: [String: Any] = [
            kCVPixelBufferCGImageCompatibilityKey as String: true,
            kCVPixelBufferCGBitmapContextCompatibilityKey as String: true,
            kCVPixelBufferIOSurfacePropertiesKey as String: [:],
        ]
        let status = CVPixelBufferCreate(
            kCFAllocatorDefault,
            renderWidth,
            renderHeight,
            kCVPixelFormatType_32BGRA,
            attrs as CFDictionary,
            &pb
        )
        guard status == kCVReturnSuccess, let buffer = pb else { return nil }

        CVPixelBufferLockBaseAddress(buffer, [])
        defer { CVPixelBufferUnlockBaseAddress(buffer, []) }

        guard let baseAddr = CVPixelBufferGetBaseAddress(buffer) else { return nil }
        let bytesPerRow = CVPixelBufferGetBytesPerRow(buffer)
        let colorSpace = CGColorSpaceCreateDeviceRGB()
        let bitmapInfo = CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue

        guard let ctx = CGContext(
            data: baseAddr,
            width: renderWidth,
            height: renderHeight,
            bitsPerComponent: 8,
            bytesPerRow: bytesPerRow,
            space: colorSpace,
            bitmapInfo: bitmapInfo
        ) else { return nil }

        // Flip coordinate system to UIKit top-left origin
        ctx.translateBy(x: 0, y: CGFloat(renderHeight))
        ctx.scaleBy(x: 1, y: -1)

        UIGraphicsPushContext(ctx)
        defer { UIGraphicsPopContext() }

        let rect = CGRect(x: 0, y: 0, width: renderWidth, height: renderHeight)

        // Rich Liquid Glass obsidian backdrop
        let bgColors: [CGColor]
        if style == "clean" {
            bgColors = [
                UIColor(red: 0.06, green: 0.07, blue: 0.11, alpha: 1.0).cgColor,
                UIColor(red: 0.09, green: 0.11, blue: 0.17, alpha: 1.0).cgColor,
            ]
        } else {
            bgColors = [
                UIColor(red: 0.07, green: 0.10, blue: 0.22, alpha: 1.0).cgColor,
                UIColor(red: 0.11, green: 0.14, blue: 0.28, alpha: 1.0).cgColor,
            ]
        }
        if let gradient = CGGradient(colorsSpace: colorSpace, colors: bgColors as CFArray, locations: [0, 1]) {
            ctx.drawLinearGradient(gradient, start: CGPoint(x: 0, y: 0), end: CGPoint(x: CGFloat(renderWidth), y: CGFloat(renderHeight)), options: [])
        }

        // Specular glass highlight border
        let borderPath = UIBezierPath(roundedRect: rect.insetBy(dx: 2, dy: 2), cornerRadius: 18)
        UIColor.white.withAlphaComponent(0.18).setStroke()
        borderPath.lineWidth = 2
        borderPath.stroke()

        // Text colors by preset
        let accentColor: UIColor
        switch colorPreset {
        case "gold":
            accentColor = UIColor(red: 1.0, green: 0.86, blue: 0.48, alpha: 1.0)
        case "cyan":
            accentColor = UIColor(red: 0.45, green: 0.90, blue: 1.0, alpha: 1.0)
        case "white":
            accentColor = .white
        default:
            accentColor = UIColor(red: 1.0, green: 0.97, blue: 0.98, alpha: 1.0)
        }

        let primaryPt: CGFloat
        let secondaryPt: CGFloat
        switch fontSize {
        case "xlarge":
            primaryPt = 38; secondaryPt = 24
        case "large":
            primaryPt = 34; secondaryPt = 22
        default:
            primaryPt = 30; secondaryPt = 20
        }

        let paragraph = NSMutableParagraphStyle()
        paragraph.alignment = .center
        paragraph.lineBreakMode = .byTruncatingTail

        let shadow = NSShadow()
        shadow.shadowColor = UIColor.black.withAlphaComponent(0.55)
        shadow.shadowBlurRadius = 6
        shadow.shadowOffset = CGSize(width: 0, height: 2)

        let primaryAttrs: [NSAttributedString.Key: Any] = [
            .font: UIFont.systemFont(ofSize: primaryPt, weight: .bold),
            .foregroundColor: accentColor,
            .paragraphStyle: paragraph,
            .shadow: shadow,
        ]
        let secondaryAttrs: [NSAttributedString.Key: Any] = [
            .font: UIFont.systemFont(ofSize: secondaryPt, weight: .medium),
            .foregroundColor: UIColor.white.withAlphaComponent(0.72),
            .paragraphStyle: paragraph,
        ]

        let hasSecondary = dualLine && !secondary.isEmpty
        if hasSecondary {
            let pRect = CGRect(x: 28, y: 28, width: renderWidth - 56, height: 54)
            let sRect = CGRect(x: 28, y: 92, width: renderWidth - 56, height: 42)
            (primary as NSString).draw(in: pRect, withAttributes: primaryAttrs)
            (secondary as NSString).draw(in: sRect, withAttributes: secondaryAttrs)
        } else {
            let pRect = CGRect(x: 28, y: (renderHeight - 54) / 2, width: renderWidth - 56, height: 54)
            (primary as NSString).draw(in: pRect, withAttributes: primaryAttrs)
        }

        return buffer
    }

    private func createSampleBuffer(from pixelBuffer: CVPixelBuffer) -> CMSampleBuffer? {
        var formatDesc: CMVideoFormatDescription?
        let fmtStatus = CMVideoFormatDescriptionCreateForImageBuffer(
            allocator: kCFAllocatorDefault,
            imageBuffer: pixelBuffer,
            formatDescriptionOut: &formatDesc
        )
        guard fmtStatus == noErr, let desc = formatDesc else { return nil }

        var timing = CMSampleTimingInfo(
            duration: CMTime(value: 1, timescale: 30),
            presentationTimeStamp: CMClockGetTime(CMClockGetHostTimeClock()),
            decodeTimeStamp: .invalid
        )
        var sampleBuffer: CMSampleBuffer?
        let sbStatus = CMSampleBufferCreateReadyWithImageBuffer(
            allocator: kCFAllocatorDefault,
            imageBuffer: pixelBuffer,
            formatDescription: desc,
            sampleTiming: &timing,
            sampleBufferOut: &sampleBuffer
        )
        guard sbStatus == noErr, let sb = sampleBuffer else { return nil }

        if let attachments = CMSampleBufferGetSampleAttachmentsArray(sb, createIfNecessary: true) {
            let dict = unsafeBitCast(CFArrayGetValueAtIndex(attachments, 0), to: CFMutableDictionary.self)
            CFDictionarySetValue(
                dict,
                Unmanaged.passUnretained(kCMSampleAttachmentKey_DisplayImmediately).toOpaque(),
                Unmanaged.passUnretained(kCFBooleanTrue).toOpaque()
            )
        }
        return sb
    }

    // MARK: - AVPictureInPictureSampleBufferPlaybackDelegate

    func pictureInPictureController(_ pictureInPictureController: AVPictureInPictureController, setPlaying playing: Bool) {
        onPlaybackToggle?(playing)
    }

    func pictureInPictureControllerTimeRangeForPlayback(_ pictureInPictureController: AVPictureInPictureController) -> CMTimeRange {
        return CMTimeRange(start: .zero, duration: CMTime(seconds: 3600, preferredTimescale: 1))
    }

    func pictureInPictureControllerIsPlaybackPaused(_ pictureInPictureController: AVPictureInPictureController) -> Bool {
        return !isPlaying
    }

    func pictureInPictureController(_ pictureInPictureController: AVPictureInPictureController, didTransitionToRenderSize newRenderSize: CMVideoDimensions) {
        renderCurrentFrame(force: true)
    }

    func pictureInPictureController(
        _ pictureInPictureController: AVPictureInPictureController,
        skipByInterval skipInterval: CMTime,
        completion completionHandler: @escaping () -> Void
    ) {
        if skipInterval.seconds > 0 {
            onSkipTrack?(true)
        } else if skipInterval.seconds < 0 {
            onSkipTrack?(false)
        }
        completionHandler()
    }
}
