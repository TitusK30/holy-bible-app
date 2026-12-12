# Holy Bible · Interlinear (PWA)

A calm, installable Bible reader for iPhone (Add to Home Screen) with a built-in Greek/Hebrew/Aramaic interlinear.

- Swipe sideways between chapters; tap the title for books and chapters.
- Tap any word to see the original word, transliteration, Strong's number, parsing and a lexicon entry.
- Tap a verse for the full word-by-word interlinear. Search English words, or a Strong's number (e.g. `G26`) for every occurrence.
- Reading settings: text size, spacing, paper/sepia/night themes, optional original text under each verse.
- Works offline after first use (service worker caches what you read).

## Text sources
The English text is pluggable. Built in: King James Version (public domain, Strong's-tagged, so word taps line up exactly).
Any other text can be imported on the device (Aa → Import a text file). It is stored only in that browser:

```json
{
  "name": "My Bible text",
  "books": {
    "Jhn": {
      "chapters": [["In the beginning was the Word...", "..."]],
      "subjects": { "1": "Chapter subject line" },
      "headings": { "1:1": ["I. Outline point", "A. Sub-point"] },
      "notes": { "1:1": [{ "k": "1", "t": "Footnote text" }] }
    }
  }
}
```
Book ids: Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev.
Verse text may include Strong's tags after words (`Word[G3056]`) to enable exact word taps; without tags, tapping a verse still shows its interlinear.

## Streak and Together (reading groups)
- A small flame on the Plans page and Tracker counts days in a row you finished a day's reading in a plan
  (src/streak.js). Days with nothing due don't count against you, one missed day a week is forgiven, and it can be paused.
- **Together** (side menu) lets a group follow one shared Bible or Life-study plan and see a grid of dots
  (src/together.js, src/together-view.js). Join by invite code, no accounts. It needs a free Supabase
  project: see [docs/TOGETHER-SETUP.md](docs/TOGETHER-SETUP.md) and `supabase/together.sql`; the two
  values go in `src/together-config.js`. Until then the page says "not connected yet".

## Data
- Greek NT (TAGNT), Hebrew/Aramaic OT (TAHOT), brief lexicons (TBESG/TBESH): [STEP Bible](https://www.stepbible.org), CC BY 4.0.
- KJV with Strong's numbers: public domain.
- Rebuild data: `python3 -I scripts/build_data.py <STEPBible-Data/Translators Amalgamated OT+NT> <kjv-json-dir> public/data`

## Develop
```
npm install
npm run dev      # local
npm run build    # static site in dist/, deploy anywhere (GitHub Pages, Netlify, Cloudflare Pages)
```
