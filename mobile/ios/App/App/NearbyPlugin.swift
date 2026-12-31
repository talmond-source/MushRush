import Foundation
import UIKit
import Capacitor
import MultipeerConnectivity

/// The game's screen. Same as a plain Capacitor screen, plus the Nearby plugin below.
class MushRushBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(NearbyPlugin())
    }
}

/// Nearby play (trading and link battles) between two iPhones/iPads in the same room.
/// Apple's MultipeerConnectivity finds the other device over Bluetooth and peer-to-peer Wi-Fi and connects the two
/// directly: no server, no account, nothing leaves the two devices. Only the trainer name the player typed is shown to
/// devices nearby while the NEARBY screen is open. The game (src/60_link.js) does everything else; this only carries
/// text messages between the two copies of the game.
///
/// JavaScript: Capacitor.nativeCallback("Nearby", "listen", {}, cb) gets every event as {type, ...}:
///   found {key, name} / lost {key} / invite {key, name} / connected {key, name} / disconnected {key} /
///   data {key, data} / error {message}
/// and Capacitor.nativePromise("Nearby", method, opts) for start {name, version}, stop, invite {key}, answer {key, accept},
/// send {data}, disconnect.
@objc(NearbyPlugin)
public class NearbyPlugin: CAPPlugin, CAPBridgedPlugin, MCSessionDelegate, MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate {
    public let identifier = "NearbyPlugin"
    public let jsName = "Nearby"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "listen", returnType: CAPPluginReturnCallback),
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "invite", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "answer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disconnect", returnType: CAPPluginReturnPromise),
    ]

    private let serviceType = "mushrush"      // must match NSBonjourServices in Info.plist (_mushrush._tcp, _mushrush._udp)
    private let myKey = UUID().uuidString     // new every launch, so it can't be used to recognise a device later
    private var me: MCPeerID?
    private var session: MCSession?
    private var advertiser: MCNearbyServiceAdvertiser?
    private var browser: MCNearbyServiceBrowser?
    private var found: [String: MCPeerID] = [:]            // key -> peer seen by the browser
    private var keys: [MCPeerID: String] = [:]             // peer -> key
    private var invites: [String: (Bool, MCSession?) -> Void] = [:]
    private var listenCall: CAPPluginCall?

    // ---- events to the game ----
    private func emit(_ type: String, _ extra: [String: Any] = [:]) {
        var d = extra; d["type"] = type
        DispatchQueue.main.async { self.listenCall?.resolve(d) }
    }

    @objc func listen(_ call: CAPPluginCall) {
        call.keepAlive = true
        DispatchQueue.main.async {
            self.listenCall = call
        }
    }

    @objc func start(_ call: CAPPluginCall) {
        let raw = (call.getString("name") ?? "Forager").trimmingCharacters(in: .whitespacesAndNewlines)
        var name = raw.isEmpty ? "Forager" : raw
        while name.utf8.count > 60 { name.removeLast() }   // MCPeerID display names are limited to 63 bytes
        let version = call.getString("version") ?? "1"
        DispatchQueue.main.async {
            self.teardown()
            let peer = MCPeerID(displayName: name)
            let s = MCSession(peer: peer, securityIdentity: nil, encryptionPreference: .required)
            s.delegate = self
            let adv = MCNearbyServiceAdvertiser(peer: peer, discoveryInfo: ["k": self.myKey, "v": version], serviceType: self.serviceType)
            adv.delegate = self
            let br = MCNearbyServiceBrowser(peer: peer, serviceType: self.serviceType)
            br.delegate = self
            self.me = peer; self.session = s; self.advertiser = adv; self.browser = br
            adv.startAdvertisingPeer(); br.startBrowsingForPeers()
            call.resolve(["key": self.myKey])
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.teardown(); call.resolve() }
    }

    @objc func invite(_ call: CAPPluginCall) {
        let key = call.getString("key") ?? ""
        DispatchQueue.main.async {
            guard let peer = self.found[key], let s = self.session, let br = self.browser else { call.reject("That player isn't nearby any more."); return }
            br.invitePeer(peer, to: s, withContext: self.myKey.data(using: .utf8), timeout: 30)
            call.resolve()
        }
    }

    @objc func answer(_ call: CAPPluginCall) {
        let key = call.getString("key") ?? "", accept = call.getBool("accept") ?? false
        DispatchQueue.main.async {
            guard let handler = self.invites.removeValue(forKey: key) else { call.reject("That invitation ran out."); return }
            handler(accept, accept ? self.session : nil)
            call.resolve()
        }
    }

    @objc func send(_ call: CAPPluginCall) {
        let text = call.getString("data") ?? ""
        DispatchQueue.main.async {
            guard let s = self.session, !s.connectedPeers.isEmpty, let data = text.data(using: .utf8) else { call.reject("Not connected."); return }
            do { try s.send(data, toPeers: s.connectedPeers, with: .reliable); call.resolve() } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func disconnect(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.session?.disconnect(); call.resolve() }
    }

    private func teardown() {
        advertiser?.stopAdvertisingPeer(); browser?.stopBrowsingForPeers(); session?.disconnect()
        advertiser?.delegate = nil; browser?.delegate = nil; session?.delegate = nil
        advertiser = nil; browser = nil; session = nil; me = nil
        found = [:]; keys = [:]
        for (_, h) in invites { h(false, nil) }
        invites = [:]
    }

    // ---- browsing: who's nearby ----
    public func browser(_ browser: MCNearbyServiceBrowser, foundPeer peerID: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        DispatchQueue.main.async {
            guard browser === self.browser, let key = info?["k"], key != self.myKey else { return }
            self.found[key] = peerID; self.keys[peerID] = key
            self.emit("found", ["key": key, "name": peerID.displayName, "version": info?["v"] ?? ""])
        }
    }
    public func browser(_ browser: MCNearbyServiceBrowser, lostPeer peerID: MCPeerID) {
        DispatchQueue.main.async {
            guard browser === self.browser, let key = self.keys[peerID] else { return }
            self.found.removeValue(forKey: key)
            self.emit("lost", ["key": key])
        }
    }
    public func browser(_ browser: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) {
        emit("error", ["message": error.localizedDescription])
    }

    // ---- being invited ----
    public func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peerID: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        DispatchQueue.main.async {
            guard advertiser === self.advertiser, let ctx = context, let key = String(data: ctx, encoding: .utf8), !key.isEmpty else { invitationHandler(false, nil); return }
            if let old = self.invites.removeValue(forKey: key) { old(false, nil) }
            self.invites[key] = invitationHandler; self.keys[peerID] = key
            self.emit("invite", ["key": key, "name": peerID.displayName])
        }
    }
    public func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) {
        emit("error", ["message": error.localizedDescription])
    }

    // ---- the connection ----
    public func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState) {
        DispatchQueue.main.async {
            guard session === self.session else { return }
            let key = self.keys[peerID] ?? peerID.displayName
            switch state {
            case .connected:
                // one partner at a time: stop showing up for (and looking for) anyone else
                self.advertiser?.stopAdvertisingPeer(); self.browser?.stopBrowsingForPeers()
                self.emit("connected", ["key": key, "name": peerID.displayName])
            case .notConnected:
                self.emit("disconnected", ["key": key])
            default: break
            }
        }
    }
    public func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID) {
        guard let text = String(data: data, encoding: .utf8) else { return }
        DispatchQueue.main.async {
            guard session === self.session else { return }
            self.emit("data", ["key": self.keys[peerID] ?? peerID.displayName, "data": text])
        }
    }
    public func session(_ session: MCSession, didReceive stream: InputStream, withName streamName: String, fromPeer peerID: MCPeerID) {}
    public func session(_ session: MCSession, didStartReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, with progress: Progress) {}
    public func session(_ session: MCSession, didFinishReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, at localURL: URL?, withError error: Error?) {}
    // no certificates: accept the other device (MultipeerConnectivity still encrypts the link)
    public func session(_ session: MCSession, didReceiveCertificate certificate: [Any]?, fromPeer peerID: MCPeerID, certificateHandler: @escaping (Bool) -> Void) { certificateHandler(true) }
}
