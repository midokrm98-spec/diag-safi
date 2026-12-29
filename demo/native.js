import { App } from "@capacitor/app";
import { Share } from "@capacitor/share";
import { Filesystem, Directory } from "@capacitor/filesystem";

window.nativePDF = async (blob, name) => {
  const data = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = ko; r.readAsDataURL(blob); });
  const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache });
  try { await Share.share({ files: [uri] }); } catch (e) { if (!/cancel/i.test(e?.message || "")) throw e; }
};
App.addListener("backButton", () => { if (!window.goBack?.()) App.minimizeApp(); });
