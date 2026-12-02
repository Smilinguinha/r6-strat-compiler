/* R6 Strat Compiler — app logic (no build step, plain ES2020). */
(() => {
'use strict';

/* ============================================================
 * Data indexes & validation
 * ============================================================ */
const OPS = R6.operators;
const OP = Object.fromEntries(OPS.map(o => [o.n, o]));
const MAPS = R6.maps;
const MAP = Object.fromEntries(MAPS.map(m => [m.id, m]));
const SITE = {};
const POS = R6.positions || {};
MAPS.forEach(m => m.sites.forEach(s => {
  s.map = m; SITE[s.id] = s;
  s.pos = POS[s.id] || null;
  if (!s.pos) console.warn('[R6] No positions data for site', s.id);
}));

(function validate(){
  const bad = new Set();
  const chk = n => { if (!OP[n]) bad.add(n); };
  MAPS.forEach(m => m.sites.forEach(s => {
    s.d.core.forEach(([n]) => chk(n)); s.a.core.forEach(([n]) => chk(n));
    [...s.d.flex, ...s.a.flex, ...s.d.threats, ...s.a.threats].forEach(chk);
  }));
  R6.synergies.forEach(([a,b]) => { chk(a); chk(b); });
  OPS.forEach(o => [...o.alt, ...o.c].forEach(chk));
  if (bad.size) console.warn('[R6] Unknown operator names in data:', [...bad]);
})();

/* ============================================================
 * State (persisted to localStorage)
 * ============================================================ */
const KEY = 'r6-strat-compiler-v1';
const defaults = {
  banned: [], ov: {},
  map: 'bank', site: null,
  side: 'atk',
  mxMap: 'all', mxSite: 'all', mxSyn: true,
  banMap: 'bank', banSite: 'none', banDefSite: 'auto',
  lineup: [], luSite: '',
  opsAll: false, opsSort: 'tier',
  enemy: {atk: [], def: []}, cMap: 'bank', cSite: 'any',
  queue: null,
  game: {map: null, start: 'atk', round: 1, swapEvery: 3, myAtk: [], myDef: [], oppAtk: [], oppDef: [], site: {atk: '', def: ''}}
};
const store = (() => { try { const t = '__r6'; localStorage.setItem(t, t); localStorage.removeItem(t); return localStorage; } catch { const m = {}; return {getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }}; } })();
let S = Object.assign({}, defaults, safeParse(store.getItem(KEY)));
S.banned = (S.banned || []).filter(n => OP[n]);
S.lineup = (S.lineup || []).filter(n => OP[n]);
S.enemy = {atk: ((S.enemy || {}).atk || []).filter(n => OP[n]), def: ((S.enemy || {}).def || []).filter(n => OP[n])};
if (!MAP[S.cMap]) S.cMap = S.map || 'bank';
{ const q = S.queue || {}, five = a => [0,1,2,3,4].map(i => (Array.isArray(a) && OP[a[i]]) ? a[i] : '');
  S.queue = {map: MAP[q.map] ? q.map : (S.map || 'bank'), site: Object.assign({atk: '', def: ''}, q.site || {}),
    party: [1,2,3,4,5].includes(q.party) ? q.party : 1, picks: {atk: five((q.picks || {}).atk), def: five((q.picks || {}).def)},
    active: Number.isInteger(q.active) ? Math.min(4, Math.max(0, q.active)) : 0}; }
if (!MAP[S.map]) S.map = 'bank';
if (!MAP[S.banMap]) S.banMap = 'bank';
function safeParse(t){ try { return JSON.parse(t) || {}; } catch { return {}; } }
function save(){ try { store.setItem(KEY, JSON.stringify(S)); } catch {} }

/* ============================================================
 * Helpers
 * ============================================================ */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const banned = n => S.banned.includes(n);
const TIER_PTS = {S:3, A:2, B:1, C:0};
const sideName = s => s === 'atk' ? 'Attack' : 'Defense';
const other = s => s === 'atk' ? 'def' : 'atk';
const initials = n => n.replace(/[^A-Za-zÀ-ÿ ]/g,'').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || n[0];

function stat(n){
  const o = OP[n], v = S.ov[n] || {};
  return { pr: v.pr ?? o.pr, wr: v.wr ?? o.wr };
}
/* A single "how good is this op in general" number, used across advisors. */
function metaWeight(n){
  const o = OP[n], st = stat(n);
  return TIER_PTS[o.t] * 0.6 + (st.wr - 50) * 0.8 + st.pr / 30 + (o.ban || 0) / 40;
}
function firstAlt(n){ return (OP[n].alt || []).find(a => !banned(a) && OP[a]) || null; }
function synergyOf(a, b){
  for (const [x, y, v, why] of R6.synergies) if ((x === a && y === b) || (x === b && y === a)) return {v, why};
  return null;
}
function antiOf(a, b){
  for (const [x, y, why] of R6.antiSynergies) if ((x === a && y === b) || (x === b && y === a)) return {why};
  return null;
}
function partners(n){
  return R6.synergies.filter(([a,b]) => a === n || b === n).map(([a,b,v,why]) => ({op: a === n ? b : a, v, why}));
}
function lineupSynergy(list){
  let score = 0; const pairs = [], antis = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++){
    const s = synergyOf(list[i], list[j]); if (s){ score += s.v; pairs.push({a:list[i], b:list[j], ...s}); }
    const x = antiOf(list[i], list[j]); if (x){ score -= 1.5; antis.push({a:list[i], b:list[j], ...x}); }
  }
  return {score, pairs, antis};
}
/* Effective lineup: banned core ops are swapped for their first available substitute. */
function effectiveLineup(core){
  return core.map(([n, job]) => {
    if (!banned(n)) return {n, job, orig: null};
    const used = new Set(core.map(c => c[0]));
    const alt = (OP[n].alt || []).find(a => !banned(a) && !used.has(a)) || firstAlt(n);
    return {n: alt, job, orig: n};
  });
}

/* Operator thumbnail (Liquipedia). Initials stay underneath and show if the image fails to load. */
const ICONS = R6.icons || {};
function opThumb(n){
  const src = ICONS[n];
  return src ? `<img class="thumb" src="${esc(src)}" alt="" decoding="async" onerror="this.remove()">` : '';
}
function opChip(n, opts = {}){
  const o = OP[n]; if (!o) return `<span class="op">${esc(n)}</span>`;
  const cls = ['op', o.s, banned(n) && !opts.noBan ? 'banned' : '', opts.big ? 'big' : '', opts.cls || ''].join(' ');
  const act = opts.action || 'op-info';
  return `<span class="${cls}" data-action="${act}" data-op="${esc(n)}" ${opts.attrs || ''} title="${esc(opts.title || `${o.g} · ${sideName(o.s)} · Tier ${o.t}`)}">
    <span class="ini">${esc(initials(n))}${opThumb(n)}</span><span class="nm">${esc(n)}</span>${opts.badge || ''}${opts.x ? '<span class="x">×</span>' : ''}</span>`;
}

/* ============================================================
 * Ban bar
 * ============================================================ */
/* Max bans per side. During a game the bar edits your game bans (myAtk/myDef), which cap at GAME_BAN_MAX each. */
const BAN_CAP = 3;
const banSlotFor = n => OP[n].s === 'atk' ? 'myAtk' : 'myDef';
function sideFull(side){
  return S.game.map ? S.game[side === 'atk' ? 'myAtk' : 'myDef'].length >= GAME_BAN_MAX
                    : S.banned.filter(x => OP[x].s === side).length >= BAN_CAP;
}
const canBan = n => !!OP[n] && !banned(n) && !sideFull(OP[n].s);
/* What the recommendations are for: the map (and site, if one is open) of the current tab. */
function banContext(){
  const t = currentTab();
  const map = MAP[(t === 'game' && S.game.map) || mapForTab(t) || S.map] || MAP[S.map] || MAPS[0];
  let site = null;
  if (t === 'strats' && SITE[S.site]) site = SITE[S.site];
  if (t === 'counter' && SITE[S.cSite] && SITE[S.cSite].map === map) site = SITE[S.cSite];
  if (t === 'queue') site = queueSite();
  if (t === 'game' && S.game.map && SITE[S.game.site[S.side]]) site = SITE[S.game.site[S.side]];
  return {map, site};
}
function renderBanBar(){
  $('#banChips').innerHTML = S.banned.length
    ? S.banned.map(n => opChip(n, {x:true, noBan:true, action:'unban', title:`${n} is banned · click to unban`})).join('')
    : '<span class="dim small">No operators banned — tap a recommendation or type a name.</span>';
  const a = S.banned.filter(n => OP[n].s === 'atk').length, d = S.banned.length - a;
  $('#banCount').textContent = S.game.map ? `${a} ATK · ${d} DEF · game bans` : `ATK ${a}/${BAN_CAP} · DEF ${d}/${BAN_CAP}`;
  $('#opList').innerHTML = OPS.filter(o => !banned(o.n)).map(o => `<option value="${esc(o.n)}">${sideName(o.s)}</option>`).join('');
  // ATK mode: ban defenders (helps your attack). DEF mode: ban attackers (protects your defense).
  const banSide = other(S.side), {map, site} = banContext(), full = sideFull(banSide);
  const rec = (site ? rankBans(banSide, [site], [1])
    : banSide === 'def' ? rankBans('def', map.sites, map.sites.map(s => s.pop))
    : rankBans('atk', bestDefSites(map).slice(0, 2).map(r => r.s), [2, 1])).slice(0, 3);
  $('#banRec').innerHTML = `<span class="small muted">Ban ${banSide === 'def' ? 'a defender' : 'an attacker'} · ${esc(map.n)}${site ? ` ${esc(site.f)}` : ''}</span>
    <div class="quick">${rec.map(x => `<button class="qbtn" data-action="ban" data-op="${esc(x.n)}" ${full ? 'disabled' : ''}
      title="${esc(full ? `Max ${BAN_CAP} ${sideName(banSide).toLowerCase()} bans — unban one first` : 'Ban · ' + (x.why.join(' · ') || 'general meta value'))}">${opThumb(x.n) ? `<span class="qi">${opThumb(x.n)}</span>` : ''}${esc(x.n)} <span class="dim">${x.v.toFixed(1)}</span></button>`).join('')}</div>`;
}
function toggleBan(n, force){
  if (!OP[n]) return;
  const on = force ?? !banned(n);
  if (on && !canBan(n)) return;
  if (S.game.map){
    if (on) addGameBan(banSlotFor(n), n);
    else BAN_SLOTS.forEach(k => removeGameBan(k, n));
  } else {
    S.banned = S.banned.filter(x => x !== n);
    if (on) S.banned.push(n);
  }
  save(); renderBanBar(); render();
}
$('#banInput').addEventListener('change', e => {
  const v = e.target.value.trim();
  const hit = OPS.find(o => o.n.toLowerCase() === v.toLowerCase());
  if (hit) toggleBan(hit.n, true);
  e.target.value = '';
});
$('#banClear').addEventListener('click', () => { if (S.game.map) BAN_SLOTS.forEach(k => { S.game[k] = []; }); S.banned = []; save(); renderBanBar(); render(); });

/* ============================================================
 * Global side switch (Attack ⇄ Defense) — drives every tab
 * ============================================================ */
