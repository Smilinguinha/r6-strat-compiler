/*
 * R6 Strat Compiler — operator database
 * ------------------------------------------------------------
 * t   = tier (S/A/B/C), Y11S3 high-elo consensus
 * pr  = estimated pick/presence rate (%)   -> X axis of the Pick-Win Matrix
 * wr  = estimated win rate (%)             -> Y axis of the Pick-Win Matrix
 * ban = observed ban rate (%) where public data exists, otherwise an estimate
 * r   = roles, g = gadget, alt = substitutes when banned
 * c   = operators this one COUNTERS (on the other side)
 *
 * pr / wr are ESTIMATES. Paste real numbers in the app (Data tab) to override.
 */
window.R6 = window.R6 || {};

R6.ROLES = {
  hardbreach: 'Hard breach', breachsupport: 'Breach support', softbreach: 'Soft breach / vertical',
  utilityclear: 'Utility clear', intel: 'Intel', antiroam: 'Anti-roam', entry: 'Entry / frag',
  flankwatch: 'Flank watch', plantsupport: 'Plant support', support: 'Support',
  anchor: 'Anchor', sitelock: 'Site lock', antibreach: 'Anti-breach', antiproj: 'Anti-projectile',
  antidrone: 'Anti-drone', trap: 'Trap', roam: 'Roam', denial: 'Plant denial', antishield: 'Anti-shield'
};

