// Builds www/ (what goes inside the APK) from the unchanged web app in web/
import fs from "node:fs";
import * as esbuild from "esbuild";
fs.rmSync("www", { recursive: true, force: true });
fs.mkdirSync("www/vendor/core", { recursive: true }); fs.mkdirSync("www/vendor/lang");
const copy = (from, to) => fs.copyFileSync("node_modules/" + from, "www/vendor/" + to);
copy("@supabase/supabase-js/dist/umd/supabase.js", "supabase.js");
copy("qrcodejs/qrcode.min.js", "qrcode.min.js");
copy("jspdf/dist/jspdf.umd.min.js", "jspdf.umd.min.js");
copy("tesseract.js/dist/tesseract.min.js", "tesseract.min.js");
copy("tesseract.js/dist/worker.min.js", "worker.min.js");
for (const f of fs.readdirSync("node_modules/tesseract.js-core")) if (/^tesseract-core.*\.(js|wasm)$/.test(f)) copy("tesseract.js-core/" + f, "core/" + f);
copy("@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "lang/eng.traineddata.gz");

let html = fs.readFileSync("web/index.html", "utf8");
const swap = (re, to) => { if (!re.test(html)) throw new Error("not found in web/index.html: " + re); html = html.replace(re, to); };
swap(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2\/dist\/umd\/supabase\.js/, "vendor/supabase.js");
swap(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/qrcodejs\/1\.0\.0\/qrcode\.min\.js/, "vendor/qrcode.min.js");
swap(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/jspdf\/2\.5\.1\/jspdf\.umd\.min\.js/, "vendor/jspdf.umd.min.js");
html = html.replace(/<link rel="(manifest|apple-touch-icon|icon)"[^>]*>\n?/g, "").replace(/if\("serviceWorker" in navigator\)[^\n]*\n/, "");
swap(/<\/body>/, '<script src="native.js"></script>\n</body>');
fs.writeFileSync("www/index.html", html);
fs.copyFileSync("web/config.js", "www/config.js");
await esbuild.build({ entryPoints: ["src/native.js"], bundle: true, format: "iife", outfile: "www/native.js" });
console.log("www/ ready");
