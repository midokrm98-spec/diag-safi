import { App } from "@capacitor/app";
import { Share } from "@capacitor/share";
import { Filesystem, Directory } from "@capacitor/filesystem";

window.nativePDF = async (blob, name) => {
  const data = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = ko; r.readAsDataURL(blob); });
  const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache });
  try { await Share.share({ files: [uri] }); } catch (e) { if (!/cancel/i.test(e?.message || "")) throw e; }
};
App.addListener("backButton", () => { if (!window.goBack?.()) App.minimizeApp(); });

let worker;
window.ocr = async (canvas, chars) => {
  const base = new URL("vendor/", location.href).href;
  worker ||= window.Tesseract.createWorker("eng", 1, { workerPath: base + "worker.min.js", corePath: base + "core", langPath: base + "lang", workerBlobURL: false, gzip: false, cacheMethod: "none" })
    .catch((e) => { worker = null; throw e; });
  const w = await worker;
  let text = "";
  for (const psm of ["3", "6"]) { // automatic layout, then single block
    await w.setParameters({ tessedit_pageseg_mode: psm, tessedit_char_whitelist: chars });
    text += (await w.recognize(canvas)).data.text + "\n";
  }
  return text;
};