R6.operators = [
  // ---------------- ATTACKERS ----------------
  {n:'Ace', s:'atk', t:'S', pr:48, wr:51.8, ban:43, g:'S.E.L.M.A. Aqua Breacher', r:['hardbreach'], alt:['Thermite','Hibana','Maverick'], c:['Mira','Castle','Azami','Goyo']},
  {n:'Thatcher', s:'atk', t:'S', pr:45, wr:51.5, ban:12, g:'EG MKO-EMP Grenade', r:['breachsupport','utilityclear'], alt:['Kali','Brava','Twitch'], c:['Bandit','Kaid','Mute','Maestro','Echo','Valkyrie','Kapkan','Lesion','Melusi','Thorn','Fenrir','Jäger','Wamai','Denari','Solis']},
  {n:'Thermite', s:'atk', t:'S', pr:30, wr:51.0, ban:15, g:'Exothermic Charge', r:['hardbreach'], alt:['Ace','Hibana','Maverick'], c:['Mira','Castle','Azami']},
  {n:'Maverick', s:'atk', t:'S', pr:14, wr:51.6, ban:9, g:'Breaching Torch', r:['hardbreach','entry'], alt:['Ace','Thermite','Hibana'], c:['Mira','Bandit','Kaid','Castle']},
  {n:'Nomad', s:'atk', t:'S', pr:16, wr:50.9, ban:1, g:'Airjab Launcher', r:['flankwatch','entry'], alt:['Gridlock','Rauora','Solid Snake'], c:['Caveira','Vigil','Oryx','Alibi','Ela']},
  {n:'Lion', s:'atk', t:'S', pr:12, wr:51.2, ban:1, g:'EE-ONE-D', r:['antiroam','intel'], alt:['Solid Snake','Dokkaebi','Jackal'], c:['Caveira','Vigil','Alibi','Oryx','Skopós']},
  {n:'Solid Snake', s:'atk', t:'A', pr:38, wr:49.5, ban:53, g:'Soliton Radar Mk III', r:['intel','antiroam'], alt:['Lion','Dokkaebi','Deimos'], c:['Caveira','Vigil','Alibi','Oryx','Ela','Skopós']},
  {n:'Dokkaebi', s:'atk', t:'A', pr:22, wr:50.6, ban:12, g:'Logic Bomb', r:['antiroam','intel'], alt:['Lion','Solid Snake','Jackal'], c:['Caveira','Vigil','Valkyrie','Maestro','Ela','Skopós']},
  {n:'Ram', s:'atk', t:'A', pr:24, wr:50.4, ban:21, g:'BU-GI Auto Breacher', r:['softbreach','utilityclear'], alt:['Sledge','Buck','Ash'], c:['Castle','Azami','Thorn','Goyo','Smoke','Ela','Kapkan']},
  {n:'Deimos', s:'atk', t:'A', pr:15, wr:50.3, ban:1, g:'DeathMARK Tracker', r:['antiroam','entry'], alt:['Lion','Jackal','Solid Snake'], c:['Caveira','Vigil','Alibi','Oryx','Skopós']},
  {n:'Ash', s:'atk', t:'A', pr:28, wr:49.8, ban:1, g:'M120 CREM Breaching Launcher', r:['entry','utilityclear','softbreach'], alt:['Zofia','Ram','Sledge'], c:['Castle','Azami','Thorn','Goyo','Smoke','Ela','Kapkan','Lesion']},
  {n:'Zofia', s:'atk', t:'A', pr:18, wr:50.5, ban:1, g:'KS79 Lifeline', r:['utilityclear','softbreach','entry'], alt:['Ash','Ram','Sledge'], c:['Castle','Azami','Thorn','Goyo','Smoke','Ela','Tachanka']},
  {n:'Jackal', s:'atk', t:'A', pr:12, wr:50.2, ban:1, g:'Eyenox Model III', r:['antiroam'], alt:['Lion','Deimos','Dokkaebi'], c:['Caveira','Vigil','Alibi','Oryx','Ela']},
  {n:'Gridlock', s:'atk', t:'A', pr:13, wr:50.6, ban:1, g:'Trax Stingers', r:['flankwatch','plantsupport'], alt:['Nomad','Rauora','Capitão'], c:['Caveira','Vigil','Oryx']},
  {n:'Zero', s:'atk', t:'A', pr:12, wr:50.1, ban:1, g:'ARGUS Launcher', r:['intel','breachsupport'], alt:['Iana','Grim','Twitch'], c:['Kaid','Bandit','Valkyrie','Maestro']},
  {n:'Hibana', s:'atk', t:'A', pr:16, wr:50.4, ban:1, g:'X-KAIROS Launcher', r:['hardbreach'], alt:['Ace','Thermite','Maverick'], c:['Mira','Castle','Azami']},
  {n:'Montagne', s:'atk', t:'A', pr:6, wr:51.0, ban:2, g:'Extendable Shield', r:['plantsupport','entry'], alt:['Osa','Rauora','Blitz'], c:['Smoke','Goyo','Tachanka']},
  {n:'Grim', s:'atk', t:'A', pr:14, wr:49.9, ban:1, g:'Kawan Hive Launcher', r:['intel','plantsupport'], alt:['Zero','Iana','Solid Snake'], c:['Caveira','Vigil','Alibi','Mozzie']},
  {n:'Sledge', s:'atk', t:'A', pr:22, wr:49.6, ban:1, g:'Tactical Breaching Hammer', r:['softbreach','utilityclear'], alt:['Buck','Ram','Ash'], c:['Castle','Azami','Thorn','Goyo','Smoke','Ela']},
  {n:'Kali', s:'atk', t:'B', pr:10, wr:50.0, ban:3, g:'LV Explosive Lance', r:['breachsupport'], alt:['Thatcher','Brava','Twitch'], c:['Bandit','Kaid','Mute','Maestro','Jäger','Wamai','Denari','Valkyrie']},
  {n:'Capitão', s:'atk', t:'B', pr:8, wr:50.2, ban:1, g:'Tactical Crossbow', r:['plantsupport','utilityclear'], alt:['Gridlock','Sens','Glaz'], c:['Thorn','Smoke','Goyo','Tachanka']},
  {n:'Rauora', s:'atk', t:'B', pr:10, wr:49.8, ban:1, g:'D.O.M. Panel Launcher', r:['plantsupport','flankwatch'], alt:['Gridlock','Nomad','Montagne'], c:['Caveira','Vigil','Oryx']},
  {n:'Sens', s:'atk', t:'B', pr:7, wr:49.5, ban:1, g:'R.O.U. Projector System', r:['entry','plantsupport'], alt:['Capitão','Glaz','Montagne'], c:['Maestro','Clash','Tachanka']},
  {n:'IQ', s:'atk', t:'B', pr:9, wr:49.7, ban:1, g:'Electronics Detector', r:['intel','breachsupport'], alt:['Thatcher','Kali','Zero'], c:['Bandit','Kaid','Mute','Valkyrie','Echo','Maestro','Mozzie']},
  {n:'Finka', s:'atk', t:'B', pr:7, wr:49.9, ban:1, g:'Adrenal Surge', r:['support','entry'], alt:['Ying','Blitz','Ash'], c:['Ela','Melusi','Fenrir']},
  {n:'Buck', s:'atk', t:'B', pr:14, wr:49.4, ban:1, g:'Skeleton Key', r:['softbreach','entry'], alt:['Sledge','Ram','Ash'], c:['Castle','Smoke','Goyo','Tachanka']},
  {n:'Brava', s:'atk', t:'B', pr:10, wr:50.1, ban:1, g:'Kludge Drone', r:['breachsupport','utilityclear'], alt:['Thatcher','Kali','Twitch'], c:['Kaid','Bandit','Mute','Maestro','Echo','Valkyrie','Mozzie','Jäger','Wamai']},
  {n:'Ying', s:'atk', t:'B', pr:8, wr:49.8, ban:1, g:'Candela', r:['entry'], alt:['Blitz','Finka','Ash'], c:['Clash','Tachanka','Smoke']},
  {n:'Twitch', s:'atk', t:'B', pr:11, wr:49.6, ban:1, g:'Shock Drones', r:['utilityclear','breachsupport'], alt:['Brava','Flores','Thatcher'], c:['Kapkan','Lesion','Thorn','Melusi','Maestro','Valkyrie','Fenrir','Denari','Kaid']},
  {n:'Osa', s:'atk', t:'B', pr:7, wr:49.3, ban:1, g:'Talon-8 Clear Shield', r:['plantsupport','entry'], alt:['Montagne','Rauora','Gridlock'], c:['Smoke','Goyo']},
  {n:'Flores', s:'atk', t:'B', pr:8, wr:49.7, ban:1, g:'RCE-Ratero Charge', r:['utilityclear'], alt:['Twitch','Ash','Zofia'], c:['Thorn','Kaid','Goyo','Melusi','Lesion','Fenrir','Tachanka']},
  {n:'Iana', s:'atk', t:'B', pr:12, wr:49.6, ban:1, g:'Gemini Replicator', r:['intel'], alt:['Zero','Grim','Solid Snake'], c:['Caveira','Vigil']},
  {n:'Blackbeard', s:'atk', t:'B', pr:5, wr:49.2, ban:1, g:'H.U.L.L. Adaptable Shield', r:['flankwatch','entry'], alt:['Nomad','Gridlock','Montagne'], c:['Oryx','Caveira']},
  {n:'Striker', s:'atk', t:'B', pr:9, wr:49.4, ban:1, g:'Any attacker secondary', r:['entry','support'], alt:['Ash','Zofia','Finka'], c:[]},
  {n:'Blitz', s:'atk', t:'C', pr:4, wr:48.9, ban:1, g:'G52-Tactical Shield', r:['entry'], alt:['Ying','Montagne','Finka'], c:['Tachanka','Clash']},
  {n:'Fuze', s:'atk', t:'C', pr:9, wr:48.7, ban:3, g:'Cluster Charge', r:['utilityclear','entry'], alt:['Flores','Ash','Zofia'], c:['Clash','Goyo','Tachanka','Smoke','Doc','Rook']},
  {n:'Amaru', s:'atk', t:'C', pr:5, wr:48.8, ban:1, g:'Garra Hook', r:['entry'], alt:['Ash','Ying','Sledge'], c:['Caveira']},
  {n:'Nøkk', s:'atk', t:'C', pr:5, wr:48.9, ban:1, g:'HEL Presence Reduction', r:['entry','flankwatch'], alt:['Vigil','Iana','Ash'], c:['Valkyrie','Maestro','Echo']},
  {n:'Glaz', s:'atk', t:'C', pr:5, wr:48.6, ban:1, g:'Flip Sight', r:['entry','plantsupport'], alt:['Kali','Capitão','Sens'], c:['Smoke','Maestro']},

  // ---------------- DEFENDERS ----------------
  {n:'Mira', s:'def', t:'S', pr:55, wr:51.5, ban:87, g:'Black Mirror', r:['sitelock','intel'], alt:['Azami','Castle','Maestro'], c:['Montagne','Osa','Ash','Zofia']},
  {n:'Kaid', s:'def', t:'S', pr:48, wr:51.2, ban:52, g:'Rtila Electroclaw', r:['antibreach'], alt:['Bandit','Tubarão','Mute'], c:['Thermite','Hibana','Ace']},
  {n:'Thorn', s:'def', t:'S', pr:36, wr:51.6, ban:7, g:'Razorbloom Shell', r:['trap','anchor'], alt:['Denari','Fenrir','Melusi'], c:['Ash','Zofia','Sledge','Buck','Ram','Ying','Finka']},
  {n:'Azami', s:'def', t:'S', pr:35, wr:51.0, ban:14, g:'Kiba Barrier', r:['sitelock','anchor'], alt:['Mira','Castle','Goyo'], c:['Sledge','Buck','Ram','Glaz','Kali']},
  {n:'Mute', s:'def', t:'S', pr:38, wr:50.8, ban:8, g:'Signal Disruptor', r:['antidrone','antibreach'], alt:['Mozzie','Bandit','Kaid'], c:['Thermite','Hibana','Ace','Twitch','Flores','Brava','Zero','Iana','Grim','Dokkaebi']},
  {n:'Smoke', s:'def', t:'S', pr:32, wr:50.9, ban:3, g:'Remote Gas Grenade', r:['anchor','denial'], alt:['Goyo','Tubarão','Echo'], c:['Montagne','Osa','Rauora','Thermite','Ace']},
  {n:'Jäger', s:'def', t:'S', pr:34, wr:50.5, ban:1, g:'Active Defense System', r:['antiproj','anchor'], alt:['Wamai','Aruni','Mute'], c:['Ash','Zofia','Fuze','Capitão','Ying','Hibana','Nomad','Gridlock','Kali','Flores','Ram']},
  {n:'Fenrir', s:'def', t:'S', pr:24, wr:50.8, ban:1, g:'F-NATT Dread Mine', r:['trap','denial'], alt:['Thorn','Denari','Melusi'], c:['Ash','Zofia','Buck','Ying','Finka']},
  {n:'Denari', s:'def', t:'S', pr:22, wr:51.1, ban:1, g:'T.R.I.P. Connector', r:['trap','denial'], alt:['Thorn','Fenrir','Kapkan'], c:['Ash','Zofia','Sledge','Ram','Ying','Finka']},
  {n:'Noor', s:'def', t:'A', pr:26, wr:50.6, ban:1, g:'Horus Lance Launcher', r:['antishield','denial'], alt:['Clash','Tachanka','Goyo'], c:['Montagne','Osa','Blitz','Blackbeard','Rauora']},
  {n:'Doc', s:'def', t:'A', pr:22, wr:50.2, ban:1, g:'Stim Pistol', r:['anchor','support'], alt:['Rook','Thunderbird','Clash'], c:['Ash','Zofia']},
  {n:'Thunderbird', s:'def', t:'A', pr:16, wr:50.4, ban:1, g:'Kóna Station', r:['support','anchor'], alt:['Doc','Rook','Clash'], c:['Fuze','Ash']},
  {n:'Bandit', s:'def', t:'A', pr:30, wr:50.3, ban:7, g:'Shock Wire', r:['antibreach'], alt:['Kaid','Tubarão','Mute'], c:['Thermite','Hibana','Ace']},
  {n:'Tachanka', s:'def', t:'A', pr:12, wr:50.7, ban:1, g:'Shumikha Launcher', r:['denial','anchor'], alt:['Goyo','Smoke','Noor'], c:['Montagne','Osa','Blitz','Rauora','Gridlock']},
  {n:'Valkyrie', s:'def', t:'A', pr:24, wr:50.3, ban:4, g:'Black Eye', r:['intel','roam'], alt:['Maestro','Echo','Solis'], c:['Nøkk','Iana','Vigil']},
  {n:'Clash', s:'def', t:'A', pr:10, wr:50.6, ban:2, g:'CCE Shield', r:['anchor','antishield','denial'], alt:['Noor','Tachanka','Goyo'], c:['Montagne','Osa','Blitz','Rauora','Sens','Ying']},
  {n:'Vigil', s:'def', t:'A', pr:18, wr:50.2, ban:1, g:'ERC-7', r:['roam'], alt:['Caveira','Ela','Oryx'], c:['Zero','Iana','Grim','Dokkaebi']},
  {n:'Pulse', s:'def', t:'A', pr:14, wr:50.1, ban:1, g:'Cardiac Sensor', r:['intel','roam','denial'], alt:['Valkyrie','Lesion','Solis'], c:['Montagne','Osa','Sledge']},
  {n:'Echo', s:'def', t:'A', pr:10, wr:50.4, ban:1, g:'Yokai', r:['intel','denial'], alt:['Maestro','Valkyrie','Smoke'], c:['Montagne','Osa','Rauora','Sens']},
  {n:'Kapkan', s:'def', t:'A', pr:12, wr:50.2, ban:1, g:'Entry Denial Device', r:['trap'], alt:['Denari','Frost','Lesion'], c:['Ash','Zofia','Buck','Amaru','Ying']},
  {n:'Rook', s:'def', t:'A', pr:18, wr:50.0, ban:1, g:'Armor Pack', r:['support','anchor'], alt:['Doc','Thunderbird','Clash'], c:['Fuze']},
  {n:'Lesion', s:'def', t:'A', pr:16, wr:50.1, ban:1, g:'Gu Mines', r:['trap','intel'], alt:['Melusi','Frost','Denari'], c:['Ash','Zofia','Ying','Finka','Amaru']},
  {n:'Mozzie', s:'def', t:'A', pr:14, wr:50.2, ban:1, g:'Pest Launcher', r:['antidrone','roam'], alt:['Mute','Solis','Vigil'], c:['Twitch','Flores','Brava','Iana','Zero','Dokkaebi']},
  {n:'Castle', s:'def', t:'B', pr:12, wr:49.7, ban:1, g:'Armor Panel', r:['sitelock','anchor'], alt:['Azami','Mira','Goyo'], c:['Ash','Zofia','Amaru','Nøkk']},
  {n:'Frost', s:'def', t:'B', pr:10, wr:49.8, ban:1, g:'Welcome Mat', r:['trap','anchor'], alt:['Kapkan','Denari','Lesion'], c:['Ash','Zofia','Amaru','Ying','Finka']},
  {n:'Caveira', s:'def', t:'B', pr:12, wr:49.6, ban:1, g:'Silent Step', r:['roam'], alt:['Vigil','Oryx','Ela'], c:['Iana','Grim','Zero']},
  {n:'Maestro', s:'def', t:'B', pr:9, wr:49.9, ban:1, g:'Evil Eye', r:['intel','anchor','denial'], alt:['Valkyrie','Echo','Mira'], c:['Montagne','Osa','Sens','Glaz']},
  {n:'Melusi', s:'def', t:'B', pr:14, wr:49.8, ban:1, g:'Banshee Sonic Defense', r:['trap','intel'], alt:['Lesion','Thorn','Denari'], c:['Ash','Zofia','Ying','Blitz','Finka']},
  {n:'Solis', s:'def', t:'B', pr:9, wr:49.5, ban:1, g:'SPEC-IO Electro-Sensor', r:['intel'], alt:['Valkyrie','Pulse','Mozzie'], c:['Twitch','Flores','Brava','Grim','Iana','Zero','Gridlock']},
  {n:'Tubarão', s:'def', t:'B', pr:10, wr:49.7, ban:1, g:'Zoto Canister', r:['antibreach','denial'], alt:['Bandit','Kaid','Mute'], c:['Thermite','Hibana','Ace','Brava','Gridlock']},
  {n:'Wamai', s:'def', t:'B', pr:12, wr:49.8, ban:1, g:'Mag-NET System', r:['antiproj','denial'], alt:['Jäger','Aruni','Mute'], c:['Ash','Zofia','Fuze','Capitão','Ying','Hibana','Nomad','Gridlock','Kali','Flores']},
  {n:'Sentry', s:'def', t:'B', pr:8, wr:49.4, ban:1, g:'Any defender secondary', r:['anchor','support'], alt:['Rook','Doc','Clash'], c:[]},
  {n:'Goyo', s:'def', t:'B', pr:12, wr:49.9, ban:2, g:'Volcán Canister', r:['denial','anchor'], alt:['Smoke','Tachanka','Echo'], c:['Montagne','Osa','Rauora']},
  {n:'Warden', s:'def', t:'B', pr:6, wr:49.5, ban:1, g:'Glance Smart Glasses', r:['anchor'], alt:['Clash','Doc','Rook'], c:['Ying','Blitz','Sens','Capitão','Glaz']},
  {n:'Oryx', s:'def', t:'C', pr:6, wr:49.1, ban:1, g:'Remah Dash', r:['roam'], alt:['Vigil','Caveira','Pulse'], c:['Sledge','Buck']},
  {n:'Ela', s:'def', t:'C', pr:8, wr:48.9, ban:1, g:'Grzmot Mine', r:['trap','roam'], alt:['Lesion','Melusi','Frost'], c:['Ash','Zofia','Ying']},
  {n:'Aruni', s:'def', t:'C', pr:7, wr:49.0, ban:1, g:'Surya Gate', r:['antiproj','denial'], alt:['Jäger','Wamai','Castle'], c:['Ash','Zofia','Fuze','Ying']},
  {n:'Alibi', s:'def', t:'C', pr:6, wr:48.8, ban:1, g:'Prisma', r:['roam','intel'], alt:['Vigil','Caveira','Oryx'], c:['Iana']},
  {n:'Skopós', s:'def', t:'C', pr:5, wr:48.7, ban:1, g:'V10 Pantheon Shells', r:['intel','roam'], alt:['Valkyrie','Vigil','Pulse'], c:['Iana','Zero']}
];

