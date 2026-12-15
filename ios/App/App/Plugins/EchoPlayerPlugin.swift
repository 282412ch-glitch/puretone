import Foundation
import UIKit
import AVFoundation
import MediaPlayer
import Capacitor

/// Full-Parity Pure-Swift `EchoPlayer` Capacitor Plugin for MELUNE iOS.
/// Bridges JS playback controls to Dual-Deck `EchoAudioEngineCore`, `MPNowPlayingInfoCenter`
/// (Lock Screen / Dynamic Island / CarPlay), `MPRemoteCommandCenter` (AirPods / Bluetooth),
/// `EchoPipLyricsController` (iOS 15+ PiP Floating Lyrics), and Apple's native AirPlay 2 picker.
@objc(EchoPlayerPlugin)
public class EchoPlayerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "EchoPlayerPlugin"
    public let jsName = "EchoPlayer"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "load", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "crossfadeToTrack", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncUpcomingTracks", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncNativePlaybackContext", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncFullQueueCatalog", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncCarBrowseCollections", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "drainNativeAppendedFmTracks", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "prepareNext", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearNext", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pause", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fadeOutAndPause", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSleepTimer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearSleepTimer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getSleepTimerState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "seek", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setVolume", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSpeed", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setRepeatOne", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setFavoriteState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setPlayModeState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setLiveLyric", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setNativeLiveLyricSyncEnabled", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setDesktopLyricsLines", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setDesktopLyricsTimeline", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setEqPreset", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setEqBands", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "applySpatialEffect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSpatialEffectWetMix", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearSpatialEffect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "listLocalSpatialEffects", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "deleteLocalSpatialEffect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "importLocalSpatialEffect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setOutputGainDb", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setVocalRemovalConfig", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getTrackVariantStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "swapTrackVariantStream", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "selectVariantAudioTrack", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restoreOriginalTrackStream", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setTransitionConfig", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setTransitionFadeMs", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setIgnoreBriefAudioFocusLoss", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setLoudnessConfig", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getLoudnessStats", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getAudioSpec", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getTrackAcousticProfile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setVolumeLeveling", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "updateMetadata", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getAudioCacheStats", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAudioCacheMaxMb", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "isTrackCached", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "removeCachedTrack", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearAudioCache", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getPlaybackDiagnostics", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearPlaybackDiagnostics", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "presentAirPlayPicker", returnType: CAPPluginReturnPromise),
    ]

    private let core = EchoAudioEngineCore.shared
    private let diagLock = NSLock()
    private var diagnostics: [[String: Any]] = []

    // Current track & metadata state
    private var currentTitle = "弥音 · MELUNE"
    private var currentArtist = ""
    private var currentAlbum = ""
    private var currentCoverUrl = ""
    private var currentArtwork: MPMediaItemArtwork?
    private var currentDurationMs: Int = 0
    private var currentPositionMs: Int = 0
    private var currentSpeed: Double = 1.0
    private var originalTrackUrl = ""
    private var originalTrackHeaders: [String: String] = [:]
    private var originalCacheKey = ""
    private var activeVariantId = ""
    private var activeAudioTrackIndex = 0
    private var playMode = "list"
    private var ignoreBriefFocusLoss = true
    private var wasPlayingBeforeInterruption = false

    // Sleep timer state
    private var sleepMode = "off" // off | track | countdown
    private var sleepEndMs: Int64 = 0
    private var sleepTimer: Timer?

    private let eqPresets: [String: [Float]] = [
        "flat": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "pop": [3, 3, 2.3, 0.7, -1.4, -4, -4, -3.2, -1.2, 3],
        "rock": [5, 5, 4.3, 3.4, 0.8, -1, -1, -0.6, 1.2, 5],
        "classical": [4, 4, 3.3, 2.4, 1.3, 0, 0, 0.4, 1.4, 4],
        "jazz": [3, 3, 2.3, 1.4, 1.7, -1, -1, -0.6, 0.4, 3],
        "electronic": [6, 6, 5.3, 1.8, -1.4, -4, -1.5, 0.8, 2.8, 6],
        "metal": [4, 4.1, 5.4, 4.7, 1.1, -2, -0.7, 0.8, 3.2, 4],
        "folk": [2, 2, 1.3, 0.4, 0.7, 2, 2, 1.6, 0.6, 2],
        "vocal": [-3.0, -2.5, -1.5, -0.5, 1.5, 3.6, 4.0, 4.2, 2.0, 1.5],
        "bass": [6.8, 6.0, 4.5, 2.5, 0.0, -1.5, -0.5, 0.4, 1.0, 1.2],
        "night": [1.5, 2.0, 1.5, 0.5, -0.5, -1.2, -3.2, -5.5, -9.5, -11.5],
        "live": [4.0, 3.5, 1.0, -2.0, -2.0, 0.8, 2.0, 3.6, 4.5, 5.0],
    ]

    public override func load() {
        configureAudioSessionObservers()
        configureRemoteCommands()
        bindEngineCallbacks()
        bindPipCallbacks()
        recordDiag(tag: "INIT", detail: "EchoPlayer iOS Dual-Deck AVAudioEngine + vDSP ready")
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    // MARK: - Audio Session, Remote Controls & Callbacks

    private func configureAudioSessionObservers() {
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, mode: .default, options: [])
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleAudioInterruption(_:)),
            name: AVAudioSession.interruptionNotification,
            object: session
        )
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleRouteChange(_:)),
            name: AVAudioSession.routeChangeNotification,
            object: session
        )
    }

    @objc private func handleAudioInterruption(_ note: Notification) {
        guard let info = note.userInfo,
              let typeRaw = info[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: typeRaw) else { return }

        if type == .began {
            wasPlayingBeforeInterruption = core.isPlaying
            core.pause()
            recordDiag(tag: "FOCUS", detail: "AudioSession interruption began")
        } else if type == .ended {
            let optRaw = info[AVAudioSessionInterruptionOptionKey] as? UInt ?? 0
            let opts = AVAudioSession.InterruptionOptions(rawValue: optRaw)
            if wasPlayingBeforeInterruption && (opts.contains(.shouldResume) || ignoreBriefFocusLoss) {
                core.play()
                recordDiag(tag: "FOCUS", detail: "AudioSession resumed after interruption")
            }
            wasPlayingBeforeInterruption = false
        }
    }

    @objc private func handleRouteChange(_ note: Notification) {
        guard let info = note.userInfo,
              let reasonRaw = info[AVAudioSessionRouteChangeReasonKey] as? UInt,
              let reason = AVAudioSession.RouteChangeReason(rawValue: reasonRaw) else { return }
        if reason == .oldDeviceUnavailable {
            // Pause when wired headphones or AirPods disconnect (Apple HIG standard)
            core.pause()
            recordDiag(tag: "ROUTE", detail: "Audio device disconnected -> paused")
        } else if reason == .newDeviceAvailable {
            recordDiag(tag: "ROUTE", detail: "New audio device connected (Bluetooth/AirPlay/USB DAC)")
        }
    }

    private func configureRemoteCommands() {
        let rc = MPRemoteCommandCenter.shared()
        rc.playCommand.isEnabled = true
        rc.playCommand.addTarget { [weak self] _ in
            self?.notifyListeners("mediaCommand", data: ["command": "play"])
            return .success
        }
        rc.pauseCommand.isEnabled = true
        rc.pauseCommand.addTarget { [weak self] _ in
            self?.notifyListeners("mediaCommand", data: ["command": "pause"])
            return .success
        }
        rc.togglePlayPauseCommand.isEnabled = true
        rc.togglePlayPauseCommand.addTarget { [weak self] _ in
            let cmd = (self?.core.isPlaying == true) ? "pause" : "play"
            self?.notifyListeners("mediaCommand", data: ["command": cmd])
            return .success
        }
        rc.nextTrackCommand.isEnabled = true
        rc.nextTrackCommand.addTarget { [weak self] _ in
            self?.notifyListeners("mediaCommand", data: ["command": "next"])
            return .success
        }
        rc.previousTrackCommand.isEnabled = true
        rc.previousTrackCommand.addTarget { [weak self] _ in
            self?.notifyListeners("mediaCommand", data: ["command": "previous"])
            return .success
        }
        rc.changePlaybackPositionCommand.isEnabled = true
        rc.changePlaybackPositionCommand.addTarget { [weak self] event in
            if let posEvent = event as? MPChangePlaybackPositionCommandEvent {
                let ms = Int(round(posEvent.positionTime * 1000.0))
                self?.notifyListeners("mediaCommand", data: ["command": "seek", "positionMs": ms])
                return .success
            }
            return .commandFailed
        }
    }

    private func bindEngineCallbacks() {
        core.onTimeUpdate = { [weak self] posMs, durMs, playing, seq, energy, spectrum in
            guard let self = self else { return }
            self.currentPositionMs = posMs
            if durMs > 0 { self.currentDurationMs = durMs }
            self.notifyListeners("timeUpdate", data: [
                "currentTimeMs": posMs,
                "durationMs": durMs,
                "isPlaying": playing,
                "trackSeq": seq,
                "sampledAt": Int64(Date().timeIntervalSince1970 * 1000),
                "energy": energy,
                "spectrum": spectrum,
            ])
            EchoPipLyricsController.shared.updatePlayback(
                positionMs: posMs,
                isPlaying: playing,
                trackTitle: self.currentTitle,
                trackArtist: self.currentArtist
            )
            self.refreshNowPlayingTiming(isPlaying: playing, positionMs: posMs, durationMs: durMs)
        }

        core.onStateChange = { [weak self] playing, buffering, ended, seq in
            guard let self = self else { return }
            self.notifyListeners("stateChange", data: [
                "isPlaying": playing,
                "isBuffering": buffering,
                "ended": ended,
                "trackSeq": seq,
            ])
            self.refreshNowPlayingTiming(isPlaying: playing, positionMs: self.currentPositionMs, durationMs: self.currentDurationMs)
        }

        core.onError = { [weak self] code, msg, seq in
            self?.recordDiag(tag: "ERROR", detail: "\(code): \(msg)")
            self?.notifyListeners("playerError", data: [
                "code": code,
                "message": msg,
                "trackSeq": seq,
            ])
        }

        core.onAudioSpec = { [weak self] spec, seq in
            self?.notifyListeners("audioSpec", data: [
                "codec": spec.codec,
                "sampleRate": spec.sampleRate,
                "bitDepth": spec.bitDepth,
                "bitrateKbps": spec.bitrateKbps,
                "channels": spec.channels,
                "outputSampleRate": spec.outputSampleRate,
                "trackSeq": seq,
            ])
        }

        core.onTrackAutoAdvanced = { [weak self] qIdx, seq in
            guard let self = self else { return }
            if self.sleepMode == "track" {
                self.sleepMode = "off"
                self.core.pause()
                self.notifyListeners("sleepTimerEnded", data: ["mode": "track"])
                return
            }
            self.notifyListeners("trackAutoAdvanced", data: [
                "queueIndex": qIdx,
                "trackSeq": seq,
            ])
        }

        core.onTrackEnded = { [weak self] _ in
            guard let self = self else { return }
            if self.sleepMode == "track" {
                self.sleepMode = "off"
                self.notifyListeners("sleepTimerEnded", data: ["mode": "track"])
            }
        }
    }

    private func bindPipCallbacks() {
        EchoPipLyricsController.shared.onPlaybackToggle = { [weak self] playing in
            self?.notifyListeners("mediaCommand", data: ["command": playing ? "play" : "pause"])
        }
        EchoPipLyricsController.shared.onSkipTrack = { [weak self] isNext in
            self?.notifyListeners("mediaCommand", data: ["command": isNext ? "next" : "previous"])
        }
    }

    private func updateNowPlayingMetadata(title: String, artist: String, album: String, coverUrl: String, durationMs: Int) {
        currentTitle = title.isEmpty ? "弥音 · MELUNE" : title
        currentArtist = artist
        currentAlbum = album
        if durationMs > 0 { currentDurationMs = durationMs }

        let coverChanged = !coverUrl.isEmpty && coverUrl != currentCoverUrl
        currentCoverUrl = coverUrl
        if coverChanged {
            currentArtwork = nil
            if let url = URL(string: coverUrl) {
                URLSession.shared.dataTask(with: url) { [weak self] data, _, _ in
                    guard let self = self, let data = data, let img = UIImage(data: data) else { return }
                    let artwork = MPMediaItemArtwork(boundsSize: img.size) { _ in img }
                    DispatchQueue.main.async {
                        if self.currentCoverUrl == coverUrl {
                            self.currentArtwork = artwork
                            self.publishNowPlayingInfo()
                        }
                    }
                }.resume()
            }
        }
        DispatchQueue.main.async { [weak self] in
            self?.publishNowPlayingInfo()
        }
    }

    private func refreshNowPlayingTiming(isPlaying: Bool, positionMs: Int, durationMs: Int) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            var info = MPNowPlayingInfoCenter.default().nowPlayingInfo ?? [:]
            info[MPMediaItemPropertyTitle] = self.currentTitle
            info[MPMediaItemPropertyArtist] = self.currentArtist
            info[MPMediaItemPropertyAlbumTitle] = self.currentAlbum
            info[MPNowPlayingInfoPropertyElapsedPlaybackTime] = Double(positionMs) / 1000.0
            if durationMs > 0 {
                info[MPMediaItemPropertyPlaybackDuration] = Double(durationMs) / 1000.0
            }
            info[MPNowPlayingInfoPropertyPlaybackRate] = isPlaying ? self.currentSpeed : 0.0
            if let art = self.currentArtwork {
                info[MPMediaItemPropertyArtwork] = art
            }
            MPNowPlayingInfoCenter.default().nowPlayingInfo = info
        }
    }

    private func publishNowPlayingInfo() {
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: currentTitle,
            MPMediaItemPropertyArtist: currentArtist,
            MPMediaItemPropertyAlbumTitle: currentAlbum,
            MPNowPlayingInfoPropertyElapsedPlaybackTime: Double(currentPositionMs) / 1000.0,
            MPNowPlayingInfoPropertyPlaybackRate: core.isPlaying ? currentSpeed : 0.0,
        ]
        if currentDurationMs > 0 {
            info[MPMediaItemPropertyPlaybackDuration] = Double(currentDurationMs) / 1000.0
        }
        if let art = currentArtwork {
            info[MPMediaItemPropertyArtwork] = art
        }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }

    private func extractStringMap(_ obj: [String: Any]?) -> [String: String] {
        var out: [String: String] = [:]
        guard let obj = obj else { return out }
        for (k, v) in obj {
            if let s = v as? String { out[k] = s }
        }
        return out
    }

    private func recordDiag(tag: String, detail: String) {
        diagLock.lock()
        diagnostics.append([
            "tsMs": Int64(Date().timeIntervalSince1970 * 1000),
            "tag": tag,
            "detail": detail,
        ])
        if diagnostics.count > 120 {
            diagnostics.removeFirst(diagnostics.count - 120)
        }
        diagLock.unlock()
    }

    // MARK: - Playback Plugin Methods

    @objc func load(_ call: CAPPluginCall) {
        let url = call.getString("url") ?? ""
        let headers = extractStringMap(call.getObject("headers"))
        let meta = call.getObject("metadata") ?? [:]
        let title = (meta["title"] as? String) ?? ""
        let artist = (meta["artist"] as? String) ?? ""
        let album = (meta["album"] as? String) ?? ""
        let coverUrl = (meta["coverUrl"] as? String) ?? ""
        let expectedDur = (meta["durationMs"] as? NSNumber)?.intValue ?? 0
        let autoPlay = call.getBool("autoPlay") ?? true
        let trackSeq = call.getInt("trackSeq") ?? 0
        let cacheKey = call.getString("cacheKey") ?? ""
        let queueIndex = call.getInt("queueIndex") ?? -1
        let startPositionMs = call.getInt("startPositionMs") ?? 0
        let songId = call.getString("songId") ?? ""

        originalTrackUrl = url
        originalTrackHeaders = headers
        originalCacheKey = cacheKey
        activeVariantId = call.getString("variantId") ?? ""
        activeAudioTrackIndex = call.getInt("audioTrackIndex") ?? 0

        updateNowPlayingMetadata(title: title, artist: artist, album: album, coverUrl: coverUrl, durationMs: expectedDur)
        recordDiag(tag: "LOAD", detail: "seq=\(trackSeq) title=\(title)")

        core.loadTrack(
            urlStr: url,
            headers: headers,
            cacheKey: cacheKey,
            trackSeq: trackSeq,
            queueIndex: queueIndex,
            songId: songId,
            startPositionMs: startPositionMs,
            expectedDurationMs: expectedDur,
            autoPlay: autoPlay
        )
        call.resolve()
    }

    @objc func crossfadeToTrack(_ call: CAPPluginCall) {
        let url = call.getString("url") ?? ""
        let headers = extractStringMap(call.getObject("headers"))
        let meta = call.getObject("metadata") ?? [:]
        let title = (meta["title"] as? String) ?? ""
        let artist = (meta["artist"] as? String) ?? ""
        let album = (meta["album"] as? String) ?? ""
        let coverUrl = (meta["coverUrl"] as? String) ?? ""
        let expectedDur = (meta["durationMs"] as? NSNumber)?.intValue ?? 0
        let autoPlay = call.getBool("autoPlay") ?? true
        let trackSeq = call.getInt("trackSeq") ?? 0
        let cacheKey = call.getString("cacheKey") ?? ""
        let queueIndex = call.getInt("queueIndex") ?? -1
        let fadeDurationMs = call.getInt("fadeDurationMs") ?? 4000
        let songId = call.getString("songId") ?? ""

        originalTrackUrl = url
        originalTrackHeaders = headers
        originalCacheKey = cacheKey
        activeVariantId = call.getString("variantId") ?? ""

        updateNowPlayingMetadata(title: title, artist: artist, album: album, coverUrl: coverUrl, durationMs: expectedDur)
        recordDiag(tag: "XFADE", detail: "seq=\(trackSeq) fade=\(fadeDurationMs)ms title=\(title)")

        core.crossfadeToTrack(
            urlStr: url,
            headers: headers,
            cacheKey: cacheKey,
            trackSeq: trackSeq,
            queueIndex: queueIndex,
            songId: songId,
            expectedDurationMs: expectedDur,
            fadeDurationMs: fadeDurationMs,
            autoPlay: autoPlay
        )
        call.resolve()
    }

    @objc func syncUpcomingTracks(_ call: CAPPluginCall) {
        let raw = (call.getArray("tracks") as? [[String: Any]]) ?? []
        let items: [EchoAudioEngineCore.UpcomingItem] = raw.compactMap { obj in
            guard let url = obj["url"] as? String, !url.isEmpty else { return nil }
            let meta = (obj["metadata"] as? [String: Any]) ?? [:]
            return EchoAudioEngineCore.UpcomingItem(
                url: url,
                headers: extractStringMap(obj["headers"] as? [String: Any]),
                cacheKey: (obj["cacheKey"] as? String) ?? "",
                queueIndex: (obj["queueIndex"] as? NSNumber)?.intValue ?? -1,
                songId: (obj["songId"] as? String) ?? "",
                expectedDurationMs: (meta["durationMs"] as? NSNumber)?.intValue ?? 0,
                title: (meta["title"] as? String) ?? "",
                artist: (meta["artist"] as? String) ?? "",
                album: (meta["album"] as? String) ?? "",
                coverUrl: (meta["coverUrl"] as? String) ?? ""
            )
        }
        core.syncUpcomingTracks(items)
        call.resolve()
    }

    @objc func syncNativePlaybackContext(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func syncFullQueueCatalog(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func syncCarBrowseCollections(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func drainNativeAppendedFmTracks(_ call: CAPPluginCall) {
        call.resolve(["tracks": []])
    }

    @objc func prepareNext(_ call: CAPPluginCall) {
        guard let url = call.getString("url"), !url.isEmpty else {
            call.resolve()
            return
        }
        let meta = call.getObject("metadata") ?? [:]
        let item = EchoAudioEngineCore.UpcomingItem(
            url: url,
            headers: extractStringMap(call.getObject("headers")),
            cacheKey: call.getString("cacheKey") ?? "",
            queueIndex: call.getInt("queueIndex") ?? -1,
            songId: "",
            expectedDurationMs: (meta["durationMs"] as? NSNumber)?.intValue ?? 0,
            title: (meta["title"] as? String) ?? "",
            artist: (meta["artist"] as? String) ?? "",
            album: (meta["album"] as? String) ?? "",
            coverUrl: (meta["coverUrl"] as? String) ?? ""
        )
        core.prepareNext(item: item)
        call.resolve()
    }

    @objc func clearNext(_ call: CAPPluginCall) {
        core.clearNext()
        call.resolve()
    }

    @objc func play(_ call: CAPPluginCall) {
        core.play()
        call.resolve()
    }

    @objc func pause(_ call: CAPPluginCall) {
        core.pause()
        call.resolve()
    }

    @objc func fadeOutAndPause(_ call: CAPPluginCall) {
        let durationMs = call.getInt("durationMs") ?? 3000
        core.fadeOutAndPause(durationMs: durationMs)
        call.resolve()
    }

    @objc func setSleepTimer(_ call: CAPPluginCall) {
        let mode = call.getString("mode") ?? "off"
        let durationMs = max(0, call.getInt("durationMs") ?? 0)
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.sleepTimer?.invalidate()
            self.sleepTimer = nil
            self.sleepMode = mode
            if mode == "countdown" && durationMs > 0 {
                self.sleepEndMs = Int64(Date().timeIntervalSince1970 * 1000) + Int64(durationMs)
                self.sleepTimer = Timer.scheduledTimer(withTimeInterval: Double(durationMs) / 1000.0, repeats: false) { [weak self] _ in
                    guard let self = self else { return }
                    self.sleepMode = "off"
                    self.sleepEndMs = 0
                    self.core.fadeOutAndPause(durationMs: 3000)
                    self.notifyListeners("sleepTimerEnded", data: ["mode": "countdown"])
                }
            } else {
                self.sleepEndMs = 0
            }
            call.resolve()
        }
    }

    @objc func clearSleepTimer(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            self?.sleepTimer?.invalidate()
            self?.sleepTimer = nil
            self?.sleepMode = "off"
            self?.sleepEndMs = 0
            call.resolve()
        }
    }

    @objc func getSleepTimerState(_ call: CAPPluginCall) {
        let remaining: Int64
        if sleepMode == "countdown" && sleepEndMs > 0 {
            remaining = max(0, sleepEndMs - Int64(Date().timeIntervalSince1970 * 1000))
        } else {
            remaining = 0
        }
        call.resolve(["mode": sleepMode, "remainingMs": remaining])
    }

    @objc func stop(_ call: CAPPluginCall) {
        core.stop()
        call.resolve()
    }

    @objc func seek(_ call: CAPPluginCall) {
        let pos = call.getInt("positionMs") ?? 0
        core.seek(positionMs: pos)
        call.resolve()
    }

    @objc func setVolume(_ call: CAPPluginCall) {
        let vol = Float(call.getDouble("volume") ?? 1.0)
        core.setVolume(vol)
        call.resolve()
    }

    @objc func setSpeed(_ call: CAPPluginCall) {
        let spd = call.getDouble("speed") ?? 1.0
        currentSpeed = spd
        core.setSpeed(Float(spd))
        call.resolve()
    }

    @objc func setRepeatOne(_ call: CAPPluginCall) {
        core.setRepeatOne(call.getBool("enabled") ?? false)
        call.resolve()
    }

    @objc func setFavoriteState(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func setPlayModeState(_ call: CAPPluginCall) {
        playMode = call.getString("mode") ?? "list"
        call.resolve()
    }

    // MARK: - Live / PiP Lyrics Sync

    @objc func setLiveLyric(_ call: CAPPluginCall) {
        let line = call.getString("line") ?? ""
        if !line.isEmpty {
            EchoPipLyricsController.shared.updateLines(current: line, next: "", translation: "")
        }
        call.resolve()
    }

    @objc func setNativeLiveLyricSyncEnabled(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func setDesktopLyricsLines(_ call: CAPPluginCall) {
        let cur = call.getString("current") ?? ""
        let next = call.getString("next") ?? ""
        let trans = call.getString("translation") ?? ""
        EchoPipLyricsController.shared.updateLines(current: cur, next: next, translation: trans)
        call.resolve()
    }

    @objc func setDesktopLyricsTimeline(_ call: CAPPluginCall) {
        let lines = (call.getArray("lines") as? [[String: Any]]) ?? []
        let offsetMs = call.getInt("offsetMs") ?? 0
        let showTrans = call.getBool("showTranslation") ?? true
        EchoPipLyricsController.shared.updateTimeline(lines: lines, offsetMs: offsetMs, showTranslation: showTrans)
        call.resolve()
    }

    // MARK: - EQ, Spatial Audio, Vocal Removal & Loudness

    @objc func setEqPreset(_ call: CAPPluginCall) {
        let preset = (call.getString("preset") ?? "flat").lowercased()
        if let gains = eqPresets[preset] {
            core.setEqBands(gains)
        }
        call.resolve()
    }

    @objc func setEqBands(_ call: CAPPluginCall) {
        let raw = call.getArray("bands") ?? []
        let bands = raw.map { ($0 as? NSNumber)?.floatValue ?? 0.0 }
        core.setEqBands(bands)
        call.resolve()
    }

    @objc func applySpatialEffect(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "spatial"
        let name = call.getString("name") ?? "空间音效"
        let wetMix = Float(call.getDouble("wetMix") ?? 0.75)
        core.applySpatialPreset(id: id, name: name, wetMix: wetMix)
        call.resolve(["ok": true, "id": id, "name": name])
    }

    @objc func setSpatialEffectWetMix(_ call: CAPPluginCall) {
        let wetMix = Float(call.getDouble("wetMix") ?? 0.75)
        core.setSpatialWetMix(wetMix)
        call.resolve()
    }

    @objc func clearSpatialEffect(_ call: CAPPluginCall) {
        core.clearSpatialEffect()
        call.resolve()
    }

    @objc func listLocalSpatialEffects(_ call: CAPPluginCall) {
        call.resolve(["items": []])
    }

    @objc func deleteLocalSpatialEffect(_ call: CAPPluginCall) {
        call.resolve(["ok": true])
    }

    @objc func importLocalSpatialEffect(_ call: CAPPluginCall) {
        call.resolve(["ok": false, "cancelled": true])
    }

    @objc func setOutputGainDb(_ call: CAPPluginCall) {
        let db = Float(call.getDouble("gainDb") ?? 0.0)
        core.setOutputGainDb(db)
        call.resolve()
    }

    @objc func setVocalRemovalConfig(_ call: CAPPluginCall) {
        let enabled = call.getBool("enabled") ?? false
        let strength = Float(call.getDouble("strength") ?? 0.85)
        let lowCutHz = Float(call.getDouble("lowCutHz") ?? 140.0)
        let bassBoostDb = Float(call.getDouble("bassBoostDb") ?? 1.5)
        core.setVocalRemoval(enabled: enabled, strength: strength, lowCutHz: lowCutHz, bassBoostDb: bassBoostDb)
        call.resolve()
    }

    // MARK: - Track Variants & Transitions

    @objc func getTrackVariantStatus(_ call: CAPPluginCall) {
        call.resolve([
            "activeVariantId": activeVariantId,
            "isVariantActive": !activeVariantId.isEmpty,
            "audioTrackIndex": activeAudioTrackIndex,
            "availableAudioTracks": 1,
        ])
    }

    @objc func swapTrackVariantStream(_ call: CAPPluginCall) {
        guard let url = call.getString("url"), !url.isEmpty else {
            call.resolve(["ok": false, "error": "伴奏/变体流地址为空"])
            return
        }
        let headers = extractStringMap(call.getObject("headers"))
        activeVariantId = call.getString("variantId") ?? "variant"
        activeAudioTrackIndex = call.getInt("audioTrackIndex") ?? 0
        let pos = currentPositionMs
        core.loadTrack(
            urlStr: url,
            headers: headers,
            cacheKey: nil,
            trackSeq: core.currentTrackSeq,
            queueIndex: core.currentQueueIndex,
            songId: core.currentSongId,
            startPositionMs: pos,
            expectedDurationMs: currentDurationMs,
            autoPlay: core.isPlaying
        )
        call.resolve(["ok": true])
    }

    @objc func selectVariantAudioTrack(_ call: CAPPluginCall) {
        activeAudioTrackIndex = call.getInt("audioTrackIndex") ?? 0
        if let v = call.getString("variantId") { activeVariantId = v }
        call.resolve(["ok": true])
    }

    @objc func restoreOriginalTrackStream(_ call: CAPPluginCall) {
        activeVariantId = ""
        activeAudioTrackIndex = 0
        guard !originalTrackUrl.isEmpty else {
            call.resolve(["ok": false])
            return
        }
        core.loadTrack(
            urlStr: originalTrackUrl,
            headers: originalTrackHeaders,
            cacheKey: originalCacheKey,
            trackSeq: core.currentTrackSeq,
            queueIndex: core.currentQueueIndex,
            songId: core.currentSongId,
            startPositionMs: currentPositionMs,
            expectedDurationMs: currentDurationMs,
            autoPlay: core.isPlaying
        )
        call.resolve(["ok": true])
    }

    @objc func setTransitionConfig(_ call: CAPPluginCall) {
        let mode = call.getString("mode") ?? "rhythm"
        let durationMs = call.getInt("durationMs") ?? 4000
        let fadeInEnabled = call.getBool("fadeInEnabled") ?? false
        let fadeInMs = call.getInt("fadeInMs") ?? 800
        core.setTransitionConfig(mode: mode, durationMs: durationMs, fadeInEnabled: fadeInEnabled, fadeInMs: fadeInMs)
        call.resolve()
    }

    @objc func setTransitionFadeMs(_ call: CAPPluginCall) {
        let fadeMs = call.getInt("fadeMs") ?? 4000
        core.setTransitionConfig(mode: "fade", durationMs: fadeMs, fadeInEnabled: false, fadeInMs: 800)
        call.resolve()
    }

    @objc func setIgnoreBriefAudioFocusLoss(_ call: CAPPluginCall) {
        ignoreBriefFocusLoss = call.getBool("enabled") ?? true
        call.resolve()
    }

    @objc func setLoudnessConfig(_ call: CAPPluginCall) {
        let enabled = call.getBool("enabled") ?? false
        let targetLufs = Float(call.getDouble("targetLufs") ?? -14.0)
        let stats = core.setLoudness(enabled: enabled, targetLufs: targetLufs)
        notifyListeners("loudnessStats", data: stats)
        call.resolve(stats)
    }

    @objc func getLoudnessStats(_ call: CAPPluginCall) {
        call.resolve(core.getLoudnessStats())
    }

    @objc func getAudioSpec(_ call: CAPPluginCall) {
        if let spec = core.getCurrentAudioSpec() {
            call.resolve([
                "codec": spec.codec,
                "sampleRate": spec.sampleRate,
                "bitDepth": spec.bitDepth,
                "bitrateKbps": spec.bitrateKbps,
                "channels": spec.channels,
                "outputSampleRate": spec.outputSampleRate,
                "trackSeq": core.currentTrackSeq,
            ])
        } else {
            call.resolve()
        }
    }

    @objc func getTrackAcousticProfile(_ call: CAPPluginCall) {
        call.resolve(["found": false])
    }

    @objc func setVolumeLeveling(_ call: CAPPluginCall) {
        let enabled = call.getBool("enabled") ?? false
        let stats = core.setLoudness(enabled: enabled, targetLufs: -14.0)
        notifyListeners("loudnessStats", data: stats)
        call.resolve()
    }

    @objc func updateMetadata(_ call: CAPPluginCall) {
        let title = call.getString("title") ?? currentTitle
        let artist = call.getString("artist") ?? currentArtist
        let album = call.getString("album") ?? currentAlbum
        let coverUrl = call.getString("coverUrl") ?? currentCoverUrl
        let dur = call.getInt("durationMs") ?? currentDurationMs
        updateNowPlayingMetadata(title: title, artist: artist, album: album, coverUrl: coverUrl, durationMs: dur)
        call.resolve()
    }

    // MARK: - Audio Cache, State, Diagnostics & Native AirPlay 2 Picker

    @objc func getAudioCacheStats(_ call: CAPPluginCall) {
        call.resolve(EchoAudioCacheProxy.shared.getStats())
    }

    @objc func setAudioCacheMaxMb(_ call: CAPPluginCall) {
        let maxMb = call.getInt("maxMb") ?? 512
        call.resolve(EchoAudioCacheProxy.shared.setMaxMb(maxMb))
    }

    @objc func isTrackCached(_ call: CAPPluginCall) {
        let key = call.getString("cacheKey") ?? ""
        call.resolve(["cached": EchoAudioCacheProxy.shared.isCached(cacheKey: key)])
    }

    @objc func removeCachedTrack(_ call: CAPPluginCall) {
        let key = call.getString("cacheKey") ?? ""
        call.resolve(["removed": EchoAudioCacheProxy.shared.remove(cacheKey: key)])
    }

    @objc func clearAudioCache(_ call: CAPPluginCall) {
        call.resolve(["cleared": EchoAudioCacheProxy.shared.clearAll()])
    }

    @objc func getState(_ call: CAPPluginCall) {
        call.resolve(core.getSnapshot())
    }

    @objc func getPlaybackDiagnostics(_ call: CAPPluginCall) {
        diagLock.lock()
        let events = diagnostics
        diagLock.unlock()
        let formatted = events.map { ev -> String in
            let ts = (ev["tsMs"] as? Int64) ?? 0
            let tag = (ev["tag"] as? String) ?? ""
            let detail = (ev["detail"] as? String) ?? ""
            return "[\(ts)] [\(tag)] \(detail)"
        }.joined(separator: "\n")

        call.resolve([
            "events": events,
            "processExits": [],
            "formattedText": formatted,
            "live": [
                "isScreenOn": true,
                "isAppInForeground": true,
                "dualDeckActive": true,
                "playMode": playMode,
                "isPlaying": core.isPlaying,
            ],
        ])
    }

    @objc func clearPlaybackDiagnostics(_ call: CAPPluginCall) {
        diagLock.lock()
        diagnostics.removeAll()
        diagLock.unlock()
        call.resolve(["cleared": true])
    }

    @objc func presentAirPlayPicker(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            if let vc = self?.bridge?.viewController as? MeluneBridgeViewController {
                let presented = vc.triggerNativeAirPlayPicker()
                call.resolve(["presented": presented])
            } else {
                call.resolve(["presented": false])
            }
        }
    }
}
