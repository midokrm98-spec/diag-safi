"""Downloads the chosen real photos (Wikimedia Commons, free licences) for the demo models. Runs on the build server."""
import base64, html, json, re, time, urllib.parse, urllib.request

UA = {"User-Agent": "DiagSafiDemo/1.0 (https://github.com/midokrm98-spec/diag-safi)"}
PICKS = json.load(open("demo/picks.json", encoding="utf-8"))  # app key (make+model) -> Commons file title

def get(url):
    for wait in (1, 10, 40):
        time.sleep(wait)
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
        except Exception as e:
            err = e
    raise err

out = {}
for key, title in PICKS.items():
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 960})
    info = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))["imageinfo"][0]
    meta = info.get("extmetadata", {})
    lic = meta.get("LicenseShortName", {}).get("value", "")
    assert re.match(r"(CC BY|CC0|Public domain)", lic, re.I), (title, lic)
    author = html.unescape(re.sub("<[^>]+>", "", meta.get("Artist", {}).get("value", ""))).strip()[:60]
    out[key] = {"src": "data:image/jpeg;base64," + base64.b64encode(get(info["thumburl"])).decode(), "credit": f"{author or 'Wikimedia Commons'} · {lic}", "title": title, "page": info["descriptionurl"]}
    print(key, title, lic)
assert len(out) == len(PICKS)
json.dump(out, open("demo/photos.json", "w"))
