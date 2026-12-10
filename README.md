# Español peruano – gyakorló

Telefonos gyakorló app (PWA) a perui spanyol órák anyagához: kártyák, időre írás, hallásgyakorlás és a saját hibák ismétlése. GitHub Pages-en fut, és offline is működik.

Cím: https://disabledbread.github.io/spanyol-gyakorlo/

## Telepítés iPhone-ra
1. A repóban: Settings → Pages → Branch: `main`, mappa: `/ (root)` → Save.
2. Safariban nyisd meg a fenti címet.
3. Megosztás → Főképernyőhöz adás.

## Hogyan kerülnek be az új kártyák
Minden óra után (a `/napló` után) Claude hozzáadja az új kártyákat és hibákat a `data/cards.json` fájlhoz, és feltölti ide. Az app megnyitáskor letölti a frissítést. A haladás (ismétlési szintek, sorozat) csak a telefonon tárolódik, a repóban nem.

Tartalék: az app Beállítások → Kártyák kézzel mezőjébe beilleszthető a chatből kapott JSON-blokk vagy a Quizlet-formátum (`spanyol;magyar` soronként).

## A `data/cards.json` formátuma
```json
{
  "version": 1,
  "updated": "ÉÉÉÉ-HH-NN",
  "lessons": [ { "n": 3, "date": "ÉÉÉÉ-HH-NN", "title": "Az óra témája" } ],
  "cards": [
    {
      "id": "l3-01",
      "lesson": 3,
      "es": "¿Me hace una rebajita?",
      "hu": "Adna egy kis kedvezményt?",
      "reg": "laza",
      "note": "Rövid magyarázat vagy kiejtési tipp (nem kötelező)",
      "errors": [
        { "date": "ÉÉÉÉ-HH-NN", "wrong": "Me hace una rebaita.", "code": "P-KIEJT", "note": "A j magyar h: re-ba-HI-ta." }
      ]
    }
  ]
}
```

Szabályok a frissítéshez:
- Az `id` sosem változik, mert ehhez kötődik a telefonon tárolt haladás. Új óra kártyái: `l<óra száma>-<sorszám>`.
- Ha egy meglévő kártyánál újra hiba történik, ne új kártyát hozz létre, hanem a meglévő `errors` listájához adj egy új bejegyzést az aznapi dátummal. Az app ilyenkor a kártyát visszateszi a mai adagba.
- A `wrong` mezőbe a hibás alak kerül; ha a tanuló nem tudta, zárójelben: `(nem tudtam)`.
- Hibakódok: G-SER/ESTAR, G-GEN, G-RAG, G-MÚLT, G-SUBJ, G-PRON, G-PREP, V-SZÓ, V-HAMIS, P-KIEJT, R-REG, S-ÍR.
- `reg`: csak ha nem semleges (`laza`, `durva`).
- A `/` jellel elválasztott alakok (`una luminaria / un equipo`) mind elfogadott válaszok az időre írásnál.
- Ha `…` van a spanyol mondatban, az időre írás és a hallás kihagyja.

## Fájlok
- `index.html` – maga az app (HTML, CSS, JS egy fájlban)
- `sw.js` – offline gyorsítótár
- `manifest.webmanifest` – telepítési adatok
- `data/cards.json` – a kártyák
- `fonts/` – Big Shoulders Display és Instrument Sans (SIL Open Font License)
- `icons/` – ikonok
