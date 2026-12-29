"""Downloads real photos (Wikimedia Commons, free licences) for the demo models. Runs on the build server."""
import base64, html, json, re, time, urllib.parse, urllib.request

UA = {"User-Agent": "DiagSafiDemo/1.0 (https://github.com/midokrm98-spec/diag-safi)"}
# app key (make+model) -> searches, most precise first (generation of the sample car)
CARS = {
    "dacialogan": ["Dacia Logan II facelift", "Dacia Logan II"],
    "daciasandero": ["Dacia Sandero III", "Dacia Sandero 2021"],
    "renaultclio": ["Renault Clio V", "Renault Clio 2019"],
    "peugeot208": ["Peugeot 208 facelift 2016", "Peugeot 208"],
    "volkswagengolf": ["Volkswagen Golf VIII", "VW Golf 8"],
    "hyundaitucson": ["Hyundai Tucson NX4", "Hyundai Tucson 2021"],
    "daciaduster": ["Dacia Duster facelift 2017", "Dacia Duster"],
    "toyotahilux": ["Toyota Hilux 2016 double cab", "Toyota Hilux"],
    "citroenberlingo": ["Citroën Berlingo III 2019", "Citroën Berlingo"],
    "fiat500": ["Fiat 500 2015", "Fiat 500 2007"],
    "mercedesbenzcclass": ["Mercedes-Benz W205 sedan", "Mercedes-Benz C-Klasse W205"],
    "kiasportage": ["Kia Sportage QL", "Kia Sportage 2019"],
}
BAD = re.compile(r"rear|interior|innen|heck|engine|motor|cockpit|dashboard|logo|badge|police|crash|wreck|taxi|rally|race|tuning|concept|wheel|detail|boot|trunk|seat ", re.I)

def get(url):
    for wait in (0, 5, 20):
        time.sleep(wait)
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
        except Exception as e:
            err = e
    raise err

def find(query):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 30,
        "gsrsearch": query + " filetype:bitmap", "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 960})
    for wait in (2, 20, 40):
        time.sleep(wait)
        j = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        if "error" not in j:
            break
        print("API", j["error"].get("code"))
    pages = j.get("query", {}).get("pages", {})
    best = []
    for p in sorted(pages.values(), key=lambda x: x["index"]):
        if "imageinfo" not in p:
            continue
        i = p["imageinfo"][0]; m = i.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", "")
        ratio = i["width"] / max(i["height"], 1)
        if i["mime"] != "image/jpeg" or i["width"] < 1000 or not 1.25 <= ratio <= 2.1 or BAD.search(p["title"]):
            continue
        if not re.match(r"(CC BY|CC0|Public domain)", lic, re.I):
            continue
        front = bool(re.search(r"front|vorne|\(1\)", p["title"], re.I))
        author = html.unescape(re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", ""))).strip()[:60]
        best.append((not front, p["index"], i["thumburl"], p["title"], f"{author or 'Wikimedia Commons'} · {lic}", i["descriptionurl"]))
    return sorted(best)

# Temporary: collect several candidates per car so one can be chosen by eye
cand = {}
for key, queries in CARS.items():
    seen = {}
    for query in [queries[-1] + " front", *queries]:
        try:
            for h in find(query):
                seen.setdefault(h[3], h)
        except Exception as e:
            print("FAILED", key, e)
        if len(seen) >= 8:
            break
    cand[key] = []
    for _, _, url, title, credit, page in list(seen.values())[:8]:
        try:
            small = re.sub(r"/960px-", "/330px-", url)
            time.sleep(1.5)
            cand[key].append({"title": title, "credit": credit, "img": base64.b64encode(get(small)).decode()})
        except Exception as e:
            print("FAILED", key, title, e)
    print(key, len(cand[key]))
json.dump(cand, open("candidates.json", "w"))