function sideSwitchHTML(side, big){
  return `<button class="side-switch${big ? ' big' : ''}" data-on="${side}" data-action="flip-side" aria-pressed="${side === 'def'}" title="Switch side (S)" aria-label="Switch side, currently ${sideName(side)}">
      <span class="thumb" aria-hidden="true"></span><span class="half atk ${side === 'atk' ? 'on' : ''}">ATK</span><span class="swap" aria-hidden="true">⇄</span><span class="half def ${side === 'def' ? 'on' : ''}">DEF</span></button>`;
}
function renderSideSwitch(){
  document.body.dataset.side = S.side;
  $('#sideSwitch').innerHTML = sideSwitchHTML(S.side, false);
}
/* Point an existing switch at a side; its CSS transitions do the animation. */
function syncSwitch(el, side){
  el.dataset.on = side;
  el.setAttribute('aria-pressed', String(side === 'def'));
  el.setAttribute('aria-label', `Switch side, currently ${sideName(side)}`);
  el.querySelector('.half.atk').classList.toggle('on', side === 'atk');
  el.querySelector('.half.def').classList.toggle('on', side === 'def');
}
function setSide(side){
  if (side !== 'atk' && side !== 'def' || side === S.side) return;
  const y = window.scrollY;
  S.side = side;
  // Mid-game, the other side has its own bombsite: carry it to the other tabs if one is picked.
  if (S.game.map && SITE[S.game.site[side]]) syncGameToTabs();
  save();
  document.body.classList.add('theme-anim'); // red ↔ grey ↔ blue fade; added here so page load doesn't animate
  // The header switch is updated in place, so its slide is a real transition (and reverses smoothly mid-way).
  document.body.dataset.side = side;
  const head = $('#sideSwitch .side-switch');
  if (head) syncSwitch(head, side); else renderSideSwitch();
  // render() rebuilds the view, which would replace the Game tab's big switch. Keep the old element instead,
  // resume it from where its thumb is right now, then point it at the new side so it slides there.
  const oldBig = document.querySelector('.side-switch.big');
  const from = oldBig && [...oldBig.querySelectorAll('.thumb, .swap')].map(e => getComputedStyle(e).transform);
  render();
  const newBig = document.querySelector('.side-switch.big');
  if (oldBig && newBig){
    newBig.replaceWith(oldBig);
    const parts = [...oldBig.querySelectorAll('.thumb, .swap')];
    parts.forEach((e, i) => { e.style.transition = 'none'; e.style.transform = from[i]; });
    oldBig.offsetWidth; // commit the starting point
    parts.forEach(e => { e.style.transition = ''; e.style.transform = ''; });
    syncSwitch(oldBig, side);
  }
  window.scrollTo(0, y); // stay where you were: flipping should feel instant
}
document.addEventListener('keydown', e => {
  if (e.key !== 's' && e.key !== 'S') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target; if (t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
  if (!$('#modal').hidden) return;
  e.preventDefault(); setSide(S.side === 'atk' ? 'def' : 'atk');
});

/* ============================================================
 * Router
 * ============================================================ */
const VIEWS = {game: viewGame, queue: viewQueue, strats: viewStrats, counter: viewCounter, matrix: viewMatrix, bans: viewBans, lineup: viewLineup, ops: viewOps, data: viewData};
function currentTab(){ const t = location.hash.slice(1); return VIEWS[t] ? t : 'strats'; }
function render(){
  const t = currentTab();
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('active', a.dataset.tab === t));
  $('#view').innerHTML = VIEWS[t]();
  afterRender[t] && afterRender[t]();
  updateMapBg(t);
  renderBanBar();
}

/* Blurred, desaturated art of the map you're looking at, behind everything.
 * Tabs without a map context keep the last map shown. Cross-fades between two layers. */
const MAP_IMG = R6.mapImages || {};
const absUrl = p => new URL(p, document.baseURI).href; // CSS vars resolve url() against the stylesheet, so pass absolute URLs
let bgMap = null, bgFront = 0;
function mapForTab(t){
  if (t === 'game') return S.game.map || bgMap;
  if (t === 'strats') return S.map;
  if (t === 'bans') return S.banMap;
  if (t === 'counter') return S.cMap;
  if (t === 'queue') return S.queue.map;
  if (t === 'matrix') return S.mxMap !== 'all' ? S.mxMap : bgMap;
  if (t === 'lineup' && S.luSite && SITE[S.luSite]) return SITE[S.luSite].map.id;
  return bgMap;
}
function updateMapBg(t){
  const id = mapForTab(t);
  if (id === bgMap) return;
  bgMap = id;
  const layers = document.querySelectorAll('.map-bg-layer');
  if (layers.length < 2) return;
  const src = id && MAP_IMG[id];
  const next = layers[1 - bgFront], cur = layers[bgFront];
  const show = () => { next.classList.add('on'); cur.classList.remove('on'); bgFront = 1 - bgFront; };
  if (!src){ next.style.backgroundImage = 'none'; show(); return; }
  const img = new Image();
  img.onload = () => { if (bgMap !== id) return; next.style.backgroundImage = `url("${src}")`; show(); };
  img.onerror = () => { if (bgMap !== id) return; next.style.backgroundImage = 'none'; show(); };
  img.src = src;
}
const afterRender = {};
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
/* Opening a site scrolls its detail into view, since the header no longer stays pinned. */
function revealDetail(){ const d = document.querySelector('#siteDetail'); if (d) d.scrollIntoView({behavior:'smooth', block:'start'}); }

/* ============================================================
 * VIEW: Strats
 * ============================================================ */
function viewStrats(){
  const m = MAP[S.map];
  const site = m.sites.find(s => s.id === S.site) || null;
  return `<div class="split">
    <aside class="panel">
      <h4>Maps (${MAPS.length})</h4>
      <div class="maplist" style="margin-top:8px">
        ${MAPS.map(x => `<button class="${x.id === m.id ? 'on' : ''}" data-action="pick-map" data-id="${x.id}">
          <span>${esc(x.n)}</span>${x.pro ? '<span class="tag pro">Pro</span>' : ''}</button>`).join('')}
      </div>
    </aside>
    <section>
      <div class="panel">
        <div class="spread"><h2>${esc(m.n)} ${m.pro ? '<span class="tag pro">Pro pool</span>' : '<span class="tag">Ranked</span>'}</h2>
          <a class="btn small" href="#bans" data-action="goto-bans" data-id="${m.id}">Ban advice for ${esc(m.n)} →</a></div>
        <p class="muted" style="margin:8px 0 0">${esc(m.note)}</p>
        <div class="sites">${m.sites.map(s => siteCard(s, site)).join('')}</div>
      </div>
      ${site ? siteDetail(site) : `<div class="panel"><p class="muted">Pick a bombsite above to open its ${S.side === 'atk' ? 'attack plan' : 'defense setup'}.</p></div>`}
    </section>
  </div>`;
}
function siteCard(s, cur){
  const sc = siteDefScore(s);
  return `<button class="site ${cur && cur.id === s.id ? 'on' : ''}" data-action="pick-site" data-id="${s.id}">
    <div class="spread"><span><span class="floor">${esc(s.f)}</span><span class="dim small">${'●'.repeat(s.pop)}${'○'.repeat(3 - s.pop)} pick</span></span>
      ${s.verify ? '<span class="tag verify">Verify</span>' : ''}</div>
    <h3>${esc(s.n)}</h3>
    ${s.pos ? (S.side === 'atk'
      ? `<div class="from">Attack from <b style="color:var(--atk-ink)">${esc(s.pos.atk.side)}</b></div>`
      : `<div class="from">Key spot <b style="color:var(--def-ink)">${esc(s.pos.def[0][0])}</b></div>`) : ''}
    <div class="spread small muted"><span>Def strength</span><span>${sc.score.toFixed(1)}/10${sc.delta ? ` <b style="color:${sc.delta > 0 ? 'var(--good)' : 'var(--bad)'}">(${sc.delta > 0 ? '+' : ''}${sc.delta.toFixed(1)})</b>` : ''}</span></div>
    <div class="meter"><i style="width:${Math.max(4, Math.min(100, sc.score * 10))}%"></i></div>
  </button>`;
}
function lineupBlock(core, side){
  const eff = effectiveLineup(core);
  const names = eff.map(e => e.n).filter(Boolean);
  const syn = lineupSynergy(names);
  const slots = eff.map(e => `<div class="slot">
      <div>${e.orig ? `${opChip(e.orig)}<span class="sub-arrow">→</span>${e.n ? opChip(e.n) : '<span class="dim">no sub</span>'}` : opChip(e.n)}</div>
      <div class="job">${esc(e.job)}${e.orig ? ` <span class="tag verify">sub for banned ${esc(e.orig)}</span>` : ''}</div></div>`).join('');
  return `<div class="lineup">${slots}</div>
    <div class="spread" style="margin-top:10px"><span class="muted small">Lineup synergy</span><span class="syn-score">${syn.score.toFixed(1)}</span></div>
    <div class="syn-pairs">${syn.pairs.map(p => `<div class="p"><b>${esc(p.a)} + ${esc(p.b)}</b> <span class="dim">(${'★'.repeat(p.v)})</span> — ${esc(p.why)}</div>`).join('')}
      ${syn.antis.map(p => `<div class="p anti"><b>${esc(p.a)} + ${esc(p.b)}</b> — ${esc(p.why)}</div>`).join('')}
      ${!syn.pairs.length && !syn.antis.length ? '<span class="dim small">No listed synergy pairs in this lineup.</span>' : ''}</div>`;
}
/* Attacking side callout (attack panel). */
function atkSideBlock(s){
  if (!s.pos) return '';
  const a = s.pos.atk;
  return `<div class="callout">
    <h4>Best attacking side</h4>
    <div class="big" style="margin-top:4px">${esc(a.side)}</div>
    <div class="meta">${a.spawn ? `<span class="tag atk">Spawn: ${esc(a.spawn)}</span>` : '<span class="tag">Spawn: pick the closest to this side</span>'}</div>
    <p class="muted small" style="margin:6px 0 0">${esc(a.why)}</p></div>`;
}
/* Operator names mentioned in a position's "who" text; flags banned ones with their substitute. */
function whoWithBans(who){
  const hits = OPS.filter(o => new RegExp(`(^|[^A-Za-zÀ-ÿ])${o.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-zÀ-ÿ]|$)`).test(who) && banned(o.n));
  return esc(who) + hits.map(o => ` <span class="tag verify">${esc(o.n)} banned → ${esc(firstAlt(o.n) || 'any anchor')}</span>`).join('');
}
/* Best defensive positions (defense panel). */
function defPosBlock(s){
  if (!s.pos) return '';
  return `<div class="callout def">
    <h4>Best defensive positions</h4>
    <div class="positions">${s.pos.def.map(([spot, who, hold], i) => `<div class="pos">
      <span class="num ${i === 0 ? 'key' : ''}" title="${i === 0 ? 'Key position' : ''}">${i + 1}</span>
      <div><div class="spot">${esc(spot)}${i === 0 ? ' <span class="tag atk">Key</span>' : ''}</div>
        <div class="who">${whoWithBans(who)}</div><div class="hold">${esc(hold)}</div></div></div>`).join('')}</div></div>`;
}
/* Operators as one tidy list: each item = operator + its meta quadrant, in a single unit.
 * Sorted Meta → Gem → Over → Niche so the strongest options read first; banned ops sink to the end. */
