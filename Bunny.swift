import Cocoa
import WebKit

@main
@MainActor
final class Bunny: NSObject, NSApplicationDelegate {
    static func main() {
        let app = NSApplication.shared
        let delegate = Bunny()
        app.setActivationPolicy(.accessory)
        app.delegate = delegate
        withExtendedLifetime(delegate) { app.run() }
    }
    private var overlay: NSPanel!
    private var web: WKWebView!
    private var item: NSStatusItem!
    private var scrollMonitor: Any?
    private var lastScroll = 0.0
    private var timer: Timer?
    private var lastPoint = NSPoint(x: -100, y: -100)
    private var lastButtons = -1
    private var paused = false
    private var menuOpen = false
    private var ignoreUntil = 0.0
    private var screenRect = NSRect.zero
    private var selected = 0
    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let html = Bundle.main.url(forResource: "Desktop", withExtension: "html") else { NSApp.terminate(nil); return }
        let rect = NSScreen.main?.frame ?? NSRect(x:0,y:0,width:1280,height:800)
        overlay = NSPanel(contentRect:rect, styleMask:[.borderless,.nonactivatingPanel], backing:.buffered, defer:false)
        overlay.isOpaque = false
        overlay.backgroundColor = .clear
        overlay.hasShadow = false
        overlay.ignoresMouseEvents = true
        overlay.hidesOnDeactivate = false
        overlay.level = .floating
        overlay.collectionBehavior = [.canJoinAllSpaces,.fullScreenAuxiliary,.ignoresCycle]
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame:NSRect(origin:.zero,size:rect.size), configuration:config)
        web.autoresizingMask = [.width,.height]
        web.setValue(false,forKey:"drawsBackground")
        web.underPageBackgroundColor = .clear
        overlay.contentView = web
        web.loadFileURL(html,allowingReadAccessTo:html.deletingLastPathComponent())
        overlay.orderFrontRegardless()
        item = NSStatusBar.system.statusItem(withLength:NSStatusItem.variableLength)
        item.button?.title = "🐰"
        item.button?.toolTip = "Bunny Cursor"
        let menu = NSMenu()
        menu.delegate = self
        for (tag,title) in ["Lucy","Jacksi","Pausar","Salir"].enumerated() {
            let entry = menu.addItem(withTitle:title,action:#selector(choose(_:)),keyEquivalent:tag == 3 ? "q":"")
            entry.tag = tag
            entry.target = self
        }
        menu.items[0].state = .on
        item.menu = menu
        scrollMonitor = NSEvent.addGlobalMonitorForEvents(matching: .scrollWheel) { [weak self] event in
            guard let self = self, !self.paused, !self.menuOpen, abs(event.scrollingDeltaY) > abs(event.scrollingDeltaX), event.timestamp-self.lastScroll > 0.12 else {return}
            self.lastScroll = event.timestamp
            self.web.evaluateJavaScript("window.peek?.(\(event.scrollingDeltaY > 0 ? -1 : 1))",completionHandler:nil)
        }
        timer = Timer.scheduledTimer(withTimeInterval:1.0/60.0,repeats:true){ [weak self] _ in self?.poll() }
    }
    @objc func choose(_ sender:NSMenuItem) {
        switch sender.tag {
        case 0,1:
            selected = sender.tag
            for i in 0...1 { item.menu?.items[i].state = i == selected ? .on : .off }
            web.evaluateJavaScript("window.chooseBunny?.(\(selected))",completionHandler:nil)
        case 2:
            paused.toggle()
            sender.title = paused ? "Reanudar":"Pausar"
            if paused { overlay.orderOut(nil) } else { overlay.orderFrontRegardless(); lastButtons = -1 }
        default: NSApp.terminate(nil)
        }
    }
    func poll() {
        let time = ProcessInfo.processInfo.systemUptime
        guard !paused, !menuOpen, !web.isLoading, time >= ignoreUntil else {return}
        let p = NSEvent.mouseLocation
        guard let screen = NSScreen.screens.first(where: { $0.frame.contains(p) }) else {return}
        if screen.frame != screenRect {
            screenRect = screen.frame
            overlay.setFrame(screenRect, display:true)
            lastButtons = -1
        }
        let buttons = Int(NSEvent.pressedMouseButtons & 7)
        if p == lastPoint && buttons == lastButtons {return}
        lastPoint = p
        lastButtons = buttons
        let x = p.x - screenRect.minX
        let y = screenRect.maxY - p.y
        web.evaluateJavaScript("window.bunnyInput?.(\(x),\(y),\(buttons),\(time*1000))",completionHandler:nil)
    }
}
extension Bunny: NSMenuDelegate {
    func menuWillOpen(_ menu:NSMenu) { menuOpen = true }
    func menuDidClose(_ menu:NSMenu) { menuOpen = false; ignoreUntil = ProcessInfo.processInfo.systemUptime + 0.3; lastButtons = -1 }
}
