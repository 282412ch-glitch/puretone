import Foundation
import UIKit
import Capacitor
import Security
import SQLite3
import AVFoundation
import AVKit
import Photos
import CryptoKit
import UniformTypeIdentifiers

private let SQLITE_TRANSIENT = unsafeBitCast(-1, to: sqlite3_destructor_type.self)

/// Full-parity Pure-Swift `EchoSystem` Capacitor Plugin for MELUNE iOS.
/// Implements Keychain + SQLite3 KV store, safe-area & keyboard insets, CoreHaptics/Taptic feedback,
/// Apple Files (`Documents/MELUNE`) lossless audio downloader + ID3/FLAC tagger, `UIDocumentPicker`
/// local music scanner & cloud uploader, `AVCaptureSession` QR scanner, 16kHz PCM mic Audio Match,
/// PiP floating lyrics config, and MELUNE Connect 2.0 LAN Host + Bonjour discovery.
@objc(EchoSystemPlugin)
public class EchoSystemPlugin: CAPPlugin, CAPBridgedPlugin, UIDocumentPickerDelegate {
    public let identifier = "EchoSystemPlugin"
    public let jsName = "EchoSystem"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "kvGet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "kvSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "kvDelete", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "kvKeys", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getSnapshotCacheStats", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearSnapshotCache", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getInsets", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setStatusBarStyle", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "notifyFirstFrameReady", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setScreenOrientation", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setKeepScreenOn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "completeOrientationTransition", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkLockScreenOverlayPermission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openLockScreenPermissionSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getDesktopLyricsConfig", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setDesktopLyricsConfig", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unlockDesktopLyrics", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "previewDesktopLyrics", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "haptic", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setHapticsEnabled", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "moveToBackground", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "exitApp", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getLaunchFlags", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkNotificationPermission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestNotificationPermission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkLocalAudioPermission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestLocalAudioPermission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pickLocalAudioFolder", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pickLocalAudioFiles", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "probeUploadAudioFile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readAudioFileSliceBase64", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanUploadFolderPaths", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanLocalAudio", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "downloadAudioFile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancelAudioDownload", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "isIgnoringBatteryOptimizations", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openBatteryOptimizationSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openAppNotificationSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openAppDetailsSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getDeviceRomInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openOemBackgroundSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openExternalUrl", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "downloadAndInstallApk", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancelUpdateDownload", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "copyToClipboard", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "isWeChatInstalled", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "launchKugouWithQr", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "launchWeChatScanWithQr", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveImageToGallery", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareImage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareQrToWeChat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startAudioMatchCapture", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getAudioMatchSnapshot", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopAudioMatchCapture", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "notifyAudioMatchResult", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAudioMatchOrbVisible", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "updateAudioMatchOrbState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startLanDiscovery", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopLanDiscovery", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getDiscoveredLanPeers", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "lanHttpRequest", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startLanHost", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopLanHost", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getLanHostInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setLanHostAccountSecret", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setLanHostDeviceName", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "rotateLanHostPin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disconnectLanHostClient", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "updateLanHostSnapshot", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncLanHostLocalLibrary", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanQrCode", returnType: CAPPluginReturnPromise),
    ]

    // Shared status bar & deep-link state accessed by MeluneBridgeViewController & AppDelegate
    static var preferDarkStatusBar: Bool = true
    private static var pendingDeepLink: String = ""
    private static weak var sharedInstance: EchoSystemPlugin?

    static func recordIncomingDeepLink(_ url: String) {
        pendingDeepLink = url
        if let inst = sharedInstance {
            inst.notifyListeners("deepLink", data: ["url": url])
        }
    }

    // KV SQLite3 handle
    private let kvQueue = DispatchQueue(label: "com.xhd2005.puretone.kv")
    private var db: OpaquePointer?
    private let keychainService = "com.xhd2005.puretone.securekv"

    // Runtime state
    private var hapticsEnabled = true
    private var currentImeBottom: CGFloat = 0

    // Document picker state
    private var pendingPickerCall: CAPPluginCall?
    private var pendingPickerMode: String = "files" // "files" | "folder"

    // Streaming audio download tasks
    private let downloadLock = NSLock()
    private var activeDownloads: [String: URLSessionDataTask] = [:]
    private var cancelledDownloads: Set<String> = []

    // Audio Match microphone capture state
    private let matchLock = NSLock()
    private var matchEngine: AVAudioEngine?
    private var matchPcmData = Data()
    private var matchActive = false
    private var matchStartMs: Int64 = 0
    private var matchMaxDurationMs: Int = 15000
    private var matchLastLevel: Double = 0
    private var matchTimer: Timer?

    // MARK: - Lifecycle

    public override func load() {
        Self.sharedInstance = self
        openKvDatabase()
        EchoLanConnectServer.shared.onHostEvent = { [weak self] eventType, data in
            self?.notifyListeners("connectHostEvent", data: ["type": eventType, "data": data])
        }

        NotificationCenter.default.addObserver(
            self,
            selector: #selector(onKeyboardFrameChange(_:)),
            name: UIResponder.keyboardWillChangeFrameNotification,
            object: nil
        )
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(onKeyboardWillHide(_:)),
            name: UIResponder.keyboardWillHideNotification,
            object: nil
        )
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
        kvQueue.sync {
            if let db = db {
                sqlite3_close(db)
                self.db = nil
            }
        }
    }

    // MARK: - Keychain + SQLite3 KV Storage

    private func isSensitiveKey(_ key: String) -> Bool {
        return key == "accounts.v1" || key.hasPrefix("accounts.") || key.contains(".secret") || key.contains(".token")
    }

    private func openKvDatabase() {
        kvQueue.sync {
            guard db == nil else { return }
            let fm = FileManager.default
            guard let appSupport = fm.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else { return }
            try? fm.createDirectory(at: appSupport, withIntermediateDirectories: true)
            let dbUrl = appSupport.appendingPathComponent("melune_kv.sqlite")
            if sqlite3_open(dbUrl.path, &db) == SQLITE_OK {
                sqlite3_exec(
                    db,
                    "CREATE TABLE IF NOT EXISTS kv_store (k TEXT PRIMARY KEY NOT NULL, v TEXT NOT NULL, updated_at INTEGER NOT NULL);",
                    nil,
                    nil,
                    nil
                )
            }
        }
    }

    private func keychainRead(key: String) -> String? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: key,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne,
        ]
        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        guard status == errSecSuccess, let data = result as? Data else { return nil }
        return String(data: data, encoding: .utf8)
    }

    private func keychainWrite(key: String, value: String) {
        let data = Data(value.utf8)
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: key,
        ]
        let attrs: [String: Any] = [
            kSecValueData as String: data,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ]
        let status = SecItemUpdate(query as CFDictionary, attrs as CFDictionary)
        if status == errSecItemNotFound {
            var addQuery = query
            addQuery[kSecValueData as String] = data
            addQuery[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
            SecItemAdd(addQuery as CFDictionary, nil)
        }
    }

    private func keychainDelete(key: String) {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: key,
        ]
        SecItemDelete(query as CFDictionary)
    }

    private func keychainAllKeys() -> [String] {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecReturnAttributes as String: true,
            kSecMatchLimit as String: kSecMatchLimitAll,
        ]
        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        guard status == errSecSuccess, let items = result as? [[String: Any]] else { return [] }
        return items.compactMap { $0[kSecAttrAccount as String] as? String }
    }

    @objc func kvGet(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), !key.isEmpty else {
            call.resolve(["value": NSNull()])
            return
        }
        kvQueue.async { [weak self] in
            guard let self = self else { return }
            if self.isSensitiveKey(key), let secureVal = self.keychainRead(key: key) {
                call.resolve(["value": secureVal])
                return
            }
            var out: String? = nil
            if let db = self.db {
                var stmt: OpaquePointer?
                if sqlite3_prepare_v2(db, "SELECT v FROM kv_store WHERE k = ?1 LIMIT 1;", -1, &stmt, nil) == SQLITE_OK {
                    sqlite3_bind_text(stmt, 1, key, -1, SQLITE_TRANSIENT)
                    if sqlite3_step(stmt) == SQLITE_ROW, let ptr = sqlite3_column_text(stmt, 0) {
                        out = String(cString: ptr)
                    }
                    sqlite3_finalize(stmt)
                }
            }
            if let val = out {
                call.resolve(["value": val])
            } else {
                call.resolve(["value": NSNull()])
            }
        }
    }

    @objc func kvSet(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), !key.isEmpty else {
            call.resolve()
            return
        }
        let value = call.getString("value") ?? ""
        kvQueue.async { [weak self] in
            guard let self = self else { return }
            if self.isSensitiveKey(key) {
                self.keychainWrite(key: key, value: value)
            }
            if let db = self.db {
                var stmt: OpaquePointer?
                if sqlite3_prepare_v2(
                    db,
                    "INSERT INTO kv_store (k, v, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at;",
                    -1,
                    &stmt,
                    nil
                ) == SQLITE_OK {
                    sqlite3_bind_text(stmt, 1, key, -1, SQLITE_TRANSIENT)
                    sqlite3_bind_text(stmt, 2, value, -1, SQLITE_TRANSIENT)
                    sqlite3_bind_int64(stmt, 3, Int64(Date().timeIntervalSince1970 * 1000))
                    sqlite3_step(stmt)
                    sqlite3_finalize(stmt)
                }
            }
            call.resolve()
        }
    }

    @objc func kvDelete(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), !key.isEmpty else {
            call.resolve()
            return
        }
        kvQueue.async { [weak self] in
            guard let self = self else { return }
            if self.isSensitiveKey(key) {
                self.keychainDelete(key: key)
            }
            if let db = self.db {
                var stmt: OpaquePointer?
                if sqlite3_prepare_v2(db, "DELETE FROM kv_store WHERE k = ?1;", -1, &stmt, nil) == SQLITE_OK {
                    sqlite3_bind_text(stmt, 1, key, -1, SQLITE_TRANSIENT)
                    sqlite3_step(stmt)
                    sqlite3_finalize(stmt)
                }
            }
            call.resolve()
        }
    }

    @objc func kvKeys(_ call: CAPPluginCall) {
        let prefix = call.getString("prefix") ?? ""
        kvQueue.async { [weak self] in
            guard let self = self else { return }
            var keySet = Set<String>()
            for k in self.keychainAllKeys() where prefix.isEmpty || k.hasPrefix(prefix) {
                keySet.insert(k)
            }
            if let db = self.db {
                var stmt: OpaquePointer?
                if sqlite3_prepare_v2(db, "SELECT k FROM kv_store;", -1, &stmt, nil) == SQLITE_OK {
                    while sqlite3_step(stmt) == SQLITE_ROW {
                        if let ptr = sqlite3_column_text(stmt, 0) {
                            let k = String(cString: ptr)
                            if prefix.isEmpty || k.hasPrefix(prefix) {
                                keySet.insert(k)
                            }
                        }
                    }
                    sqlite3_finalize(stmt)
                }
            }
            call.resolve(["keys": Array(keySet).sorted()])
        }
    }

    @objc func getSnapshotCacheStats(_ call: CAPPluginCall) {
        kvQueue.async { [weak self] in
            guard let self = self else { return }
            var usedBytes: Int64 = 0
            var count = 0
            if let db = self.db {
                var stmt: OpaquePointer?
                if sqlite3_prepare_v2(
                    db,
                    "SELECT COUNT(*), COALESCE(SUM(LENGTH(CAST(v AS BLOB))), 0) FROM kv_store WHERE k LIKE 'playlist.snapshot.%' OR k LIKE 'cache.%';",
                    -1,
                    &stmt,
                    nil
                ) == SQLITE_OK {
                    if sqlite3_step(stmt) == SQLITE_ROW {
                        count = Int(sqlite3_column_int(stmt, 0))
                        usedBytes = sqlite3_column_int64(stmt, 1)
                    }
                    sqlite3_finalize(stmt)
                }
            }
            call.resolve([
                "usedBytes": usedBytes,
                "playlistCount": count,
            ])
        }
    }

    @objc func clearSnapshotCache(_ call: CAPPluginCall) {
        kvQueue.async { [weak self] in
            guard let self = self else { return }
            if let db = self.db {
                sqlite3_exec(db, "DELETE FROM kv_store WHERE k LIKE 'playlist.snapshot.%' OR k LIKE 'cache.%';", nil, nil, nil)
                sqlite3_exec(db, "VACUUM;", nil, nil, nil)
            }
            call.resolve(["cleared": true])
        }
    }

    // MARK: - Insets, Status Bar, Screen, Haptics, Launch Flags

    private func computeInsets() -> [String: Any] {
        let insets = bridge?.viewController?.view.safeAreaInsets ?? UIEdgeInsets.zero
        return [
            "top": Int(round(insets.top)),
            "bottom": Int(round(insets.bottom)),
            "left": Int(round(insets.left)),
            "right": Int(round(insets.right)),
            "imeBottom": Int(round(currentImeBottom)),
        ]
    }

    @objc private func onKeyboardFrameChange(_ note: Notification) {
        if let frame = note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect {
            let screenHeight = UIScreen.main.bounds.height
            currentImeBottom = max(0, screenHeight - frame.origin.y)
            notifyListeners("insetsChange", data: computeInsets())
        }
    }

    @objc private func onKeyboardWillHide(_ note: Notification) {
        currentImeBottom = 0
        notifyListeners("insetsChange", data: computeInsets())
    }

    @objc func getInsets(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            call.resolve(self?.computeInsets() ?? ["top": 0, "bottom": 0, "left": 0, "right": 0, "imeBottom": 0])
        }
    }

    @objc func setStatusBarStyle(_ call: CAPPluginCall) {
        let darkIcons = call.getBool("darkIcons") ?? false
        Self.preferDarkStatusBar = !darkIcons
        DispatchQueue.main.async { [weak self] in
            self?.bridge?.viewController?.setNeedsStatusBarAppearanceUpdate()
            call.resolve()
        }
    }

    @objc func notifyFirstFrameReady(_ call: CAPPluginCall) {
        call.resolve(["ok": true])
    }

    @objc func setScreenOrientation(_ call: CAPPluginCall) {
        call.resolve(["rotated": false, "transitionId": 0])
    }

    @objc func completeOrientationTransition(_ call: CAPPluginCall) {
        call.resolve(["dismissed": true])
    }

    @objc func setKeepScreenOn(_ call: CAPPluginCall) {
        let enabled = call.getBool("enabled") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = enabled
            call.resolve(["enabled": enabled])
        }
    }

    @objc func checkLockScreenOverlayPermission(_ call: CAPPluginCall) {
        call.resolve(["granted": AVPictureInPictureController.isPictureInPictureSupported()])
    }

    @objc func openLockScreenPermissionSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(url)
            }
            call.resolve(["opened": true])
        }
    }

    @objc func getDesktopLyricsConfig(_ call: CAPPluginCall) {
        call.resolve(EchoPipLyricsController.shared.getConfig())
    }

    @objc func setDesktopLyricsConfig(_ call: CAPPluginCall) {
        var payload: [String: Any] = [:]
        if let v = call.getBool("enabled") { payload["enabled"] = v }
        if let v = call.getBool("locked") { payload["locked"] = v }
        if let v = call.getBool("dualLine") { payload["dualLine"] = v }
        if let v = call.getString("fontSize") { payload["fontSize"] = v }
        if let v = call.getString("colorPreset") { payload["colorPreset"] = v }
        if let v = call.getString("style") { payload["style"] = v }
        if let v = call.getBool("showInForeground") { payload["showInForeground"] = v }
        call.resolve(EchoPipLyricsController.shared.updateConfig(payload))
    }

    @objc func unlockDesktopLyrics(_ call: CAPPluginCall) {
        call.resolve(["unlocked": EchoPipLyricsController.shared.unlock()])
    }

    @objc func previewDesktopLyrics(_ call: CAPPluginCall) {
        let durationMs = call.getInt("durationMs") ?? 5000
        let shown = EchoPipLyricsController.shared.preview(durationMs: durationMs)
        call.resolve(["shown": shown, "needsOverlayPermission": false])
    }

    @objc func haptic(_ call: CAPPluginCall) {
        guard hapticsEnabled else { call.resolve(); return }
        let style = (call.getString("style") ?? "light").lowercased()
        DispatchQueue.main.async {
            switch style {
            case "heavy":
                let g = UIImpactFeedbackGenerator(style: .heavy)
                g.impactOccurred()
            case "medium":
                let g = UIImpactFeedbackGenerator(style: .medium)
                g.impactOccurred()
            case "selection":
                let g = UISelectionFeedbackGenerator()
                g.selectionChanged()
            case "success":
                let g = UINotificationFeedbackGenerator()
                g.notificationOccurred(.success)
            default:
                let g = UIImpactFeedbackGenerator(style: .light)
                g.impactOccurred()
            }
            call.resolve()
        }
    }

    @objc func setHapticsEnabled(_ call: CAPPluginCall) {
        hapticsEnabled = call.getBool("enabled") ?? true
        call.resolve()
    }

    @objc func moveToBackground(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func exitApp(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func getLaunchFlags(_ call: CAPPluginCall) {
        let versionName = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "2.8.5-beta.1"
        let versionCodeStr = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "82"
        let versionCode = Int(versionCodeStr) ?? 82
        let isPad = UIDevice.current.userInterfaceIdiom == .pad
        let pending = Self.pendingDeepLink
        Self.pendingDeepLink = ""

        call.resolve([
            "openNowPlaying": false,
            "pendingDeepLink": pending,
            "playbackServiceActive": EchoAudioEngineCore.shared.isPlaying,
            "versionName": versionName,
            "versionCode": versionCode,
            "detectedFormFactor": isPad ? "tablet" : "phone",
            "detectedFormFactorReason": isPad ? "ios_ipad" : "ios_iphone",
            "isUltraWide": false,
        ])
    }

    @objc func checkNotificationPermission(_ call: CAPPluginCall) {
        call.resolve(["granted": true, "systemEnabled": true, "runtimeGranted": true])
    }

    @objc func requestNotificationPermission(_ call: CAPPluginCall) {
        call.resolve(["granted": true])
    }

    // MARK: - Local Audio Library, Apple Files Picker & Cloud Upload Slicing

    private func meluneDocumentsDir() -> URL {
        let fm = FileManager.default
        let docs = fm.urls(for: .documentDirectory, in: .userDomainMask).first!
        let dir = docs.appendingPathComponent("MELUNE", isDirectory: true)
        try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }

    private func supportedAudioExts() -> Set<String> {
        return ["flac", "mp3", "m4a", "aac", "wav", "aiff", "aif", "alac", "ogg", "opus"]
    }

    @objc func checkLocalAudioPermission(_ call: CAPPluginCall) {
        call.resolve(["granted": true, "apiLevel": 15])
    }

    @objc func requestLocalAudioPermission(_ call: CAPPluginCall) {
        call.resolve(["granted": true])
    }

    @objc func pickLocalAudioFolder(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let vc = self.bridge?.viewController else {
                call.resolve(["cancelled": true])
                return
            }
            self.pendingPickerCall = call
            self.pendingPickerMode = "folder"
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.folder], asCopy: false)
            picker.delegate = self
            picker.allowsMultipleSelection = false
            vc.present(picker, animated: true)
        }
    }

    @objc func pickLocalAudioFiles(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let vc = self.bridge?.viewController else {
                call.resolve(["cancelled": true, "paths": []])
                return
            }
            self.pendingPickerCall = call
            self.pendingPickerMode = "files"
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.audio], asCopy: true)
            picker.delegate = self
            picker.allowsMultipleSelection = true
            vc.present(picker, animated: true)
        }
    }

    public func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        guard let call = pendingPickerCall else { return }
        pendingPickerCall = nil
        if pendingPickerMode == "folder" {
            call.resolve(["cancelled": true])
        } else {
            call.resolve(["cancelled": true, "paths": []])
        }
    }

    public func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let call = pendingPickerCall else { return }
        pendingPickerCall = nil

        if pendingPickerMode == "folder" {
            guard let folderUrl = urls.first else {
                call.resolve(["cancelled": true])
                return
            }
            let accessed = folderUrl.startAccessingSecurityScopedResource()
            defer { if accessed { folderUrl.stopAccessingSecurityScopedResource() } }
            // Store security-scoped bookmark so future scans can revisit this folder
            if let bookmark = try? folderUrl.bookmarkData(options: [], includingResourceValuesForKeys: nil, relativeTo: nil) {
                var saved = UserDefaults.standard.dictionary(forKey: "melune.ios.folderBookmarks") as? [String: Data] ?? [:]
                saved[folderUrl.path] = bookmark
                UserDefaults.standard.set(saved, forKey: "melune.ios.folderBookmarks")
            }
            call.resolve([
                "cancelled": false,
                "treeUri": folderUrl.path,
                "path": folderUrl.path,
                "label": folderUrl.lastPathComponent,
            ])
        } else {
            let destDir = meluneDocumentsDir().appendingPathComponent("Imported", isDirectory: true)
            try? FileManager.default.createDirectory(at: destDir, withIntermediateDirectories: true)
            var outPaths: [String] = []
            for srcUrl in urls {
                let target = destDir.appendingPathComponent(srcUrl.lastPathComponent)
                try? FileManager.default.removeItem(at: target)
                do {
                    try FileManager.default.copyItem(at: srcUrl, to: target)
                    outPaths.append(target.path)
                } catch {
                    outPaths.append(srcUrl.path)
                }
            }
            call.resolve(["cancelled": false, "paths": outPaths])
        }
    }

    private func resolveLocalFileUrl(_ pathOrUri: String) -> URL {
        if pathOrUri.hasPrefix("file://"), let url = URL(string: pathOrUri) {
            return url
        }
        return URL(fileURLWithPath: pathOrUri)
    }

    @objc func probeUploadAudioFile(_ call: CAPPluginCall) {
        guard let rawUri = call.getString("uri")?.trimmingCharacters(in: .whitespacesAndNewlines), !rawUri.isEmpty else {
            call.reject("文件路径为空")
            return
        }
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }
            let url = self.resolveLocalFileUrl(rawUri)
            guard FileManager.default.fileExists(atPath: url.path) else {
                call.reject("文件不存在: \(url.lastPathComponent)")
                return
            }
            let attrs = (try? FileManager.default.attributesOfItem(atPath: url.path)) ?? [:]
            let sizeBytes = (attrs[.size] as? NSNumber)?.int64Value ?? 0
            let ext = url.pathExtension.lowercased()
            let supported = self.supportedAudioExts().contains(ext)
            let tooLarge = sizeBytes > 500 * 1024 * 1024

            // Streaming MD5 computation (zero full-file RAM spike for large FLACs)
            var hasher = Insecure.MD5()
            if let handle = try? FileHandle(forReadingFrom: url) {
                defer { try? handle.close() }
                while true {
                    let chunk = handle.readData(ofLength: 256 * 1024)
                    if chunk.isEmpty { break }
                    hasher.update(data: chunk)
                }
            }
            let md5 = hasher.finalize().map { String(format: "%02x", $0) }.joined()

            let meta = self.extractAudioMetadata(url: url)
            let durationMs = meta.durationMs
            let bitrateKbps = durationMs > 0 ? Int((Double(sizeBytes) * 8.0) / Double(durationMs)) : 0

            call.resolve([
                "path": url.path,
                "fileName": url.lastPathComponent,
                "ext": ext,
                "sizeBytes": sizeBytes,
                "md5": md5,
                "title": meta.title,
                "artist": meta.artist,
                "album": meta.album,
                "durationMs": durationMs,
                "bitrateKbps": bitrateKbps,
                "tooLarge": tooLarge,
                "supported": supported,
            ])
        }
    }

    @objc func readAudioFileSliceBase64(_ call: CAPPluginCall) {
        guard let rawUri = call.getString("uri")?.trimmingCharacters(in: .whitespacesAndNewlines), !rawUri.isEmpty else {
            call.reject("文件路径为空")
            return
        }
        let offset = max(0, call.getInt("offset") ?? 0)
        let length = max(1, min(8 * 1024 * 1024, call.getInt("length") ?? (1024 * 1024)))

        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }
            let url = self.resolveLocalFileUrl(rawUri)
            do {
                let handle = try FileHandle(forReadingFrom: url)
                defer { try? handle.close() }
                let attrs = try FileManager.default.attributesOfItem(atPath: url.path)
                let totalSize = (attrs[.size] as? NSNumber)?.int64Value ?? 0
                try handle.seek(toOffset: UInt64(offset))
                let data = handle.readData(ofLength: length)
                let eof = Int64(offset + data.count) >= totalSize
                call.resolve([
                    "base64": data.base64EncodedString(),
                    "bytesRead": data.count,
                    "eof": eof,
                ])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func scanUploadFolderPaths(_ call: CAPPluginCall) {
        let rawTree = call.getString("treeUri")?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }
            let root = rawTree.isEmpty ? self.meluneDocumentsDir() : self.resolveLocalFileUrl(rawTree)
            var paths: [String] = []
            var skippedTooLarge = 0
            var skippedUnsupported = 0
            let exts = self.supportedAudioExts()

            if let enumerator = FileManager.default.enumerator(at: root, includingPropertiesForKeys: [.isRegularFileKey, .fileSizeKey]) {
                for case let fileUrl as URL in enumerator {
                    let values = try? fileUrl.resourceValues(forKeys: [.isRegularFileKey, .fileSizeKey])
                    if values?.isRegularFile != true { continue }
                    let ext = fileUrl.pathExtension.lowercased()
                    if !exts.contains(ext) {
                        skippedUnsupported += 1
                        continue
                    }
                    let size = Int64(values?.fileSize ?? 0)
                    if size > 500 * 1024 * 1024 {
                        skippedTooLarge += 1
                        continue
                    }
                    paths.append(fileUrl.path)
                }
            }
            call.resolve([
                "paths": paths,
                "skippedTooLarge": skippedTooLarge,
                "skippedUnsupported": skippedUnsupported,
            ])
        }
    }

    @objc func scanLocalAudio(_ call: CAPPluginCall) {
        let minDurationSec = call.getInt("minDurationSec") ?? 10
        let limit = max(1, min(5000, call.getInt("limit") ?? 2000))
        let extraUris = (call.getArray("safTreeUris") as? [String]) ?? []

        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }
            let fm = FileManager.default
            let docs = fm.urls(for: .documentDirectory, in: .userDomainMask).first!
            var roots: [URL] = [docs]
            var accessedUrls: [URL] = []

            let savedBookmarks = UserDefaults.standard.dictionary(forKey: "melune.ios.folderBookmarks") as? [String: Data] ?? [:]
            for uri in extraUris {
                if let bm = savedBookmarks[uri] {
                    var stale = false
                    if let resolved = try? URL(resolvingBookmarkData: bm, options: [], relativeTo: nil, bookmarkDataIsStale: &stale) {
                        if resolved.startAccessingSecurityScopedResource() {
                            accessedUrls.append(resolved)
                        }
                        roots.append(resolved)
                        continue
                    }
                }
                let u = self.resolveLocalFileUrl(uri)
                if fm.fileExists(atPath: u.path) {
                    roots.append(u)
                }
            }
            defer {
                for u in accessedUrls { u.stopAccessingSecurityScopedResource() }
            }

            let exts = self.supportedAudioExts()
            var seenPaths = Set<String>()
            var tracks: [[String: Any]] = []
            var folderCounts: [String: (path: String, count: Int)] = [:]

            for root in roots {
                guard let enumerator = fm.enumerator(
                    at: root,
                    includingPropertiesForKeys: [.isRegularFileKey, .fileSizeKey, .creationDateKey]
                ) else { continue }

                for case let fileUrl as URL in enumerator {
                    if tracks.count >= limit { break }
                    let path = fileUrl.path
                    if seenPaths.contains(path) { continue }
                    let values = try? fileUrl.resourceValues(forKeys: [.isRegularFileKey, .fileSizeKey, .creationDateKey])
                    if values?.isRegularFile != true { continue }
                    let ext = fileUrl.pathExtension.lowercased()
                    if !exts.contains(ext) { continue }
                    seenPaths.insert(path)

                    let meta = self.extractAudioMetadata(url: fileUrl)
                    let durSec = meta.durationMs / 1000
                    if durSec > 0 && durSec < minDurationSec { continue }

                    let folderUrl = fileUrl.deletingLastPathComponent()
                    let folderName = folderUrl.lastPathComponent
                    let existing = folderCounts[folderName]
                    folderCounts[folderName] = (path: folderUrl.path, count: (existing?.count ?? 0) + 1)

                    let id = "ios-local-\(EchoLanConnectServer.sha256Hex(path).prefix(16))"
                    let sizeBytes = Int64(values?.fileSize ?? 0)
                    let dateAdded = Int64((values?.creationDate ?? Date()).timeIntervalSince1970)
                    var item: [String: Any] = [
                        "id": String(id),
                        "contentUri": fileUrl.absoluteString,
                        "title": meta.title,
                        "artist": meta.artist,
                        "album": meta.album,
                        "duration": durSec,
                        "sizeBytes": sizeBytes,
                        "fileName": fileUrl.lastPathComponent,
                        "folder": folderName,
                        "relativePath": folderUrl.path,
                        "mimeType": self.mimeTypeForExt(ext),
                        "format": ext.uppercased(),
                        "dateAdded": dateAdded,
                    ]
                    if let coverDataUrl = meta.coverDataUrl {
                        item["coverDataUrl"] = coverDataUrl
                    }
                    tracks.append(item)
                }
            }

            let folders: [[String: Any]] = folderCounts.map { name, info in
                [
                    "name": name,
                    "path": info.path,
                    "count": info.count,
                    "isRecordingLike": false,
                    "isRecommendedMusic": name == "MELUNE" || name == "Imported",
                ]
            }

            call.resolve([
                "granted": true,
                "tracks": tracks,
                "total": tracks.count,
                "folders": folders,
            ])
        }
    }

    private func extractAudioMetadata(url: URL) -> (title: String, artist: String, album: String, durationMs: Int, coverDataUrl: String?) {
        let asset = AVURLAsset(url: url)
        let durSec = CMTimeGetSeconds(asset.duration)
        let durationMs = (durSec.isFinite && durSec > 0) ? Int(round(durSec * 1000)) : 0

        var title = ""
        var artist = ""
        var album = ""
        var coverDataUrl: String? = nil

        for item in asset.commonMetadata {
            guard let key = item.commonKey else { continue }
            switch key {
            case .commonKeyTitle:
                if title.isEmpty { title = item.stringValue ?? "" }
            case .commonKeyArtist:
                if artist.isEmpty { artist = item.stringValue ?? "" }
            case .commonKeyAlbumName:
                if album.isEmpty { album = item.stringValue ?? "" }
            case .commonKeyArtwork:
                if coverDataUrl == nil, let imgData = item.dataValue, imgData.count < 800_000 {
                    coverDataUrl = "data:image/jpeg;base64,\(imgData.base64EncodedString())"
                }
            default:
                break
            }
        }

        if title.isEmpty {
            let stem = url.deletingPathExtension().lastPathComponent
            let parts = stem.components(separatedBy: " - ")
            if parts.count >= 2 {
                if artist.isEmpty { artist = parts[0].trimmingCharacters(in: .whitespaces) }
                title = parts.dropFirst().joined(separator: " - ").trimmingCharacters(in: .whitespaces)
            } else {
                title = stem
            }
        }
        if artist.isEmpty { artist = "未知歌手" }
        if album.isEmpty { album = "本地音乐" }
        return (title, artist, album, durationMs, coverDataUrl)
    }

    private func mimeTypeForExt(_ ext: String) -> String {
        switch ext.lowercased() {
        case "flac": return "audio/flac"
        case "mp3": return "audio/mpeg"
        case "m4a", "aac", "alac": return "audio/mp4"
        case "wav": return "audio/wav"
        case "ogg": return "audio/ogg"
        default: return "application/octet-stream"
        }
    }

    // MARK: - Streaming Audio Downloader -> iOS Files App (`Documents/MELUNE`) + ID3/FLAC Tagging

    private func sanitizeFileName(_ raw: String) -> String {
        let illegal = CharacterSet(charactersIn: "/\\:*?\"<>|\r\n\t")
        let cleaned = raw.components(separatedBy: illegal).joined(separator: "_").trimmingCharacters(in: .whitespacesAndNewlines)
        return cleaned.isEmpty ? "melune_track" : String(cleaned.prefix(120))
    }

    @objc func downloadAudioFile(_ call: CAPPluginCall) {
        let taskId = call.getString("taskId") ?? UUID().uuidString
        guard let rawUrl = call.getString("url")?.trimmingCharacters(in: .whitespacesAndNewlines),
              let url = URL(string: rawUrl) else {
            call.reject("下载地址无效")
            return
        }
        let baseName = sanitizeFileName(call.getString("baseFileName") ?? "track")
        let ext = (call.getString("ext") ?? "mp3").trimmingCharacters(in: CharacterSet(charactersIn: ". ")).lowercased()
        let subfolder = call.getString("subfolder")?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        let skipExisting = call.getBool("skipExisting") ?? true
        let embedTags = call.getBool("embedTags") ?? true
        let title = call.getString("title") ?? baseName
        let artist = call.getString("artist") ?? ""
        let album = call.getString("album") ?? ""
        let coverUrlStr = call.getString("coverUrl") ?? ""
        let lyricsText = call.getString("lyricsText")
        let writeLrc = call.getBool("writeLrc") ?? false
        let lrcContent = call.getString("lrcContent") ?? ""
        let headersObj = call.getObject("headers") ?? [:]

        var targetDir = meluneDocumentsDir()
        if !subfolder.isEmpty {
            let safeSub = sanitizeFileName(subfolder)
            targetDir = targetDir.appendingPathComponent(safeSub, isDirectory: true)
            try? FileManager.default.createDirectory(at: targetDir, withIntermediateDirectories: true)
        }
        let destUrl = targetDir.appendingPathComponent("\(baseName).\(ext)")
        let lrcUrl = targetDir.appendingPathComponent("\(baseName).lrc")

        if skipExisting && FileManager.default.fileExists(atPath: destUrl.path) {
            let size = ((try? FileManager.default.attributesOfItem(atPath: destUrl.path)[.size]) as? NSNumber)?.int64Value ?? 0
            call.resolve([
                "skipped": true,
                "savedPath": destUrl.path,
                "contentUri": destUrl.absoluteString,
                "bytesWritten": size,
                "tagged": false,
                "lrcWritten": FileManager.default.fileExists(atPath: lrcUrl.path),
            ])
            return
        }

        downloadLock.lock()
        cancelledDownloads.remove(taskId)
        downloadLock.unlock()

        var req = URLRequest(url: url)
        req.timeoutInterval = 120
        for (k, v) in headersObj {
            if let s = v as? String { req.setValue(s, forHTTPHeaderField: k) }
        }

        let delegate = StreamingDownloadDelegate(
            taskId: taskId,
            destUrl: destUrl,
            onProgress: { [weak self] received, total, speed in
                self?.notifyListeners("audioDownloadProgress", data: [
                    "taskId": taskId,
                    "receivedBytes": received,
                    "totalBytes": total,
                    "speedBytesPerSec": speed,
                    "stage": "downloading",
                ])
            },
            onFinish: { [weak self] result in
                guard let self = self else { return }
                self.downloadLock.lock()
                self.activeDownloads.removeValue(forKey: taskId)
                let wasCancelled = self.cancelledDownloads.remove(taskId) != nil
                self.downloadLock.unlock()

                if wasCancelled {
                    try? FileManager.default.removeItem(at: destUrl)
                    call.reject("下载已取消")
                    return
                }

                switch result {
                case .failure(let err):
                    try? FileManager.default.removeItem(at: destUrl)
                    call.reject(err.localizedDescription)
                case .success(let bytesWritten):
                    DispatchQueue.global(qos: .utility).async {
                        var tagged = false
                        if embedTags {
                            self.notifyListeners("audioDownloadProgress", data: [
                                "taskId": taskId,
                                "receivedBytes": bytesWritten,
                                "totalBytes": bytesWritten,
                                "speedBytesPerSec": 0,
                                "stage": "tagging",
                            ])
                            var coverData: Data? = nil
                            if let cUrl = URL(string: coverUrlStr), !coverUrlStr.isEmpty {
                                coverData = try? Data(contentsOf: cUrl)
                            }
                            EchoAudioTagger.embedTags(
                                fileURL: destUrl,
                                title: title,
                                artist: artist,
                                album: album,
                                lyrics: lyricsText,
                                coverData: coverData
                            )
                            tagged = true
                        }
                        var lrcWritten = false
                        if writeLrc && !lrcContent.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                            do {
                                try lrcContent.write(to: lrcUrl, atomically: true, encoding: .utf8)
                                lrcWritten = true
                            } catch {}
                        }
                        call.resolve([
                            "skipped": false,
                            "savedPath": destUrl.path,
                            "contentUri": destUrl.absoluteString,
                            "bytesWritten": bytesWritten,
                            "tagged": tagged,
                            "lrcWritten": lrcWritten,
                        ])
                    }
                }
            }
        )

        let session = URLSession(configuration: .ephemeral, delegate: delegate, delegateQueue: nil)
        let task = session.dataTask(with: req)
        downloadLock.lock()
        activeDownloads[taskId] = task
        downloadLock.unlock()
        task.resume()
        session.finishTasksAndInvalidate()
    }

    @objc func cancelAudioDownload(_ call: CAPPluginCall) {
        let taskId = call.getString("taskId") ?? ""
        downloadLock.lock()
        cancelledDownloads.insert(taskId)
        let task = activeDownloads.removeValue(forKey: taskId)
        downloadLock.unlock()
        task?.cancel()
        call.resolve(["cancelled": task != nil])
    }

    // MARK: - Device Info, URLs, Clipboard, Gallery, Share, QR Scanner

    @objc func isIgnoringBatteryOptimizations(_ call: CAPPluginCall) {
        call.resolve(["ignored": true])
    }

    @objc func openBatteryOptimizationSettings(_ call: CAPPluginCall) {
        call.resolve(["opened": false])
    }

    @objc func openAppNotificationSettings(_ call: CAPPluginCall) {
        openAppDetailsSettings(call)
    }

    @objc func openAppDetailsSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(url)
            }
            call.resolve(["opened": true])
        }
    }

    @objc func getDeviceRomInfo(_ call: CAPPluginCall) {
        call.resolve([
            "rom": "aosp",
            "romDisplayName": "iOS \(UIDevice.current.systemVersion)",
            "manufacturer": "Apple",
            "brand": "Apple",
            "model": UIDevice.current.model,
            "sdkInt": Int(UIDevice.current.systemVersion.split(separator: ".").first ?? "15") ?? 15,
            "batteryOptimizationIgnored": true,
        ])
    }

    @objc func openOemBackgroundSettings(_ call: CAPPluginCall) {
        call.resolve(["opened": false, "target": "ios"])
    }

    @objc func openExternalUrl(_ call: CAPPluginCall) {
        guard let raw = call.getString("url")?.trimmingCharacters(in: .whitespacesAndNewlines),
              let url = URL(string: raw) else {
            call.resolve(["opened": false])
            return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(url, options: [:]) { ok in
                call.resolve(["opened": ok])
            }
        }
    }

    @objc func downloadAndInstallApk(_ call: CAPPluginCall) {
        if let raw = call.getString("url"), let url = URL(string: raw) {
            DispatchQueue.main.async {
                UIApplication.shared.open(url)
            }
        }
        call.resolve(["started": false, "message": "iOS 请在 Safari 中下载最新 .ipa 并通过 TrollStore / AltStore / SideStore 安装"])
    }

    @objc func cancelUpdateDownload(_ call: CAPPluginCall) {
        call.resolve(["cancelled": false])
    }

    @objc func copyToClipboard(_ call: CAPPluginCall) {
        let text = call.getString("text") ?? ""
        DispatchQueue.main.async {
            UIPasteboard.general.string = text
            call.resolve()
        }
    }

    @objc func isWeChatInstalled(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let installed = URL(string: "weixin://").map { UIApplication.shared.canOpenURL($0) } ?? false
            call.resolve(["installed": installed])
        }
    }

    private func decodeBase64Image(_ raw: String) -> UIImage? {
        let clean: String
        if let comma = raw.firstIndex(of: ",") {
            clean = String(raw[raw.index(after: comma)...])
        } else {
            clean = raw
        }
        guard let data = Data(base64Encoded: clean, options: .ignoreUnknownCharacters) else { return nil }
        return UIImage(data: data)
    }

    private func saveUiImageToPhotos(_ image: UIImage, completion: @escaping (Bool) -> Void) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                completion(false)
                return
            }
            PHPhotoLibrary.shared().performChanges({
                PHAssetChangeRequest.creationRequestForAsset(from: image)
            }) { ok, _ in
                completion(ok)
            }
        }
    }

    @objc func saveImageToGallery(_ call: CAPPluginCall) {
        guard let raw = call.getString("base64Image"), let img = decodeBase64Image(raw) else {
            call.resolve(["saved": false])
            return
        }
        saveUiImageToPhotos(img) { ok in
            call.resolve(["saved": ok])
        }
    }

    @objc func shareImage(_ call: CAPPluginCall) {
        guard let raw = call.getString("base64Image"), let img = decodeBase64Image(raw) else {
            call.resolve(["launched": false, "message": "图片解码失败"])
            return
        }
        DispatchQueue.main.async { [weak self] in
            guard let vc = self?.bridge?.viewController else {
                call.resolve(["launched": false])
                return
            }
            let activity = UIActivityViewController(activityItems: [img], applicationActivities: nil)
            if let pop = activity.popoverPresentationController {
                pop.sourceView = vc.view
                pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.midY, width: 1, height: 1)
            }
            vc.present(activity, animated: true)
            call.resolve(["launched": true])
        }
    }

    @objc func shareQrToWeChat(_ call: CAPPluginCall) {
        shareImage(call)
    }

    @objc func launchKugouWithQr(_ call: CAPPluginCall) {
        let img = call.getString("base64Image").flatMap { decodeBase64Image($0) }
        let finish: (Bool) -> Void = { saved in
            DispatchQueue.main.async {
                if let url = URL(string: "kugou://"), UIApplication.shared.canOpenURL(url) {
                    UIApplication.shared.open(url)
                    call.resolve(["launched": true, "savedToGallery": saved, "appName": "酷狗音乐"])
                } else {
                    call.resolve(["launched": false, "savedToGallery": saved, "message": "二维码已保存至相册，请打开酷狗音乐扫码"])
                }
            }
        }
        if let img = img {
            saveUiImageToPhotos(img, completion: finish)
        } else {
            finish(false)
        }
    }

    @objc func launchWeChatScanWithQr(_ call: CAPPluginCall) {
        let img = call.getString("base64Image").flatMap { decodeBase64Image($0) }
        let finish: (Bool) -> Void = { saved in
            DispatchQueue.main.async {
                if let url = URL(string: "weixin://scanqrcode"), UIApplication.shared.canOpenURL(url) {
                    UIApplication.shared.open(url)
                    call.resolve(["launched": true, "savedToGallery": saved])
                } else {
                    call.resolve(["launched": false, "savedToGallery": saved, "message": "二维码已保存至相册，请打开微信扫一扫"])
                }
            }
        }
        if let img = img {
            saveUiImageToPhotos(img, completion: finish)
        } else {
            finish(false)
        }
    }

    @objc func scanQrCode(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let vc = self?.bridge?.viewController else {
                call.resolve(["scanned": false, "text": "", "cancelled": true])
                return
            }
            AVCaptureDevice.requestAccess(for: .video) { granted in
                DispatchQueue.main.async {
                    guard granted else {
                        call.resolve(["scanned": false, "text": "", "cancelled": false, "error": "未授予相机权限"])
                        return
                    }
                    let scanner = EchoQrScannerViewController()
                    scanner.modalPresentationStyle = .fullScreen
                    scanner.onComplete = { result in
                        if let text = result {
                            call.resolve(["scanned": true, "text": text, "content": text, "cancelled": false])
                        } else {
                            call.resolve(["scanned": false, "text": "", "cancelled": true])
                        }
                    }
                    vc.present(scanner, animated: true)
                }
            }
        }
    }

    // MARK: - Native 16kHz Mono PCM Microphone Capture (Audio Match / Hum Recognition)

    @objc func startAudioMatchCapture(_ call: CAPPluginCall) {
        let maxDurationMs = max(3000, min(30000, call.getInt("maxDurationMs") ?? 15000))
        AVAudioSession.sharedInstance().requestRecordPermission { [weak self] granted in
            guard let self = self else { return }
            guard granted else {
                call.resolve(["granted": false, "started": false, "error": "麦克风权限未授予"])
                return
            }
            do {
                let session = AVAudioSession.sharedInstance()
                try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetooth])
                try session.setActive(true)

                self.stopMatchEngineInternal()

                let engine = AVAudioEngine()
                let inputNode = engine.inputNode
                let inputFmt = inputNode.outputFormat(forBus: 0)
                guard let targetFmt = AVAudioFormat(
                    commonFormat: .pcmFormatInt16,
                    sampleRate: 16000,
                    channels: 1,
                    interleaved: true
                ), let converter = AVAudioConverter(from: inputFmt, to: targetFmt) else {
                    call.resolve(["granted": true, "started": false, "error": "音频重采样初始化失败"])
                    return
                }

                self.matchLock.lock()
                self.matchPcmData.removeAll(keepingCapacity: true)
                self.matchActive = true
                self.matchStartMs = Int64(Date().timeIntervalSince1970 * 1000)
                self.matchMaxDurationMs = maxDurationMs
                self.matchLastLevel = 0
                self.matchEngine = engine
                self.matchLock.unlock()

                inputNode.installTap(onBus: 0, bufferSize: 2048, format: inputFmt) { [weak self] buffer, _ in
                    guard let self = self else { return }
                    let ratio = 16000.0 / max(1.0, inputFmt.sampleRate)
                    let outCap = AVAudioFrameCount(max(256, Int(Double(buffer.frameLength) * ratio) + 64))
                    guard let outBuf = AVAudioPCMBuffer(pcmFormat: targetFmt, frameCapacity: outCap) else { return }
                    var inputConsumed = false
                    var err: NSError?
                    converter.convert(to: outBuf, error: &err) { _, outStatus in
                        if inputConsumed {
                            outStatus.pointee = .noDataNow
                            return nil
                        }
                        inputConsumed = true
                        outStatus.pointee = .haveData
                        return buffer
                    }
                    if err == nil, let ch = outBuf.int16ChannelData?[0], outBuf.frameLength > 0 {
                        let count = Int(outBuf.frameLength)
                        var sumSq: Double = 0
                        for i in 0..<count {
                            let s = Double(ch[i]) / 32768.0
                            sumSq += s * s
                        }
                        let rms = min(1.0, sqrt(sumSq / Double(count)) * 3.2)
                        let bytes = Data(bytes: ch, count: count * 2)
                        self.matchLock.lock()
                        if self.matchActive {
                            self.matchPcmData.append(bytes)
                            self.matchLastLevel = rms
                        }
                        self.matchLock.unlock()
                    }
                }

                try engine.start()

                DispatchQueue.main.async {
                    self.matchTimer?.invalidate()
                    self.matchTimer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
                        guard let self = self else { return }
                        self.matchLock.lock()
                        let active = self.matchActive
                        let elapsed = Int(Int64(Date().timeIntervalSince1970 * 1000) - self.matchStartMs)
                        let level = self.matchLastLevel
                        let limit = self.matchMaxDurationMs
                        self.matchLock.unlock()
                        if !active { return }
                        self.notifyListeners("audioMatchCaptureTick", data: [
                            "durationMs": elapsed,
                            "level": level,
                            "active": true,
                        ])
                        if elapsed >= limit {
                            self.stopMatchEngineInternal()
                        }
                    }
                }

                call.resolve([
                    "granted": true,
                    "started": true,
                    "sampleRate": 16000,
                    "backgroundActive": false,
                ])
            } catch {
                call.resolve(["granted": true, "started": false, "error": error.localizedDescription])
            }
        }
    }

    @objc func getAudioMatchSnapshot(_ call: CAPPluginCall) {
        let includePcm = call.getBool("includePcm") ?? false
        matchLock.lock()
        let data = matchPcmData
        let active = matchActive
        let level = matchLastLevel
        matchLock.unlock()

        let durationMs = Int(Double(data.count) / (16000.0 * 2.0) * 1000.0)
        call.resolve([
            "bytesCount": data.count,
            "durationMs": durationMs,
            "level": level,
            "pcmBase64": includePcm ? data.base64EncodedString() : "",
            "active": active,
        ])
    }

    @objc func stopAudioMatchCapture(_ call: CAPPluginCall) {
        stopMatchEngineInternal()
        call.resolve(["stopped": true])
    }

    private func stopMatchEngineInternal() {
        DispatchQueue.main.async { [weak self] in
            self?.matchTimer?.invalidate()
            self?.matchTimer = nil
        }
        matchLock.lock()
        matchActive = false
        let engine = matchEngine
        matchEngine = nil
        matchLock.unlock()
        engine?.inputNode.removeTap(onBus: 0)
        engine?.stop()
        // Restore playback audio session
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [])
    }

    @objc func notifyAudioMatchResult(_ call: CAPPluginCall) {
        call.resolve(["ok": true])
    }

    @objc func setAudioMatchOrbVisible(_ call: CAPPluginCall) {
        call.resolve(["ok": true, "visible": false, "hasPermission": false])
    }

    @objc func updateAudioMatchOrbState(_ call: CAPPluginCall) {
        call.resolve(["ok": true])
    }

    // MARK: - MELUNE Connect 2.0 LAN Host & Discovery

    @objc func startLanDiscovery(_ call: CAPPluginCall) {
        EchoLanConnectServer.shared.startDiscovery()
        call.resolve(["started": true])
    }

    @objc func stopLanDiscovery(_ call: CAPPluginCall) {
        EchoLanConnectServer.shared.stopDiscovery()
        call.resolve(["stopped": true])
    }

    @objc func getDiscoveredLanPeers(_ call: CAPPluginCall) {
        call.resolve(["peers": EchoLanConnectServer.shared.getDiscoveredPeers()])
    }

    @objc func lanHttpRequest(_ call: CAPPluginCall) {
        guard let rawUrl = call.getString("url")?.trimmingCharacters(in: .whitespacesAndNewlines),
              let url = URL(string: rawUrl) else {
            call.reject("Invalid LAN URL")
            return
        }
        let method = (call.getString("method") ?? "GET").uppercased()
        let headersObj = call.getObject("headers") ?? [:]
        let bodyStr = call.getString("body")
        let timeoutMs = call.getInt("timeoutMs") ?? 8000

        var req = URLRequest(url: url)
        req.httpMethod = method
        req.timeoutInterval = max(2.0, min(30.0, Double(timeoutMs) / 1000.0))
        for (k, v) in headersObj {
            if let s = v as? String { req.setValue(s, forHTTPHeaderField: k) }
        }
        if let b = bodyStr, method != "GET" && method != "HEAD" {
            req.httpBody = b.data(using: .utf8)
        }

        let cfg = URLSessionConfiguration.ephemeral
        let session = URLSession(configuration: cfg)
        let task = session.dataTask(with: req) { data, response, error in
            session.finishTasksAndInvalidate()
            if let err = error {
                call.reject(err.localizedDescription)
                return
            }
            let httpRes = response as? HTTPURLResponse
            var lowerHeaders: [String: String] = [:]
            if let all = httpRes?.allHeaderFields {
                for (k, v) in all {
                    lowerHeaders[String(describing: k).lowercased()] = String(describing: v)
                }
            }
            let text = data.flatMap { String(data: $0, encoding: .utf8) } ?? ""
            call.resolve([
                "status": httpRes?.statusCode ?? 0,
                "body": text,
                "headers": lowerHeaders,
            ])
        }
        task.resume()
    }

    @objc func startLanHost(_ call: CAPPluginCall) {
        call.resolve(EchoLanConnectServer.shared.startHost())
    }

    @objc func stopLanHost(_ call: CAPPluginCall) {
        call.resolve(EchoLanConnectServer.shared.stopHost())
    }

    @objc func getLanHostInfo(_ call: CAPPluginCall) {
        call.resolve(EchoLanConnectServer.shared.getHostInfo())
    }

    @objc func setLanHostAccountSecret(_ call: CAPPluginCall) {
        let secret = call.getString("secret") ?? ""
        call.resolve(EchoLanConnectServer.shared.setAccountSecret(secret))
    }

    @objc func setLanHostDeviceName(_ call: CAPPluginCall) {
        let name = call.getString("name") ?? ""
        call.resolve(EchoLanConnectServer.shared.setDeviceName(name))
    }

    @objc func rotateLanHostPin(_ call: CAPPluginCall) {
        call.resolve(EchoLanConnectServer.shared.rotatePin())
    }

    @objc func disconnectLanHostClient(_ call: CAPPluginCall) {
        let targetId = call.getString("deviceId") ?? ""
        call.resolve(EchoLanConnectServer.shared.disconnectClient(deviceId: targetId))
    }

    @objc func updateLanHostSnapshot(_ call: CAPPluginCall) {
        let snap = call.getObject("snapshot") ?? [:]
        EchoLanConnectServer.shared.updatePlaybackSnapshot(snap)
        call.resolve(["ok": true])
    }

    @objc func syncLanHostLocalLibrary(_ call: CAPPluginCall) {
        let tracks = (call.getArray("tracks") as? [[String: Any]]) ?? []
        call.resolve(EchoLanConnectServer.shared.syncLocalLibrary(tracks))
    }
}

