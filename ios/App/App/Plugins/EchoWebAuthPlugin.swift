import Foundation
import UIKit
import WebKit
import Capacitor

/// Official allowlisted in-app WKWebView login bridge for MELUNE iOS.
/// Enables seamless official web authentication (NetEase / QQ / Qishui) with
/// automatic `WKHTTPCookieStore` HttpOnly session harvesting and zero third-party risk.
@objc(EchoWebAuthPlugin)
public class EchoWebAuthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "EchoWebAuthPlugin"
    public let jsName = "EchoWebAuth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "openWebLogin", returnType: CAPPluginReturnPromise),
    ]

    private static let allowedHostSuffixes: [String] = [
        "qishui.com",
        "douyin.com",
        "iesdouyin.com",
        "bytedance.com",
        "snssdk.com",
        "byteimg.com",
        "163.com",
        "qq.com",
        "gtimg.cn",
    ]

    private static func isAllowedAuthUrl(_ raw: String) -> URL? {
        guard let url = URL(string: raw.trimmingCharacters(in: .whitespacesAndNewlines)),
              url.scheme?.lowercased() == "https",
              let host = url.host?.lowercased() else {
            return nil
        }
        let ok = allowedHostSuffixes.contains { suffix in
            host == suffix || host.hasSuffix(".\(suffix)")
        }
        return ok ? url : nil
    }

    @objc func openWebLogin(_ call: CAPPluginCall) {
        guard let rawUrl = call.getString("url"),
              let startUrl = Self.isAllowedAuthUrl(rawUrl) else {
            call.resolve([
                "ok": false,
                "cancelled": false,
                "cookie": "",
                "cookies": [:],
                "error": "目标登录地址不在官方音源白名单域名内，已拦截",
            ])
            return
        }

        let title = call.getString("title") ?? "官方网页安全登录"
        let customUA = call.getString("userAgent")
        let clearCookies = call.getBool("clearExistingCookies") ?? true
        let timeoutMs = call.getInt("timeoutMs") ?? 300_000
        let rawGroups = call.getArray("requiredCookieGroups") as? [[String]] ?? []
        let cookieUrls = (call.getArray("cookieUrls") as? [String] ?? [])
            .compactMap { Self.isAllowedAuthUrl($0)?.host?.lowercased() }

        DispatchQueue.main.async { [weak self] in
            guard let self = self, let presenter = self.bridge?.viewController else {
                call.resolve([
                    "ok": false,
                    "cancelled": false,
                    "cookie": "",
                    "cookies": [:],
                    "error": "无法打开登录窗口",
                ])
                return
            }

            let vc = EchoWebAuthSheetViewController(
                startUrl: startUrl,
                sheetTitle: title,
                userAgent: customUA,
                clearExistingCookies: clearCookies,
                requiredGroups: rawGroups,
                allowedCookieHosts: cookieUrls,
                timeoutSec: max(30.0, Double(timeoutMs) / 1000.0)
            ) { result in
                call.resolve(result)
            }
            let nav = UINavigationController(rootViewController: vc)
            nav.modalPresentationStyle = .pageSheet
            presenter.present(nav, animated: true)
        }
    }
}

private final class EchoWebAuthSheetViewController: UIViewController, WKNavigationDelegate {
    private let startUrl: URL
    private let sheetTitle: String
    private let customUA: String?
    private let clearExistingCookies: Bool
    private let requiredGroups: [[String]]
    private let allowedCookieHosts: [String]
    private let timeoutSec: TimeInterval
    private let completion: ([String: Any]) -> Void

    private var webView: WKWebView!
    private var pollTimer: Timer?
    private var timeoutWorkItem: DispatchWorkItem?
    private var settled = false
    private var didStartSettle = false

    init(
        startUrl: URL,
        sheetTitle: String,
        userAgent: String?,
        clearExistingCookies: Bool,
        requiredGroups: [[String]],
        allowedCookieHosts: [String],
        timeoutSec: TimeInterval,
        completion: @escaping ([String: Any]) -> Void
    ) {
        self.startUrl = startUrl
        self.sheetTitle = sheetTitle
        self.customUA = userAgent
        self.clearExistingCookies = clearExistingCookies
        self.requiredGroups = requiredGroups
        self.allowedCookieHosts = allowedCookieHosts
        self.timeoutSec = timeoutSec
        self.completion = completion
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) not supported")
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        title = sheetTitle

        navigationItem.leftBarButtonItem = UIBarButtonItem(
            title: "取消",
            style: .plain,
            target: self,
            action: #selector(handleCancel)
        )
        navigationItem.rightBarButtonItem = UIBarButtonItem(
            barButtonSystemItem: .refresh,
            target: self,
            action: #selector(handleReload)
        )

        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        if let ua = customUA, !ua.isEmpty {
            webView.customUserAgent = ua
        }
        view.addSubview(webView)

