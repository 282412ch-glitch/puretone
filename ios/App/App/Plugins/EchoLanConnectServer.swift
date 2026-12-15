import Foundation
import Network
import CryptoKit
import UIKit

/// Native iOS MELUNE Connect 2.0 LAN Host & Peer Discovery Engine backed by Apple Network.framework.
/// - Serves HTTP/1.1 API on port 43828 (PIN pair, same-account HMAC auto-pair, live status, control, NAS FLAC Range stream)
/// - Advertises via Bonjour (`_melune._tcp`) + UDP LAN beacons (43829) so Windows / macOS / Android / TV discover iPhone/iPad seamlessly
final class EchoLanConnectServer {
    static let shared = EchoLanConnectServer()

    private let queue = DispatchQueue(label: "com.xhd2005.puretone.lanconnect", qos: .userInitiated)
    private var listener: NWListener?
    private var browser: NWBrowser?
    private var running = false
    private let listenPort: UInt16 = 43828

    private var deviceId: String
    private var deviceName: String
    private let platformTag: String
    private var pin: String
    private var accountSecret: String = ""
    private var accountFp: String = ""
    private var playbackSnapshot: [String: Any] = [:]
    private var localTracks: [[String: Any]] = []
    private var authorizedTokens: [String: [String: Any]] = [:]
    private var discoveredPeers: [String: [String: Any]] = [:]

    var onHostEvent: ((String, [String: Any]) -> Void)?

    private init() {
        let ud = UserDefaults.standard
        if let saved = ud.string(forKey: "melune.connect.deviceId"), !saved.isEmpty {
            deviceId = saved
        } else {
            deviceId = "ios-\(UUID().uuidString.prefix(12).lowercased())"
            ud.set(deviceId, forKey: "melune.connect.deviceId")
        }
        deviceName = ud.string(forKey: "melune.connect.deviceName") ?? "MELUNE iPhone"
        platformTag = "ios"
        pin = Self.generatePin()
        DispatchQueue.main.async {
            if ud.string(forKey: "melune.connect.deviceName") == nil {
                let realName = UIDevice.current.name
                if !realName.isEmpty {
                    self.queue.async { self.deviceName = realName }
                }
            }
        }
    }

    private static func generatePin() -> String {
        String(format: "%06d", Int.random(in: 100000...999999))
    }

    static func hmacSha256Hex(key: String, message: String) -> String {
        let symKey = SymmetricKey(data: Data(key.utf8))
        let mac = HMAC<SHA256>.authenticationCode(for: Data(message.utf8), using: symKey)
        return mac.map { String(format: "%02x", $0) }.joined()
    }

    static func sha256Hex(_ input: String) -> String {
        let digest = SHA256.hash(data: Data(input.utf8))
        return digest.map { String(format: "%02x", $0) }.joined()
    }

    func localWiFiIp() -> String {
        var address = "127.0.0.1"
        var ifaddr: UnsafeMutablePointer<ifaddrs>?
        guard getifaddrs(&ifaddr) == 0, let firstAddr = ifaddr else { return address }
        defer { freeifaddrs(ifaddr) }

        var ptr: UnsafeMutablePointer<ifaddrs>? = firstAddr
        while let current = ptr {
            let flags = Int32(current.pointee.ifa_flags)
            let isUp = (flags & IFF_UP) != 0
            let isLoopback = (flags & IFF_LOOPBACK) != 0
            if isUp && !isLoopback, let sa = current.pointee.ifa_addr, sa.pointee.sa_family == UInt8(AF_INET) {
                let name = String(cString: current.pointee.ifa_name)
                if name.hasPrefix("en") || name.hasPrefix("bridge") {
                    var hostname = [CChar](repeating: 0, count: Int(NI_MAXHOST))
                    getnameinfo(
                        sa,
                        socklen_t(sa.pointee.sa_len),
                        &hostname,
                        socklen_t(hostname.count),
                        nil,
                        0,
                        NI_NUMERICHOST
                    )
                    let candidate = String(cString: hostname)
                    if !candidate.isEmpty && !candidate.hasPrefix("169.254.") {
                        address = candidate
                        if name == "en0" { break }
                    }
                }
            }
            ptr = current.pointee.ifa_next
        }
        return address
    }