/*
 * Pairwise synergies. v = strength (1–3). Used by the Lineup Builder,
 * strat synergy scores and the ban advisor (banning a pair's key piece hurts more).
 */
R6.synergies = [
  // Attack — breach chains
  ['Thatcher','Thermite',3,'EMP clears Bandit/Kaid/Mute so the Exothermic charge burns the wall.'],
  ['Thatcher','Ace',3,'EMP then S.E.L.M.A. — the default pro hard-breach combo.'],
  ['Thatcher','Hibana',3,'EMP clears the wall, X-KAIROS opens hatches or murder holes.'],
  ['Kali','Thermite',3,'LV Lance destroys anti-breach through the wall from a distance.'],
  ['Kali','Ace',3,'Lance the wall, then S.E.L.M.A. — breach without exposing Thatcher.'],
  ['Kali','Hibana',2,'Lance utility behind the wall, Hibana pellets for hatches/murder holes.'],
  ['Brava','Ace',2,'Kludge converts Kaid claws / Bandit batteries before the breach.'],
  ['Brava','Thermite',2,'Converted Kaid/Bandit gadgets turn into breach support.'],
  ['Twitch','Thermite',2,'Shock drones clear traps and electronics around the breach.'],
  ['Zero','Ace',2,'ARGUS cams through the reinforced wall find Kaid/Bandit and anchors.'],
  ['IQ','Thatcher',2,'IQ finds every electronic so Thatcher never wastes an EMP.'],
  ['Thatcher','Maverick',1,'Thatcher covers the hard breach while Maverick opens murder holes.'],
  ['Maverick','Ace',2,'Maverick opens lines on site while Ace makes the main breach.'],
  // Attack — vertical / utility
  ['Sledge','Buck',2,'Double vertical: opens the floor above site and denies anchors.'],
  ['Ram','Buck',2,'BU-GI opens floors fast while Buck plays the vertical angles.'],
  ['Ash','Zofia',2,'Breaching rounds + Lifeline wipe deployables and soft walls.'],
  ['Ash','Thermite',2,'Ash clears soft line-of-sight while Thermite opens the reinforced wall.'],
  ['Flores','Ace',1,'Ratero drones clear Thorns/Goyos the breacher would walk into.'],
  ['Fuze','Montagne',1,'Monty pins anchors while Fuze clusters them out.'],
  // Attack — intel / anti-roam
  ['Lion','Dokkaebi',2,'Two layers of anti-roam: phones ring, then EE-ONE-D scans.'],
  ['Solid Snake','Deimos',2,'Soliton Radar spots roamers, Deimos marks and hunts them.'],
  ['Solid Snake','Ace',2,'Radar confirms the site anchors before the hard breach.'],
  ['Jackal','Dokkaebi',2,'Footprints + hacked cams track roamers down.'],
  ['Iana','Ace',1,'Gemini scouts site angles so the breach is not walked into blind.'],
  ['Grim','Montagne',2,'Kawan hive pings anchors while Monty holds the plant.'],
  // Attack — plant & post-plant
  ['Montagne','Gridlock',2,'Monty plants behind shield, Trax lock the flank.'],
  ['Capitão','Gridlock',2,'Fire bolts + Trax deny the defuser for a long post-plant.'],
  ['Montagne','Glaz',1,'Glaz smoke-and-scope while Montagne plants.'],
  ['Sens','Montagne',1,'R.O.U. wall cuts line of sight on a shield plant.'],
  ['Rauora','Montagne',2,'D.O.M. panels block rotates while Monty plants.'],
  ['Nomad','Ace',1,'Airjabs hold the flank during the breach.'],
  ['Osa','Ace',1,'Talon shield on the breach to protect the plant.'],

  // Defense
  ['Mira','Castle',2,'Mirror behind a Castle barricade creates a hard-to-clear window.'],
  ['Mira','Kaid',3,'Kaid claws protect the Mirror wall from hard breach.'],
  ['Mira','Bandit',2,'Bandit batteries keep the Mirror wall alive.'],
  ['Mira','Azami',2,'Mirror + Kiba barriers lock site angles while staying safe.'],
  ['Kaid','Bandit',2,'Two anti-breach layers: Thatcher alone can not clear both walls.'],
  ['Kaid','Mute',2,'Mute jams drones/Thatcher EMP angles while Kaid electrifies.'],
  ['Mute','Bandit',2,'Anti-breach + jam protects the main reinforced wall.'],
  ['Mute','Mozzie',2,'Strongest anti-intel pairing: no drones reach site.'],
  ['Smoke','Castle',1,'Castles slow the push, Smoke punishes the plant.'],
  ['Smoke','Goyo',2,'Two layers of plant denial for a late round.'],
  ['Smoke','Echo',2,'Echo stops the plant, Smoke finishes it.'],
  ['Valkyrie','Maestro',2,'Cams everywhere: retake info and soft pressure.'],
  ['Valkyrie','Echo',2,'Black Eyes + Yokai give constant late-round info.'],
  ['Melusi','Thorn',2,'Banshee slows and Razorbloom punishes.'],
  ['Melusi','Denari',2,'Slow + tripwire chokepoint lockdown.'],
  ['Thorn','Denari',2,'Two trap layers on the main push route.'],
  ['Fenrir','Melusi',1,'Dread mines + banshee punish site rushes.'],
  ['Azami','Thunderbird',1,'Kiba covers the healer anchors.'],
  ['Doc','Rook',1,'Armor + stims for long anchor holds.'],
  ['Doc','Thunderbird',2,'Two healing sources make anchors very hard to break.'],
  ['Tubarão','Bandit',2,'Frozen breach charges + shock wires.'],
  ['Tubarão','Kaid',2,'Zoto freeze then claws reactivate.'],
  ['Jäger','Wamai',1,'Deep anti-projectile coverage for anchor heavy sites.'],
  ['Clash','Tachanka',2,'Clash holds a hallway while Shumikha burns it.'],
  ['Clash','Smoke',2,'Clash stops the push, Smoke denies the plant.'],
  ['Noor','Smoke',2,'Noor burns shields, Smoke punishes the planter.'],
  ['Pulse','Smoke',1,'Pulse finds the planter, Smoke gasses through the floor.'],
  ['Solis','Lesion',1,'Electronic tracking + Gu mines on the same lane.'],
  ['Mozzie','Valkyrie',1,'Stolen drones + Black Eyes for intel.']
];

/* Pairs that are anti-synergies (overlap or cancel each other). */
R6.antiSynergies = [
  ['Thatcher','Maverick','Overlap: Maverick does not need breach support — wasted pick.'],
  ['Mute','Valkyrie','Jammers can block your own team gadgets when stacked carelessly.'],
  ['Jäger','Wamai','Both are anti-projectile — redundant unless the site needs deep coverage.'],
  ['Montagne','Blitz','Two shields slow down the execute and drop frag potential.'],
  ['Caveira','Vigil','Two roamers leave site thin; only on very defensive maps.']
];
