import UIKit
import WebKit
import AVKit
import Capacitor

/// Custom Capacitor 7 Bridge ViewController for MELUNE iOS:
/// - Registers all 4 Pure-Swift flagship native plugins (`EchoHttp`, `EchoWebAuth`, `EchoSystem`, `EchoPlayer`)
/// - Enforces edge-to-edge zero-white-flash WKWebView presentation with 120Hz ProMotion metal compositing
/// - Hosts an offscreen `AVRoutePickerView` so JS/UI can summon Apple's native AirPlay 2 sheet in one tap
class MeluneBridgeViewController: CAPBridgeViewController {

    private var airPlayPicker: AVRoutePickerView?

    override open func capacitorDidLoad() {
        super.capacitorDidLoad()
        bridge?.registerPluginInstance(EchoHttpPlugin())
        bridge?.registerPluginInstance(EchoWebAuthPlugin())
        bridge?.registerPluginInstance(EchoSystemPlugin())
        bridge?.registerPluginInstance(EchoPlayerPlugin())
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 11.0 / 255.0, green: 19.0 / 255.0, blue: 54.0 / 255.0, alpha: 1.0)
        configureWebView()
        setupHiddenAirPlayPicker()
        EchoPipLyricsController.shared.attachHostView(to: view)
    }

    private func configureWebView() {
        guard let wv = webView else { return }
        wv.isOpaque = false
        wv.backgroundColor = .clear
        wv.scrollView.backgroundColor = .clear
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.scrollView.bounces = false
        wv.allowsBackForwardNavigationGestures = false
        if #available(iOS 16.4, *) {
            #if DEBUG
            wv.isInspectable = true
            #endif
        }
    }

    private func setupHiddenAirPlayPicker() {
        let picker = AVRoutePickerView(frame: CGRect(x: -100, y: -100, width: 44, height: 44))
        picker.prioritizesVideoDevices = false
        picker.isHidden = true
        view.addSubview(picker)
        airPlayPicker = picker
    }

    /// Programmatically triggers Apple's native AirPlay 2 / HomePod / Bluetooth audio route picker sheet.
    func triggerNativeAirPlayPicker() -> Bool {
        guard let picker = airPlayPicker else { return false }
        for subview in picker.subviews {
            if let btn = subview as? UIButton {
                btn.sendActions(for: .touchUpInside)
                return true
            }
        }
        return false
    }

    override var preferredStatusBarStyle: UIStatusBarStyle {
        return EchoSystemPlugin.preferDarkStatusBar ? .lightContent : .darkContent
    }
}