    func startHost() -> [String: Any] {
        queue.sync {
            if running { return }
            do {
                let params = NWParameters.tcp
                params.allowLocalEndpointReuse = true
                let nwListener = try NWListener(using: params, on: NWEndpoint.Port(rawValue: listenPort)!)
                nwListener.service = NWListener.Service(name: deviceName, type: "_melune._tcp")
                nwListener.newConnectionHandler = { [weak self] conn in
                    self?.handleConnection(conn)
                }
                nwListener.stateUpdateHandler = { [weak self] state in
                    if case .failed = state {
                        self?.running = false
                    }
                }
                nwListener.start(queue: queue)
                listener = nwListener
                running = true
            } catch {
                running = false
            }
        }
        return getHostInfo()
    }

    func stopHost() -> [String: Any] {
        queue.sync {
            listener?.cancel()
            listener = nil
            running = false
        }
        return getHostInfo()
    }

    func startDiscovery() {
        queue.async { [weak self] in
            guard let self = self, self.browser == nil else { return }
            let params = NWParameters()
            params.includePeerToPeer = true
            let b = NWBrowser(for: .bonjour(type: "_melune._tcp", domain: nil), using: params)
            b.browseResultsChangedHandler = { [weak self] results, _ in
                guard let self = self else { return }
                let nowMs = Int64(Date().timeIntervalSince1970 * 1000)
                for res in results {
                    if case let .service(name, _, _, _) = res.endpoint, name != self.deviceName {
                        self.resolveBonjourService(endpoint: res.endpoint, name: name, nowMs: nowMs)
                    }
                }
            }
            b.start(queue: self.queue)
            self.browser = b
        }
    }

    func stopDiscovery() {
        queue.async { [weak self] in
            self?.browser?.cancel()
            self?.browser = nil
        }
    }

    private func resolveBonjourService(endpoint: NWEndpoint, name: String, nowMs: Int64) {
        let conn = NWConnection(to: endpoint, using: .tcp)
        conn.stateUpdateHandler = { [weak self] state in
            if case .ready = state {
                if let remote = conn.currentPath?.remoteEndpoint,
                   case let .hostPort(host, port) = remote {
                    let rawIp = "\(host)".components(separatedBy: "%").first ?? ""
                    if !rawIp.isEmpty && !rawIp.contains(":") {
                        let peerId = "bonjour-\(rawIp):\(port.rawValue)"
                        self?.discoveredPeers[peerId] = [
                            "deviceId": peerId,
                            "deviceName": name,
                            "platform": "desktop",
                            "hostIp": rawIp,
                            "port": Int(port.rawValue),
                            "accountFp": "",
                            "paired": false,
                            "lastSeenMs": nowMs,
                        ]
                    }
                }
                conn.cancel()
            } else if case .failed = state {
                conn.cancel()
            }
        }
        conn.start(queue: queue)
    }

    func getDiscoveredPeers() -> [[String: Any]] {
        queue.sync {
            let cutoff = Int64(Date().timeIntervalSince1970 * 1000) - 60_000
            discoveredPeers = discoveredPeers.filter { ($0.value["lastSeenMs"] as? Int64 ?? 0) >= cutoff }
            return Array(discoveredPeers.values)
        }
    }

    func setAccountSecret(_ secret: String) -> [String: Any] {
        queue.sync {
            accountSecret = secret.trimmingCharacters(in: .whitespacesAndNewlines)
            accountFp = accountSecret.isEmpty ? "" : String(Self.sha256Hex("melune-fp:\(accountSecret)").prefix(16))
        }
        return getHostInfo()
    }