// MARK: - Streaming Download Delegate

private final class StreamingDownloadDelegate: NSObject, URLSessionDataDelegate {
    private let taskId: String
    private let destUrl: URL
    private let onProgress: (Int64, Int64, Double) -> Void
    private let onFinish: (Result<Int64, Error>) -> Void

    private var fileHandle: FileHandle?
    private var receivedBytes: Int64 = 0
    private var totalBytes: Int64 = 0
    private var startTime: TimeInterval = Date().timeIntervalSince1970
    private var lastEmitTime: TimeInterval = 0
    private var completed = false

    init(
        taskId: String,
        destUrl: URL,
        onProgress: @escaping (Int64, Int64, Double) -> Void,
        onFinish: @escaping (Result<Int64, Error>) -> Void
    ) {
        self.taskId = taskId
        self.destUrl = destUrl
        self.onProgress = onProgress
        self.onFinish = onFinish
    }

    func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive response: URLResponse, completionHandler: @escaping (URLSession.ResponseDisposition) -> Void) {
        if let http = response as? HTTPURLResponse, http.statusCode >= 400 {
            completionHandler(.cancel)
            finish(.failure(NSError(domain: "EchoDownload", code: http.statusCode, userInfo: [NSLocalizedDescriptionKey: "HTTP \(http.statusCode)"])))
            return
        }
        totalBytes = max(0, response.expectedContentLength)
        FileManager.default.createFile(atPath: destUrl.path, contents: nil)
        fileHandle = try? FileHandle(forWritingTo: destUrl)
        startTime = Date().timeIntervalSince1970
        completionHandler(.allow)
    }

    func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive data: Data) {
        fileHandle?.write(data)
        receivedBytes += Int64(data.count)
        let now = Date().timeIntervalSince1970
        if now - lastEmitTime >= 0.25 {
            lastEmitTime = now
            let elapsed = max(0.1, now - startTime)
            onProgress(receivedBytes, totalBytes, Double(receivedBytes) / elapsed)
        }
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        try? fileHandle?.close()
        fileHandle = nil
        if let err = error {
            finish(.failure(err))
        } else {
            finish(.success(receivedBytes))
        }
    }

    private func finish(_ result: Result<Int64, Error>) {
        guard !completed else { return }
        completed = true
        onFinish(result)
    }
}

