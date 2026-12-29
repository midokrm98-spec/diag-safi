// Builds www/ for the demo APK (fictional data only, no server)
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import * as esbuild from "esbuild";
const read = (f) => fs.readFileSync(f, "utf8").replace(/<\/script/g, "<\\/script");
fs.rmSync("www", { recursive: true, force: true }); fs.mkdirSync("www/vendor/core", { recursive: true }); fs.mkdirSync("www/vendor/lang");
const copy = (from, to) => fs.copyFileSync("node_modules/" + from, "www/vendor/" + to);
copy("tesseract.js/dist/tesseract.min.js", "tesseract.min.js");
copy("tesseract.js/dist/worker.min.js", "worker.min.js");
for (const f of fs.readdirSync("node_modules/tesseract.js-core")) if (/^tesseract-core.*\.(js|wasm)$/.test(f)) copy("tesseract.js-core/" + f, "core/" + f);
// Stored unpacked: the Android packager silently unzips ".gz" assets and renames them
fs.writeFileSync("www/vendor/lang/eng.traineddata", gunzipSync(fs.readFileSync("node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz")));
await esbuild.build({ entryPoints: ["demo/native.js"], bundle: true, format: "iife", outfile: "www/native.js" });
const html = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Diag Safi Démo</title><style>' + read("demo/style.css") +
  '</style></head><body><div id="app"></div><div id="toast" role="status" hidden></div><script>' + read("node_modules/jspdf/dist/jspdf.umd.min.js") + "</script><script>const PHOTOS=" + (fs.existsSync("demo/photos.json") ? read("demo/photos.json") : "{}") + ";const CARS=" + read("demo/cars.json") + ";\n" + read("demo/app.js") + '</script><script src="vendor/tesseract.min.js"></script><script src="native.js"></script></body></html>';
fs.writeFileSync("www/index.html", html);
console.log("demo www/ ready");