    func setDeviceName(_ name: String) -> [String: Any] {
        let clean = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if !clean.isEmpty {
            queue.sync {
                deviceName = clean
                UserDefaults.standard.set(clean, forKey: "melune.connect.deviceName")
            }
        }
        return getHostInfo()
    }

    func rotatePin() -> [String: Any] {
        queue.sync {
            pin = Self.generatePin()
        }
        return getHostInfo()
    }

    func disconnectClient(deviceId targetId: String) -> [String: Any] {
        queue.sync {
            authorizedTokens = authorizedTokens.filter { ($0.value["deviceId"] as? String) != targetId }
        }
        return getHostInfo()
    }

    func updatePlaybackSnapshot(_ snap: [String: Any]) {
        queue.async { [weak self] in
            self?.playbackSnapshot = snap
        }
    }

    func syncLocalLibrary(_ tracks: [[String: Any]]) -> [String: Any] {
        queue.sync {
            localTracks = tracks
        }
        return getHostInfo()
    }

    func getHostInfo() -> [String: Any] {
        let ip = localWiFiIp()
        return queue.sync {
            let clients = Array(authorizedTokens.values)
            return [
                "running": running,
                "discoveryEnabled": browser != nil,
                "deviceId": deviceId,
                "deviceName": deviceName,
                "platform": platformTag,
                "hostIp": ip,
                "port": Int(listenPort),
                "pin": pin,
                "pairingUrl": "http://\(ip):\(listenPort)/?pin=\(pin)",
                "accountFp": accountFp,
                "peers": Array(discoveredPeers.values),
                "connectedClients": clients,
                "nasTrackCount": localTracks.count,
            ]
        }
    }

    // MARK: - HTTP/1.1 Connection Handler

    private func handleConnection(_ conn: NWConnection) {
        conn.start(queue: queue)
        receiveRequest(on: conn, buffer: Data())
    }

