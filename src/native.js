// Android-only behaviour. The web app in web/ stays unchanged; this overrides a few functions.
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Share } from "@capacitor/share";
import { Filesystem, Directory } from "@capacitor/filesystem";

const WEB_URL = "https://diag-safi.netlify.app/";   // address written into the QR codes

if (Capacitor.isNativePlatform()) {
  // PDF and export: save to the app cache, then open Android's share sheet (WhatsApp, Drive…)
  window.send = async (file) => {
    try {
      const data = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = ko; r.readAsDataURL(file); });
      const { uri } = await Filesystem.writeFile({ path: file.name, data, directory: Directory.Cache });
      await Share.share({ files: [uri] });
    } catch (e) { if (!/cancel/i.test(e?.message || "")) alert("Partage impossible : " + (e?.message || e)); }
  };

  window.qr = (el, id) => new QRCode(el, { text: WEB_URL + "#car/" + id, width: 400, height: 400, correctLevel: QRCode.CorrectLevel.M });

  // Photo reading works from files inside the APK
  let ocrReady;
  window.loadOCR = () => ocrReady ||= new Promise((ok, ko) => {
    const s = document.createElement("script"); s.src = "vendor/tesseract.min.js";
    s.onload = () => {
      const base = new URL("vendor/", location.href).href;
      window.Tesseract.recognize = async (image, lang) => {
        const w = await Tesseract.createWorker(lang, 1, { workerPath: base + "worker.min.js", corePath: base + "core", langPath: base + "lang", workerBlobURL: false });
        try { return await w.recognize(image); } finally { await w.terminate(); }
      };
      ok();
    };
    s.onerror = () => { ocrReady = null; ko(new Error("lecteur indisponible")); };
    document.head.appendChild(s);
  });

  // Photos open inside the app instead of an external browser
  let viewer = null;
  const closeViewer = () => { viewer?.remove(); viewer = null; };
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[target="_blank"]'); if (!a) return;
    e.preventDefault(); closeViewer();
    viewer = document.createElement("div");
    viewer.style.cssText = "position:fixed;inset:0;z-index:99;background:#000;display:flex;align-items:center;justify-content:center";
    const img = document.createElement("img"); img.src = a.href; img.style.cssText = "max-width:100%;max-height:100%";
    viewer.append(img); viewer.onclick = closeViewer; document.body.append(viewer);
  });

  // Android back button
  App.addListener("backButton", () => {
    if (viewer) return closeViewer();
    const h = location.hash.slice(1);
    if (!h) return App.minimizeApp();
    const btn = document.getElementById("b") || document.getElementById("x");
    if (btn) btn.click(); else location.hash = "";
  });
}

// Connection banner
const bar = document.createElement("div");
bar.textContent = "Pas de connexion Internet";
bar.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:100;background:#dc2626;color:#fff;text-align:center;padding:8px";
const net = () => { bar.hidden = navigator.onLine; bar.style.display = navigator.onLine ? "none" : "block"; };
addEventListener("online", () => { net(); if (!document.getElementById("add") && !location.hash) location.reload(); });
addEventListener("offline", net);
document.body.append(bar); net();