        let beginLoad = { [weak self] in
            guard let self = self else { return }
            self.webView.load(URLRequest(url: self.startUrl))
            self.startPolling()
        }

        if clearExistingCookies {
            let types: Set<String> = [WKWebsiteDataTypeCookies, WKWebsiteDataTypeSessionStorage]
            WKWebsiteDataStore.default().removeData(ofTypes: types, modifiedSince: .distantPast) {
                beginLoad()
            }
        } else {
            beginLoad()
        }

        let work = DispatchWorkItem { [weak self] in
            self?.finish(ok: false, cancelled: false, cookies: [:], error: "网页登录超时，请重试")
        }
        timeoutWorkItem = work
        DispatchQueue.main.asyncAfter(deadline: .now() + timeoutSec, execute: work)
    }

    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        if !settled && isBeingDismissed {
            finish(ok: false, cancelled: true, cookies: [:], error: nil)
        }
    }

    @objc private func handleCancel() {
        finish(ok: false, cancelled: true, cookies: [:], error: nil)
    }

    @objc private func handleReload() {
        webView.reload()
    }

    private func startPolling() {
        pollTimer?.invalidate()
        pollTimer = Timer.scheduledTimer(withTimeInterval: 0.7, repeats: true) { [weak self] _ in
            self?.checkCookies()
        }
    }

    private func isInvalidValue(_ v: String) -> Bool {
        let t = v.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        return t.isEmpty || t == "null" || t == "undefined" || t == "deleted" || t == "none"
    }

    private func matchesHost(_ cookieDomain: String) -> Bool {
        let cleanDomain = cookieDomain.trimmingCharacters(in: CharacterSet(charactersIn: ".")).lowercased()
        let checkHosts = allowedCookieHosts.isEmpty
            ? [startUrl.host?.lowercased() ?? ""]
            : allowedCookieHosts
        return checkHosts.contains { h in
            guard !h.isEmpty else { return false }
            return h == cleanDomain || h.hasSuffix(".\(cleanDomain)") || cleanDomain.hasSuffix(".\(h)")
        }
    }

    private func checkCookies() {
        guard !settled else { return }
        WKWebsiteDataStore.default().httpCookieStore.getAllCookies { [weak self] allCookies in
            guard let self = self, !self.settled else { return }
            var merged: [String: String] = [:]
            for c in allCookies {
                if self.matchesHost(c.domain) && !self.isInvalidValue(c.value) {
                    merged[c.name] = c.value
                }
            }
            guard !merged.isEmpty else { return }
            let matched = self.requiredGroups.isEmpty || self.requiredGroups.contains { group in
                !group.isEmpty && group.allSatisfy { reqName in
                    merged.keys.contains { $0.caseInsensitiveCompare(reqName) == .orderedSame }
                }
            }
            if matched && !self.didStartSettle {
                self.didStartSettle = true
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.65) { [weak self] in
                    self?.finalizeHarvest()
                }
            }
        }
    }

    private func finalizeHarvest() {
        WKWebsiteDataStore.default().httpCookieStore.getAllCookies { [weak self] allCookies in
            guard let self = self, !self.settled else { return }
            var merged: [String: String] = [:]
            for c in allCookies {
                if self.matchesHost(c.domain) && !self.isInvalidValue(c.value) {
                    merged[c.name] = c.value
                }
            }
            self.finish(ok: !merged.isEmpty, cancelled: false, cookies: merged, error: merged.isEmpty ? "未采集到会话 Cookie" : nil)
        }
    }

    private func finish(ok: Bool, cancelled: Bool, cookies: [String: String], error: String?) {
        guard !settled else { return }
        settled = true
        pollTimer?.invalidate()
        pollTimer = nil
        timeoutWorkItem?.cancel()
        timeoutWorkItem = nil

        let cookieHeader = cookies
            .sorted { $0.key < $1.key }
            .map { "\($0.key)=\($0.value)" }
            .joined(separator: "; ")

        var payload: [String: Any] = [
            "ok": ok,
            "cancelled": cancelled,
            "cookie": cookieHeader,
            "cookies": cookies,
        ]
        if let finalUrl = webView?.url?.absoluteString {
            payload["finalUrl"] = finalUrl
        }
        if let err = error {
            payload["error"] = err
        }

        let done = {
            self.completion(payload)
        }
        if presentingViewController != nil {
            dismiss(animated: true, completion: done)
        } else {
            done()
        }
    }
}