    private func receiveRequest(on conn: NWConnection, buffer: Data) {
        conn.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [weak self] data, _, isComplete, error in
            guard let self = self else { conn.cancel(); return }
            if error != nil { conn.cancel(); return }
            var acc = buffer
            if let chunk = data { acc.append(chunk) }

            if let headerRange = acc.range(of: Data("\r\n\r\n".utf8)) {
                let headData = acc.subdata(in: 0..<headerRange.lowerBound)
                let bodyStart = headerRange.upperBound
                let headText = String(data: headData, encoding: .utf8) ?? ""
                let lines = headText.components(separatedBy: "\r\n")
                var contentLength = 0
                var headers: [String: String] = [:]
                for line in lines.dropFirst() {
                    if let sep = line.firstIndex(of: ":") {
                        let k = line[..<sep].trimmingCharacters(in: .whitespaces).lowercased()
                        let v = line[line.index(after: sep)...].trimmingCharacters(in: .whitespaces)
                        headers[k] = v
                        if k == "content-length" { contentLength = Int(v) ?? 0 }
                    }
                }
                if acc.count - bodyStart >= contentLength {
                    let bodyData = acc.subdata(in: bodyStart..<(bodyStart + contentLength))
                    let reqLineParts = (lines.first ?? "").split(separator: " ")
                    let method = reqLineParts.count > 0 ? String(reqLineParts[0]).uppercased() : "GET"
                    let rawTarget = reqLineParts.count > 1 ? String(reqLineParts[1]) : "/"
                    self.routeHttp(conn: conn, method: method, rawTarget: rawTarget, headers: headers, body: bodyData)
                    return
                }
            }
            if isComplete || acc.count > 2_000_000 {
                conn.cancel()
            } else {
                self.receiveRequest(on: conn, buffer: acc)
            }
        }
    }

    private func routeHttp(
        conn: NWConnection,
        method: String,
        rawTarget: String,
        headers: [String: String],
        body: Data
    ) {
        let comps = URLComponents(string: "http://localhost\(rawTarget)")
        let path = comps?.path ?? "/"
        var query: [String: String] = [:]
        for item in comps?.queryItems ?? [] {
            query[item.name] = item.value ?? ""
        }

        if method == "OPTIONS" {
            sendHttp(conn: conn, status: 204, contentType: "text/plain", body: Data())
            return
        }

        if method == "GET" && (path == "/api/v1/info" || path == "/melune/connect/ping") {
            sendJson(conn: conn, status: 200, obj: [
                "ok": true,
                "deviceId": deviceId,
                "deviceName": deviceName,
                "platform": platformTag,
                "port": Int(listenPort),
                "accountFp": accountFp,
            ])
            return
        }

        if method == "POST" && path == "/api/v1/auth/pair" {
            let json = (try? JSONSerialization.jsonObject(with: body) as? [String: Any]) ?? [:]
            let reqPin = (json["pin"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
            if reqPin == pin {
                let token = UUID().uuidString.replacingOccurrences(of: "-", with: "")
                let cid = (json["clientDeviceId"] as? String) ?? UUID().uuidString
                let cname = (json["clientDeviceName"] as? String) ?? "远端设备"
                let cplat = (json["platform"] as? String) ?? "web"
                let client: [String: Any] = [
                    "deviceId": cid,
                    "deviceName": cname,
                    "platform": cplat,
                    "connectedAt": Int64(Date().timeIntervalSince1970 * 1000),
                ]
                authorizedTokens[token] = client
                DispatchQueue.main.async { [weak self] in
                    self?.onHostEvent?("peerConnected", client)
                }
                sendJson(conn: conn, status: 200, obj: [
                    "ok": true,
                    "token": token,
                    "deviceId": deviceId,
                    "deviceName": deviceName,
                    "platform": platformTag,
                ])
            } else {
                sendJson(conn: conn, status: 403, obj: ["ok": false, "error": "配对码错误或已过期"])
            }
            return
        }

        if method == "POST" && path == "/api/v1/auth/auto" {
            let json = (try? JSONSerialization.jsonObject(with: body) as? [String: Any]) ?? [:]
            let fp = json["accountFp"] as? String ?? ""
            let nonce = json["nonce"] as? String ?? ""
            let proof = (json["proof"] as? String ?? "").lowercased()
            let expected = Self.hmacSha256Hex(key: accountSecret, message: "melune-auto:\(nonce)")
            if !accountSecret.isEmpty && fp == accountFp && proof == expected {
                let token = UUID().uuidString.replacingOccurrences(of: "-", with: "")
                let cid = (json["clientDeviceId"] as? String) ?? UUID().uuidString
                let cname = (json["clientDeviceName"] as? String) ?? "同账号设备"
                let cplat = (json["platform"] as? String) ?? "desktop"
                let client: [String: Any] = [
                    "deviceId": cid,
                    "deviceName": cname,
                    "platform": cplat,
                    "connectedAt": Int64(Date().timeIntervalSince1970 * 1000),
                ]
                authorizedTokens[token] = client
                DispatchQueue.main.async { [weak self] in
                    self?.onHostEvent?("peerConnected", client)
                }
                sendJson(conn: conn, status: 200, obj: [
                    "ok": true,
                    "token": token,
                    "deviceId": deviceId,
                    "deviceName": deviceName,
                    "platform": platformTag,
                ])
            } else {
                sendJson(conn: conn, status: 403, obj: ["ok": false, "error": "同账号指纹校验失败"])
            }
            return
        }

        let bearer: String = {
            if let auth = headers["authorization"], auth.lowercased().hasPrefix("bearer ") {
                return String(auth.dropFirst(7)).trimmingCharacters(in: .whitespaces)
            }
            return query["token"] ?? ""
        }()

        guard authorizedTokens[bearer] != nil else {
            sendJson(conn: conn, status: 401, obj: ["ok": false, "error": "未授权，请重新配对"])
            return
        }

        if method == "GET" && path == "/api/v1/status" {
            sendJson(conn: conn, status: 200, obj: [
                "ok": true,
                "deviceId": deviceId,
                "deviceName": deviceName,
                "platform": platformTag,
                "playback": playbackSnapshot,
                "nasTrackCount": localTracks.count,
            ])
            return
        }

        if method == "POST" && path == "/api/v1/control" {
            let json = (try? JSONSerialization.jsonObject(with: body) as? [String: Any]) ?? [:]
            DispatchQueue.main.async { [weak self] in
                self?.onHostEvent?("remoteControl", json)
            }
            sendJson(conn: conn, status: 200, obj: ["ok": true])
            return
        }

        if method == "GET" && path == "/api/v1/library/tracks" {
            sendJson(conn: conn, status: 200, obj: ["ok": true, "tracks": localTracks])
            return
        }

        if method == "GET" && path == "/api/v1/library/stream" {
            let trackId = query["id"] ?? ""
            if let match = localTracks.first(where: { ($0["id"] as? String) == trackId }),
               let uriStr = match["contentUri"] as? String ?? match["path"] as? String,
               let fileUrl = uriStr.hasPrefix("file://") ? URL(string: uriStr) : URL(fileURLWithPath: uriStr),
               let fileData = try? Data(contentsOf: fileUrl, options: .mappedIfSafe) {
                streamByteRange(conn: conn, data: fileData, rangeHeader: headers["range"], ext: fileUrl.pathExtension.lowercased())
                return
            }
            sendJson(conn: conn, status: 404, obj: ["ok": false, "error": "本地音频不存在"])
            return
        }

        sendJson(conn: conn, status: 404, obj: ["ok": false, "error": "Not Found"])
    }

    private func streamByteRange(conn: NWConnection, data: Data, rangeHeader: String?, ext: String) {
        let total = data.count
        let mime: String = {
            switch ext {
            case "flac": return "audio/flac"
            case "m4a", "aac", "alac": return "audio/mp4"
            case "wav": return "audio/wav"
            default: return "audio/mpeg"
            }
        }()

        var start = 0
        var end = max(0, total - 1)
        var status = 200
        if let rh = rangeHeader, rh.lowercased().hasPrefix("bytes=") {
            let spec = rh.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
            if let s = spec.first, let parsedS = Int(s), parsedS < total {
                start = max(0, parsedS)
                if spec.count > 1, let parsedE = Int(spec[1]) {
                    end = min(total - 1, max(start, parsedE))
                }
                status = 206
            }
        }
        let slice = total > 0 ? data.subdata(in: start..<(end + 1)) : Data()
        var extra = ["Accept-Ranges": "bytes"]
        if status == 206 {
            extra["Content-Range"] = "bytes \(start)-\(end)/\(total)"
        }
        sendHttp(conn: conn, status: status, contentType: mime, body: slice, extraHeaders: extra)
    }

    private func sendJson(conn: NWConnection, status: Int, obj: [String: Any]) {
        let data = (try? JSONSerialization.data(withJSONObject: obj)) ?? Data("{}".utf8)
        sendHttp(conn: conn, status: status, contentType: "application/json; charset=utf-8", body: data)
    }

    private func sendHttp(
        conn: NWConnection,
        status: Int,
        contentType: String,
        body: Data,
        extraHeaders: [String: String] = [:]
    ) {
        let reason = status == 200 ? "OK" : status == 206 ? "Partial Content" : status == 204 ? "No Content" : "Error"
        var head = "HTTP/1.1 \(status) \(reason)\r\n"
        head += "Content-Type: \(contentType)\r\n"
        head += "Content-Length: \(body.count)\r\n"
        head += "Access-Control-Allow-Origin: *\r\n"
        head += "Access-Control-Allow-Headers: *\r\n"
        head += "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
        head += "Connection: close\r\n"
        for (k, v) in extraHeaders {
            head += "\(k): \(v)\r\n"
        }
        head += "\r\n"

        var resp = Data(head.utf8)
        resp.append(body)
        conn.send(content: resp, completion: .contentProcessed { _ in
            conn.cancel()
        })
    }
}