const QORDER = {meta:0, gem:1, over:2, avoid:3};
function opList(names, site){
  const items = names.filter(n => OP[n]).map(n => {
    const q = quadrantOf(n, site); const key = Object.keys(QUADS).find(k => QUADS[k] === q) || 'avoid';
    return {n, q, key};
  }).sort((a, b) => (banned(a.n) - banned(b.n)) || (QORDER[a.key] - QORDER[b.key]));
  if (!items.length) return '<span class="dim small">—</span>';
  return `<div class="oplist">${items.map(({n, q, key}) =>
    opChip(n, {cls:'row-item', badge: q ? `<span class="q q-${key}" title="${esc(q.name)}">${q.short}</span>` : ''})).join('')}</div>`;
}
function quadBadge(n, site){
  const q = quadrantOf(n, site);
  return q ? `<span class="tag" style="color:${q.color}">${q.short}</span>` : '';
}
function siteDetail(s){
  const atkBanned = s.a.core.filter(([n]) => banned(n)).map(([n]) => n);
  const defBanned = s.d.core.filter(([n]) => banned(n)).map(([n]) => n);
  const threatsA = s.a.threats.filter(n => !banned(n));
  const threatsD = s.d.threats.filter(n => !banned(n));
  const atk = S.side === 'atk';
  const head = `<div class="spread"><div><h2><span style="color:var(--signal)">${esc(s.f)}</span> ${esc(s.n)}</h2>
      <p class="muted small" style="margin:4px 0 0">${atk ? `Attack · ${esc(s.a.name)}` : 'Defense setup'} · <span class="dim">press <kbd>S</kbd> or use the side switch to flip</span></p></div>
      <div class="row">${s.verify ? '<span class="tag verify">Verify in customs</span>' : ''}
        <a class="btn small" href="#matrix" data-action="goto-matrix" data-id="${s.id}">Site meta matrix →</a></div></div>`;

  // Compact read on the enemy side, so you don't need the other panel open.
  const enemyAtk = s.pos ? `<div class="enemy"><h4>Expect the attack from</h4>
      <div class="big">${esc(s.pos.atk.side)}</div><p class="small muted" style="margin:4px 0 0">${esc(s.pos.atk.why)}</p></div>` : '';
  const enemyDef = s.pos ? `<div class="enemy"><h4>Expect defenders at</h4>
      <ul class="enemy-list">${s.pos.def.map(([spot, who]) => `<li><b>${esc(spot)}</b> <span class="dim">· ${esc(who)}</span></li>`).join('')}</ul></div>` : '';

  const body = atk ? `
    <div class="side-cols">
      <div class="stack">
        ${atkSideBlock(s)}
        ${atkBanned.length ? `<div class="alert">Banned: ${atkBanned.map(esc).join(', ')}. Substitutes filled in.</div>` : ''}
        <h4>Lineup</h4>
        ${lineupBlock(s.a.core, 'atk')}
      </div>
      <div class="stack">
        <h4>Execute</h4>
        <ol class="steps">${s.a.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <dl class="kv"><dt>Plant</dt><dd>${esc(s.a.plant)}</dd>
          <dt>Flex picks</dt><dd>${opList(s.a.flex, s)}</dd>
          <dt>Defenders to fear</dt><dd>${opList(s.a.threats, s)}</dd></dl>
        ${threatsA.length ? `<div class="alert info">Ban suggestion: <b>${esc(threatsA[0])}</b>${threatsA[1] ? ` or <b>${esc(threatsA[1])}</b>` : ''}.</div>` : `<div class="alert ok">All key defensive threats here are already banned.</div>`}
        ${enemyDef}
      </div>
    </div>` : `
    <div class="side-cols">
      <div class="stack">
        ${defPosBlock(s)}
        ${defBanned.length ? `<div class="alert">Banned: ${defBanned.map(esc).join(', ')}. Substitutes filled in.</div>` : ''}
        <h4>Lineup</h4>
        ${lineupBlock(s.d.core, 'def')}
      </div>
      <div class="stack">
        <h4>Setup</h4>
        <p style="margin:0">${esc(s.d.setup)}</p>
        <dl class="kv"><dt>Reinforcements</dt><dd>${esc(s.d.reinf)}</dd>
          <dt>Flex picks</dt><dd>${opList(s.d.flex, s)}</dd>
          <dt>Attackers to fear</dt><dd>${opList(s.d.threats, s)}</dd></dl>
        <h4>Tips</h4><ul class="tips">${s.d.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        ${threatsD.length ? `<div class="alert info">Ban suggestion: <b>${esc(threatsD[0])}</b>${threatsD[1] ? ` or <b>${esc(threatsD[1])}</b>` : ''}.</div>` : `<div class="alert ok">All key attacking threats here are already banned.</div>`}
        ${enemyAtk}
      </div>
    </div>`;

  return `<div class="panel ${S.side} stack" id="siteDetail" style="margin-top:16px;scroll-margin-top:12px">${head}<hr style="margin:4px 0">${body}</div>`;
}

/* ============================================================
 * Pick-Win Matrix (Meta quadrants)
 * ============================================================ */
