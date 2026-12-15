import Foundation
import CryptoKit
import AVFoundation

/// LRU Disk Audio Cache Manager for MELUNE iOS.
/// Caches decoded/streamed audio tracks under `Library/Caches/melune_audio_cache/` so:
/// - Replays & pre-buffered upcoming tracks open in 0ms directly into Dual-Deck `AVAudioEngine`
/// - Short VIP preview/trial clips (<32s when full track >90s) are never poisoned into cache
/// - Custom HTTP headers (`Referer`, `User-Agent`, `Cookie`) are forwarded faithfully
final class EchoAudioCacheProxy {
    static let shared = EchoAudioCacheProxy()

    private let queue = DispatchQueue(label: "com.xhd2005.puretone.audiocache", qos: .utility)
    private let cacheDir: URL
    private let indexUrl: URL
    private let maxMbKey = "melune.ios.audioCacheMaxMb"

    private struct CacheEntry: Codable {
        var key: String
        var fileName: String
        var sizeBytes: Int64
        var lastAccessMs: Int64
    }

    private var entries: [String: CacheEntry] = [:]
    private var maxMb: Int = 512

    private lazy var downloadSession: URLSession = {
        let cfg = URLSessionConfiguration.ephemeral
        cfg.timeoutIntervalForRequest = 25
        cfg.timeoutIntervalForResource = 180
        cfg.httpMaximumConnectionsPerHost = 6
        return URLSession(configuration: cfg)
    }()

    private init() {
        let fm = FileManager.default
        let caches = fm.urls(for: .cachesDirectory, in: .userDomainMask).first!
        cacheDir = caches.appendingPathComponent("melune_audio_cache", isDirectory: true)
        indexUrl = cacheDir.appendingPathComponent("index.json")
        try? fm.createDirectory(at: cacheDir, withIntermediateDirectories: true)

        let savedMb = UserDefaults.standard.integer(forKey: maxMbKey)
        if savedMb >= 64 && savedMb <= 8192 {
            maxMb = savedMb
        }
        loadIndex()
    }

    private func loadIndex() {
        queue.sync {
            guard let data = try? Data(contentsOf: indexUrl),
                  let list = try? JSONDecoder().decode([CacheEntry].self, from: data) else {
                rebuildIndexFromDiskLocked()
                return
            }
            var map: [String: CacheEntry] = [:]
            for item in list {
                let path = cacheDir.appendingPathComponent(item.fileName).path
                if FileManager.default.fileExists(atPath: path) {
                    map[item.key] = item
                }
            }
            entries = map
        }
    }

    private func rebuildIndexFromDiskLocked() {
        entries.removeAll()
        guard let urls = try? FileManager.default.contentsOfDirectory(at: cacheDir, includingPropertiesForKeys: [.fileSizeKey, .contentModificationDateKey]) else { return }
        for u in urls where u.lastPathComponent != "index.json" {
            let vals = try? u.resourceValues(forKeys: [.fileSizeKey, .contentModificationDateKey])
            let size = Int64(vals?.fileSize ?? 0)
            let mtime = Int64((vals?.contentModificationDate ?? Date()).timeIntervalSince1970 * 1000)
            let key = u.deletingPathExtension().lastPathComponent
            entries[key] = CacheEntry(key: key, fileName: u.lastPathComponent, sizeBytes: size, lastAccessMs: mtime)
        }
        saveIndexLocked()
    }

    private func saveIndexLocked() {
        let list = Array(entries.values)
        if let data = try? JSONEncoder().encode(list) {
            try? data.write(to: indexUrl, options: .atomic)
        }
    }

    private func normalizeKey(_ raw: String) -> String {
        let digest = SHA256.hash(data: Data(raw.utf8))
        return digest.map { String(format: "%02x", $0) }.joined().prefix(32).lowercased()
    }

    func getStats() -> [String: Any] {
        return queue.sync {
            let used = entries.values.reduce(Int64(0)) { $0 + $1.sizeBytes }
            let maxBytes = Int64(maxMb) * 1024 * 1024
            return [
                "usedBytes": used,
                "maxBytes": maxBytes,
                "maxMb": maxMb,
            ]
        }
    }

    func setMaxMb(_ mb: Int) -> [String: Any] {
        let clamped = max(64, min(8192, mb))
        queue.sync {
            maxMb = clamped
            UserDefaults.standard.set(clamped, forKey: maxMbKey)
            evictIfNeededLocked()
            saveIndexLocked()
        }
        return getStats()
    }

    func isCached(cacheKey: String) -> Bool {
        return cachedFileUrl(cacheKey: cacheKey) != nil
    }

    func cachedFileUrl(cacheKey: String) -> URL? {
        guard !cacheKey.isEmpty else { return nil }
        let norm = normalizeKey(cacheKey)
        return queue.sync {
            guard var entry = entries[norm] else { return nil }
            let url = cacheDir.appendingPathComponent(entry.fileName)
            guard FileManager.default.fileExists(atPath: url.path) else {
                entries.removeValue(forKey: norm)
                saveIndexLocked()
                return nil
            }
            entry.lastAccessMs = Int64(Date().timeIntervalSince1970 * 1000)
            entries[norm] = entry
            saveIndexLocked()
            return url
        }
    }

