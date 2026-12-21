# Chroma Awards Season 2 — Submission Information

**Title:** AI 6-Judge Debate Court
**Category:** Game → Experimental & Open Format
**Playable link:** *(to be added after hosting — must be public, not unlisted/password-protected; see README.md)*
**Download link:** *(to be added — zip of this folder / GitHub Release)*
**Gameplay video:** `gameplay.mp4` — 44 s, 1920×1080, 30 fps, stereo AAC
**Thumbnail:** `thumbnail.png` — 1920×1080

---

## Synopsis

Settle any argument the modern way: write your claim, let your rival write theirs, and six AI jurors — ChatGPT, Claude, Gemini, Naver AI Briefing, Naver AI Tab and Google AI Overviews — vote on who wins. Their instincts come from GenRank.com citation statistics, data battles are powered by real GenRank rankings, and the loser pays a penalty.

## Description

**AI 6-Judge Debate Court** is a browser-based social debate game about a very modern habit: asking AI to settle human arguments. Two people state their claims, six AI "jurors" vote one by one in a dark courtroom ceremony, and a stamped verdict card declares a winner, explains why the loser lost, and sentences them to a penalty.

### How to play

- **⚖️ Free Debate** — Type any disagreement (pineapple on pizza, texting vs calling, who was right in a group chat). The six jurors score both claims on reasoning style — evidence, emotional intelligence, trend sense, practicality and social boundaries — plus clarity and tone. If they split 3–3, the Chief Justice casts the deciding vote. In the demo video, a 3–3 deadlock is broken 4–3 by the Chief Justice.
- **📊 Data Battles** — Mention two ranked items from the same category (for example "ChatGPT vs Claude", "Shin Ramyun vs Buldak", "AirPods Pro vs Sony") and the court automatically finds both in GenRank's real data. Votes come from how often each item actually appears in each AI's answers (4-week mention rate). Each juror argues from a different angle: mention-rate gap, 4-week rank trend, last week's rank, all-six-AI average, or a shutout. If a lower-ranked item wins, the verdict is stamped **🚨 UPSET!**. If only one side is ranked, the other side gets a **walkover** ruling.
- **📨 Challenge links (Get a rebuttal)** — Write only your claim and send a challenge link. Your rival opens the link, writes a rebuttal, and the verdict drops. No account, no server: the claim and verdict travel inside the URL fragment (`#c=` / `#v=`).
- **🔥 Today's Trials** — Six ready-made matchups from this week's GenRank ranking reversals (for example, *Shin Ramyun* overtaking *Buldak*, *Genshin Impact* overtaking *Roblox*, *Breath of the Wild* taking the console crown).
- **Verdict extras** — One-line verdicts from all six jurors with expandable evidence (measured model, real GenRank answer excerpt, top cited source), a shareable **verdict image** rendered on canvas, random or custom penalties, "Fair / Robbed" feedback, Rematch and Demand Retrial, and optional Web Audio sound effects.
- **Deterministic justice** — Every verdict is seeded by an FNV-1a hash of the claims, so the same argument and the same shared link always reproduce the same ruling.

### Why "Experimental & Open Format"

The game is a hybrid social-party toy and a meta-commentary on AI opinion-making: instead of using "AI" as a content generator in the background, it turns six real AI answer engines into characters whose biases are derived from GenRank's own citation-source statistics (e.g. Claude's blog-heavy reading habit, Naver AI Briefing's review-sentiment voice, Google AI Overviews' news/video instinct). The courtroom ceremony, stamped verdict slips and shareable ruling cards are an unconventional interface for a debate game, fitting the Experimental & Open Format category.

### AI tools used (for the Chroma Tool Tag)

- **Claude (Anthropic)** — code generation for the game logic, English dialogue templates and one-line verdict writing, and localization/rewrite of the original Korean app.
- **Pickle (AI assistant)** — data pipeline planning, English-edition data curation/QA, browser verification and video/audio production scripting.
- **GenRank.com (data source, not a build tool)** — weekly AI-answer rankings, mention rates, rank history and answer excerpts for 10 categories / 200 ranked items, week of 2026-12-20 (4-week window 2026-11-29 – 2026-12-20). The six AI systems named in the game are the *subjects measured by GenRank*, not tools used to build it.
- **Utilities** — FFmpeg and Playwright for the gameplay capture/encoding and automated QA; Python/NumPy for the original soundtrack synthesis.
- No ElevenLabs, CapCut, Kling, OpenArt or other sponsor tools were used. No AI image or voice generation was used for the build.

### Music & sound

The 44-second demo soundtrack (a light courtroom groove with bass, brushed snare, electric piano and gavel/woodblock cues) was synthesized procedurally from scratch with Python/NumPy for this video. No samples, no third-party recordings, no licensed music. In-app sound effects are generated at runtime with the Web Audio API.

### Data attribution & disclaimers (kept in-app)

- **Source: GenRank.com** — shown in the footer and on every saved verdict image.
- "AI-recommended rankings do not reflect product quality or sales rank."
- "Verdicts are for fun and have no bearing on real relationships or legal matters."
- The one-line verdicts are generated from each AI's GenRank citation/mention data; they are not words that AI actually said. Only text inside quotation marks is an excerpt of an actual GenRank answer, translated into English from the original Korean.

### Third-party content / rights

No third-party logos, artwork, footage, characters or music are used. Brand and product names appear only as data labels supplied by GenRank.com for comparison. Fonts are Fraunces and Inter via Google Fonts (SIL Open Font License 1.1); emoji are rendered by the viewer's system font.

### Original work statement

All code, interface design, dialogue templates, English adaptation, verdict-image layout, soundtrack synthesis, gameplay video and thumbnail were created originally for this submission between 2026-12-21 and 2026-12-22. The GenRank data is attributed to GenRank.com under its public ranking/data terms. This project has not been entered in any previous Chroma Awards or Project Odyssey season.

### Technical

- Pure HTML/CSS/vanilla JavaScript — no build step, no framework, no API keys, no tracking.
- Runs offline-capable from any static host; data pack is ~135 KB JSON (10 categories, 200 items, English quotes).
- Responsive: desktop two-column 16:9 layout and a single-column mobile layout; ARIA labels, focus states, `prefers-reduced-motion` support.
- Cross-browser: uses only standard DOM, Canvas 2D, Web Audio and History APIs; no lookbehind regexes (iOS Safari safe).

### Credits

Created by **Ahyeon Kim (김아현)** · English edition for Chroma Awards Season 2 · Rankings & answer data © GenRank.com.

---

### Submission checklist (for the main agent / user — do not paste)

- [ ] Host `ai_court_en/` on a **new** public GitHub Pages repo (e.g. `ai-court-en`) — do **not** modify `marimoisddong/ai-court`.
- [ ] Put the hosting URL into **Playable link** (public, embeddable, no password/unlisted).
- [ ] Upload the zip of this folder (or a GitHub Release asset) and put the URL into **Download link**.
- [ ] Attach `gameplay.mp4` and `thumbnail.png` if the form asks for them; if a YouTube link is requested, upload as Public.
- [ ] Tool Tag: Claude (Anthropic) + Pickle (AI assistant); describe usage as above.
- [ ] Do **not** enable Distribution Opt-In unless the creator wants it.
- [ ] Verify Student Awards eligibility separately (English proficiency + Summer 2027 internship; do not double-submit the same project to two categories).
- [ ] Submit before 2027-01-08 16:45 KST.
