/* AI 6-Judge Debate Court — English edition (vanilla JS, reads only data/*.json) */
(() => {
  'use strict';

  // ───────────────────── Basics ─────────────────────
  const MODELS_DEFAULT = [
    { id: 'chatgpt', name: 'ChatGPT', color: '#10a37f' },
    { id: 'claude', name: 'Claude', color: '#d97757' },
    { id: 'gemini', name: 'Gemini', color: '#4f7cff' },
    { id: 'naver_briefing', name: 'Naver AI Briefing', color: '#03c75a' },
    { id: 'naver_aitab', name: 'Naver AI Tab', color: '#00a39a' },
    { id: 'google_aio', name: 'Google AI Overviews', color: '#f5a623' },
  ];
  const AVATAR = { chatgpt: 'GPT', claude: 'C', gemini: 'G', naver_briefing: 'NB', naver_aitab: 'NT', google_aio: 'AIO' };
  const TYPE_LABEL = { official: 'Official · Public', encyclopedia: 'Reference', news: 'News · Portal', blog: 'Blog · Review', community: 'Community', video: 'Video · Social', commerce: 'Shopping' };
  const TYPE_COLOR = { official: '#6c7ae0', encyclopedia: '#9b8cff', news: '#4fb3d9', blog: '#3cc47c', community: '#ff8a5c', video: '#ff5c8a', commerce: '#f5c542' };

  // Opening lines — each juror's own voice
  const OPENERS = {
    chatgpt: ['Let me lay it out.', 'The short version:', 'Here is the bottom line:'],
    claude: ['Both sides have a point, but this tips it:', 'Speaking carefully:', 'I hear both of you — here is what tips it:'],
    gemini: ['Speaking as the video-and-news person:', 'Going by where my sources lean:', 'Looking at it plainly:'],
    naver_briefing: ['Speaking as the blog person:', 'This is Naver Briefing:', 'From the review-sentiment side:'],
    naver_aitab: ['The practical AI Tab verdict:', 'AI Tab has sorted it out:', 'Realistically speaking:'],
    google_aio: ['AI Overview:', 'In short —', 'One line:'],
  };

  const PENALTIES = [
    'Lose tonight’s dinner-pick rights 🍽️', 'Buy the winner their drink of choice 🧋', 'The next date night is planned by the winner 🗺️',
    'Post “I lost the debate” in the group chat 📢', 'Be the “you’re totally right” bot for 24 hours 🤖', 'Write a three-line tribute to the winner’s genius ✍️',
    'Treat the winner to a convenience-store dessert 🍮', 'Hand over the next delivery-pick rights 🛵', 'No sarcasm allowed for one hour 🙊',
    'Set a “GUILTY” profile picture for a day 🖼️', 'Do the dishes tonight 🧽', 'The winner picks the first karaoke song 🎤',
    'Admit it out loud: “You were right.” 🙇', 'Make the winner coffee for a week ☕', 'Change your phone wallpaper to the winner’s choice for 24h 🤳',
  ];

  const PRESETS = [
    { t: 'Pineapple on pizza', na: 'Mina', a: 'Pineapple on pizza is a crime. Sweet fruit has no place on melted cheese.', nb: 'Jae', b: 'Pineapple brings the sweet-savory contrast that makes a pizza actually interesting. That is basic flavor science.' },
    { t: 'Texting vs calling', na: 'Jae', a: 'Texting is just better. I can answer whenever I have time and there is zero pressure for anyone.', nb: 'Mina', b: 'Calling is more honest and faster. If you really care, you hear their voice — that is basic respect.' },
    // Brand names that trigger the real GenRank data battle
    { t: 'ChatGPT vs Claude 🤖', na: 'Mina', a: 'ChatGPT is my daily driver. It does everything — search, writing, images — in one place.', nb: 'Jae', b: 'Claude writes like a human and handles long documents way better. Quality beats features.', data: true },
    { t: 'Shin Ramyun vs Buldak 🔥', na: 'Jae', a: 'Shin Ramyun is the national standard. Rich broth, balanced heat — you can eat it every week.', nb: 'Mina', b: 'Buldak is the one everyone is talking about now. That sticky, fiery sauce is on another level.', data: true },
    { t: 'AirPods Pro vs Sony 🎧', na: 'Mina', a: 'Apple AirPods Pro 3 are the best all-round earbuds, especially if you use an iPhone.', nb: 'Jae', b: 'Sony WH-1000XM6 crushes everything on noise cancelling. It is not even close.', data: true },
  ];

  // Free Debate keyword lexicon (argument style analysis)
  const LEX = {
    logic: ['because', 'therefore', 'statistics', 'statistic', 'study', 'studies', 'research', 'data', 'evidence', 'fact', 'facts', 'science', 'scientific', 'official', 'rule', 'rules', 'law', 'proof', 'logical', 'logic', 'objective', 'benchmark', 'test', 'tested', 'quality', 'spec', 'specs', 'rank', 'ranking', 'average', 'expert', 'experts', 'percent', '%', 'number', 'numbers', 'measured', 'measure', 'report', 'survey', 'history', 'historically', 'source', 'sources'],
    heart: ['feel', 'feels', 'feeling', 'feelings', 'emotion', 'emotional', 'heart', 'care', 'cares', 'respect', 'love', 'loves', 'trust', 'trusts', 'honest', 'hurt', 'hurts', 'sorry', 'grateful', 'thank', 'listen', 'listening', 'understand', 'understanding', 'jealous', 'worried', 'anxious', 'sad', 'lonely', 'kind', 'kindness', 'mean', 'empathy', 'empathize', 'bond', 'memories', 'honesty', 'pressure'],
    trend: ['everyone', 'everybody', 'trend', 'trending', 'viral', 'meme', 'memes', 'tiktok', 'youtube', 'instagram', 'reddit', 'twitter', 'hype', 'popular', 'popularity', 'goat', 'iconic', 'mainstream', 'internet', 'online', 'culture', 'generation', 'gen z', '2026', 'modern', 'classic', 'legend', 'legendary', 'aesthetic', 'vibes', 'vibe', 'now', 'nowadays', 'talking'],
    practical: ['cheap', 'cheaper', 'cheapest', 'price', 'pricey', 'cost', 'costs', 'expensive', 'money', 'budget', 'free', 'save', 'saves', 'saving', 'value', 'worth', 'efficient', 'efficiency', 'practical', 'convenient', 'convenience', 'fast', 'faster', 'quick', 'easy', 'easier', 'simple', 'time', 'effort', 'healthy', 'healthier', 'safe', 'safety', 'realistic', 'reality', 'survive', 'useful', 'usefulness', 'work', 'works', 'works better', 'delivery', 'clean', 'cleanup', 'dishes', 'calorie', 'calories', 'ingredients', 'everyday'],
    norm: ['boundary', 'boundaries', 'cross the line', 'crossed the line', 'crossing the line', 'manners', 'polite', 'rude', 'promise', 'promises', 'loyal', 'loyalty', 'dating', 'date', 'girlfriend', 'boyfriend', 'ex', 'best friend', 'best friends', 'friend', 'friends', 'friendship', 'couple', 'relationship', 'fair', 'fairness', 'normal', 'obvious', 'common sense', 'courtesy', 'etiquette', 'cheating', 'cheat', 'flirting', 'married', 'marriage', 'family', 'basic', 'default', 'standard'],
  };
  const RUDE = ['fuck', 'fucking', 'shit', 'bitch', 'asshole', 'idiot', 'stupid', 'moron', 'dumbass', 'shut up', 'stfu', 'loser', 'dumb'];

  // ───────────────────── Utilities ─────────────────────
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v;
      else if (k === 'style') n.style.cssText = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(String(k)));
    return n;
  };
  const pct = (v) => `${Math.round((v || 0) * 100)}%`;
  // FNV-1a hash → same input, same verdict (share links reproduce)
  const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
  const seeded = (s) => hash(s) / 2 ** 32;
  const pickBy = (arr, s) => arr[hash(s) % arr.length];
  const clip = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s));
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tokenize = (text) => (String(text).toLowerCase().replace(/[’‘]/g, "'").match(/[a-z0-9+]+/g) || []);
  function hasKeyword(lower, tokens, kw) {
    const k = String(kw).toLowerCase();
    if (k === '%') return lower.includes('%');
    if (k.includes(' ')) return new RegExp(`(?:^|[^a-z0-9])${escapeRe(k)}(?:$|[^a-z0-9])`).test(lower);
    if (k.length <= 3) return tokens.includes(k);
    return tokens.some((t) => t === k || t.startsWith(k));
  }

  async function getJSON(path) {
    const r = await fetch(path, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${path} ${r.status}`);
    return r.json();
  }

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400);
  }

  // ───────────────────── State ─────────────────────
  const S = { meta: null, models: MODELS_DEFAULT, profiles: [], categories: [], catKeys: new Set(), catCache: {}, index: null, last: null, challenge: null, busy: false, sound: false };

  // ───────────────────── AI instinct profiles ─────────────────────
  function buildProfiles(sources) {
    const raw = sources?.models || {};
    const types = Object.keys(TYPE_LABEL);
    const avg = Object.fromEntries(types.map((t) => [t, 0]));
    const have = S.models.filter((m) => raw[m.id]);
    for (const m of have) for (const t of types) avg[t] += (raw[m.id].share?.[t] || 0) / have.length;

    const base = S.models.map((m) => {
      const share = { ...avg, ...(raw[m.id]?.share || {}) };
      const tot = types.reduce((a, t) => a + (share[t] || 0), 0) || 1;
      for (const t of types) share[t] = (share[t] || 0) / tot;
      const groups = {
        official: share.official + share.encyclopedia,
        community: share.community + share.blog,
        trend: share.news + share.video,
        shop: share.commerce,
      };
      const raw4 = {
        logic: share.official + share.encyclopedia + share.news * 0.5,
        heart: share.blog + share.community * 0.5,
        trend: share.community * 0.6 + share.video + share.news * 0.5,
        practical: share.commerce + share.blog * 0.3,
      };
      return { ...m, share, groups, raw4, topDomains: raw[m.id]?.topDomains || [], real: !!raw[m.id] };
    });
    const ARCH = { official: 'Official & Reference', community: 'Blog & Community', trend: 'News & Video', shop: 'Shopping & Value' };
    const SHORT = { official: 'Official-leaning', community: 'Blog-leaning', trend: 'News-leaning', shop: 'Shopping-leaning' };
    const gMean = {};
    for (const k of Object.keys(ARCH)) gMean[k] = base.reduce((a, p) => a + p.groups[k], 0) / base.length;
    for (const p of base) {
      p.strong = Object.fromEntries(Object.keys(ARCH).map((k) => [k, p.groups[k] >= gMean[k]]));
      p.archKey = Object.keys(ARCH).sort((x, y) => p.groups[y] / (gMean[y] || 1) - p.groups[x] / (gMean[x] || 1))[0];
      p.arch = ARCH[p.archKey];
      p.tag = `${SHORT[p.archKey]} ${pct(p.groups[p.archKey])}`;
    }
    const keys = ['logic', 'heart', 'trend', 'practical'];
    const mean = Object.fromEntries(keys.map((k) => [k, base.reduce((a, p) => a + p.raw4[k], 0) / base.length]));
    for (const p of base) {
      p.w = Object.fromEntries(keys.map((k) => [k, Math.max(0.05, 0.5 + (p.raw4[k] - mean[k]) * 4)]));
      p.w.norm = (p.w.logic + p.w.heart) / 2;
    }
    return base;
  }

  function renderProfiles() {
    const box = $('#profiles'); box.replaceChildren();
    for (const p of S.profiles) {
      const bar = el('div', { class: 'stack' }, ...Object.keys(TYPE_LABEL).map((t) =>
        el('i', { style: `width:${(p.share[t] * 100).toFixed(1)}%;background:${TYPE_COLOR[t]}`, title: `${TYPE_LABEL[t]} ${pct(p.share[t])}` })));
      box.append(el('div', { class: 'prof' },
        el('div', { class: 'prof-head' }, avatar(p), el('b', {}, p.name, p.apiName ? el('small', { class: 'api' }, ` ${p.apiName}`) : null), el('span', { class: 'arch' }, p.arch)),
        bar,
        el('div', { class: 'prof-meta' },
          `Official & Reference ${pct(p.groups.official)} · Community & Blog ${pct(p.groups.community)} · News & Video ${pct(p.groups.trend)} · Shopping ${pct(p.groups.shop)}`,
          p.topDomains[0] ? ` · top source ${p.topDomains[0].domain}` : '')));
    }
    box.append(el('div', { class: 'legend' }, ...Object.keys(TYPE_LABEL).map((t) => el('span', {}, el('i', { style: `background:${TYPE_COLOR[t]}` }), TYPE_LABEL[t]))));
  }

  const avatar = (m) => el('span', { class: 'avatar', style: `background:${m.color}` }, AVATAR[m.id] || m.name[0]);

  // ───────────────────── Free Debate judgment engine ─────────────────────
  function analyze(text) {
    const lower = String(text).toLowerCase().replace(/[’‘]/g, "'");
    const tokens = tokenize(text);
    const f = { logic: 0, heart: 0, trend: 0, practical: 0, norm: 0 };
    const hits = {};
    for (const [k, words] of Object.entries(LEX)) {
      const found = words.filter((w) => hasKeyword(lower, tokens, w));
      if (k === 'logic' && /\d/.test(text)) found.push((text.match(/\d+[%a-zA-Z]*/) || ['0'])[0]);
      hits[k] = found;
      f[k] = Math.min(found.length, 3) / 3;
    }
    const wc = tokens.length;
    const clarity = wc < 3 ? -0.15 : wc <= 24 ? 0.12 : 0.04;
    const shout = (String(text).match(/[!?]{3,}/g) || []).length * 0.12;
    const rude = RUDE.filter((w) => hasKeyword(lower, tokens, w)).length;
    return { f, hits, clarity, shout, rude };
  }

  function judgeFree(A, B) {
    const fa = analyze(A.text), fb = analyze(B.text);
    const seedBase = [A.text, B.text].sort().join('|'); // order-independent seed
    const keys = ['logic', 'heart', 'trend', 'practical', 'norm'];
    const votes = S.profiles.map((p) => {
      const score = (an, side) => {
        let s = an.clarity - an.shout - an.rude * (p.id === 'claude' ? 0.45 : 0.25);
        for (const k of keys) s += p.w[k] * an.f[k];
        // personal taste (deterministic noise) tied to the claim text, not the side
        return s + (seeded(`${p.id}|${side === 'A' ? A.text : B.text}|vs|${side === 'A' ? B.text : A.text}`) - 0.5) * 0.5;
      };
      const sa = score(fa, 'A'), sb = score(fb, 'B');
      const side = sa !== sb ? (sa > sb ? 'A' : 'B') : (A.text <= B.text ? 'A' : 'B');
      const [win, lose] = side === 'A' ? [fa, fb] : [fb, fa];
      let best = 'vibe', bestV = 0.06;
      for (const k of keys) { const v = p.w[k] * (win.f[k] - lose.f[k]); if (v > bestV) { best = k; bestV = v; } }
      if (lose.rude && !win.rude) best = 'rude';
      const kws = [...new Set([...(win.hits[best] || []), ...Object.values(win.hits).flat()])];
      return { model: p, side, conf: Math.abs(sa - sb), reason: best, kws };
    });
    const used = { tpl: new Set(), kw: new Set() };
    const bare = isNameLike(A.text) && isNameLike(B.text) && !Object.values(fa.hits).flat().length && !Object.values(fb.hits).flat().length;
    const R = finalize(votes, A, B, (v) => freeComment(v, A, B, seedBase, used, bare));
    R.bare = bare;
    return R;
  }

  function freeComment(v, A, B, seedBase, used, bare = false) {
    const p = v.model;
    const W = v.side === 'A' ? A : B, L = v.side === 'A' ? B : A;
    const s = `${p.id}|c|${seedBase}`;
    const op = pickBy(OPENERS[p.id] || ['Verdict:'], s + 'o');
    const kwRaw = v.kws.find((k) => !used.kw.has(k)) || v.kws[0] || null;
    if (kwRaw) used.kw.add(kwRaw);
    const kw = kwRaw ? `'${kwRaw}'` : 'that one line';
    const g = p.groups;
    const top = p.topDomains[0]?.domain;
    const T = {
      logic: [
        `${L.label}’s side has feeling, sure, but I don’t see the receipts. With ${pct(g.official)} of my citations coming from official and reference sources, I’m giving my vote to ${kw}.`,
        `The side that brings the benchmarks wins. ${pct(g.official)} of my sources are official or reference — to me, ${W.label}’s logic stands on firmer ground.`,
        `Claims are only as good as their evidence. The moment ${kw} showed up, the scale tipped to ${W.label}.`,
        `Fact-check result: ${W.label} wins. One mention of ${kw} outweighs three lines from ${L.label}.`,
      ],
      heart: [
        `I’ll take feelings over talking points. On ${kw}, I’m siding with ${W.label}.`,
        `Read enough reviews and the fight always comes down to ${kw}. ${W.label} named it, so ${W.label} takes it.`,
        `With ${pct(g.community)} of my citations coming from blogs and community reviews, I side with the human heart. ${kw} → ${W.label}.`,
        `${L.label} isn’t wrong, exactly — but the hurt inside ${kw} rings louder. Point to ${W.label}.`,
      ],
      trend: [
        `Have you seen the timeline lately? The comments have already decided: ${W.label}. ${kw} is where everyone is leaning.`,
        `With ${pct(g.trend)} of my sources from news and video, I can tell you ${kw} is the phrase of the moment. The win goes to ${W.label}.`,
        `You don’t fight the trend. In one phrase, ${kw}, you can see ${W.label} has the cultural pulse.`,
        `${L.label}, that’s last year’s energy. Right now it’s all about ${kw}. ${W.label} wins.`,
      ],
      practical: [
        `In the end, whoever spends less time and money wins. One word — ${kw} — and ${W.label} takes the practical victory.`,
        `With ${pct(g.shop)} of my sources being shopping and reviews, I’m the practical type: ${kw} decides it for ${W.label}.`,
        `Run the value math and the answer falls out. By ${kw}, it’s ${W.label}.`,
        `Romance belongs to ${L.label}; reality belongs to ${W.label}. It turned on ${kw}.`,
      ],
      norm: [
        `${kw} — that’s a boundary question. By common sense, ${W.label} is more convincing.`,
        `Relationships have rules. ${W.label} named ${kw}, so ${W.label} wins — and ${L.label}, maybe think about it once more.`,
        `Try standing in the other person’s shoes: ${kw} gives you the answer. ${W.label} is the one with manners here.`,
        `The promises you two made come first. By ${kw}, ${W.label} wins.`,
      ],
      rude: [
        `When the language gets hot, you lose. Points off for tone — ${W.label} wins.`,
        `${L.label}, before the content, your tone is what sank you. ${W.label} gets my hand.`,
        `Whoever loses their cool loses the case. ${W.label} stayed calm and takes the verdict.`,
      ],
      vibe: [
        `Honestly, the evidence is about even. One sentence was more persuasive: ${W.label} edges it out.`,
        `The data won’t settle this one. Still, my gut says ${W.label}. If you object, fine — ${L.label} is probably right.`,
        `It’s razor thin. As a ${p.arch} juror, my instinct says ${W.label}.`,
        top ? `The site I cite most is ${top}, and going by the mood there, I’d say ${W.label}.` : `We’re one coin flip away from chaos, but ${W.label} takes it.`,
        `No knockout punch, but ${W.label}’s sentence reads with more confidence.`,
        `${L.label} has a point. But I only get one vote, so: ${W.label}.`,
      ],
    };
    // Percentage-claim lines are used only when that source group is this AI's strong suit
    const STAT = { logic: 'official', heart: 'community', trend: 'trend', practical: 'shop' };
    const okStat = (key, t) => !/\d+%/.test(t) || !STAT[key] || p.strong?.[STAT[key]];
    if (bare) {
      T.vibe = [
        `You didn’t write a reason… but my taste leans ${W.label}.`,
        `Zero evidence vs zero evidence. Instead of a coin flip: ${W.label}.`,
        `A one-word showdown. Going by sound alone, ${W.label}.`,
        `As a ${p.arch} juror, my gut says ${W.label}. Next time, add a line of reasoning.`,
        `One line of reasoning from ${L.label} could have changed everything. ${W.label}.`,
        `Impossible to judge from a name alone… is what I’d like to say, but ${W.label}.`,
      ];
    }
    const pool = (key) => (T[key] || []).map((t, i) => ({ t, id: `${key}${i}` })).filter((x) => !used.tpl.has(x.id) && okStat(key, x.t));
    let cand = pool(v.reason);
    if (!cand.length) cand = pool('vibe');
    if (!cand.length) cand = (T[v.reason] || T.vibe).map((t, i) => ({ t, id: `${v.reason}${i}` })).filter((x) => okStat(v.reason, x.t));
    if (!cand.length) cand = T.vibe.map((t, i) => ({ t, id: `vibe${i}` }));
    const pick = cand[hash(s) % cand.length];
    used.tpl.add(pick.id);
    return `${op} ${pick.t}`;
  }

  // ───────────────────── Brand index (Free Debate auto-link · search) ─────────────────────
  // data/items-index.json: { v: 2, cats: [key...], items: [[catIndex, name, rank, [aliases...]], ...] }
  function loadIndex() {
    if (!S.index) {
      S.index = getJSON('data/items-index.json')
        .then((j) => {
          const entries = [];
          if (j.v === 2) {
            for (const [ci, name, rank, extra] of j.items || []) {
              const key = j.cats[ci];
              entries.push([name, key, name, rank]);
              for (const a of extra || []) entries.push([a, key, name, rank]);
            }
          } else {
            for (const e of j.entries || []) entries.push(e);
          }
          return entries.filter((e) => S.catKeys.has(e[1]));
        })
        .catch(() => { S.index = null; return []; });
    }
    return S.index;
  }

  const seqIn = (hay, needle) => {
    outer: for (let i = 0; i <= hay.length - needle.length; i++) {
      for (let j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer;
      return true;
    }
    return false;
  };
  function findMentions(text, entries) {
    const toks = tokenize(text);
    const tokSet = new Set(toks);
    const out = [], seen = new Set();
    for (const [alias, key, item, rank] of entries) {
      const atoks = tokenize(alias);
      if (!atoks.length) continue;
      const hit = atoks.length === 1 ? tokSet.has(atoks[0]) : seqIn(toks, atoks);
      if (!hit) continue;
      const id = `${key}|${item}`;
      if (!seen.has(id)) { seen.add(id); out.push({ key, item, rank, id }); }
    }
    return out;
  }
  /** If both claims mention different brands in the same category → { key, a, b } */
  async function findLink(textA, textB) {
    const entries = await loadIndex();
    if (!entries.length) return null;
    const ma = findMentions(textA, entries), mb = findMentions(textB, entries);
    const inA = new Set(ma.map((x) => x.id)), inB = new Set(mb.map((x) => x.id));
    let best = null;
    for (const x of ma) for (const y of mb) {
      if (x.key !== y.key || x.item === y.item) continue;
      const sc = (inB.has(x.id) ? 50 : 0) + (inA.has(y.id) ? 50 : 0) + x.rank + y.rank;
      if (!best || sc < best.sc) best = { key: x.key, a: x.item, b: y.item, sc };
    }
    return best;
  }

  // A short claim with just a name (e.g., "Shin Ramyun", "Buldak is the best")
  const isNameLike = (t) => { const x = String(t).trim(); return x.length <= 28 && x.split(/\s+/).filter(Boolean).length <= 4; };
  const bareName = (t) => clip(String(t).trim().replace(/^["'“”]+|["'“”!?.]+$/g, ''), 26) || String(t).trim();

  /** One side is a ranked GenRank item and the other is a bare name not ranked anywhere → walkover candidate */
  async function findWalkover(textA, textB) {
    const entries = await loadIndex();
    if (!entries.length) return null;
    const ma = findMentions(textA, entries), mb = findMentions(textB, entries);
    const pick = (list) => list.slice().sort((x, y) => x.rank - y.rank)[0];
    if (ma.length && !mb.length && isNameLike(textB)) { const x = pick(ma); return { key: x.key, side: 'A', item: x.item, absent: bareName(textB) }; }
    if (mb.length && !ma.length && isNameLike(textA)) { const y = pick(mb); return { key: y.key, side: 'B', item: y.item, absent: bareName(textA) }; }
    return null;
  }

  /** Walkover verdict: ranked item wins by AI mention rate (a juror abstains if its answer never mentions it) */
  function judgeWalkover(cat, wo, A, B) {
    const it = cat.items.find((x) => x.name === wo.item);
    const topN = cat.items.length;
    const used = new Set();
    const votes = S.profiles.map((p) => {
      const r = it.byModel?.[p.id] ?? it.mentionRate ?? 0;
      return { model: p, side: r > 0 ? wo.side : 'X', conf: r, ra: r };
    });
    const R = finalize(votes, A, B, (v) => {
      const op = pickBy(OPENERS[v.model.id], `${v.model.id}|wo|${cat.key}|${wo.item}`);
      if (v.side === 'X') return { text: `${op} Neither ${wo.item} nor ${wo.absent} appeared in my answers. I abstain.`, quote: null, cite: null };
      const T = [
        `In my answers, ${wo.item} comes up ${pct(v.ra)} of the time. ${wo.absent} is nowhere in the Top ${topN}.`,
        `${wo.item} sits at #${it.rank} this week, while ${wo.absent} can’t be found on the board. Walkover.`,
        `The data exists on one side only: ${wo.item} ${pct(v.ra)} vs ${wo.absent}, outside the rankings.`,
        `I looked for ${wo.absent}, but it isn’t in the Top ${topN} of ${cat.name}. The point goes to ${wo.item}.`,
        `By presence in AI answers, ${wo.item} clearly takes this (${pct(v.ra)}).`,
        `Until ${wo.absent} makes the rankings, this one belongs to ${wo.item}.`,
      ];
      let i = (S.profiles.indexOf(v.model) + hash(wo.item)) % T.length;
      while (used.has(i)) i = (i + 1) % T.length;
      used.add(i);
      return { text: `${op} ${T[i]}`, quote: getQuote(cat, v.model.id, wo.item), cite: cat.citations?.[v.model.id]?.[0]?.domain };
    });
    if (R.a + R.b === 0) R.winner = wo.side;
    R.walkover = { ...wo, rank: it.rank, topN };
    R.cat = cat;
    if (wo.side === 'A') { R.ia = it; R.A.item = wo.item; R.B.item = wo.absent; } else { R.ib = it; R.B.item = wo.item; R.A.item = wo.absent; }
    return R;
  }

  /** English translation of the real GenRank answer excerpt that mentions this item */
  function getQuote(cat, modelId, name) {
    return cat?.quotes?.[modelId]?.[name] || null;
  }

  // ───────────────────── Data Battle judgment engine ─────────────────────
  // Weekly rank movement vs last week (GenRank rankings.previous_rank)
  function prevRankText(it) {
    const p = it.previousRank;
    if (p == null) return ' (no prior week)';
    if (p > it.rank) return ` (last week #${p} ↑${p - it.rank})`;
    if (p < it.rank) return ` (last week #${p} ↓${it.rank - p})`;
    return ' (same as last week)';
  }

  function judgeData(cat, A, B) {
    const ia = cat.items.find((x) => x.name === A.item), ib = cat.items.find((x) => x.name === B.item);
    const votes = S.profiles.map((p) => {
      const ra = ia.byModel?.[p.id] ?? ia.mentionRate, rb = ib.byModel?.[p.id] ?? ib.mentionRate;
      // Equal mention rates → abstain (no forced vote for the higher-ranked item)
      const side = ra > rb ? 'A' : rb > ra ? 'B' : 'X';
      return { model: p, side, conf: Math.abs(ra - rb), ra, rb };
    });
    const scoreOf = (it) => (typeof it.score === 'number' ? it.score : -it.rank);
    const usedAngles = new Set();
    return finalize(votes, A, B, (v) => {
      const op = pickBy(OPENERS[v.model.id], `${v.model.id}|${cat.key}|${A.item}|${B.item}`);
      if (v.side === 'X') {
        const ABST = [
          `In my answers, ${A.item} and ${B.item} both came up at ${pct(v.ra)}. I abstain from this one.`,
          `${A.item} ${pct(v.ra)} vs ${B.item} ${pct(v.rb)} — a dead heat. I can’t give either side my vote. Abstain.`,
        ];
        const t = v.ra === 0 ? `Neither ${A.item} nor ${B.item} ever came up in my answers. No evidence, so I abstain.` : pickBy(ABST, `${v.model.id}|x|${cat.key}`);
        return { text: `${op} ${t}`, quote: null, cite: null };
      }
      const W = v.side === 'A' ? A : B, Lo = v.side === 'A' ? B : A;
      const wi = v.side === 'A' ? ia : ib, li = v.side === 'A' ? ib : ia;
      const wr = v.side === 'A' ? v.ra : v.rb, lr = v.side === 'A' ? v.rb : v.ra;
      const w = W.item, l = Lo.item, n = pct(wr), m = pct(lr);
      const gap = Math.round(Math.abs(wr - lr) * 100);
      const rt = (wi.rankTrend || []).filter((x) => typeof x === 'number');
      const r0 = rt.length >= 2 ? rt[0] : null, rN = rt.length >= 2 ? rt[rt.length - 1] : null;
      const q = getQuote(cat, v.model.id, w);
      const cite = cat.citations?.[v.model.id]?.[0]?.domain;

      // Each juror argues from a different angle: mention gap / rank trend / vs last week / vs all-AI average / zero mentions / instinct
      const ANGLES = [
        () => (gap >= 15 ? `It’s not even close. ${w} ${n}, ${l} ${m} — a ${gap}-point gap in my answers.`
          : gap <= 5 ? `Too close to call? ${w} ${n} vs ${l} ${m} — just ${gap} points apart, and ${w} takes it.`
          : `In my answers: ${w} ${n} vs ${l} ${m}. That’s a ${gap}-point lead for ${w}.`),
        () => (r0 == null ? null
          : rN < r0 ? `${w} is climbing: #${r0} → #${rN} over the last four weeks, and it leads my answers ${n} vs ${m}.`
          : rN > r0 ? `${w} has slipped from #${r0} to #${rN} over four weeks, but still leads my answers ${n} vs ${m}.`
          : `${w} has held #${rN} for four straight weeks and leads my answers ${n} vs ${m}.`),
        () => (wi.previousRank == null ? null
          : wi.rank > li.rank ? `${l} ranks higher this week (#${li.rank} vs #${wi.rank} for ${w}), yet my answers flip it: ${w} ${n} vs ${l} ${m}.`
          : `${w} is #${wi.rank} this week (last week #${wi.previousRank}), ${l} is #${li.rank}. My answers agree: ${n} vs ${m}.`),
        () => {
          const ow = wi.mentionRate ?? 0, ol = li.mentionRate ?? 0;
          if (ow < ol) return `Across all six AIs, ${l} leads ${pct(ol)} to ${pct(ow)}, but in my own answers it’s reversed: ${w} ${n} vs ${m}.`;
          const og = Math.round((ow - ol) * 100);
          return `Across all six AIs, ${w} ${pct(ow)} vs ${l} ${pct(ol)}; in my answers, ${n} vs ${m} — ${gap > og ? 'an even wider margin' : gap < og ? 'narrower, but still' : 'the same direction'}. I back ${w}.`;
        },
        () => (lr === 0 ? `${l} never once appeared in my answers. ${w} ${n} — a shutout.` : null),
        () => `${v.model.arch ? `${v.model.arch} juror here — ` : ''}by my answers: ${w} ${n}, ${l} ${m}. I support ${w}.`,
        () => `By the numbers: ${w} ${n}, ${l} ${m}. The data favors ${w}.`,
        () => `${l} put up a fight (${m}), but ${w} has more presence in my answers (${n}).`,
      ];
      const idx = Math.max(0, S.profiles.indexOf(v.model));
      const order = [];
      if (lr === 0) order.push(4);
      const start = (idx + hash(`${cat.key}|${A.item}|${B.item}`)) % ANGLES.length;
      for (let k = 0; k < ANGLES.length; k++) order.push((start + k) % ANGLES.length);
      let text = null;
      for (const ai of order) {
        if (usedAngles.has(ai)) continue;
        const t = ANGLES[ai]();
        if (t) { usedAngles.add(ai); text = t; break; }
      }
      if (!text) text = ANGLES[0]();
      return { text: `${op} ${text}`, quote: q, cite };
    }, {
      ia, ib,
      tiebreak: () => ({ winner: scoreOf(ia) >= scoreOf(ib) ? 'A' : 'B', reason: 'GenRank composite score' }),
      upset: (w) => (w === 'A' ? ia.rank > ib.rank : ib.rank > ia.rank),
    });
  }

  // ───────────────────── Common: tally ─────────────────────
  function finalize(votes, A, B, commentFn, extra = {}) {
    const { tiebreak, upset: upsetFn, ...rest } = extra;
    const a = votes.filter((v) => v.side === 'A').length;
    const b = votes.filter((v) => v.side === 'B').length;
    const x = votes.length - a - b;
    let winner, tie = false, tieReason = '';
    if (a !== b) winner = a > b ? 'A' : 'B';
    else {
      tie = true;
      if (tiebreak) ({ winner, reason: tieReason } = tiebreak());
      else {
        const ca = votes.filter((v) => v.side === 'A').reduce((s, v) => s + v.conf, 0);
        const cb = votes.filter((v) => v.side === 'B').reduce((s, v) => s + v.conf, 0);
        winner = ca !== cb ? (ca > cb ? 'A' : 'B') : (String(A.text ?? A.item) <= String(B.text ?? B.item) ? 'A' : 'B');
        tieReason = 'by the Chief Justice’s scoring edge';
      }
    }
    for (const v of votes) {
      const c = commentFn(v);
      Object.assign(v, typeof c === 'string' ? { text: c } : c);
    }
    const upset = upsetFn ? upsetFn(winner) : false;
    return { votes, a, b, x, winner, tie, tieReason, upset, A, B, ...rest };
  }

  // ───────────────────── Display helpers ─────────────────────
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const buzz = (p) => { try { navigator.vibrate?.(p); } catch {} };
  const normText = (t) => String(t).replace(/\s+/g, '').toLowerCase();
  function partyLabel(side, name) { return name || (side === 'A' ? 'Plaintiff' : 'Defendant'); }
  function caseNo(seed) { return `Case No. 2026-${String(hash(seed) % 9000 + 1000)}`; }
  const randPenalty = (not) => { const pool = PENALTIES.filter((p) => p !== not); return pool[Math.floor(Math.random() * pool.length)]; };
  const penaltyText = (label, pen) => `${label} pays: “${pen}”`;

  // ── Sound (off by default; toggle with the header button) ──
  let actx = null;
  function sfx(kind) {
    if (!S.sound) return;
    try {
      actx ??= new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.connect(g); g.connect(actx.destination);
      if (kind === 'tick') { o.type = 'triangle'; o.frequency.setValueAtTime(880, t); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.start(t); o.stop(t + 0.08); }
      else { o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.start(t); o.stop(t + 0.36); }
    } catch {}
  }

  // ── Headline wording ──
  function headline(R) {
    const W = R.winner === 'A' ? R.A : R.B;
    const ws = R.winner === 'A' ? R.a : R.b, ls = R.winner === 'A' ? R.b : R.a;
    if (R.walkover) {
      const w = R.walkover;
      return { big: `${W.label} wins by walkover!`, sub: `${w.absent} is outside the Top ${w.topN} of ${R.cat.name} · ${ws}–${ls}${R.x ? ` · abstained ${R.x}` : ''}`, stamp: 'WALKOVER', score: [R.a, R.b] };
    }
    if (R.tie) {
      if (R.a + R.b === 0) return { big: `${W.label} wins!`, sub: 'All jurors abstained · Chief Justice rules alone', stamp: 'RULING', score: [R.winner === 'A' ? 1 : 0, R.winner === 'A' ? 0 : 1] };
      return { big: `${W.label} wins!`, sub: `${R.a}–${R.b} deadlock! The Chief Justice casts the deciding vote ${ws + 1}–${ls}`, stamp: 'PHOTO FINISH', score: R.winner === 'A' ? [R.a + 1, R.b] : [R.a, R.b + 1] };
    }
    const d = ws - ls;
    if (ls === 0 && ws >= 4) return { big: `${W.label} sweeps it!`, sub: `${ws}–${ls}${R.x ? ` · abstained ${R.x}` : ''}`, stamp: 'SWEEP', score: [R.a, R.b] };
    if (d >= 4) return { big: `${W.label} wins in a landslide!`, sub: `${ws}–${ls}${R.x ? ` · abstained ${R.x}` : ''}`, stamp: 'LANDSLIDE', score: [R.a, R.b] };
    if (d === 1) return { big: `${W.label} wins in a photo finish!`, sub: `${ws}–${ls}${R.x ? ` · abstained ${R.x}` : ''}`, stamp: 'PHOTO FINISH', score: [R.a, R.b] };
    return { big: `${W.label} wins!`, sub: `${ws}–${ls}${R.x ? ` · abstained ${R.x}` : ''}`, stamp: 'VERDICT', score: [R.a, R.b] };
  }

  // ── Why the loser lost ──
  const LOSS = {
    logic: 'lost the evidence battle', heart: 'missed the human heart', trend: 'couldn’t catch the mood of the moment',
    practical: 'lost on real-world practicality', norm: 'crossed a line', rude: 'lost points for tone', vibe: 'lost by a hair on phrasing',
  };
  function lossLine(R) {
    const W = R.winner === 'A' ? R.A : R.B, L = R.winner === 'A' ? R.B : R.A;
    if (R.walkover) return `Why: ${L.label}’s “${R.walkover.absent}” isn’t in this week’s Top ${R.walkover.topN} for GenRank’s ${R.cat.name} — which means the AI answers barely mention it.`;
    if (R.bare) return 'Verdict note: both sides wrote only a name with no reasoning, so the jury went on taste. Add one line of reasoning and the court will actually weigh it!';
    if (R.cat) {
      const wi = R.winner === 'A' ? R.ia : R.ib, li = R.winner === 'A' ? R.ib : R.ia;
      const n = R.votes.filter((v) => v.side === R.winner).length;
      return `Why: ${W.item} was mentioned more often across the actual answers of ${n} AI${n === 1 ? '' : 's'} (4-week average ${pct(wi.mentionRate)} vs ${pct(li.mentionRate)})`;
    }
    const pro = R.votes.filter((v) => v.side === R.winner);
    const cnt = {};
    for (const v of pro) cnt[v.reason] = (cnt[v.reason] || 0) + 1;
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0] || 'vibe';
    const kw = pro.find((v) => v.reason === top)?.kws?.[0];
    return `Why: ${L.label} ${LOSS[top] || LOSS.vibe}${kw && top !== 'vibe' ? ` (decisive phrase: '${kw}')` : ''}`;
  }

  // ── Verdict ceremony (dark courtroom → one vote at a time → stamp slam) ──
  let skipCeremony = false;
  function openCourt(msg) {
    const ov = $('#court');
    skipCeremony = false;
    $('#courtMsg').textContent = msg;
    $('#courtScore').hidden = true; $('#courtJury').replaceChildren(); $('#courtStamp').hidden = true;
    ov.hidden = false; requestAnimationFrame(() => ov.classList.add('show'));
  }
  function closeCourt() { const ov = $('#court'); ov.classList.remove('show'); ov.hidden = true; }
  async function ceremony(R) {
    const H = headline(R);
    $('#courtA').textContent = R.A.label; $('#courtB').textContent = R.B.label;
    const sa = $('#courtSA'), sb = $('#courtSB'); sa.textContent = '0'; sb.textContent = '0';
    $('#courtScore').hidden = false;
    $('#courtMsg').textContent = 'Six jurors are voting…';
    const row = $('#courtJury');
    const cells = R.votes.map((v) => { const c = el('div', { class: 'cj' }, avatar(v.model), el('small', {}, '…')); row.append(c); return c; });
    const step = async (ms) => { if (!skipCeremony) await wait(ms); };
    await step(450);
    let a = 0, b = 0;
    for (let i = 0; i < R.votes.length; i++) {
      const v = R.votes[i];
      cells[i].classList.add('voted', v.side === 'A' ? 'a' : v.side === 'B' ? 'b' : 'x');
      cells[i].querySelector('small').textContent = v.side === 'X' ? 'Abstains' : clip(v.side === 'A' ? R.A.label : R.B.label, 9);
      if (v.side === 'A') sa.textContent = ++a; else if (v.side === 'B') sb.textContent = ++b;
      if (!skipCeremony) { sfx('tick'); buzz(8); }
      await step(360);
    }
    if (R.tie) {
      $('#courtMsg').textContent = R.a + R.b === 0 ? 'All abstained! The Chief Justice rules…' : `${R.a}–${R.b} deadlock! The Chief Justice breaks the tie…`;
      await step(800);
      const judge = el('div', { class: `cj voted judge ${R.winner === 'A' ? 'a' : 'b'}` }, el('span', { class: 'avatar' }, '⚖️'), el('small', {}, 'Chief'));
      row.append(judge);
      if (R.winner === 'A') sa.textContent = ++a; else sb.textContent = ++b;
      await step(500);
    }
    $('#courtMsg').textContent = '';
    const st = $('#courtStamp'); st.textContent = H.big; st.classList.toggle('upset', !!R.upset); st.hidden = false;
    $('#court').classList.add('slam');
    sfx('thump'); buzz([30, 40, 90]);
    await step(1150);
    $('#court').classList.remove('slam');
  }

  // ───────────────────── Result rendering ─────────────────────
  function sparkline(vals) {
    const arr = Array.isArray(vals) ? vals : [];
    const ptsv = arr.map((v, i) => ({ v, i })).filter((o) => typeof o.v === 'number' && Number.isFinite(o.v));
    if (ptsv.length < 2) return el('span');
    const w = 80, h = 24, mx = Math.max(...ptsv.map((o) => o.v)), mn = Math.min(...ptsv.map((o) => o.v));
    const pts = ptsv.map(({ v, i }) => `${(i / Math.max(1, arr.length - 1)) * w},${h - 2 - ((v - mn) / Math.max(0.01, mx - mn)) * (h - 4)}`).join(' ');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('class', 'spark');
    const pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', pts); svg.append(pl);
    return svg;
  }

  function renderResult(R, input) {
    const W = R.winner === 'A' ? R.A : R.B, L = R.winner === 'A' ? R.B : R.A;
    const H = headline(R);
    const title = input.mode === 'data' || R.linked || R.walkover ? `${R.A.item} vs ${R.B.item}` : `${clip(R.A.text, 26)} vs ${clip(R.B.text, 26)}`;

    const ln = $('#linkNote');
    const notes = [];
    if (R.walkover) notes.push(`🔗 ${R.walkover.item} is #${R.walkover.rank} this week in GenRank’s ${R.cat.name}, and ${R.walkover.absent} is outside the Top ${R.walkover.topN} — so it’s a walkover.`);
    if (R.linked) notes.push(`🔗 Found ${R.A.item} and ${R.B.item} in GenRank’s ${R.cat.name} data — judged from the real answers of six AIs.`);
    if (input.week && S.meta?.weekStart && input.week !== S.meta.weekStart) notes.push(`🗓 This verdict link is from the week of ${input.week}, so it was recalculated with the latest ${S.meta.weekStart} data.`);
    ln.textContent = notes.join(' '); ln.hidden = !notes.length;

    $('#caseNo').textContent = caseNo(JSON.stringify([input.a, input.b, input.cat, input.ia, input.ib]));
    $('#claimsBox').replaceChildren(...[['A', R.A], ['B', R.B]].map(([side, P]) =>
      el('div', { class: `claim ${side.toLowerCase()} ${R.winner === side ? 'win' : 'lose'}` },
        el('b', {}, `${R.winner === side ? '👑 ' : ''}${P.label}`),
        el('p', {}, P.text ?? (() => { const it = side === 'A' ? R.ia : R.ib; return `#${it.rank} this week${prevRankText(it)} · 4-week mention rate ${pct(it.mentionRate)}`; })()))));
    $('#verdictSub').textContent = `${R.upset ? '🚨 UPSET! ' : ''}${H.sub}`;
    $('#verdictText').textContent = H.big;
    const dots = R.votes.map((v) => el('span', { class: `dot ${v.side === 'A' ? 'a' : v.side === 'B' ? 'b' : 'x'}`, title: `${v.model.name}: ${v.side === 'X' ? 'abstains' : v.side === 'A' ? R.A.label : R.B.label}` }, AVATAR[v.model.id]));
    if (R.tie) dots.push(el('span', { class: `dot judge ${R.winner === 'A' ? 'a' : 'b'}`, title: 'Chief Justice' }, '⚖️'));
    $('#voteDots').replaceChildren(...dots);
    $('#lossLine').textContent = lossLine(R);
    const stamp = $('#stamp'); const stampRaw = R.upset ? 'UPSET!' : H.stamp;
    const stampMulti = stampRaw.length > 2 && /\s/.test(stampRaw);
    stamp.textContent = stampMulti ? stampRaw.replace(/\s+/, '\n') : stampRaw;
    stamp.classList.toggle('long', stampMulti);
    stamp.classList.toggle('mid', !stampMulti && stampRaw.length >= 7);
    stamp.classList.toggle('upset', !!R.upset);
    stamp.classList.remove('hit'); void stamp.offsetWidth; stamp.classList.add('hit');
    $('#sentence').textContent = penaltyText(L.label, input.penalty);

    // Juror one-liners (tap for details)
    $('#jury').replaceChildren(...R.votes.map((v) => {
      const side = v.side === 'A' ? 'a' : v.side === 'B' ? 'b' : 'x';
      const face = v.side === 'X' ? '🤐' : v.side === R.winner ? '😎' : '😭';
      const pick = v.side === 'X' ? 'Abstains' : `for ${v.side === 'A' ? R.A.label : R.B.label}`;
      const extra = [
        v.model.apiName ? el('span', {}, `Measured model: ${v.model.apiName}`) : null,
        v.quote ? el('blockquote', {}, `“${v.quote}”`) : null,
        v.cite ? el('span', {}, `Top cited source: ${v.cite}`) : null,
      ].filter(Boolean);
      const head = el('div', { class: 'juror-head' },
        el('span', { class: 'face-wrap' }, avatar(v.model), el('i', { class: 'face' }, face)),
        el('div', { class: 'juror-main' },
          el('div', { class: 'juror-top' }, el('b', {}, v.model.name), el('em', { class: 'tag' }, v.model.tag || ''), el('span', { class: `pick ${side}` }, pick)),
          el('p', {}, v.text)));
      return el('li', { class: `juror ${side}` }, extra.length
        ? el('details', {}, el('summary', {}, head), el('div', { class: 'juror-more' }, ...extra))
        : head);
    }));

    // Evidence (only for data verdicts)
    const ev = $('#evidence');
    if (R.cat) {
      const win = R.cat.window ? `${R.cat.window.from_week} ~ ${R.cat.window.to_week}` : '';
      ev.hidden = false;
      ev.replaceChildren(...[
        el('summary', {}, `📂 Evidence — GenRank “${R.cat.name}”`),
        ...[R.ia, R.ib].map((it, i) => {
          const rowClass = `ev-row ${i ? 'b' : 'a'}`;
          if (it) {
            return el('div', { class: rowClass },
              el('div', { class: 'ev-info' }, el('b', {}, it.name), el('span', {}, `#${it.rank} overall${prevRankText(it)} · 4-week mention rate ${pct(it.mentionRate)}`)),
              sparkline(it.trend || []));
          }
          return el('div', { class: rowClass },
            el('div', { class: 'ev-info' }, el('b', {}, R.walkover?.absent || '-'), el('span', {}, `Outside the Top ${R.walkover?.topN || 20} this week (no ranking data)`)),
            el('span'));
        }),
        el('p', { class: 'hint' }, `Question: “${R.cat.question || R.cat.name}” · Last 4 weeks (${win}) · Line = weekly GenRank score`),
      ]);
    } else ev.hidden = true;

    $('#retrial').hidden = input.mode === 'data';
    $('#home').hidden = true;
    $('#form').hidden = true; $('#today').hidden = true;
    $('#result').hidden = false;
    S.last = { R, input, W, L, title, H };
    try { S.ownHash = new URL(shareURL()).hash; history.replaceState(null, '', S.ownHash); } catch {}
    window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }

  // ───────────────────── Run a verdict ─────────────────────
  async function getCategory(key) {
    if (!key) return null;
    if (!S.catCache[key]) S.catCache[key] = getJSON(`data/${encodeURIComponent(key)}.json`).catch((e) => { delete S.catCache[key]; throw e; });
    return S.catCache[key];
  }

  async function run(input, { animate = true, fromLink = false } = {}) {
    if (S.busy) return;
    const err = $('#formError'); err.textContent = '';
    const fail = (msg) => { err.textContent = msg; if (fromLink) toast(msg); closeCourt(); };
    if (input.mode === 'free') {
      if (String(input.a || '').length < 2 || String(input.b || '').length < 2) return fail('Write both sides of the argument first.');
      if (normText(input.a) === normText(input.b)) return fail('Both claims are identical — give them different arguments.');
    } else if (!S.catKeys.has(input.cat)) {
      return fail(fromLink ? 'This verdict link uses a category that isn’t in this week’s data.' : 'Category not found.');
    }
    input.penalty ||= randPenalty();
    S.busy = true; $$('#judgeBtn, #challengeBtn').forEach((b) => (b.disabled = true));
    const anim = animate && !reduceMotion();
    if (anim) openCourt('Filing the case…');
    try {
      let R;
      if (input.mode === 'free') {
        const LA = partyLabel('A', input.nameA), LB = partyLabel('B', input.nameB);
        if (anim) $('#courtMsg').textContent = 'Searching GenRank data for evidence…';
        const link = await findLink(input.a, input.b).catch(() => null);
        const cat = link ? await getCategory(link.key).catch(() => null) : null;
        if (cat) {
          R = judgeData(cat, { item: link.a, text: input.a, label: LA }, { item: link.b, text: input.b, label: LB });
          R.cat = cat; R.linked = true;
        } else {
          const wo = await findWalkover(input.a, input.b).catch(() => null);
          const wcat = wo ? await getCategory(wo.key).catch(() => null) : null;
          R = wcat ? judgeWalkover(wcat, wo, { text: input.a, label: LA }, { text: input.b, label: LB })
            : judgeFree({ text: input.a, label: LA }, { text: input.b, label: LB });
        }
      } else {
        const cat = await getCategory(input.cat);
        const has = (n) => cat.items.some((x) => x.name === n);
        if (!has(input.ia) || !has(input.ib)) return fail(fromLink ? 'The item in this verdict link dropped out of this week’s rankings.' : 'Item not found.');
        if (input.ia === input.ib) return fail('Pick two different items.');
        R = judgeData(cat, { item: input.ia, label: input.nameA || input.ia }, { item: input.ib, label: input.nameB || input.ib });
        R.cat = cat;
      }
      if (anim) await ceremony(R);
      closeCourt();
      renderResult(R, input);
    } catch (e) {
      console.error(e);
      fail('Something went wrong while judging. Please try again.');
    } finally {
      S.busy = false; $$('#judgeBtn, #challengeBtn').forEach((b) => (b.disabled = false));
    }
  }

  // ───────────────────── Links (share verdict · challenge) ─────────────────────
  const b64e = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
  const base = () => `${location.origin}${location.pathname}`;

  function shareURL() {
    const i = S.last.input;
    const o = i.mode === 'data'
      ? { m: 'd', c: i.cat, x: i.ia, y: i.ib, na: i.nameA, nb: i.nameB, p: i.penalty, w: S.meta?.weekStart }
      : { m: 'f', a: i.a, b: i.b, na: i.nameA, nb: i.nameB, p: i.penalty, w: S.meta?.weekStart };
    return `${base()}#v=${b64e(o)}`;
  }

  function readHash() {
    const m = location.hash.match(/#([vc])=([\w-]+)/);
    if (!m) return null;
    try {
      const o = b64d(m[2]);
      const s = (x, n) => String(x ?? '').slice(0, n);
      if (m[1] === 'c') return { kind: 'challenge', a: s(o.a, 220), nameA: s(o.na, 12) };
      return o.m === 'd'
        ? { kind: 'verdict', mode: 'data', cat: s(o.c, 80), ia: s(o.x, 80), ib: s(o.y, 80), nameA: s(o.na, 12), nameB: s(o.nb, 12), penalty: s(o.p, 60), week: s(o.w, 10) }
        : { kind: 'verdict', mode: 'free', a: s(o.a, 220), b: s(o.b, 220), nameA: s(o.na, 12), nameB: s(o.nb, 12), penalty: s(o.p, 60), week: s(o.w, 10) };
    } catch { return null; }
  }

  async function shareOrCopy(text, url, okMsg) {
    if (navigator.share) {
      try { await navigator.share({ title: 'AI 6-Judge Debate Court', text, url }); return true; }
      catch (e) { if (e.name === 'AbortError') return false; }
    }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(okMsg); return true; }
    catch { prompt('Copy this link', url); return true; }
  }

  function shareVerdict() {
    const { H, title } = S.last;
    shareOrCopy(`⚖️ [${title}] ${H.big} (${H.sub}) — see the full verdict 👇`, shareURL(), 'Verdict link copied. Paste it in your group chat!');
  }

  // Challenge: send only my claim, rival writes a rebuttal → verdict
  function sendChallenge() {
    const a = $('#claimA').value.trim(), na = $('#nameA').value.trim();
    if (a.length < 2) { $('#formError').textContent = 'Write your claim first.'; $('#claimA').focus(); return; }
    const url = `${base()}#c=${b64e({ a, na })}`;
    const who = na || 'The plaintiff';
    $('#sentPreview').textContent = `“${a}”`;
    $('#sent').hidden = false; $('#home').hidden = true; $('#form').hidden = true; $('#today').hidden = true;
    $('#sentCopy').onclick = () => shareOrCopy(`⚖️ ${who} sent you a challenge! “${clip(a, 70)}” Write a rebuttal and let six AI jurors decide 👇`, url, 'Challenge link copied. Send it to your rival!');
    $('#sentCopy').click();
  }

  function enterRespond(ch) {
    S.challenge = ch;
    $('#chName').textContent = `📨 ${ch.nameA || 'The plaintiff'} sent you a challenge`;
    $('#chClaim').textContent = `“${ch.a}”`;
    $('#respond').hidden = false;
    $('#partyA').hidden = true; $('#challengeBtn').hidden = true; $('#presetChips').hidden = true;
    $('#judgeBtn').textContent = '⚖️ Rebut and Get Verdict';
    $('#nameB').placeholder = '✎ Your name'; $('#claimB').placeholder = 'Write your rebuttal in 1–3 lines';
    $('#claimB').focus({ preventScroll: true });
  }
  function leaveRespond() {
    S.challenge = null;
    $('#respond').hidden = true; $('#partyA').hidden = false; $('#challengeBtn').hidden = false; $('#presetChips').hidden = false;
    $('#judgeBtn').textContent = '⚖️ Judge Now';
    $('#nameB').placeholder = '✎ Rival’s name'; $('#claimB').placeholder = 'Rival’s claim (or leave it blank and use ‘Get a rebuttal’ below)';
  }

  function readForm() {
    const ch = S.challenge;
    return {
      mode: 'free',
      a: ch ? ch.a : $('#claimA').value.trim(), nameA: ch ? ch.nameA : $('#nameA').value.trim(),
      b: $('#claimB').value.trim(), nameB: $('#nameB').value.trim(),
    };
  }

  function showHome() {
    $('#result').hidden = true; $('#sent').hidden = true;
    $('#home').hidden = false; $('#form').hidden = false; $('#today').hidden = !$('#todayList').children.length;
    S.ownHash = ''; history.replaceState(null, '', location.pathname);
  }

  function handleHash() {
    const h = readHash();
    if (!h) return;
    if (h.kind === 'challenge') {
      if (h.a.length < 2) return;
      showHomeKeepHash(); enterRespond(h);
    } else {
      leaveRespond();
      if (h.mode === 'free') { $('#claimA').value = h.a; $('#claimB').value = h.b; $('#nameA').value = h.nameA; $('#nameB').value = h.nameB; }
      run({ ...h }, { animate: false, fromLink: true });
    }
  }
  function showHomeKeepHash() { $('#result').hidden = true; $('#sent').hidden = true; $('#home').hidden = false; $('#form').hidden = false; }

  // ───────────────────── Today's Trials (this week's rank reversals) ─────────────────────
  function renderToday(h) {
    const list = (h?.reversals || []).filter((r) => S.catKeys.has(r.key)).slice(0, 6);
    if (!list.length) { $('#today').hidden = true; return; }
    const HOOK = [
      (r) => `👑 ${r.catName} has a new king! ${r.winner} knocked ${r.loser} off the throne`,
      (r) => `🔥 ${r.loser} fans, beware — ${r.winner} is coming for the crown`,
      (r) => `⚔️ Rankings flipped this week: ${r.winner} vs ${r.loser}. Who are you backing?`,
    ];
    $('#todayList').replaceChildren(...list.map((r, i) => el('button', { type: 'button', class: 'today-card', onclick: () => run({ mode: 'data', cat: r.key, ia: r.winner, ib: r.loser, nameA: '', nameB: '' }) },
      el('span', { class: 'today-cat' }, r.catName),
      el('b', { class: 'today-hook' }, (r.winnerRank === 1 ? HOOK[0] : HOOK[1 + (i % 2)])(r)),
      el('span', { class: 'today-sub' }, `${r.winner} #${r.winnerPrev}→#${r.winnerRank} · ${r.loser} #${r.loserPrev}→#${r.loserRank}`),
      el('span', { class: 'today-cta' }, 'Open trial →'))));
    $('#today').hidden = $('#home').hidden;
  }

  // ───────────────────── Save image (canvas render) ─────────────────────
  function wrap(ctx, text, x, y, maxW, lh, maxLines) {
    const lines = []; let line = '';
    for (const word of String(text).split(/(\s+)/)) {
      if (!word) continue;
      if (ctx.measureText(line + word).width > maxW && line.trim()) {
        lines.push(line.trimEnd()); line = word.trimStart();
        if (lines.length === maxLines) break;
      } else line += word;
    }
    if (lines.length < maxLines && line.trim()) lines.push(line.trimEnd());
    else if (lines.length === maxLines && line.trim()) lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    return lines.length * lh;
  }
  function roundRect(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }

  async function saveImage() {
    await document.fonts?.ready;
    const { R, L, H, input } = S.last;
    const W = 1080, Hh = 1350, c = document.createElement('canvas'); c.width = W; c.height = Hh;
    const x = c.getContext('2d'); const F = (w, s) => `${w} ${s}px "Inter", "Pretendard Variable", Pretendard, system-ui, sans-serif`;
    x.fillStyle = '#14151d'; x.fillRect(0, 0, W, Hh);
    x.fillStyle = '#fbf6ea'; roundRect(x, 50, 50, W - 100, Hh - 100, 36); x.fill();
    x.fillStyle = '#8a7a55'; x.font = F(600, 26); x.fillText(`${$('#caseNo').textContent} · AI 6-Judge Debate Court`, 100, 120);
    let y = 185;
    for (const [P, col] of [[R.A, '#2b5cd6'], [R.B, '#d6452b']]) {
      x.fillStyle = col; x.font = F(800, 30); x.fillText(`${P === (R.winner === 'A' ? R.A : R.B) ? '👑 ' : ''}${clip(P.label, 28)}`, 100, y);
      x.fillStyle = '#3a3b45'; x.font = F(500, 28); y += wrap(x, P.text ?? P.item, 100, y + 42, W - 400, 38, 2) + 52;
    }
    x.fillStyle = '#8a7a55'; x.font = F(700, 30); x.fillText(`${R.upset ? '🚨 UPSET! ' : ''}${clip(H.sub, 70)}`, 100, y + 20);
    x.fillStyle = '#1b1c24'; x.font = F(900, 72); y += wrap(x, H.big, 100, y + 110, W - 200, 84, 2) + 80;
    const dots = [...R.votes.map((v) => [v.side, AVATAR[v.model.id]]), ...(R.tie ? [[R.winner, '⚖️']] : [])];
    dots.forEach(([side, t], i) => {
      x.fillStyle = side === 'A' ? '#2b5cd6' : side === 'B' ? '#d6452b' : '#9a9aa6';
      x.beginPath(); x.arc(136 + i * 92, y, 36, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff'; x.font = F(800, 22); x.textAlign = 'center'; x.fillText(t, 136 + i * 92, y + 8); x.textAlign = 'left';
    });
    y += 76;
    x.fillStyle = '#5a5b66'; x.font = F(600, 26); y += wrap(x, lossLine(R), 100, y, W - 200, 34, 2) + 26;
    x.font = F(500, 24);
    for (const v of R.votes) {
      if (y > Hh - 300) break;
      x.fillStyle = v.model.color; x.font = F(800, 24); x.fillText(v.model.name, 100, y);
      const nw = x.measureText(v.model.name).width + 14;
      x.fillStyle = '#3a3b45'; x.font = F(500, 24);
      const used = wrap(x, v.text, 100 + nw, y, W - 200 - nw, 31, 1);
      y += used + 14;
    }
    if (R.cat) { x.fillStyle = '#2f7a52'; x.font = F(700, 22); x.fillText(`🔗 GenRank “${clip(R.cat.name, 40)}” real-data verdict`, 100, Hh - 238); }
    x.fillStyle = '#b3261e'; x.font = F(800, 32); wrap(x, `PENALTY — ${L.label}: ${input.penalty}`, 100, Hh - 185, W - 200, 38, 2);
    x.fillStyle = '#8a7a55'; x.font = F(500, 22);
    x.fillText(`Source: GenRank.com · Week of ${S.meta?.weekStart || ''} (last 4 weeks)${S.meta?.sample ? ' (sample)' : ''}`, 100, Hh - 110);
    x.fillText('AI-recommended rankings do not reflect product quality or sales rank.', 100, Hh - 78);
    x.save(); x.translate(W - 185, 230); x.rotate(-0.25); x.strokeStyle = R.upset ? '#e8590c' : '#c8102e'; x.lineWidth = 8;
    x.beginPath(); x.arc(0, 0, 82, 0, Math.PI * 2); x.stroke(); x.fillStyle = x.strokeStyle; x.textAlign = 'center';
    const stampTxt = $('#stamp').textContent;
    const stampLines = stampTxt.split('\n');
    if (stampLines.length > 1) {
      x.font = F(900, 30);
      stampLines.forEach((l, i) => x.fillText(l, 0, -6 + i * 32));
    } else {
      x.font = F(900, stampTxt.length >= 7 ? 34 : 48);
      x.fillText(stampTxt, 0, 16);
    }
    x.restore();

    c.toBlob(async (blob) => {
      const file = new File([blob], 'ai-court-verdict.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Verdict card' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = el('a', { href: URL.createObjectURL(blob), download: 'ai-court-verdict.png' }); a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Verdict image saved');
    }, 'image/png');
  }

  // ───────────────────── Init ─────────────────────
  async function init() {
    $('#presetChips').append(...PRESETS.map((p) => el('button', { type: 'button', class: `chip${p.data ? ' chip-data' : ''}`,
      onclick: () => { $('#nameA').value = p.na; $('#claimA').value = p.a; $('#nameB').value = p.nb; $('#claimB').value = p.b; $('#formError').textContent = ''; } }, p.t)));

    $('#caseForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = readForm();
      if (S.challenge && inp.b.length < 2) { $('#formError').textContent = 'Write your rebuttal first.'; return; }
      run(inp).then(() => { if (S.challenge && !$('#result').hidden) { toast('Verdict in! Share the result with the group chat ⚖️'); $('#shareLink').classList.add('pulse'); } });
    });
    $('#challengeBtn').addEventListener('click', sendChallenge);
    $('#sentBack').addEventListener('click', () => { showHome(); });
    $('#chCancel').addEventListener('click', () => { leaveRespond(); showHome(); });
    $('#shareLink').addEventListener('click', () => { $('#shareLink').classList.remove('pulse'); shareVerdict(); });
    $('#saveImg').addEventListener('click', saveImage);
    $('#rerollPenalty').addEventListener('click', () => {
      const i = S.last.input; i.penalty = randPenalty(i.penalty);
      $('#sentence').textContent = penaltyText(S.last.L.label, i.penalty);
      $('#sentence').classList.remove('flip'); void $('#sentence').offsetWidth; $('#sentence').classList.add('flip');
      try { S.ownHash = new URL(shareURL()).hash; history.replaceState(null, '', S.ownHash); } catch {}
      buzz(10);
    });
    $('#customPenalty').addEventListener('click', () => {
      const v = prompt('Type a custom penalty (max 60 characters)', S.last.input.penalty);
      if (v && v.trim()) { S.last.input.penalty = v.trim().slice(0, 60); $('#sentence').textContent = penaltyText(S.last.L.label, S.last.input.penalty); try { S.ownHash = new URL(shareURL()).hash; history.replaceState(null, '', S.ownHash); } catch {} }
    });
    $('#fairUp').addEventListener('click', () => toast(pickBy(['Fair call noted 🤝 Now pay up!', 'Clean concession! Gracious loser 👏', 'All six jurors nod approvingly 🧑‍⚖️'], String(Date.now()))));
    $('#fairDown').addEventListener('click', () => {
      toast('Grievance filed 😤 Demand a retrial and come back swinging!');
      const r = $('#retrial'); if (!r.hidden) { r.classList.remove('pulse'); void r.offsetWidth; r.classList.add('pulse'); }
    });
    // Rematch: same people, new topic
    $('#rematch').addEventListener('click', () => {
      leaveRespond(); showHome();
      $('#claimA').value = ''; $('#claimB').value = '';
      if (S.last?.input.mode === 'data') { $('#nameA').value = ''; $('#nameB').value = ''; }
      $('#claimA').focus();
    });
    // Retrial: same topic, the loser rewrites their claim
    $('#retrial').addEventListener('click', () => {
      const { input, R } = S.last;
      leaveRespond(); showHome();
      $('#nameA').value = input.nameA || ''; $('#nameB').value = input.nameB || '';
      $('#claimA').value = input.a; $('#claimB').value = input.b;
      const loserBox = R.winner === 'A' ? $('#claimB') : $('#claimA');
      loserBox.focus(); loserBox.select();
      toast(`${R.winner === 'A' ? R.B.label : R.A.label} can rewrite their argument and ask for a retrial`);
    });
    $('#court').addEventListener('click', () => { skipCeremony = true; });
    // Sound toggle (off by default)
    try { S.sound = localStorage.getItem('court-sound') === '1'; } catch {}
    const sb = $('#soundBtn');
    const paint = () => { sb.textContent = S.sound ? '🔊' : '🔇'; sb.setAttribute('aria-label', S.sound ? 'Turn sound off' : 'Turn sound on'); };
    paint();
    sb.addEventListener('click', () => { S.sound = !S.sound; try { localStorage.setItem('court-sound', S.sound ? '1' : '0'); } catch {} paint(); if (S.sound) sfx('tick'); });

    try {
      const [meta, sources, cats] = await Promise.all([getJSON('data/meta.json'), getJSON('data/sources.json'), getJSON('data/categories.json')]);
      S.meta = meta; if (Array.isArray(meta.models) && meta.models.length === 6) S.models = meta.models;
      S.categories = cats.categories || [];
      S.catKeys = new Set(S.categories.map((c) => c.key));
      S.profiles = buildProfiles(sources);
      const basis = { 'category-citations': `aggregated from citations across ${sources.categories || ''} categories of answers`, 'sources-domains': 'aggregated from GenRank’s top-cited domains' }[sources.basis];
      $('#profileHint').textContent = `Each AI’s cited sources, grouped by type${basis ? ` (${basis}, totals 100%, genrank.com excluded)` : ''}. In Free Debate these shares become each juror’s scoring instinct.`;
      $('#weekLabel').textContent = meta.weekLabel || `${meta.weekStart} ~ ${meta.weekEnd}`;
      $('#sampleBanner').hidden = !meta.sample;
      getJSON('data/highlights.json').then(renderToday).catch(() => {});
    } catch (e) {
      console.error(e);
      S.profiles = buildProfiles({});
      toast('Couldn’t load the data. Judging with default instincts.');
    }
    renderProfiles();

    handleHash();
    window.addEventListener('hashchange', () => { if (location.hash !== S.ownHash) handleHash(); });
    if (!navigator.connection?.saveData) (window.requestIdleCallback || ((f) => setTimeout(f, 2500)))(() => loadIndex());
  }

  document.addEventListener('DOMContentLoaded', init);
})();