    func remove(cacheKey: String) -> Bool {
        guard !cacheKey.isEmpty else { return false }
        let norm = normalizeKey(cacheKey)
        return queue.sync {
            guard let entry = entries.removeValue(forKey: norm) else { return false }
            let url = cacheDir.appendingPathComponent(entry.fileName)
            try? FileManager.default.removeItem(at: url)
            saveIndexLocked()
            return true
        }
    }

    func clearAll() -> Bool {
        queue.sync {
            for entry in entries.values {
                try? FileManager.default.removeItem(at: cacheDir.appendingPathComponent(entry.fileName))
            }
            entries.removeAll()
            saveIndexLocked()
        }
        return true
    }

    private func inferExtension(url: URL, mimeType: String?) -> String {
        let pathExt = url.pathExtension.lowercased()
        if ["flac", "mp3", "m4a", "aac", "wav", "ogg", "opus", "alac", "aiff"].contains(pathExt) {
            return pathExt
        }
        let mime = (mimeType ?? "").lowercased()
        if mime.contains("flac") { return "flac" }
        if mime.contains("mp4") || mime.contains("aac") || mime.contains("m4a") { return "m4a" }
        if mime.contains("wav") { return "wav" }
        if mime.contains("ogg") { return "ogg" }
        return "mp3"
    }

    @discardableResult
    func fetchOrCache(
        url: URL,
        headers: [String: String],
        cacheKey: String?,
        expectedDurationMs: Int,
        completion: @escaping (Result<URL, Error>) -> Void
    ) -> URLSessionDownloadTask? {
        if url.isFileURL {
            completion(.success(url))
            return nil
        }

        if let key = cacheKey, !key.isEmpty, let hit = cachedFileUrl(cacheKey: key) {
            completion(.success(hit))
            return nil
        }

        var req = URLRequest(url: url)
        req.timeoutInterval = 30
        for (k, v) in headers {
            req.setValue(v, forHTTPHeaderField: k)
        }
        if req.value(forHTTPHeaderField: "User-Agent") == nil {
            req.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15", forHTTPHeaderField: "User-Agent")
        }

        let task = downloadSession.downloadTask(with: req) { [weak self] tempUrl, response, error in
            guard let self = self else { return }
            if let err = error {
                completion(.failure(err))
                return
            }
            if let http = response as? HTTPURLResponse, http.statusCode >= 400 {
                completion(.failure(NSError(domain: "EchoAudioCache", code: http.statusCode, userInfo: [NSLocalizedDescriptionKey: "HTTP \(http.statusCode)"])))
                return
            }
            guard let tempUrl = tempUrl else {
                completion(.failure(NSError(domain: "EchoAudioCache", code: -1, userInfo: [NSLocalizedDescriptionKey: "音频下载为空"])))
                return
            }

            let ext = self.inferExtension(url: url, mimeType: response?.mimeType)
            let attrs = (try? FileManager.default.attributesOfItem(atPath: tempUrl.path)) ?? [:]
            let sizeBytes = (attrs[.size] as? NSNumber)?.int64Value ?? 0
            if sizeBytes < 4096 {
                completion(.failure(NSError(domain: "EchoAudioCache", code: -2, userInfo: [NSLocalizedDescriptionKey: "音频数据不完整"])))
                return
            }

            let normKey = (cacheKey != nil && !cacheKey!.isEmpty) ? self.normalizeKey(cacheKey!) : "tmp_\(UUID().uuidString.prefix(12))"
            let fileName = "\(normKey).\(ext)"
            let destUrl = self.cacheDir.appendingPathComponent(fileName)

            do {
                try? FileManager.default.removeItem(at: destUrl)
                try FileManager.default.moveItem(at: tempUrl, to: destUrl)
            } catch {
                completion(.failure(error))
                return
            }

            // Verify trial-clip guard: don't persist suspicious 30s/60s trial previews into permanent LRU index
            let isPermanentCandidate: Bool = {
                guard let key = cacheKey, !key.isEmpty else { return false }
                if expectedDurationMs > 90_000 {
                    let asset = AVURLAsset(url: destUrl)
                    let sec = CMTimeGetSeconds(asset.duration)
                    if sec.isFinite && sec > 0 && sec < 34.0 {
                        return false
                    }
                }
                return true
            }()

            if isPermanentCandidate, let key = cacheKey, !key.isEmpty {
                let norm = self.normalizeKey(key)
                self.queue.async {
                    self.entries[norm] = CacheEntry(
                        key: norm,
                        fileName: fileName,
                        sizeBytes: sizeBytes,
                        lastAccessMs: Int64(Date().timeIntervalSince1970 * 1000)
                    )
                    self.evictIfNeededLocked()
                    self.saveIndexLocked()
                }
            }

            completion(.success(destUrl))
        }
        task.resume()
        return task
    }

    private func evictIfNeededLocked() {
        let maxBytes = Int64(maxMb) * 1024 * 1024
        var total = entries.values.reduce(Int64(0)) { $0 + $1.sizeBytes }
        guard total > maxBytes else { return }
        let sorted = entries.values.sorted { $0.lastAccessMs < $1.lastAccessMs }
        for item in sorted {
            if total <= Int64(Double(maxBytes) * 0.88) { break }
            entries.removeValue(forKey: item.key)
            try? FileManager.default.removeItem(at: cacheDir.appendingPathComponent(item.fileName))
            total -= item.sizeBytes
        }
    }
}