// MARK: - Native AVFoundation QR Scanner ViewController

private final class EchoQrScannerViewController: UIViewController, AVCaptureMetadataOutputObjectsDelegate {
    var onComplete: ((String?) -> Void)?

    private let session = AVCaptureSession()
    private var previewLayer: AVCaptureVideoPreviewLayer?
    private var finished = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        guard let device = AVCaptureDevice.default(for: .video),
              let input = try? AVCaptureDeviceInput(device: device),
              session.canAddInput(input) else {
            dismissWith(nil)
            return
        }
        session.addInput(input)

        let output = AVCaptureMetadataOutput()
        if session.canAddOutput(output) {
            session.addOutput(output)
            output.setMetadataObjectsDelegate(self, queue: .main)
            output.metadataObjectTypes = [.qr]
        }

        let layer = AVCaptureVideoPreviewLayer(session: session)
        layer.frame = view.bounds
        layer.videoGravity = .resizeAspectFill
        view.layer.addSublayer(layer)
        previewLayer = layer

        let closeBtn = UIButton(type: .system)
        closeBtn.setTitle("取消", for: .normal)
        closeBtn.setTitleColor(.white, for: .normal)
        closeBtn.titleLabel?.font = .systemFont(ofSize: 16, weight: .semibold)
        closeBtn.backgroundColor = UIColor.black.withAlphaComponent(0.55)
        closeBtn.layer.cornerRadius = 18
        closeBtn.frame = CGRect(x: 20, y: 56, width: 72, height: 36)
        closeBtn.addTarget(self, action: #selector(onClose), for: .touchUpInside)
        view.addSubview(closeBtn)

        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            self?.session.startRunning()
        }
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        previewLayer?.frame = view.bounds
    }

    @objc private func onClose() {
        dismissWith(nil)
    }

    func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput metadataObjects: [AVMetadataObject], from connection: AVCaptureConnection) {
        if let obj = metadataObjects.first as? AVMetadataMachineReadableCodeObject,
           let val = obj.stringValue, !val.isEmpty {
            dismissWith(val)
        }
    }

    private func dismissWith(_ value: String?) {
        guard !finished else { return }
        finished = true
        if session.isRunning { session.stopRunning() }
        dismiss(animated: true) { [weak self] in
            self?.onComplete?(value)
        }
    }
}
