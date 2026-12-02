# R6 Strat Compiler

A static website for planning Rainbow Six Siege strats. It covers every bombsite in the Y11S3 ranked pool and includes operator synergies, a Pick-Win meta matrix and a ban advisor. It is plain HTML, CSS and JavaScript with no build step, so it runs on GitHub Pages as-is.

## Features

| Tab | What it does |
|---|---|
| **Game** | Live match helper. Pick the **map**, set **your side** with the big ATK ⇄ DEF toggle, add **your bans** and the **opponent's bans** (up to 3 per box; tap a recommendation to ban it, tap a banned operator to unban it), then the **bombsite**: on defense the best sites ranked for these bans, on attack the site you're hitting, or "unknown" with each site's likelihood. You get the full plan with substitutes for banned operators, and your site is remembered for each side. The game bans drive the ban bar, and the game's map and bombsite carry over to Strats, Counter-pick, the Ban Advisor, the Pick-Win Matrix and the Synergy Builder (which loads that site's lineup), so every tab adapts. |
| **Queue** | Quick pick screen for the side you're on (ATK ⇄ DEF). Pick the map and bombsite, set your **party size** (1–5) and pick operators into the slots: party slots first, then your random teammates. **Autofill party** fills your empty party slots with the best picks for that map and site, around everyone already picked (site lineup, synergy, missing roles, bans skipped). It also lists the best next picks and shows role coverage and synergy. |
| **Strats** | 15 maps × 4 bombsites = 60 sites. Each site shows the **best attacking side** (with a suggested spawn where known) and the **best defensive positions** (key spot first, who plays it, what it holds; a banned operator in a position is flagged with a substitute). Each site also has an attack execute (5-op lineup with jobs, steps, plant spot, flex picks, defenders to fear) and a defense setup (5-op lineup, setup, reinforcements, tips, attackers to fear). Banned operators are swapped for their best substitute automatically, and the lineup synergy score updates. |
| **Counter-pick** | Enter the enemy comp you've seen (up to 5). In ATK mode you add their defenders and get the attackers that beat them; in DEF mode it's the other way round. You get a best 5-stack (counter value, role coverage and synergy, banned operators skipped), the top individual counter-picks, and the answers to each enemy operator, with anything left unanswered flagged. Optional map and bombsite weighting; "Open in Synergy Builder" loads the lineup. The Game tab links here from the round plan. |
| **Pick-Win Matrix** | Scatter of pick rate vs win rate per side, globally, per map, or per bombsite. Quadrants: **Meta picks** (high/high), **Hidden gems** (low pick, high win), **Overrated / comfort** (high pick, low win), **Niche / avoid**. With "Apply bans & synergies" on, an operator loses value when its synergy partners are banned and gains value when the operators that counter it are banned. |
| **Ban Advisor** | Pick a map and a side. **Attacking:** choose a bombsite, or **No bombsite** (the usual case at ban phase); "No bombsite" weights every site by how likely the defense is to play it. **Defending:** the tool ranks the **best bombsites to defend** under the current bans, then recommends attacker bans that protect those sites. It always suggests both bans (1 attacker + 1 defender) and explains why. |
| **Synergy Builder** | Build a 5-stack. Shows synergy pairs, anti-synergies, role coverage and the best next pick. You can also load any site lineup or auto-complete one. |
| **Operators** | All 78 operators with tier, quadrant, pick/win/ban rate, roles, counters and substitutes. You can sort the table and ban operators from it. |
| **Data** | Paste real stats (`Operator, pick%, win%`) from R6 Tracker, Siege.gg or your own logs. They override the estimates everywhere. |

The **ATK ⇄ DEF switch** in the header (or the <kbd>S</kbd> key) sets the side for every tab and fades the theme between red (attack) and blue (defense): the Strats tab shows only that side's plan plus a short "expect the enemy at" summary, and the matrix, ban advisor, synergy builder and operator list all follow it. Each side keeps its own lineup in the Synergy Builder.

The ban bar at the top applies to every tab. Tap a banned operator to unban it; below it are one-click ban recommendations for the map (and site) you're looking at. In ATK mode it suggests defenders to ban, in DEF mode attackers. Each side allows up to 3 bans. All state is saved in `localStorage`.

## Deploy to GitHub Pages

1. Create a new repository on GitHub, for example `r6-strat-compiler`.
2. Upload these files to it, keeping the folders: `index.html`, `css/`, `js/`, `.nojekyll` and `README.md`. You can use the web uploader or the git commands below.
3. In the repository, go to **Settings → Pages**. Under **Build and deployment**, set **Source: Deploy from a branch**, **Branch: `main` / root**, then click **Save**.
4. After about a minute the site is live at `https://<your-username>.github.io/r6-strat-compiler/`.

```powershell
git init
git add .
git commit -m "R6 Strat Compiler"
git branch -M main
git remote add origin https://github.com/<your-username>/r6-strat-compiler.git
git push -u origin main
```

To run it locally, open `index.html` directly, or run `python -m http.server 8765` and go to http://localhost:8765.

## Editing the data

| File | Contents |
|---|---|
| `js/data/operators.js` | Operators (tier, pick/win estimates, ban rate, roles, counters, substitutes), synergy pairs and anti-synergies |
| `js/data/maps-1.js` … `maps-4.js` | Maps and bombsites |
| `js/data/media.js`, `img/` | Operator icons (`img/ops/`) and map art (`img/maps/`), mirrored once from Liquipedia Commons because Liquipedia doesn't allow hotlinking. Game art © Ubisoft. Calypso Casino's art is from Ubisoft's official map page. |
| `js/data/positions.js` | Per site: the best attacking side (side, suggested spawn, reason) and the best defensive positions (`[spot, who, what it holds]`; the first entry is the key position) |
| `css/style.css` | Theme. The palette is defined at the top as CSS variables: Obsidian Black `#0C0D0F`, Gunmetal `#202328`, Armor Grey `#41454D`. The accent follows the side switch and fades between Blood Red `#801D26` / Signal Crimson `#E32D40` on attack and Deep Tactical Blue `#1D4680` / Signal Blue `#2D80E3` on defense. Attackers are always marked red and defenders blue. |

Site format:

```js
{ id:'bank-b', f:'B', n:'CCTV Room / Lockers', pop:3 /*1-3 how often defended*/, bias:8 /*1-10 defensive strength*/,
  d:{ core:[['Mira','job'], …5], flex:[…], setup:'', reinf:'', tips:[…], threats:[attackers that break it] },
  a:{ name:'', core:[['Thatcher','job'], …5], flex:[…], steps:[…], plant:'', threats:[defenders that hurt it] } }
```

When the page loads, the browser console warns about any misspelled operator names.

## Sources and caveats

- **Map pool:** Y11S3 ranked pool since 15 Oct 2026: Bank, Border, Calypso Casino, Chalet, Clubhouse, Coastline, Consulate, Fortress, Kafe Dostoyevsky, Kanal, Lair, Nighthaven Labs, Oregon, Outback, Villa. Skyscraper and Theme Park left the pool and are not included.
- **Roster:** 78 operators, including Noor (Y11S3), Solid Snake (Y11S1), Denari, Rauora, Skopós, Deimos, Striker and Sentry.
- **Ban rates:** Ban rates for the most-banned operators are public Y11S3 Platinum+ figures. All other pick and win rates are estimates built from tier lists, so import real data for serious use.
- **Unconfirmed layouts:** Sites tagged **Verify** come from new or reworked layouts (Calypso Casino, the Fortress rework, Villa's new basement). Their plans are principle-based, so check them in a custom game. Site names on some maps (for example Consulate's basement) can differ slightly between sources.

This is a fan-made tool and is not affiliated with Ubisoft.
