# Español peruano – gyakorló

Telefonos gyakorló app (PWA) a perui spanyol órák anyagához: húzható kártyák, időre írás, hallás, beszéd (beszédfelismeréssel) és a saját hibák ismétlése. GitHub Pages-en fut, offline is működik, a kártyák titkosítva vannak.

Cím: https://disabledbread.github.io/spanyol-gyakorlo/

## Telepítés iPhone-ra
1. Safariban nyisd meg a fenti címet.
2. Megosztás → Főképernyőhöz adás.
3. Első indításkor válassz jelszót. Az app kulcsot készít, és ad egy kulcsblokkot: ezt küldd el a spanyolórás chatbe.

## Titkosítás
- A repóban csak titkosított adat van: `data/key.json` (nyilvános kulcs + a jelszóval zárt privát kulcs), `data/index.json` (a csomagok listája), `data/packs/*.json` (titkosított kártyacsomagok).
- Csomagonként: véletlen AES-256-GCM kulcs, amit RSA-OAEP-3072 (SHA-256) nyilvános kulccsal csomagolunk be. A privát kulcsot a jelszóból PBKDF2-SHA256-tal (600 000 kör) képzett AES-GCM kulcs zárja.
- Az app a jelszót nem tárolja. Feloldás után a privát kulcs nem exportálható kulcsként az eszközön marad (IndexedDB), ezért eszközönként csak egyszer kell beírni a jelszót.
- Új kártyák feltöltéséhez nem kell jelszó, csak a nyilvános kulcs.
- Elfelejtett jelszó: új kulcs az appban (Beállítások → Kijelentkezés, majd törölni kell a `data/key.json`-t), és a csomagokat újra kell titkosítani a projektben tárolt naplókból.

## Új kártyák az óra után (`/napló` után)
1. Írd meg a titkosítatlan csomagot a repón KÍVÜL (pl. `/tmp/pack.json`). Soha ne commitold.
2. `node tools/add-pack.mjs /tmp/pack.json`
3. Commitold és töltsd fel a `data/` mappát.

A titkosítatlan csomag formátuma:
```json
{
  "lessons": [ { "n": 3, "date": "ÉÉÉÉ-HH-NN", "title": "Az óra témája" } ],
  "cards": [
    { "es": "¿Dónde está la consola?", "hu": "Hol van a pult?", "lesson": 3, "reg": "laza", "note": "rövid tipp (nem kötelező)" },
    { "es": "¿Dónde está el baño?", "errors": [ { "date": "ÉÉÉÉ-HH-NN", "wrong": "¿Dónde es el baño?", "code": "G-SER/ESTAR", "note": "Helyre mindig está." } ] }
  ]
}
```

Szabályok:
- A kártyákat az app a spanyol szöveg alapján fésüli össze (kis-nagybetű, ékezet és írásjel nem számít). Ha egy meglévő kártyánál újra hiba történik, elég ugyanazt az `es` szöveget megadni az új `errors` bejegyzéssel; `hu` ilyenkor nem kell.
- Új kártyánál kötelező az `es` és a `hu`. Az `id` nem kötelező, az app képzi.
- A `wrong` mezőbe a hibás alak kerül; ha a tanuló nem tudta: `(nem tudtam)`.
- Hibakódok: G-SER/ESTAR, G-GEN, G-RAG, G-MÚLT, G-SUBJ, G-PRON, G-PREP, V-SZÓ, V-HAMIS, P-KIEJT, R-REG, S-ÍR.
- `reg` csak ha nem semleges (`laza`, `durva`).
- A `/` jellel elválasztott alakok mind elfogadott válaszok az írásnál és a beszédnél.
- Ha `…` van a spanyol mondatban, az időre írás, a hallás és a beszéd kihagyja.

## Fájlok
- `index.html` – az app (HTML, CSS, JS egy fájlban)
- `sw.js` – offline gyorsítótár
- `manifest.webmanifest` – telepítési adatok
- `tools/add-pack.mjs` – csomag titkosítása és hozzáadása
- `data/` – titkosított adatok
- `fonts/` – Big Shoulders Display és Instrument Sans (SIL Open Font License)
- `icons/` – ikonok
