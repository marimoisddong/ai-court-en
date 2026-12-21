# AI 6-Judge Debate Court — English Edition

Chroma Awards Season 2 submission build (Game · Experimental & Open Format).

A browser game where two people argue, six AI jurors (ChatGPT, Claude, Gemini, Naver AI Briefing, Naver AI Tab, Google AI Overviews) vote, and the loser pays a penalty. **Free Debate** judges any claim on reasoning style; **Data Battles** judge real GenRank.com rankings and mention rates; **Challenge links** let you send a claim to a friend and let them rebut it.

## Run locally

No build step, no dependencies, no API keys:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Hosting (for Chroma — playable public link)

A Chroma playable link must be public, embeddable and not password-protected/unlisted. Suggested route — a **new** GitHub Pages repo, leaving the existing Korean repository `marimoisddong/ai-court` untouched:

1. From this folder, create and push a new public repo (example name: `ai-court-en`):
   ```bash
   git init -b main
   git add .
   git commit -m "AI 6-Judge Debate Court — English edition (Chroma Awards S2)"
   gh repo create marimoisddong/ai-court-en --public --source . --push
   ```
2. In the repo: **Settings → Pages → Deploy from a branch → main / (root)**.
3. Playable URL: `https://marimoisddong.github.io/ai-court-en/` (static files at repo root: `index.html`, `app.js`, `style.css`, `data/`).
4. Download link: upload `AI_6-Judge_Debate_Court.zip` (in the parent `chroma_s2/` folder) as a GitHub Release asset or Google Drive file with public access.

## Files

| File | Purpose |
|---|---|
| `index.html` | Single-page app shell, meta/OG tags, layout |
| `app.js` | All game logic: free-debate engine, GenRank data-battle engine, share/challenge links, ceremony, canvas verdict image, SFX |
| `style.css` | Dark courtroom theme, 16:9 desktop layout and mobile layout, animations |
| `data/categories.json` | 10 curated English categories |
| `data/<key>.json` | Per-category items, ranks, 4-week mention rates, per-model mention rates, 4-week trend, rank trend, top citations, translated GenRank answer quotes |
| `data/items-index.json` | v2 alias index used for auto-detecting brand matchups in Free Debate |
| `data/highlights.json` | Today's Trials — 6 rank-reversal matchups from the week |
| `data/meta.json`, `data/sources.json` | Week info, model names, AI citation-source profiles |
| `gameplay.mp4` | 44 s, 1920×1080, 30 fps gameplay video (original synthesized soundtrack) |
| `thumbnail.png` | 1920×1080 (16:9) thumbnail |
| `submission_info.md` | English Title / Synopsis / Description / Category / AI tools used / checklist |
| `README.md` | This file |

Build scripts (not part of the hosted app) live in `../ai_court_en_build/`: `en_data.py`, `build_en_data.py`, `record_gameplay2.py`, `cursor.js`, `synth_audio.py`, `thumbnail.html`, `endcard.html`.

## Data details

- Source: **GenRank.com**, week of 2026-12-20, 4-week window 2026-11-29 – 2026-12-20 (methodology v7.2), snapshot generated 2026-12-21.
- English edition covers 10 globally legible categories, 20 items each (200 items):
  AI Chatbots & Assistants · AI Coding Assistants · AI Image Generators · PC Games · Console Games · Mobile Games · Headphones & Earbuds · Beer · K-Dramas · Instant Noodles & Ready Meals.
- Item labels are clean English names; category questions and actual GenRank answer excerpts (quotes) were translated to English from the original Korean answers.
- Numbers (rank, mention rate, trend, citations) are unchanged from the GenRank source data.
- Where a model answer never mentions an item (0 mentions), it abstains; equal mention rates abstain; ties are broken by the Chief Justice (score difference in Free Debate, GenRank composite score in Data Battles).
- This is a static snapshot for submission. The original Korean app keeps its own weekly refresh workflow (`marimoisddong/ai-court`); this folder has no API keys, no workflows, and no network calls besides Google Fonts.

## Verification (2026-12-22, Playwright + Chromium, local static server)

- Viewports: 1920×1080 (video), 1440×900 (desktop), 390×844 (mobile).
- **Console errors: 0 · page errors: 0 · failed requests: 0.**
- Flows verified end-to-end:
  - Free Debate with typed claims → ceremony → 3–3 deadlock broken 4–3 by Chief Justice → verdict, loss reason, penalty, 6 juror one-liners.
  - Data Battle via preset "ChatGPT vs Claude" → linked data verdict (4–1, 1 abstain), GenRank quote + evidence accordion, saved verdict image (canvas PNG), share-link round-trip reproduces identical verdict.
  - Challenge link: send → rival opens `#c=` link → rebut → verdict → share `#v=` link.
  - Today's Trials card → data battle ("Samyang Buldak wins! 🚨 UPSET! 4–2").
  - Walkover: "Shin Ramyun vs Cup Noodles" → 6–0 walkover verdict.
  - Profiles accordion (6 jurors), Today's Trials (6 cards), validation errors, Rematch/Retrial.
- Footer keeps **"Source: GenRank.com"**, the weekly label and both disclaimers (also on saved verdict images).

## Notes / limitations

- Fonts load from Google Fonts (Fraunces + Inter); offline, the app falls back to system fonts and still works.
- The share text uses `navigator.share` where available, otherwise clipboard (with prompt fallback).
- `data/sources.json` keeps GenRank's overall citation statistics for the six AI models across its original 111-category aggregation (shown in the juror profiles panel).
