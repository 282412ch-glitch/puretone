import Foundation
import Capacitor

/// Zero-CORS native HTTP bridge for MELUNE iOS backed by Apple URLSession.
/// Preserves exact custom headers (`Referer`, `Cookie`, `User-Agent`), supports
/// `followRedirects: false` for hop-by-hop cookie harvesting (QQ/Qishui auth),
/// and allows cancelling in-flight requests by `requestId`.
@objc(EchoHttpPlugin)
public class EchoHttpPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "EchoHttpPlugin"
    public let jsName = "EchoHttp"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "request", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancel", returnType: CAPPluginReturnPromise),
    ]

    private let lock = NSLock()
    private var activeTasks: [String: URLSessionDataTask] = [:]

    private final class RedirectController: NSObject, URLSessionTaskDelegate {
        let followRedirects: Bool
        init(followRedirects: Bool) {
            self.followRedirects = followRedirects
        }
        func urlSession(
            _ session: URLSession,
            task: URLSessionTask,
            willPerformHTTPRedirection response: HTTPURLResponse,
            newRequest request: URLRequest,
            completionHandler: @escaping (URLRequest?) -> Void
        ) {
            completionHandler(followRedirects ? request : nil)
        }
    }

    private lazy var defaultSession: URLSession = {
        let cfg = URLSessionConfiguration.ephemeral
        cfg.httpShouldSetCookies = false
        cfg.httpCookieAcceptPolicy = .never
        cfg.httpCookieStorage = nil
        cfg.requestCachePolicy = .reloadIgnoringLocalCacheData
        cfg.urlCache = nil
        return URLSession(configuration: cfg, delegate: RedirectController(followRedirects: true), delegateQueue: nil)
    }()

    private lazy var noRedirectSession: URLSession = {
        let cfg = URLSessionConfiguration.ephemeral
        cfg.httpShouldSetCookies = false
        cfg.httpCookieAcceptPolicy = .never
        cfg.httpCookieStorage = nil
        cfg.requestCachePolicy = .reloadIgnoringLocalCacheData
        cfg.urlCache = nil
        return URLSession(configuration: cfg, delegate: RedirectController(followRedirects: false), delegateQueue: nil)
    }()

    @objc func request(_ call: CAPPluginCall) {
        guard let rawUrl = call.getString("url")?.trimmingCharacters(in: .whitespacesAndNewlines),
              let url = URL(string: rawUrl) else {
            call.reject("Invalid request URL")
            return
        }

        let requestId = call.getString("requestId") ?? UUID().uuidString
        let method = (call.getString("method") ?? "GET").uppercased()
        let headersObj = call.getObject("headers") ?? [:]
        let bodyStr = call.getString("body")
        let bodyEncoding = (call.getString("bodyEncoding") ?? "utf8").lowercased()
        let responseType = (call.getString("responseType") ?? "text").lowercased()
        let followRedirects = call.getBool("followRedirects") ?? true
        let readTimeoutMs = call.getInt("readTimeoutMs") ?? 15000
        let callTimeoutMs = call.getInt("callTimeoutMs") ?? max(readTimeoutMs + 3000, 18000)

        var req = URLRequest(url: url)
        req.httpMethod = method
        req.timeoutInterval = max(3.0, min(60.0, Double(callTimeoutMs) / 1000.0))

        for (k, v) in headersObj {
            if let strVal = v as? String {
                req.setValue(strVal, forHTTPHeaderField: k)
            } else if let numVal = v as? NSNumber {
                req.setValue(numVal.stringValue, forHTTPHeaderField: k)
            }
        }

        if let bodyStr = bodyStr, method != "GET" && method != "HEAD" {
            if bodyEncoding == "base64" {
                req.httpBody = Data(base64Encoded: bodyStr)
            } else {
                req.httpBody = bodyStr.data(using: .utf8)
            }
        }

        let session = followRedirects ? defaultSession : noRedirectSession
        let task = session.dataTask(with: req) { [weak self] data, response, error in
            self?.removeTask(requestId: requestId)

            if let err = error as NSError? {
                if err.code == NSURLErrorCancelled {
                    call.reject("Request cancelled")
                } else {
                    call.reject(err.localizedDescription)
                }
                return
            }

            let httpRes = response as? HTTPURLResponse
            let status = httpRes?.statusCode ?? 0
            let finalUrl = httpRes?.url?.absoluteString ?? rawUrl

            var lowerHeaders: [String: String] = [:]
            var headerFieldsStr: [String: String] = [:]
            if let allHeaders = httpRes?.allHeaderFields {
                for (k, v) in allHeaders {
                    let key = String(describing: k)
                    let val = String(describing: v)
                    lowerHeaders[key.lowercased()] = val
                    headerFieldsStr[key] = val
                }
            }

            var setCookies: [String] = []
            if let resUrl = httpRes?.url ?? URL(string: rawUrl) {
                let parsedCookies = HTTPCookie.cookies(withResponseHeaderFields: headerFieldsStr, for: resUrl)
                for c in parsedCookies {
                    setCookies.append("\(c.name)=\(c.value); Path=\(c.path)")
                }
            }
            if setCookies.isEmpty, let rawSetCookie = lowerHeaders["set-cookie"], !rawSetCookie.isEmpty {
                setCookies.append(rawSetCookie)
            }

            let payloadData = data ?? Data()
            let encodedBody: String
            let outEncoding: String
            if responseType == "base64" {
                encodedBody = payloadData.base64EncodedString()
                outEncoding = "base64"
            } else {
                encodedBody = String(data: payloadData, encoding: .utf8)
                    ?? String(data: payloadData, encoding: .isoLatin1)
                    ?? ""
                outEncoding = "utf8"
            }

            call.resolve([
                "status": status,
                "url": finalUrl,
                "headers": lowerHeaders,
                "setCookies": setCookies,
                "body": encodedBody,
                "bodyEncoding": outEncoding,
            ])
        }

        storeTask(task, requestId: requestId)
        task.resume()
    }

    @objc func cancel(_ call: CAPPluginCall) {
        if let requestId = call.getString("requestId") {
            let task = removeTask(requestId: requestId)
            task?.cancel()
        }
        call.resolve()
    }

    private func storeTask(_ task: URLSessionDataTask, requestId: String) {
        lock.lock()
        activeTasks[requestId] = task
        lock.unlock()
    }

    @discardableResult
    private func removeTask(requestId: String) -> URLSessionDataTask? {
        lock.lock()
        let removed = activeTasks.removeValue(forKey: requestId)
        lock.unlock()
        return removed
    }
}