const QUADS = {
  meta:  {name:'Meta picks',        short:'META',  color:'var(--q-meta)',  desc:'High pick, high win. The core of the current meta: ban or plan around them.'},
  gem:   {name:'Hidden gems',       short:'GEM',   color:'var(--q-gem)',   desc:'Low pick, high win. Under-used but effective: good counter-picks.'},
  over:  {name:'Overrated / comfort', short:'OVER', color:'var(--q-over)',  desc:'High pick, low win. Popular but under-performing: do not over-ban.'},
  avoid: {name:'Niche / avoid',     short:'NICHE', color:'var(--q-avoid)', desc:'Low pick, low win. Situational picks only.'}
};
/* Context-adjusted pick/win for an operator on a site (or map, or global). */
function ctxStat(n, ctx){
  const o = OP[n]; const base = stat(n);
  let pr = base.pr, wr = base.wr;
  const sites = ctx.site ? [ctx.site] : ctx.map ? ctx.map.sites : null;
  if (sites){
    let sp = 0, sw = 0;
    sites.forEach(s => {
      const mine = o.s === 'atk' ? s.a : s.d, theirs = o.s === 'atk' ? s.d : s.a;
      const core = mine.core.some(c => c[0] === n), flex = mine.flex.includes(n), threat = theirs.threats.includes(n);
      let p = pr, w = wr;
      if (core){ p = pr * 1.6 + 4; w += 1.0; }
      else if (flex){ p = pr * 1.25 + 1; w += 0.4; }
      else { p = pr * 0.8; w -= 0.3; }
      if (threat) w += 0.6;
      sp += p; sw += w;
    });
    pr = sp / sites.length; wr = sw / sites.length;
  }
  let synAdj = 0;
  if (ctx.syn){
    partners(n).forEach(p => { if (banned(p.op)) synAdj -= 0.35 * p.v; });
    // counters on the other side being banned makes this op stronger
    OPS.forEach(x => { if (x.s !== o.s && banned(x.n) && x.c.includes(n)) synAdj += 0.25; });
    wr += synAdj;
  }
  return {pr: Math.max(0.5, Math.min(100, pr)), wr, synAdj};
}
function median(a){ const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
function matrixData(side, ctx){
  const pts = OPS.filter(o => o.s === side).map(o => ({n:o.n, ...ctxStat(o.n, ctx), banned: banned(o.n)}));
  const live = pts.filter(p => !p.banned);
  const mx = median(live.map(p => p.pr)), my = median(live.map(p => p.wr));
  pts.forEach(p => { p.q = p.pr >= mx ? (p.wr >= my ? 'meta' : 'over') : (p.wr >= my ? 'gem' : 'avoid'); });
  return {pts, mx, my};
}
function quadrantOf(n, site){
  const o = OP[n]; if (!o) return null;
  const d = matrixData(o.s, {site, syn:true});
  const p = d.pts.find(x => x.n === n);
  return p ? QUADS[p.q] : null;
}
function matrixSVG(data, side){
  const W = 860, H = 520, P = {l:56, r:24, t:24, b:48};
  const xs = data.pts.map(p => p.pr), ys = data.pts.map(p => p.wr);
  const x0 = 0, x1 = Math.max(...xs) * 1.08 + 2;
  const y0 = Math.min(...ys) - 0.4, y1 = Math.max(...ys) + 0.4;
  const X = v => P.l + (v - x0) / (x1 - x0) * (W - P.l - P.r);
  const Y = v => H - P.b - (v - y0) / (y1 - y0) * (H - P.t - P.b);
  const col = side === 'atk' ? 'var(--atk)' : 'var(--def)';
  let g = '';
  for (let t = 0; t <= x1; t += 10) g += `<line class="grid" x1="${X(t)}" x2="${X(t)}" y1="${P.t}" y2="${H - P.b}"/><text x="${X(t)}" y="${H - P.b + 16}" text-anchor="middle" fill="var(--muted)">${t}%</text>`;
  for (let t = Math.ceil(y0); t <= y1; t += 1) g += `<line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${P.l - 8}" y="${Y(t) + 4}" text-anchor="end" fill="var(--muted)">${t}%</text>`;
  const q = (k, x, y, anchor) => `<text class="qlabel" x="${x}" y="${y}" text-anchor="${anchor}" fill="${QUADS[k].color}">${QUADS[k].name}</text>`;
  // Greedy label placement: try right, then above/below; hide the label (tooltip remains) if all collide.
  const boxes = data.pts.map(p => ({x: X(p.pr) - 7, y: Y(p.wr) - 7, w: 14, h: 14}));
  const hit = (b) => boxes.some(o => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
  const label = {};
  data.pts.slice().sort((a, b) => (a.banned - b.banned) || (b.pr - a.pr)).forEach(p => {
    const w = p.n.length * 6.2, cx = X(p.pr), cy = Y(p.wr);
    const tries = [[cx + 9, cy + 4, 'start'], [cx - 9, cy + 4, 'end'], [cx + 7, cy - 8, 'start'], [cx + 7, cy + 15, 'start']];
    for (const [tx, ty, anc] of tries){
      const b = {x: anc === 'end' ? tx - w : tx, y: ty - 10, w, h: 12};
      if (b.x + b.w > W - 2 || b.x < P.l) continue;
      if (!hit(b)){ boxes.push(b); label[p.n] = `<text x="${tx}" y="${ty}" text-anchor="${anc}">${esc(p.n)}</text>`; break; }
    }
  });
  const pts = data.pts.slice().sort((a, b) => a.banned - b.banned).map(p => {
    const c = p.banned ? 'var(--bad)' : QUADS[p.q].color;
    return `<g class="pt" data-action="op-info" data-op="${esc(p.n)}" opacity="${p.banned ? .45 : 1}">
      <title>${esc(p.n)} — pick ${p.pr.toFixed(1)}% · win ${p.wr.toFixed(2)}%${p.synAdj ? ` (bans/synergy ${p.synAdj > 0 ? '+' : ''}${p.synAdj.toFixed(2)})` : ''}${p.banned ? ' · BANNED' : ''}</title>
      <circle cx="${X(p.pr)}" cy="${Y(p.wr)}" r="${p.banned ? 5 : 6.5}" fill="${c}" stroke="${p.banned ? '#41454D' : p.q === 'over' ? 'var(--signal)' : p.q === 'avoid' ? '#6E737C' : '#0C0D0F'}" stroke-width="1.5"/>
      ${p.banned ? `<text x="${X(p.pr)}" y="${Y(p.wr) + 3.5}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">×</text>` : ''}
      ${label[p.n] || ''}</g>`;
  }).join('');
  return `<svg class="matrix" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pick-Win matrix">
    ${g}
    <line class="axis" x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}"/><line class="axis" x1="${P.l}" x2="${P.l}" y1="${P.t}" y2="${H - P.b}"/>
    <line class="qline" x1="${X(data.mx)}" x2="${X(data.mx)}" y1="${P.t}" y2="${H - P.b}"/>
    <line class="qline" x1="${P.l}" x2="${W - P.r}" y1="${Y(data.my)}" y2="${Y(data.my)}"/>
    ${q('gem', P.l + 10, P.t + 16, 'start')}${q('meta', W - P.r - 10, P.t + 16, 'end')}
    ${q('avoid', P.l + 10, H - P.b - 10, 'start')}${q('over', W - P.r - 10, H - P.b - 10, 'end')}
    ${pts}
    <text x="${(W + P.l) / 2}" y="${H - 8}" text-anchor="middle" fill="var(--muted)">Pick / presence rate →</text>
    <text transform="translate(14 ${(H) / 2}) rotate(-90)" text-anchor="middle" fill="var(--muted)">Win rate →</text>
  </svg>`;
}
function viewMatrix(){
  const map = S.mxMap === 'all' ? null : MAP[S.mxMap];
  const site = map && S.mxSite !== 'all' ? map.sites.find(s => s.id === S.mxSite) : null;
  const ctx = {map, site, syn: S.mxSyn};
  const data = matrixData(S.side, ctx);
  const byQ = k => data.pts.filter(p => p.q === k && !p.banned).sort((a, b) => b.wr - a.wr);
  const scope = site ? `${map.n} · ${site.f} ${site.n}` : map ? `${map.n} (all sites)` : 'All maps (global)';
  return `<div class="panel">
    <div class="spread"><div><h2>Pick-Win Matrix</h2><p class="muted" style="margin:4px 0 0">${esc(scope)} · ${sideName(S.side)}. Quadrants split at the median of non-banned operators.</p></div>
      <div class="row">
        <label class="ctl">Map<select data-action="mx-map">${['all', ...MAPS.map(m => m.id)].map(id => `<option value="${id}" ${S.mxMap === id ? 'selected' : ''}>${id === 'all' ? 'All maps' : esc(MAP[id].n)}</option>`).join('')}</select></label>
        <label class="ctl">Bombsite<select data-action="mx-site" ${map ? '' : 'disabled'}>${['all', ...(map ? map.sites.map(s => s.id) : [])].map(id => `<option value="${id}" ${S.mxSite === id ? 'selected' : ''}>${id === 'all' ? 'All sites' : esc(SITE[id].f + ' ' + SITE[id].n)}</option>`).join('')}</select></label>
        <label class="row small muted"><input type="checkbox" data-action="mx-syn" ${S.mxSyn ? 'checked' : ''}> Apply bans &amp; synergies</label>
      </div></div>
    <div class="matrix-wrap" style="margin-top:14px">${matrixSVG(data, S.side)}</div>
    <div class="quads">${['meta','gem','over','avoid'].map(k => `<div class="quad">
      <h4><i style="background:${QUADS[k].color}"></i>${QUADS[k].name}</h4>
      <p class="small muted" style="margin:6px 0 0">${QUADS[k].desc}</p>
      <div class="chips">${byQ(k).map(p => opChip(p.n)).join('') || '<span class="dim small">—</span>'}</div></div>`).join('')}</div>
    <p class="small dim" style="margin-top:12px">Site context: an operator in the site's core lineup gets a higher pick and win estimate, flex picks a smaller boost, and the other side's "threat" list adds win rate. With "Apply bans & synergies" on, an operator loses win rate when its synergy partners are banned and gains it when the operators that counter it are banned.</p>
  </div>`;
}

/* ============================================================
 * Ban Advisor
 * ============================================================ */
/* Defensive strength of a site given current bans (0–10). */
function siteDefScore(s){
  let score = s.bias + s.pop * 0.3, why = [];
  s.d.core.forEach(([n]) => { if (banned(n)){ const alt = firstAlt(n); const d = alt ? -0.8 : -1.6; score += d; why.push(`${n} banned (${alt ? 'sub ' + alt : 'no sub'}) ${d}`); } });
  s.d.flex.forEach(n => { if (banned(n)){ score -= 0.2; why.push(`${n} (flex) banned -0.2`); } });
  s.a.core.forEach(([n]) => { if (banned(n)){ score += 1.0; why.push(`Attack loses ${n} +1.0`); } });
  s.d.threats.forEach(n => { if (banned(n)){ score += 0.6; why.push(`Threat ${n} banned +0.6`); } });
  const base = s.bias + s.pop * 0.3;
  score = Math.max(0, Math.min(10, score));
  return {score, delta: score - Math.min(10, base), why};
}
/* How much an operator of `side` threatens the OTHER team on a given site. */
function threatOnSite(n, s){
  const o = OP[n], mine = o.s === 'atk' ? s.a : s.d, theirs = o.s === 'atk' ? s.d : s.a;
  let v = 0, why = [];
  if (mine.core.some(c => c[0] === n)){ v += 3; why.push('core on site'); }
  else if (mine.flex.includes(n)){ v += 1.2; why.push('flex on site'); }
  if (theirs.threats.includes(n)){ v += 2; why.push(o.s === 'atk' ? 'breaks this setup' : 'hurts this attack'); }
  return {v, why};
}
function rankBans(side, sites, weights){
  const wsum = weights.reduce((a, b) => a + b, 0) || 1;
  return OPS.filter(o => o.s === side && !banned(o.n)).map(o => {
    let v = 0; const why = new Set(), cnt = {};
    sites.forEach((s, i) => { const t = threatOnSite(o.n, s); v += t.v * weights[i] / wsum; t.why.forEach(w => cnt[w] = (cnt[w] || 0) + 1); });
    Object.entries(cnt).sort((a, b) => b[1] - a[1]).forEach(([w, c]) => why.add(sites.length > 1 ? `${w} (${c}/${sites.length} sites)` : w));
    const mw = metaWeight(o.n); v += mw;
    if (o.t === 'S') why.add('S-tier');
    if ((o.ban || 0) >= 10) why.add(`${o.ban}% ban rate`);
    // your counters to this op are banned → it becomes more dangerous
    const lostCounters = OPS.filter(x => x.s !== side && banned(x.n) && x.c.includes(o.n)).map(x => x.n);
    if (lostCounters.length){ v += 0.7 * lostCounters.length; why.add(`its counter ${lostCounters.join('/')} is banned`); }
    // its synergy partners are banned → less dangerous
    const lostPartners = partners(o.n).filter(p => banned(p.op));
    lostPartners.forEach(p => { v -= 0.3 * p.v; });
    if (lostPartners.length) why.add(`partner ${lostPartners.map(p => p.op).join('/')} banned`);
    // the more of the other side it counters, the stronger the ban
    const counters = o.c.filter(c => !banned(c)).length;
    if (counters >= 6){ v += 0.4; why.add(`counters ${counters} ops`); }
    return {n: o.n, v, why: [...why]};
  }).sort((a, b) => b.v - a.v);
}
function bestDefSites(map){
  return map.sites.map(s => ({s, ...siteDefScore(s)})).sort((a, b) => b.score - a.score);
}
function rankList(list, top = 6){
  const max = Math.max(...list.slice(0, top).map(x => x.v), 1);
  return `<div class="rank">${list.slice(0, top).map((x, i) => `<div class="r ${i === 0 ? 'top' : ''}">
    <span class="n">${i + 1}</span>${opChip(x.n)}<span class="why">${esc(x.why.join(' · ') || 'general meta value')}</span>
    <span class="sc">${x.v.toFixed(1)}</span></div>`).join('')}</div>`;
}
function viewBans(){
  const map = MAP[S.banMap];
  const ranked = bestDefSites(map);
  let primary, secondary, ctxText, siteBlock = '';
  if (S.side === 'atk'){
    // Attacking: the site is usually unknown at ban phase → "No bombsite" = weighted over all sites by likelihood.
    const site = S.banSite !== 'none' ? map.sites.find(s => s.id === S.banSite) : null;
    const sites = site ? [site] : map.sites;
    const weights = site ? [1] : map.sites.map(s => s.pop * Math.max(1, siteDefScore(s).score));
    primary = {title: 'Ban this DEFENDER', sub: site ? `Most dangerous to your attack on ${site.f} ${site.n}.` : 'No bombsite known: weighted by how likely each site is to be defended.', list: rankBans('def', sites, weights)};
    const top2 = ranked.slice(0, 2).map(r => r.s);
    secondary = {title: 'Ban this ATTACKER', sub: `For your defensive half, protecting your best sites (${top2.map(s => s.n).join(' & ')}).`, list: rankBans('atk', top2, [2, 1])};
    ctxText = site ? `Attacking ${map.n} · ${site.f} ${site.n}` : `Attacking ${map.n} · no bombsite selected (map-wide)`;
  } else {
    const chosen = S.banDefSite !== 'auto' ? map.sites.find(s => s.id === S.banDefSite) : null;
    const focus = chosen ? [chosen] : ranked.slice(0, 2).map(r => r.s);
    primary = {title: 'Ban this ATTACKER', sub: chosen ? `Most dangerous to your setup on ${chosen.f} ${chosen.n}.` : `Protects your two best sites: ${focus.map(s => s.n).join(' & ')}.`, list: rankBans('atk', focus, chosen ? [1] : [2, 1])};
    secondary = {title: 'Ban this DEFENDER', sub: 'For your attacking half (map-wide, weighted by likely sites).', list: rankBans('def', map.sites, map.sites.map(s => s.pop))};
    ctxText = `Defending ${map.n} · ${chosen ? chosen.f + ' ' + chosen.n : 'best bombsites (auto)'}`;
  }
  siteBlock = `<div class="panel">
    <div class="spread"><h3>Best bombsites to defend</h3><span class="muted small">Re-ranked live with the current bans</span></div>
    <div class="rank sitesrank" style="margin-top:10px">${ranked.map((r, i) => `<div class="r ${i === 0 ? 'top' : ''}">
      <span class="n">${i + 1}</span>
      <div><b>${esc(r.s.f)} ${esc(r.s.n)}</b> ${r.s.verify ? '<span class="tag verify">Verify</span>' : ''}
        ${r.s.pos ? `<div class="small"><span class="muted">Key position:</span> ${esc(r.s.pos.def[0][0])} <span class="dim">(${esc(r.s.pos.def[0][1])})</span> · <span class="muted">Attack expected from:</span> ${esc(r.s.pos.atk.side)}</div>` : ''}
        <div class="why">${esc(r.why.join(' · ') || 'No bans affect this site')}</div></div>
      <div class="meter good"><i style="width:${r.score * 10}%"></i></div>
      <span class="sc">${r.score.toFixed(1)}</span></div>`).join('')}</div></div>`;

  const siteOpts = S.side === 'atk'
    ? `<label class="ctl">Bombsite<select data-action="ban-site"><option value="none" ${S.banSite === 'none' ? 'selected' : ''}>No bombsite (unknown, map-wide)</option>${map.sites.map(s => `<option value="${s.id}" ${S.banSite === s.id ? 'selected' : ''}>${esc(s.f + ' ' + s.n)}</option>`).join('')}</select></label>`
    : `<label class="ctl">Site you will defend<select data-action="ban-defsite"><option value="auto" ${S.banDefSite === 'auto' ? 'selected' : ''}>Best bombsites (auto)</option>${map.sites.map(s => `<option value="${s.id}" ${S.banDefSite === s.id ? 'selected' : ''}>${esc(s.f + ' ' + s.n)}</option>`).join('')}</select></label>`;

  const block = b => `<div class="panel"><h3>${b.title}</h3><p class="muted small" style="margin:4px 0 10px">${esc(b.sub)}</p>${rankList(b.list)}
    <div class="row" style="margin-top:10px"><button class="btn small primary" data-action="ban-top" data-op="${esc(b.list[0]?.n || '')}">Ban #1 (${esc(b.list[0]?.n || '—')})</button></div></div>`;

  return `<div class="panel">
    <div class="spread"><div><h2>Ban Advisor</h2><p class="muted" style="margin:4px 0 0">${esc(ctxText)}. Ranked: each team bans 1 attacker + 1 defender.</p></div>
      <div class="row">
        <label class="ctl">Map<select data-action="ban-map">${MAPS.map(m => `<option value="${m.id}" ${S.banMap === m.id ? 'selected' : ''}>${esc(m.n)}</option>`).join('')}</select></label>
        ${siteOpts}
      </div></div>
    <p class="small dim" style="margin:10px 0 0">Bans already in the bar above are excluded and change the ranking: if your counter to an operator is banned, that operator moves up; if its synergy partner is banned, it moves down. Click any chip to ban or unban it.</p>
  </div>
  ${S.side === 'def' ? `<div style="margin-top:16px">${siteBlock}</div>` : ''}
  ${S.side === 'atk' && S.banSite !== 'none' && SITE[S.banSite] ? `<div class="grid2" style="margin-top:16px"><div class="panel">${atkSideBlock(SITE[S.banSite])}</div><div class="panel">${defPosBlock(SITE[S.banSite])}<p class="small dim" style="margin:8px 0 0">Where to expect the defenders on this site.</p></div></div>` : ''}
  ${S.side === 'def' && S.banDefSite !== 'auto' && SITE[S.banDefSite] ? `<div class="grid2" style="margin-top:16px"><div class="panel">${defPosBlock(SITE[S.banDefSite])}</div><div class="panel">${atkSideBlock(SITE[S.banDefSite])}<p class="small dim" style="margin:8px 0 0">Where to expect the attack from on this site.</p></div></div>` : ''}
  <div class="grid2" style="margin-top:16px">${block(primary)}${block(secondary)}</div>
  ${S.side === 'atk' ? `<div style="margin-top:16px">${siteBlock}</div>` : ''}`;
}

/* ============================================================
 * Synergy / Lineup Builder
 * ============================================================ */
const ROLE_REQ = {
  atk: [['Hard breach', ['hardbreach']], ['Breach support', ['breachsupport']], ['Intel / anti-roam', ['intel','antiroam']], ['Utility clear / vertical', ['utilityclear','softbreach']], ['Flank / plant support', ['flankwatch','plantsupport']]],
  def: [['Site lock / anchor', ['sitelock','anchor']], ['Anti-breach', ['antibreach']], ['Intel', ['intel']], ['Trap / denial', ['trap','denial','antiproj']], ['Roam / anti-drone', ['roam','antidrone']]]
};
function roleCoverage(side, list){
  return ROLE_REQ[side].map(([label, roles]) => ({label, ok: list.some(n => OP[n].r.some(r => roles.includes(r)))}));
}
function suggestNext(side, list){
  const cov = roleCoverage(side, list);
  const missing = ROLE_REQ[side].filter((_, i) => !cov[i].ok).flatMap(x => x[1]);
  return OPS.filter(o => o.s === side && !banned(o.n) && !list.includes(o.n)).map(o => {
    let v = metaWeight(o.n) * 0.6, why = [];
    list.forEach(m => { const s = synergyOf(o.n, m); if (s){ v += s.v * 1.2; why.push(`+${m}`); } if (antiOf(o.n, m)){ v -= 2; why.push(`clashes with ${m}`); } });
    if (o.r.some(r => missing.includes(r))){ v += 1.8; why.push('fills missing role'); }
    return {n:o.n, v, why};
  }).sort((a, b) => b.v - a.v).slice(0, 8);
}
function viewLineup(){
  const side = S.side;
  const list = S.lineup.filter(n => OP[n].s === side).slice(0, 5);
  const syn = lineupSynergy(list);
  const cov = roleCoverage(side, list);
  const sugg = list.length < 5 ? suggestNext(side, list) : [];
  const bannedIn = list.filter(banned);
  const siteOpts = MAPS.flatMap(m => m.sites.map(s => `<option value="${s.id}" ${S.luSite === s.id ? 'selected' : ''}>${esc(m.n + ' · ' + s.f + ' ' + s.n)}</option>`)).join('');
  return `<div class="panel">
    <div class="spread"><div><h2>Synergy Builder</h2><p class="muted" style="margin:4px 0 0">Build a 5-stack, check synergy pairs and role coverage, and get the best next pick. Banned operators are skipped.</p></div>
      <div class="row">
        <label class="ctl">Load a site lineup<select data-action="lu-load"><option value="">—</option>${siteOpts}</select></label>
        <button class="btn" data-action="lu-auto">Auto-complete</button>
        <button class="btn ghost" data-action="lu-clear">Clear</button>
      </div></div>
    <div class="slots" style="margin-top:14px">${[0,1,2,3,4].map(i => `<div class="s">${list[i] ? opChip(list[i], {big:true, action:'lu-remove'}) : '<span class="dim small">empty</span>'}</div>`).join('')}</div>
    ${bannedIn.length ? `<div class="alert" style="margin-top:10px">${bannedIn.map(esc).join(', ')} banned: click to remove, or swap in ${bannedIn.map(n => esc(firstAlt(n) || '—')).join(', ')}.</div>` : ''}
  </div>
  <div class="grid2" style="margin-top:16px">
    <div class="panel stack">
      <div class="spread"><h3>Synergy</h3><span class="syn-score">${syn.score.toFixed(1)}</span></div>
      <div class="syn-pairs">${syn.pairs.map(p => `<div class="p"><b>${esc(p.a)} + ${esc(p.b)}</b> <span class="dim">(${'★'.repeat(p.v)})</span> — ${esc(p.why)}</div>`).join('')}
        ${syn.antis.map(p => `<div class="p anti"><b>${esc(p.a)} + ${esc(p.b)}</b> — ${esc(p.why)}</div>`).join('')}
        ${!syn.pairs.length && !syn.antis.length ? '<span class="dim small">Add operators to see their synergies.</span>' : ''}</div>
      <h4>Role coverage</h4>
      <div class="roles">${cov.map(c => `<span class="role ${c.ok ? 'ok' : 'miss'}">${c.ok ? '✓' : '✕'} ${esc(c.label)}</span>`).join('')}</div>
    </div>
    <div class="panel stack">
      <h3>${list.length < 5 ? 'Best next picks' : 'Lineup complete'}</h3>
      ${sugg.length ? rankList(sugg.map(s => ({n:s.n, v:s.v, why:s.why})), 8).replace(/data-action="op-info"/g, 'data-action="lu-add"') : '<p class="muted">Five operators picked. Remove one to see alternatives.</p>'}
    </div>
  </div>
  <div class="panel" style="margin-top:16px">
    <h4>Operator pool (click to add)</h4>
    <div class="pool" style="margin-top:8px">${OPS.filter(o => o.s === side).map(o => opChip(o.n, {action:'lu-add', cls: list.includes(o.n) ? 'inlineup' : ''})).join('')}</div>
  </div>`;
}

/* ============================================================
 * Counter-pick: enter their comp, get the operators that beat it.
 * ATK mode: their defenders → your attackers. DEF mode: their attackers → your defenders.
 * ============================================================ */
const COMP_MAX = 5;
function counterScore(n, comp, site){
  const o = OP[n]; let v = metaWeight(n) * 0.4; const why = [];
  const hits = comp.filter(e => o.c.includes(e));
  if (hits.length){ v += 2.2 * hits.length; why.push(`counters ${hits.join(', ')}`); }
  const hurt = comp.filter(e => OP[e].c.includes(n));
  if (hurt.length){ v -= 1.6 * hurt.length; why.push(`countered by ${hurt.join(', ')}`); }
  if (o.s === 'atk'){
    // what their comp leans on, beyond direct hard counters
    const roles = comp.flatMap(e => OP[e].r), cnt = (...rs) => roles.filter(r => rs.includes(r)).length;
    const roam = cnt('roam');
    if (roam >= 2 && o.r.some(r => r === 'antiroam' || r === 'flankwatch')){ v += 0.6 * roam; why.push(`${roam} roamers to deal with`); }
    const util = cnt('trap', 'denial', 'antiproj');
    if (util >= 2 && o.r.includes('utilityclear')){ v += 0.5 * util; why.push('clears their utility'); }
    const lock = cnt('sitelock', 'antibreach');
    if (lock >= 2 && o.r.includes('softbreach')){ v += 0.5; why.push('opens vertical play vs a locked site'); }
  }
  if (site){
    const plan = o.s === 'atk' ? site.a : site.d;
    if (plan.core.some(c => c[0] === n)){ v += 1.2; why.push('core on this site'); }
    else if (plan.flex.includes(n)){ v += 0.5; why.push('flex on this site'); }
  }
  return {n, v, why, hits};
}
/* Greedy 5-stack: counter value, with diminishing returns for an enemy already answered,
 * plus role coverage and synergy with the picks so far. */
function counterLineup(side, comp, site){
  const pool = OPS.filter(o => o.s === side && !banned(o.n)).map(o => counterScore(o.n, comp, site));
  const picked = [];
  while (picked.length < 5){
    const names = picked.map(p => p.n), cov = roleCoverage(side, names);
    const missing = ROLE_REQ[side].filter((_, i) => !cov[i].ok).flatMap(x => x[1]);
    const answered = new Set(picked.flatMap(p => p.hits));
    let best = null;
    for (const c of pool){
      if (names.includes(c.n)) continue;
      let v = c.v - 1.1 * c.hits.filter(h => answered.has(h)).length;
      const why = [...c.why];
      if (OP[c.n].r.some(r => missing.includes(r))){ v += 1.5; why.push('fills a missing role'); }
      names.forEach(m => { const s = synergyOf(c.n, m); if (s){ v += s.v * 0.8; why.push(`synergy with ${m}`); } if (antiOf(c.n, m)){ v -= 2; why.push(`clashes with ${m}`); } });
      if (!best || v > best.v) best = {n: c.n, v, why, hits: c.hits};
    }
    if (!best) break;
    picked.push(best);
  }
  const answered = new Set(picked.flatMap(p => p.hits));
  return {picked, unanswered: comp.filter(e => !answered.has(e))};
}
function viewCounter(){
  const side = S.side, enemy = other(side);
  const comp = (S.enemy[side] || []).filter(n => OP[n] && OP[n].s === enemy).slice(0, COMP_MAX);
  const map = MAP[S.cMap] || MAP[S.map] || MAPS[0];
  const site = SITE[S.cSite] && SITE[S.cSite].map === map ? SITE[S.cSite] : null;
  const them = enemy === 'def' ? 'defenders' : 'attackers', us = side === 'atk' ? 'attackers' : 'defenders';

  const head = `<div class="panel">
    <div class="spread"><div><h2>Counter-pick · ${side === 'atk' ? 'your attack vs their defense' : 'your defense vs their attack'}</h2>
      <p class="muted" style="margin:4px 0 0">Add the ${them} you've seen (drones, cams, killfeed, last round). You get the ${us} that beat that comp and a full lineup. Switch ATK ⇄ DEF to flip it.</p></div>
      <div class="row">
        <label class="ctl">Map<select data-action="c-map">${MAPS.map(m => `<option value="${m.id}" ${map.id === m.id ? 'selected' : ''}>${esc(m.n)}</option>`).join('')}</select></label>
        <label class="ctl">Bombsite<select data-action="c-site"><option value="any">Any site</option>${map.sites.map(s => `<option value="${s.id}" ${site === s ? 'selected' : ''}>${esc(s.f + ' ' + s.n)}</option>`).join('')}</select></label>
      </div></div>
    <div class="spread" style="margin-top:14px"><h4>Their ${them} (${comp.length}/${COMP_MAX})</h4>${comp.length ? '<button class="btn small ghost" data-action="c-clear">Clear</button>' : ''}</div>
    <div class="slots" style="margin-top:8px">${[0,1,2,3,4].map(i => `<div class="s">${comp[i] ? opChip(comp[i], {big: true, x: true, noBan: true, action: 'c-remove', title: `Remove ${comp[i]}`}) : '<span class="dim small">?</span>'}</div>`).join('')}</div>
    <div class="pool" style="margin-top:12px">${OPS.filter(o => o.s === enemy).map(o => opChip(o.n, {action: 'c-add', cls: comp.includes(o.n) ? 'inlineup' : '', title: banned(o.n) ? `${o.n} is banned` : comp.includes(o.n) ? `Remove ${o.n}` : `Add ${o.n}`})).join('')}</div>
  </div>`;
  if (!comp.length) return head + `<div class="panel" style="margin-top:16px"><p class="muted" style="margin:0">Tap the ${them} you've spotted above, even one or two is enough to start.</p></div>`;

  const {picked, unanswered} = counterLineup(side, comp, site);
  const top = OPS.filter(o => o.s === side && !banned(o.n)).map(o => counterScore(o.n, comp, site)).sort((a, b) => b.v - a.v);
  const answers = comp.map(e => {
    const by = OPS.filter(o => o.s === side && o.c.includes(e)).sort((a, b) => metaWeight(b.n) - metaWeight(a.n));
    return `<div class="ans"><div>${opChip(e, {noBan: true})}</div><div class="ans-by">${by.length
      ? by.slice(0, 5).map(o => opChip(o.n)).join('') + (by.length > 5 ? `<span class="dim small">+${by.length - 5}</span>` : '')
      : '<span class="dim small">No direct counter: play around it</span>'}</div></div>`;
  }).join('');
  const syn = lineupSynergy(picked.map(p => p.n));
  return head + `<div class="grid2" style="margin-top:16px">
    <div class="panel stack">
      <div class="spread"><h3>Best lineup vs this comp</h3><span class="small muted">synergy ${syn.score.toFixed(1)}</span></div>
      ${rankList(picked, 5)}
      ${unanswered.length ? `<div class="alert">Nothing here directly counters <b>${unanswered.map(esc).join(', ')}</b>. Play around ${unanswered.length > 1 ? 'them' : 'it'}.</div>` : `<div class="alert info">Every ${them.slice(0, -1)} you've seen has an answer in this lineup.</div>`}
      <div class="row"><button class="btn small primary" data-action="c-to-lineup" data-ops="${esc(picked.map(p => p.n).join(','))}">Open in Synergy Builder</button></div>
    </div>
    <div class="panel stack">
      <h3>Top counter-picks</h3>
      <p class="muted small" style="margin:0">Each operator on its own, banned ones skipped.${site ? ` Weighted for ${esc(site.f + ' ' + site.n)}.` : ''}</p>
      ${rankList(top, 8)}
    </div>
  </div>
  <div class="panel" style="margin-top:16px">
    <h3>Answers to each of their ${them}</h3>
    <div class="answers" style="margin-top:10px">${answers}</div>
  </div>`;
}

/* ============================================================
 * Queue: quick pick screen for the side you're on.
 * Party slots come first (you + your stack), the rest are random teammates.
 * Autofill picks the empty party slots for the map/site, around everyone already picked.
 * ============================================================ */
const EMPTY5 = () => ['', '', '', '', ''];
function queueSite(){
  const q = S.queue, s = SITE[q.site[S.side]];
  return s && s.map.id === q.map ? s : null;
}
function queueBest(side, picks, site){
  const taken = picks.filter(Boolean);
  const names = taken, cov = roleCoverage(side, names);
  const missing = ROLE_REQ[side].filter((_, i) => !cov[i].ok).flatMap(x => x[1]);
  return OPS.filter(o => o.s === side && !banned(o.n) && !taken.includes(o.n)).map(o => {
    let v = metaWeight(o.n) * 0.6; const why = [];
    if (site){
      const plan = side === 'atk' ? site.a : site.d;
      if (plan.core.some(c => c[0] === o.n)){ v += 2; why.push('core on this site'); }
      else if (plan.flex.includes(o.n)){ v += 0.8; why.push('flex on this site'); }
    }
    names.forEach(m => { const s = synergyOf(o.n, m); if (s){ v += s.v * 1.2; why.push(`synergy with ${m}`); } if (antiOf(o.n, m)){ v -= 2; why.push(`clashes with ${m}`); } });
    if (o.r.some(r => missing.includes(r))){ v += 1.8; why.push('fills a missing role'); }
    return {n: o.n, v, why};
  }).sort((a, b) => b.v - a.v);
}
function queueAutofill(){
  const q = S.queue, side = S.side, picks = q.picks[side], site = queueSite();
  for (let i = 0; i < q.party; i++){
    if (picks[i]) continue;
    const best = queueBest(side, picks, site)[0];
    if (best) picks[i] = best.n;
  }
}
function viewQueue(){
  const q = S.queue, side = S.side, picks = q.picks[side];
  const map = MAP[q.map], site = queueSite();
  const list = picks.filter(Boolean);
  const syn = lineupSynergy(list), cov = roleCoverage(side, list);
  const emptyParty = picks.slice(0, q.party).filter(n => !n).length;
  const next = emptyParty ? queueBest(side, picks, site).slice(0, 5) : [];
  const label = i => i === 0 ? 'You' : i < q.party ? `Party ${i + 1}` : 'Random';
  const slot = (n, i) => `<div class="s qslot ${i < q.party ? 'party' : 'rnd'} ${q.active === i ? 'active' : ''}" data-action="q-slot" data-v="${i}">
      <span class="qlab">${label(i)}</span>
      ${n ? opChip(n, {big: true, x: true, noBan: true, action: 'q-clear', attrs: `data-v="${i}"`, title: `Remove ${n}`}) : `<span class="dim small">${i < q.party ? 'pick or autofill' : 'their pick'}</span>`}</div>`;
  const bannedIn = list.filter(banned);
  return `<div class="panel">
    <div class="spread"><div><h2>Queue · ${side === 'atk' ? 'Attack' : 'Defense'}</h2>
      <p class="muted" style="margin:4px 0 0">Pick the map and site, set your party size, and pick your operators. Autofill picks the rest of your party; add your random teammates' picks when you see them.</p></div>
      <div class="row">
        <label class="ctl">Map<select data-action="q-map">${MAPS.map(m => `<option value="${m.id}" ${q.map === m.id ? 'selected' : ''}>${esc(m.n)}</option>`).join('')}</select></label>
        <label class="ctl">Bombsite<select data-action="q-site"><option value="">${side === 'atk' ? 'Unknown' : 'Any'}</option>${map.sites.map(s => `<option value="${s.id}" ${site === s ? 'selected' : ''}>${esc(s.f + ' ' + s.n)}</option>`).join('')}</select></label>
      </div></div>
    <div class="row" style="margin-top:14px;justify-content:space-between">
      <div class="row"><span class="small muted">Party size</span>
        <div class="seg">${[1,2,3,4,5].map(k => `<button class="${q.party === k ? 'on ' + side : ''}" data-action="q-party" data-v="${k}">${k}</button>`).join('')}</div></div>
      <div class="row">
        <button class="btn primary" data-action="q-auto" ${emptyParty ? '' : 'disabled'}>Autofill party${emptyParty ? ` (${emptyParty})` : ''}</button>
        <button class="btn ghost" data-action="q-clear-all" ${list.length ? '' : 'disabled'}>Clear</button>
      </div>
    </div>
    <div class="slots" style="margin-top:12px">${picks.map(slot).join('')}</div>
    ${bannedIn.length ? `<div class="alert" style="margin-top:10px">${bannedIn.map(esc).join(', ')} ${bannedIn.length > 1 ? 'are' : 'is'} banned: tap to remove.</div>` : ''}
  </div>
  <div class="grid2" style="margin-top:16px">
    <div class="panel stack">
      <div class="spread"><h3>Your team</h3><span class="syn-score">${syn.score.toFixed(1)}</span></div>
      <div class="roles">${cov.map(c => `<span class="role ${c.ok ? 'ok' : 'miss'}">${c.ok ? '✓' : '✕'} ${esc(c.label)}</span>`).join('')}</div>
      <div class="syn-pairs">${syn.pairs.map(p => `<div class="p"><b>${esc(p.a)} + ${esc(p.b)}</b> — ${esc(p.why)}</div>`).join('')}
        ${syn.antis.map(p => `<div class="p anti"><b>${esc(p.a)} + ${esc(p.b)}</b> — ${esc(p.why)}</div>`).join('')}
        ${!syn.pairs.length && !syn.antis.length ? '<span class="dim small">Pick operators to see synergies.</span>' : ''}</div>
      ${next.length ? `<h4>Best picks for your party</h4>${rankList(next, 5).replace(/data-action="op-info"/g, 'data-action="q-pick"')}` : ''}
    </div>
    <div class="panel">
      <h4>Operators (tap to put in the ${q.active < q.party ? 'selected party slot' : 'selected random slot'})</h4>
      <div class="pool" style="margin-top:8px">${OPS.filter(o => o.s === side).map(o => opChip(o.n, {action: 'q-pick', cls: list.includes(o.n) ? 'inlineup' : '', title: banned(o.n) ? `${o.n} is banned` : list.includes(o.n) ? `Remove ${o.n}` : `Pick ${o.n}`})).join('')}</div>
    </div>
  </div>`;
}

/* ============================================================
 * Game mode: map → side → bans → bombsite → round plan
 * ============================================================ */
/* Game bans ARE the ban bar while a game is running, so every tab adapts. */
const BAN_SLOTS = ['myAtk', 'myDef', 'oppAtk', 'oppDef'];
const GAME_BAN_MAX = 3; // per slot
const gameBans = g => BAN_SLOTS.flatMap(k => g[k] || []);
function applyGameBans(){
  S.banned = [...new Set(gameBans(S.game).filter(n => OP[n]))];
  renderBanBar();
}
function addGameBan(slot, n){
  const list = S.game[slot];
  if (!OP[n] || list.length >= GAME_BAN_MAX || gameBans(S.game).includes(n)) return;
  list.push(n); applyGameBans();
}
function removeGameBan(slot, n){
  S.game[slot] = S.game[slot].filter(x => x !== n); applyGameBans();
}
/* The game's map and your bombsite (for the side you're on) drive every other tab:
 * Strats, Counter-pick, Ban Advisor, Pick-Win Matrix, and the Synergy Builder lineup. */
function syncGameToTabs(){
  const g = S.game; if (!MAP[g.map]) return;
  const id = SITE[g.site[S.side]] && SITE[g.site[S.side]].map.id === g.map ? g.site[S.side] : '';
  S.map = g.map; S.site = id || null;
  S.banMap = g.map;
  if (S.side === 'atk') S.banSite = id || 'none'; else S.banDefSite = id || 'auto';
  S.mxMap = g.map; S.mxSite = id || 'all';
  S.cMap = g.map; S.cSite = id || 'any';
  if (id){
    const s = SITE[id]; S.luSite = id;
    S.lineup = [...S.lineup.filter(n => OP[n].s !== S.side), ...effectiveLineup((S.side === 'atk' ? s.a : s.d).core).map(x => x.n).filter(Boolean)];
  }
}
function gameStep(n, title, done, body, aside = ''){
  return `<section class="panel gstep ${done ? 'done' : ''}">
    <div class="spread"><h3><span class="gnum">${done ? '✓' : n}</span>${title}</h3>${aside}</div>
    <div class="gbody">${body}</div></section>`;
}
function banSelect(action, side, val, exclude){
  const opts = OPS.filter(o => o.s === side).map(o => `<option value="${esc(o.n)}" ${val === o.n ? 'selected' : ''} ${exclude.includes(o.n) && val !== o.n ? 'disabled' : ''}>${esc(o.n)}</option>`).join('');
  return `<select data-action="${action}"><option value="">— none —</option>${opts}</select>`;
}
function viewGame(){
  const g = S.game;
  const map = g.map && MAP[g.map];

  // Step 1 — map
  const mapCards = `<div class="mapcards">${MAPS.map(m => `
    <button class="mapcard ${g.map === m.id ? 'on' : ''}" data-action="g-map" data-id="${m.id}" style="${MAP_IMG[m.id] ? `--img:url('${esc(absUrl(MAP_IMG[m.id]))}')` : ''}">
      <span class="mc-name">${esc(m.n)}</span>${m.pro ? '<span class="tag pro">Pro</span>' : ''}</button>`).join('')}</div>`;
  if (!map) return `<div class="game">${gameStep(1, 'Pick the map', false, mapCards)}</div>`;

  const side = S.side; // the global ATK/DEF switch is your side

  // Scoreboard
  const board = `<div class="panel scoreboard ${side}">
    <div class="sb-map" style="${MAP_IMG[map.id] ? `--img:url('${esc(absUrl(MAP_IMG[map.id]))}')` : ''}"><span>${esc(map.n)}</span></div>
    <div class="sb-mid">
      <div class="sb-side">You are <b class="${side}">${side === 'atk' ? 'ATTACKING' : 'DEFENDING'}</b></div>
      <div class="small muted">Switch side below, in the header, or with <kbd>S</kbd></div>
    </div>
    <div class="sb-actions"><button class="btn big" data-action="g-reset">New game</button></div></div>`;

  // Step 2 — side: one big ATK ⇄ DEF toggle
  const sideBody = sideSwitchHTML(side, true);

  // Step 3 — bans
  const taken = gameBans(g);
  const top2 = bestDefSites(map).slice(0, 2).map(r => r.s);
  const recDef = rankBans('def', map.sites, map.sites.map(s => s.pop)).filter(x => !taken.includes(x.n)).slice(0, 3);
  const recAtk = rankBans('atk', top2, [2, 1]).filter(x => !taken.includes(x.n)).slice(0, 3);
  // Each slot: banned operators on top (click to unban), one-click recommendations below, up to GAME_BAN_MAX.
  const quick = (list, slot, full) => `<div class="quick">${list.map(x => `<button class="qbtn" data-action="g-ban" data-slot="${slot}" data-op="${esc(x.n)}" ${full ? 'disabled' : ''} title="${esc(full ? `Max ${GAME_BAN_MAX} bans — unban one first` : 'Ban · ' + x.why.join(' · '))}">${opThumb(x.n) ? `<span class="qi">${opThumb(x.n)}</span>` : ''}${esc(x.n)} <span class="dim">${x.v.toFixed(1)}</span></button>`).join('')}</div>`;
  const banCell = (label, slot, sideOf, list, rec) => {
    const full = list.length >= GAME_BAN_MAX;
    return `<div class="bancell ${sideOf}">
      <div class="spread"><span class="small muted">${label}</span><span class="small ${full ? 'muted' : 'dim'}">${list.length}/${GAME_BAN_MAX}</span></div>
      <div class="gbans">${list.length ? list.map(n => opChip(n, {noBan: true, big: true, x: true, action: 'g-unban', attrs: `data-slot="${slot}"`, title: `${n} is banned · click to unban`})).join('') : '<span class="dim small">No bans yet</span>'}</div>
      ${full ? '' : banSelect('g-ban-sel', sideOf, '', taken).replace('data-action="g-ban-sel"', `data-action="g-ban-sel" data-slot="${slot}"`).replace('— none —', 'Add a ban…')}
      ${rec && rec.length ? `<div class="small dim" style="margin-top:8px">Recommended</div>${quick(rec, slot, full)}` : ''}</div>`;
  };
  const bansBody = `<div class="bangrid">
      <div><h4>Your bans</h4>
        ${banCell('Attacker ban (protects your defense)', 'myAtk', 'atk', g.myAtk, recAtk)}
        ${banCell('Defender ban (helps your attack)', 'myDef', 'def', g.myDef, recDef)}</div>
      <div><h4>Opponent bans</h4>
        ${banCell('Their attacker ban', 'oppAtk', 'atk', g.oppAtk, null)}
        ${banCell('Their defender ban', 'oppDef', 'def', g.oppDef, null)}</div>
    </div>
    <p class="small dim" style="margin:10px 0 0">Click a banned operator to unban it. These bans replace the ban bar for this game, so every tab adapts to them.</p>`;

  // Step 4 — bombsite (per side, remembered across swaps)
  const ranked = bestDefSites(map);
  const chosen = g.site[side];
  let siteBody;
  if (side === 'def'){
    siteBody = `<p class="small muted" style="margin:0 0 8px">Best bombsites to defend with the current bans:</p>
      <div class="rank sitesrank">${ranked.map((r, i) => `<button class="r pick ${chosen === r.s.id ? 'top' : ''}" data-action="g-site" data-id="${r.s.id}">
        <span class="n">${i + 1}</span>
        <div><b>${esc(r.s.f)} ${esc(r.s.n)}</b>${i === 0 ? ' <span class="tag atk">Best</span>' : ''}
          ${r.s.pos ? `<div class="why">Key spot: ${esc(r.s.pos.def[0][0])} · Attack from: ${esc(r.s.pos.atk.side)}</div>` : ''}
          ${r.why.length ? `<div class="why">${esc(r.why.join(' · '))}</div>` : ''}</div>
        <div class="meter good"><i style="width:${r.score * 10}%"></i></div><span class="sc">${r.score.toFixed(1)}</span></button>`).join('')}</div>`;
  } else {
    const w = ranked.map(r => r.s.pop * Math.max(1, r.score)); const tot = w.reduce((a, b) => a + b, 0) || 1;
    siteBody = `<p class="small muted" style="margin:0 0 8px">Which site are you hitting? Before you've scouted, the % is how likely the defense is to be playing each site.</p>
      <div class="rank sitesrank">
        <button class="r pick ${chosen === '' ? 'top' : ''}" data-action="g-site" data-id=""><span class="n">?</span>
          <div><b>Unknown: scout first</b><div class="why">Drone out and use the default plan for the most likely site.</div></div><div></div><span class="sc"></span></button>
        ${ranked.map((r, i) => `<button class="r pick ${chosen === r.s.id ? 'top' : ''}" data-action="g-site" data-id="${r.s.id}">
          <span class="n">${i + 1}</span>
          <div><b>${esc(r.s.f)} ${esc(r.s.n)}</b>${r.s.pos ? `<div class="why">Attack from: ${esc(r.s.pos.atk.side)}</div>` : ''}</div>
          <div class="meter"><i style="width:${Math.round(w[i] / tot * 100)}%"></i></div><span class="sc">${Math.round(w[i] / tot * 100)}%</span></button>`).join('')}
      </div>`;
  }

  // Step 5 — round plan
  const planSite = SITE[chosen] || (side === 'atk' ? ranked[0].s : null);
  const planBody = planSite
    ? `${!chosen ? `<div class="alert info">Site unknown, so this is the plan for the most likely site: <b>${esc(planSite.f)} ${esc(planSite.n)}</b>. Pick the real site in step 4 once you've scouted it.</div>` : ''}${siteDetail(planSite)}`
    : '<p class="muted">Pick a bombsite above to get the round plan.</p>';

  const bansSet = !!(g.myAtk.length && g.myDef.length);
  return `<div class="game">
    ${board}
    ${gameStep(1, `Map: ${esc(map.n)}`, true, mapCards, '<button class="btn small ghost" data-action="g-toggle" data-v="maps">Change</button>').replace('class="gbody"', `class="gbody ${S.gOpen === 'maps' ? '' : 'collapsed'}"`)}
    ${gameStep(2, 'Your side', true, sideBody)}
    ${gameStep(3, 'Bans', bansSet && g.oppAtk.length && g.oppDef.length, bansBody)}
    ${gameStep(4, side === 'def' ? 'Bombsite to defend' : 'Bombsite to attack', !!SITE[chosen], siteBody)}
    ${gameStep(5, `Round plan · ${side === 'atk' ? 'Attack' : 'Defense'}`, false, planBody, `<button class="btn small" data-action="c-from-game">Counter their comp →</button>`)}
  </div>`;
}

/* ============================================================
 * Operators table
 * ============================================================ */
function viewOps(){
  let list = OPS.filter(o => S.opsAll || o.s === S.side);
  const key = S.opsSort;
  const sorters = {
    tier: (a, b) => TIER_PTS[b.t] - TIER_PTS[a.t] || stat(b.n).wr - stat(a.n).wr,
    name: (a, b) => a.n.localeCompare(b.n),
    pr: (a, b) => stat(b.n).pr - stat(a.n).pr,
    wr: (a, b) => stat(b.n).wr - stat(a.n).wr,
    ban: (a, b) => (b.ban || 0) - (a.ban || 0)
  };
  list = list.slice().sort(sorters[key] || sorters.tier);
  const gq = n => { const o = OP[n]; const d = matrixData(o.s, {syn:true}); const p = d.pts.find(x => x.n === n); return QUADS[p.q]; };
  return `<div class="panel">
    <div class="spread"><h2>Operators (${OPS.length})</h2>
      <label class="row small muted"><input type="checkbox" data-action="ops-all" ${S.opsAll ? 'checked' : ''}> Show both sides</label></div>
    <div style="overflow:auto;margin-top:12px"><table>
      <thead><tr>
        <th data-action="ops-sort" data-v="name">Operator</th><th data-action="ops-sort" data-v="tier">Tier</th><th>Quadrant</th>
        <th data-action="ops-sort" data-v="pr">Pick %</th><th data-action="ops-sort" data-v="wr">Win %</th><th data-action="ops-sort" data-v="ban">Ban %</th>
        <th>Roles</th><th>Counters</th><th>If banned, play</th><th></th></tr></thead>
      <tbody>${list.map(o => { const st = stat(o.n), q = gq(o.n); return `<tr>
        <td>${opChip(o.n)}<div class="small dim">${esc(o.g)}</div></td>
        <td><span class="tier ${o.t}">${o.t}</span></td>
        <td><span class="tag" style="color:${q.color}">${q.short}</span></td>
        <td>${st.pr.toFixed(1)}${S.ov[o.n] ? '*' : ''}</td><td>${st.wr.toFixed(1)}${S.ov[o.n] ? '*' : ''}</td><td>${o.ban || '—'}</td>
        <td class="small">${o.r.map(r => esc(R6.ROLES[r] || r)).join(', ')}</td>
        <td class="small">${o.c.slice(0, 6).map(esc).join(', ')}${o.c.length > 6 ? ` +${o.c.length - 6}` : ''}</td>
        <td class="small">${o.alt.map(esc).join(', ')}</td>
        <td><button class="btn small" data-action="toggle-ban" data-op="${esc(o.n)}" ${!banned(o.n) && !canBan(o.n) ? `disabled title="Max ${BAN_CAP} bans for this side"` : ''}>${banned(o.n) ? 'Unban' : 'Ban'}</button></td></tr>`; }).join('')}</tbody>
    </table></div>
    <p class="small dim">* = overridden by your imported data.</p>
  </div>`;
}

/* ============================================================
 * Data (import your own pick/win stats)
 * ============================================================ */
function viewData(){
  const n = Object.keys(S.ov).length;
  return `<div class="grid2">
    <div class="panel stack">
      <h2>Import your stats</h2>
      <p class="muted">The default pick and win rates are estimates built from Y11S3 high-elo tier lists and public ban rates. Paste real numbers (from R6 Tracker, Siege.gg or your team's own logs) to drive the Pick-Win Matrix and the Ban Advisor with live data.</p>
      <p class="small">Format, one per line: <code>Operator, pick%, win%</code>. Header lines and unknown names are skipped.</p>
      <textarea id="csvIn" placeholder="Ace, 47.5, 51.9&#10;Mira, 58, 51.2&#10;Thatcher, 44, 51.4"></textarea>
      <div class="row"><button class="btn primary" data-action="csv-import">Import</button><button class="btn" data-action="csv-reset">Reset to defaults (${n} overridden)</button></div>
      <div id="csvMsg" class="small muted"></div>
    </div>
    <div class="panel stack">
      <h2>Export / share</h2>
      <p class="muted">Copy the current stats as CSV, or edit the strat data directly in <code>js/data/maps-*.js</code> and push to GitHub. Each site lists its floor, defense setup, attack execute, core/flex operators and threats.</p>
      <textarea readonly id="csvOut">${OPS.map(o => { const s = stat(o.n); return `${o.n}, ${s.pr}, ${s.wr}`; }).join('\n')}</textarea>
      <button class="btn" data-action="csv-copy">Copy CSV</button>
      <hr>
      <h3>Coverage</h3>
      <p class="muted small">${MAPS.length} maps · ${Object.keys(SITE).length} bombsites · ${OPS.length} operators · ${R6.synergies.length} synergy pairs. Sites tagged <span class="tag verify">Verify</span> come from new or reworked layouts (Calypso Casino, the Fortress rework, Villa's new basement), so their plans are general and worth checking in a custom game.</p>
    </div>
  </div>`;
}
function importCSV(txt){
  let ok = 0, skip = 0;
  txt.split(/\r?\n/).forEach(line => {
    const parts = line.split(/[,;\t]/).map(x => x.trim()).filter(Boolean);
    if (parts.length < 3) { if (line.trim()) skip++; return; }
    const name = OPS.find(o => o.n.toLowerCase() === parts[0].toLowerCase())?.n;
    const pr = parseFloat(parts[1]), wr = parseFloat(parts[2]);
    if (!name || isNaN(pr) || isNaN(wr)) { skip++; return; }
    S.ov[name] = {pr, wr}; ok++;
  });
  save();
  return {ok, skip};
}

/* ============================================================
 * Operator modal
 * ============================================================ */
function showOp(n){
  const o = OP[n], st = stat(n);
  const syn = partners(n).sort((a, b) => b.v - a.v);
  const counteredBy = OPS.filter(x => x.c.includes(n)).map(x => x.n);
  const usedOn = Object.values(SITE).filter(s => (o.s === 'atk' ? s.a : s.d).core.some(c => c[0] === n));
  $('#modalBody').innerHTML = `
    <div class="spread modal-head"><div class="row">${opChip(n, {big:true, noBan:true})}<span class="tier ${o.t}">${o.t}</span><span class="tag ${o.s}">${sideName(o.s)}</span></div>
      <button class="btn ${banned(n) ? '' : 'primary'}" data-action="toggle-ban" data-op="${esc(n)}" ${!banned(n) && !canBan(n) ? `disabled title="Max ${BAN_CAP} bans for this side"` : ''}>${banned(n) ? 'Unban' : 'Ban'}</button></div>
    <p class="muted" style="margin:10px 0">${esc(o.g)} · ${o.r.map(r => esc(R6.ROLES[r])).join(', ')}</p>
    <dl class="kv"><dt>Pick / Win</dt><dd>${st.pr.toFixed(1)}% / ${st.wr.toFixed(2)}%${o.ban ? ` · ${o.ban}% ban` : ''}</dd>
      <dt>Synergies</dt><dd>${syn.map(p => `${opChip(p.op)} <span class="small muted">${'★'.repeat(p.v)}</span>`).join(' ') || '—'}</dd>
      <dt>Counters</dt><dd>${o.c.map(x => opChip(x)).join(' ') || '—'}</dd>
      <dt>Countered by</dt><dd>${counteredBy.map(x => opChip(x)).join(' ') || '—'}</dd>
      <dt>If banned</dt><dd>${o.alt.map(x => opChip(x)).join(' ')}</dd>
      <dt>Core on</dt><dd class="small">${usedOn.length} sites${usedOn.length ? ': ' + usedOn.slice(0, 8).map(s => esc(s.map.n + ' ' + s.f + ' ' + s.n.split(' /')[0])).join(', ') + (usedOn.length > 8 ? '…' : '') : ''}</dd></dl>`;
  $('#modal').hidden = false;
}
function closeModal(){ $('#modal').hidden = true; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* ============================================================
 * Events (delegated)
 * ============================================================ */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]'); if (!el) return;
  const a = el.dataset.action, op = el.dataset.op, id = el.dataset.id, v = el.dataset.v;
  const inModal = !!el.closest('#modal');
  switch (a){
    case 'op-info': showOp(op); break;
    case 'unban': toggleBan(op, false); break;
    case 'ban': toggleBan(op, true); break;
    // ---- Queue ----
    case 'q-party': { const q = S.queue; q.party = Number(v); if (q.active >= q.party && q.picks[S.side].slice(0, q.party).includes('')) q.active = q.picks[S.side].indexOf(''); save(); render(); break; }
    case 'q-slot': S.queue.active = Number(v); render(); break;
    case 'q-clear': { const q = S.queue, i = Number(v); q.picks[S.side][i] = ''; q.active = i; save(); render(); break; }
    case 'q-clear-all': S.queue.picks[S.side] = EMPTY5(); S.queue.active = 0; save(); render(); break;
    case 'q-auto': queueAutofill(); save(); render(); break;
    case 'q-pick': {
      const q = S.queue, p = q.picks[S.side];
      if (p.includes(op)){ const i = p.indexOf(op); p[i] = ''; q.active = i; save(); render(); break; }
      if (banned(op)) break;
      // the selected slot if it's empty, else the first empty party slot, else the first empty slot, else replace the selected one
      let i = !p[q.active] ? q.active : p.findIndex((n, k) => !n && k < q.party);
      if (i < 0) i = p.indexOf('');
      if (i < 0) i = q.active;
      p[i] = op;
      const nextEmpty = p.findIndex((n, k) => !n && k < q.party);
      q.active = nextEmpty >= 0 ? nextEmpty : (p.indexOf('') >= 0 ? p.indexOf('') : i);
      save(); render(); break; }
    // ---- Counter-pick ----
    case 'c-add': {
      const l = S.enemy[S.side];
      if (l.includes(op)) S.enemy[S.side] = l.filter(x => x !== op);
      else if (!banned(op) && l.length < COMP_MAX) l.push(op);
      save(); render(); break; }
    case 'c-remove': S.enemy[S.side] = S.enemy[S.side].filter(x => x !== op); save(); render(); break;
    case 'c-clear': S.enemy[S.side] = []; save(); render(); break;
    case 'c-to-lineup': {
      const ops = (el.dataset.ops || '').split(',').filter(n => OP[n]);
      S.lineup = [...S.lineup.filter(n => OP[n].s !== S.side), ...ops]; save(); location.hash = 'lineup'; break; }
    case 'c-from-game': S.cMap = S.game.map || S.cMap; S.cSite = S.game.site[S.side] || 'any'; save(); location.hash = 'counter'; break;
    case 'toggle-ban': toggleBan(op); if (inModal) showOp(op); break;
    case 'close-modal': closeModal(); break;
    case 'pick-map': S.map = id; S.site = null; save(); render(); break;
    case 'pick-site': S.site = S.site === id ? null : id; save(); render(); if (S.site) revealDetail(); break;
    case 'goto-bans': e.preventDefault(); S.banMap = id; S.banSite = 'none'; S.banDefSite = 'auto'; save(); location.hash = 'bans'; break;
    case 'goto-matrix': e.preventDefault(); { const s = SITE[id]; S.mxMap = s.map.id; S.mxSite = id; save(); location.hash = 'matrix'; } break;
    case 'ban-top': if (op) toggleBan(op, true); break;
    case 'lu-add': {
      const cur = S.lineup.filter(n => OP[n].s === S.side);
      if (OP[op].s !== S.side) break;
      if (cur.includes(op)) S.lineup = S.lineup.filter(n => n !== op);
      else if (cur.length < 5) S.lineup.push(op);
      save(); render(); break; }
    case 'lu-remove': S.lineup = S.lineup.filter(n => n !== op); save(); render(); break;
    case 'lu-clear': S.lineup = S.lineup.filter(n => OP[n].s !== S.side); S.luSite = ''; save(); render(); break;
    case 'lu-auto': {
      let cur = S.lineup.filter(n => OP[n].s === S.side && !banned(n));
      while (cur.length < 5){ const s = suggestNext(S.side, cur)[0]; if (!s) break; cur.push(s.n); }
      S.lineup = [...S.lineup.filter(n => OP[n].s !== S.side), ...cur]; save(); render(); break; }
    case 'flip-side': setSide(S.side === 'atk' ? 'def' : 'atk'); break;
    // ---- Game mode ----
    case 'g-map': {
      const g = S.game, fresh = g.map !== id;
      g.map = id; S.gOpen = '';
      if (fresh){
        g.site = {atk: '', def: ''};
        // A new game starts from whatever is in the ban bar: those become your bans.
        if (!gameBans(g).length){
          g.myAtk = S.banned.filter(n => OP[n].s === 'atk').slice(0, GAME_BAN_MAX);
          g.myDef = S.banned.filter(n => OP[n].s === 'def').slice(0, GAME_BAN_MAX);
        }
        applyGameBans();
      }
      syncGameToTabs(); save(); render(); window.scrollTo(0, 0); break; }
    case 'g-toggle': S.gOpen = S.gOpen === v ? '' : v; save(); render(); break;
    case 'g-ban': addGameBan(el.dataset.slot, op); save(); render(); break;
    case 'g-unban': removeGameBan(el.dataset.slot, op); save(); render(); break;
    case 'g-site': S.game.site[S.side] = id; syncGameToTabs(); save(); render(); if (id) revealDetail(); break;
    case 'g-reset':
      S.game = {map: null, start: 'atk', round: 1, swapEvery: S.game.swapEvery || 3, myAtk: [], myDef: [], oppAtk: [], oppDef: [], site: {atk: '', def: ''}};
      S.banned = []; renderBanBar(); save(); render(); window.scrollTo(0, 0); break;
    case 'ops-sort': S.opsSort = v; save(); render(); break;
    case 'csv-import': { const r = importCSV($('#csvIn').value); render(); $('#csvMsg').textContent = `Imported ${r.ok} operators, skipped ${r.skip} lines.`; break; }
    case 'csv-reset': S.ov = {}; save(); render(); break;
    case 'csv-copy': navigator.clipboard?.writeText($('#csvOut').value).then(() => { el.textContent = 'Copied ✓'; }); break;
  }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-action]'); if (!el) return;
  const a = el.dataset.action, val = el.type === 'checkbox' ? el.checked : el.value;
  switch (a){
    case 'mx-map': S.mxMap = val; S.mxSite = 'all'; break;
    case 'mx-site': S.mxSite = val; break;
    case 'mx-syn': S.mxSyn = val; break;
    case 'ban-map': S.banMap = val; S.banSite = 'none'; S.banDefSite = 'auto'; break;
    case 'ops-all': S.opsAll = val; break;
    case 'c-map': S.cMap = val; S.cSite = 'any'; break;
    case 'c-site': S.cSite = val; break;
    case 'q-map': S.queue.map = val; S.queue.site = {atk: '', def: ''}; break;
    case 'q-site': S.queue.site[S.side] = val; break;
    case 'g-ban-sel': if (!val) return; addGameBan(el.dataset.slot, val); break;
    case 'ban-site': S.banSite = val; break;
    case 'ban-defsite': S.banDefSite = val; break;
    case 'lu-load': {
      if (!val) return;
      const s = SITE[val]; S.luSite = val;
      S.lineup = [...S.lineup.filter(n => OP[n].s !== S.side), ...effectiveLineup((S.side === 'atk' ? s.a : s.d).core).map(x => x.n).filter(Boolean)];
      break; }
    default: return;
  }
  save(); render();
});

if (S.side !== 'atk' && S.side !== 'def') S.side = 'atk';
S.game = Object.assign({}, defaults.game, S.game || {});
S.game.site = Object.assign({atk: '', def: ''}, S.game.site || {});
// Ban slots used to hold one name; they now hold a list of up to GAME_BAN_MAX.
for (const k of BAN_SLOTS) S.game[k] = (Array.isArray(S.game[k]) ? S.game[k] : [S.game[k]]).filter(n => n && OP[n]).slice(0, GAME_BAN_MAX);
if (S.game.map && !MAP[S.game.map]) S.game.map = null;
renderSideSwitch();
renderBanBar();
render();
})();
