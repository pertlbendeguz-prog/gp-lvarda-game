// Az igazi app igazi boltját próbálja végig az Apple helyi vásárlástesztjével. Fiók, belépés és fizetés nem kell hozzá.
import StoreKit
import StoreKitTest
import UIKit
import WebKit
import XCTest

@MainActor
final class BoltTests: XCTestCase {
    private var hibak: [String] = []
    private let id = "hu.gplovarda.tycoon."

    private func check(_ name: String, _ ok: Bool, _ info: String = "") {
        print("TESZT|\(ok ? "OK" : "HIBA")|\(name)|\(info)")
        if !ok { hibak.append(name + " " + info) }
    }

    private func find(_ v: UIView?) -> WKWebView? {
        guard let v else { return nil }
        if let w = v as? WKWebView { return w }
        for s in v.subviews { if let w = find(s) { return w } }
        return nil
    }

    private func web() -> WKWebView? {
        for s in UIApplication.shared.connectedScenes { for w in (s as? UIWindowScene)?.windows ?? [] { if let x = find(w) { return x } } }
        return nil
    }

    private func wait(_ s: Double) async { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)) }

    private func js(_ body: String) async -> [String: Any] {
        guard let w = web() else { return ["hiba": "nincs webview"] }
        do {
            let r = try await w.callAsyncJavaScript("try { const o = await (async () => { \(body) })(); return JSON.stringify(o ?? {}); } catch (e) { return JSON.stringify({ hiba: String(e?.message || e) }); }", arguments: [:], in: nil, contentWorld: .page)
            guard let s = r as? String, let d = s.data(using: .utf8) else { return [:] }
            return (try JSONSerialization.jsonObject(with: d) as? [String: Any]) ?? [:]
        } catch { return ["hiba": "\(error)"] }
    }

    private func ready() async -> Bool {
        for _ in 0..<90 { let r = await js("return { ok: !!window.__lt && !document.querySelector('#load') }"); if r["ok"] as? Bool == true { return true }; await wait(1) }
        return false
    }

    private func shop() async -> [String: Any] { await js("const B = __lt.B; return { g: B.shop.gems, a: B.shop.adfree ? 1 : 0, s: B.shop.starter ? 1 : 0, v: B.vipLeft(), n: B.shop.tx.length, mode: B.mode }") }
    private func num(_ d: [String: Any], _ k: String) -> Int { (d[k] as? NSNumber)?.intValue ?? -1 }
    private func buy(_ k: String) async -> String { let r = await js("const w = [], o = console.warn; console.warn = (...a) => { w.push(a.join(' ')); }; const r = await __lt.B.buy('\(k)'); console.warn = o; return { r, w: w.join(' ') }"); if let w = r["w"] as? String, !w.isEmpty { print("TESZT|INFO|\(k) üzenete|\(w)") }; return (r["r"] as? String) ?? "\(r)" }
    private func unfinished() async -> Int { var n = 0; for await _ in Transaction.unfinished { n += 1 }; return n }
    private func until(_ s: Double = 12, _ f: () async -> Bool) async -> Bool { let e = Date().addingTimeInterval(s); while Date() < e { if await f() { return true }; await wait(0.4) }; return false }

    func testBolt() async throws {
        let url = try XCTUnwrap(Bundle(for: BoltTests.self).url(forResource: "Bolt", withExtension: "storekit"))
        let session = try SKTestSession(contentsOf: url)
        session.resetToDefaultState(); session.disableDialogs = true; session.clearTransactions()
        let up = await ready(); check("Az app elindul", up); guard up else { XCTFail("nem indult el"); return }

        // tiszta lap: üres tárca, új játék
        let clear = "localStorage.removeItem('lovarda2_shop'); await Capacitor.nativePromise('Preferences', 'remove', { key: 'lovarda2_shop' }); setTimeout(() => location.reload(), 50);"
        _ = await js(clear); await wait(2); _ = await ready(); await wait(2)
        let p = await js("await __lt.B.prices(); return { n: Object.keys(__lt.B.price).length, p: Object.values(__lt.B.price).join(' / '), ready: __lt.B.ready }")
        check("Mind a hat termék ára megjön", num(p, "n") == 6, "\(p["p"] ?? p)")
        guard num(p, "n") > 0 else { XCTFail("nincsenek termékek"); return }
        _ = await js("document.querySelector('[data-a=new]')?.click(); await new Promise(r => setTimeout(r, 400)); document.querySelector('#nf .btn.big')?.click(); await new Promise(r => setTimeout(r, 1500));")
        await wait(5)
        _ = await js("__lt.G.paused = true; const b = document.createElement('button'); b.dataset.a = 'open|shop|buy'; document.body.append(b); b.click(); b.remove();"); await wait(5)

        var a = await shop(); check("Üres tárcával indul", num(a, "g") == 0 && num(a, "a") == 0 && num(a, "v") == 0, "\(a)")
        var r = await buy("patko80"); a = await shop(); check("80 patkó vásárlása", r == "ok" && num(a, "g") == 80, "\(r) \(a)")
        r = await buy("patko80"); a = await shop(); check("Ugyanaz még egyszer", r == "ok" && num(a, "g") == 160, "\(r) \(a)")
        r = await buy("patko250"); r += " " + (await buy("patko700")); a = await shop(); check("250 és 700 patkó", num(a, "g") == 1110, "\(r) \(a)")
        r = await buy("kezdocsomag"); a = await shop(); check("Kezdőcsomag", r == "ok" && num(a, "s") == 1 && num(a, "g") == 1230, "\(r) \(a)")
        r = await buy("reklammentes"); a = await shop(); check("Reklámmentesség", r == "ok" && num(a, "a") == 1, "\(r) \(a)")
        r = await buy("vip30"); a = await shop(); check("VIP bérlet 30 napra", r == "ok" && num(a, "v") == 30, "\(r) \(a)")
        await wait(1); var u = await unfinished(); check("Minden tranzakció lezárva", u == 0, "\(u) nyitott"); await wait(4)

        // elutasított vásárlás
        let g0 = num(await shop(), "g")
        try await session.setSimulatedError(.generic(.userCancelled), forAPI: .purchase); r = await buy("patko80"); a = await shop(); check("Megszakított vásárlás nem ad semmit", r == "cancel" && num(a, "g") == g0, "\(r) \(a)")
        try await session.setSimulatedError(.generic(.networkError(URLError(.notConnectedToInternet))), forAPI: .purchase); r = await buy("patko80"); a = await shop(); check("Hálózati hiba nem ad semmit", r == "err" && num(a, "g") == g0, "\(r) \(a)")
        try await session.setSimulatedError(nil, forAPI: .purchase)

        // szülői engedély: a patkó csak a jóváhagyás után jön, és csak egyszer
        session.askToBuyEnabled = true; r = await buy("patko80"); a = await shop(); check("Szülői engedélyre vár", r == "pending" && num(a, "g") == g0, "\(r) \(a)")
        if let t = session.allTransactions().first(where: { $0.pendingAskToBuyConfirmation }) { try session.approveAskToBuyTransaction(identifier: t.identifier) } else { check("Függő kérés megvan", false) }
        let t0 = Date(); var ok = await until(20) { self.num(await self.shop(), "g") == g0 + 80 }; print("TESZT|INFO|Jóváhagyás magától|\(ok) \(Int(Date().timeIntervalSince(t0))) mp"); if !ok { _ = await js("await __lt.B.check(); return {}"); ok = num(await shop(), "g") == g0 + 80 }; await wait(2); a = await shop(); check("Jóváhagyás után megjön, egyszer", ok && num(a, "g") == g0 + 80, "\(a)"); session.askToBuyEnabled = false

        // újraindítás és új telefon
        let g1 = num(a, "g"); _ = await js("setTimeout(() => location.reload(), 50);"); await wait(2); _ = await ready(); await wait(2); a = await shop(); check("Újraindítás után is megvan", num(a, "g") == g1 && num(a, "a") == 1 && num(a, "v") == 30, "\(a)")
        _ = await js(clear); await wait(2); _ = await ready(); ok = await until { let s = await self.shop(); return self.num(s, "a") == 1 && self.num(s, "v") > 0 }; a = await shop(); check("Új telefonon visszajön a jogosultság", ok && num(a, "s") == 1, "\(a)")
        // visszatérítés
        if let t = session.allTransactions().last(where: { $0.productIdentifier == id + "reklammentes" }) { try session.refundTransaction(identifier: t.identifier) }
        ok = await until { self.num(await self.shop(), "a") == 0 }; a = await shop(); check("Visszatérítés után megszűnik", ok, "\(a)"); await wait(3)
        let g2 = num(a, "g"); r = await buy("patko80"); a = await shop(); check("Visszatérítés után a bolt tovább működik", r == "ok" && num(a, "g") == g2 + 80, "\(r) \(a)")
        for n in 1...3 { r = await buy("reklammentes"); if r == "ok" { break }; print("TESZT|INFO|Újravétel \(n). próba|\(r)"); await wait(4) }
        a = await shop(); check("Visszatérített termék újra megvehető", r == "ok" && num(a, "a") == 1, "\(r) \(a)")

        u = await unfinished(); check("A végén sincs nyitott tranzakció", u == 0, "\(u)")

        // Google teszthirdetés betöltése (hálózat kell hozzá, ezért csak tájékoztató)
        let ad = await js("const c = (m, o) => Capacitor.nativePromise('AdMob', m, o || {}); const i = await c('requestConsentInfo').catch(e => ({ e: String(e.message || e) })); await c('initialize', { tagForChildDirectedTreatment: true, maxAdContentRating: 'General', initializeForTesting: true }); const l = await Promise.race([c('prepareRewardVideoAd', { adId: __lt.B.CFG.adUnit, npa: true, isTesting: true }), new Promise(r => setTimeout(() => r({ lassu: 1 }), 30000))]); return { consent: i, load: l };")
        print("TESZT|INFO|Teszthirdetés betöltése|\(ad)")
        XCTAssertTrue(hibak.isEmpty, hibak.joined(separator: "; "))
    }

    // Melyik lépés után nem enged vásárolni a szimulátor? Minden szakasz tiszta lappal indul, és rendes vásárlással végződik.
    func testSzakaszok() async throws {
        hibak = []
        let url = try XCTUnwrap(Bundle(for: BoltTests.self).url(forResource: "Bolt", withExtension: "storekit"))
        let session = try SKTestSession(contentsOf: url)
        guard await ready() else { XCTFail("nem indult el"); return }
        func tiszta() async {
            session.resetToDefaultState(); session.disableDialogs = true; session.clearTransactions()
            _ = await js("localStorage.removeItem('lovarda2_shop'); await Capacitor.nativePromise('Preferences', 'remove', { key: 'lovarda2_shop' }); setTimeout(() => location.reload(), 50);"); await wait(2); _ = await ready(); await wait(2)
            _ = await js("await __lt.B.prices(); return {}")
        }
        func veheto(_ nev: String, _ k: String = "patko80") async { let r = await buy(k); check(nev, r == "ok", "\(r) \(await shop())") }

        await tiszta(); await veheto("A: semmi előzmény")
        await tiszta(); await veheto("B: Reklámmentesség", "reklammentes")
        if let t = session.allTransactions().last(where: { $0.productIdentifier == id + "reklammentes" }) { try session.refundTransaction(identifier: t.identifier) }
        check("B: visszatérítés megérkezik", await until { self.num(await self.shop(), "a") == 0 }); await wait(2)
        await veheto("B: patkó visszatérítés után"); await veheto("B: Reklámmentesség újra", "reklammentes")
        await tiszta(); session.askToBuyEnabled = true; print("TESZT|INFO|C: engedélyre vár|\(await buy("patko80"))")
        if let t = session.allTransactions().first(where: { $0.pendingAskToBuyConfirmation }) { try session.approveAskToBuyTransaction(identifier: t.identifier) }
        _ = await until { self.num(await self.shop(), "g") == 80 }; session.askToBuyEnabled = false; await wait(1); await veheto("C: patkó szülői jóváhagyás után")
        await tiszta(); try await session.setSimulatedError(.generic(.userCancelled), forAPI: .purchase); print("TESZT|INFO|D: megszakítva|\(await buy("patko80"))")
        try await session.setSimulatedError(nil, forAPI: .purchase); await veheto("D: patkó megszakítás után, hiba törölve")
        session.resetToDefaultState(); session.disableDialogs = true; await veheto("D: patkó a szimulátor alaphelyzete után")
        await tiszta(); await veheto("E: a végén újra tiszta lappal")
        XCTAssertTrue(hibak.isEmpty, hibak.joined(separator: "; "))
    }
}
