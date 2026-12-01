/*
 * Map data part 1 — Bank, Border, Chalet, Clubhouse, Kafe Dostoyevsky
 * Site fields:
 *   f = floor, n = name, pop = how often defenders pick it (1–3), bias = defensive strength (1–10)
 *   d = defense { core:[[op, job]x5], flex, setup, reinf, tips, threats(attackers to fear) }
 *   a = attack  { name, core:[[op, job]x5], flex, steps, plant, threats(defenders to fear) }
 */
window.R6 = window.R6 || {};
R6.maps = R6.maps || [];

R6.maps.push({
  id:'bank', n:'Bank', pro:true,
  note:'Long, layered map. Basement and CEO are the pro defaults; 1F sites lean on heavy roam to buy time.',
  sites:[
    {id:'bank-ceo', f:'2F', n:'CEO Office / Executive Lounge', pop:3, bias:7,
      d:{core:[['Mira','Mirror on the Lounge wall facing Admin side'],['Kaid','Claws on the main Lounge breach wall'],['Smoke','Anchor CEO, gas on plant'],['Valkyrie','Cams on Skylight/Stock Trading, late roam'],['Azami','Kiba lines through CEO/Lounge doorway']],
        flex:['Thorn','Jäger','Mute','Bandit','Denari'],
        setup:'Lock Executive Lounge as the main fight and play CEO as the safe anchor. One roamer holds Stock Trading/Admin early, then falls back via the Lounge hallway.',
        reinf:'Lounge walls to Admin and Skylight hallway, CEO wall to Stock Trading. Keep the CEO–Lounge connection soft for rotations.',
        tips:['Kaid on the wall Thatcher has the hardest time reaching (stairs side).','Thorn/Denari in the Skylight doorway punishes the late push.'],
        threats:['Ace','Thatcher','Maverick','Solid Snake','Ram']},
      a:{name:'Admin take → Lounge breach',
        core:[['Thatcher','EMP Lounge wall from Admin'],['Ace','Open the Lounge wall'],['Solid Snake','Radar for Skylight/Stock roamer'],['Ash','Clear Kibas/utility through soft walls'],['Gridlock','Trax Skylight & back stairs']],
        flex:['Kali','Maverick','Nomad','Ram','Montagne'],
        steps:['Drone Stock Trading and Skylight for the roamer; Snake radar while entering via roof/Skylight.','Take Admin and Stock Trading with two players; Gridlock holds the flank stairs.','Thatcher + Ace on the Lounge wall; Ash opens soft lines into CEO.','Trade into Lounge together, then plant default or under the Admin wall breach.'],
        plant:'Lounge default (near breach) with Trax on the Skylight door.',
        threats:['Mira','Kaid','Azami','Thorn','Smoke']}},
    {id:'bank-open', f:'1F', n:'Open Area / Staff Room', pop:1, bias:3,
      d:{core:[['Castle','Barricade Staff Room/Open Area doors'],['Mute','Deny drones into Staff'],['Doc','Anchor Staff Room'],['Vigil','Roam Square/Lobby'],['Thorn','Punish the main door entry']],
        flex:['Kapkan','Pulse','Tachanka','Mozzie','Rook'],
        setup:'Weak, open site — buy time out of site. Roamers hold Square and Lobby, anchors stay deep in Staff Room and fight late.',
        reinf:'Staff Room walls and the floors above if hatched; reinforce towards Garage side.',
        tips:['Pulse under 2F works well for vertical denial.','Do not over-stack Open Area — it is too exposed.'],
        threats:['Sledge','Buck','Ash','Lion','Nomad']},
      a:{name:'Vertical squeeze',
        core:[['Sledge','Open the floor above Open Area'],['Buck','Vertical play from 2F'],['Lion','Flush roamers in Square'],['Ash','Soft entries on Staff'],['Nomad','Lock Garage/Lobby flank']],
        flex:['Ram','Zofia','Deimos','Dokkaebi','Thatcher'],
        steps:['Fast map control of Lobby and Square, Lion scan on entry.','Two players go 2F and open floor over the site.','Ash breaches soft Staff entries while vertical holds the anchors down.','Execute from three directions at once.'],
        plant:'Open Area (default), closest to your vertical holes.',
        threats:['Vigil','Caveira','Pulse','Castle']}},
    {id:'bank-tellers', f:'1F', n:"Tellers' Office / Archives", pop:2, bias:5,
      d:{core:[['Mira','Mirror from Tellers into Square'],['Bandit','Batteries on Tellers walls'],['Castle','Doors to Lobby'],['Jäger','ADS in Archives'],['Valkyrie','Cams + roam 2F']],
        flex:['Kaid','Smoke','Goyo','Thorn','Mute'],
        setup:'Hold Tellers from inside with a Mirror window into Square; Archives anchor plays the back hallway. Roamer contests 2F above.',
        reinf:'Tellers walls to Square and Lobby, floor hatches above. Leave Archives–Tellers soft.',
        tips:['Pulse/Valk from 2F gives early vertical info.','Goyo near the Lobby door punishes plant.'],
        threats:['Thatcher','Thermite','Sledge','Buck','Ace']},
      a:{name:'Square hard breach',
        core:[['Thatcher','EMP Square walls'],['Thermite','Burn the Tellers wall'],['Buck','Vertical from 2F'],['Dokkaebi','Pull roamers out'],['Nomad','Hold Lobby/Garage flank']],
        flex:['Ace','Sledge','Ram','Lion','Montagne'],
        steps:['Take Square and 2F above site.','Buck opens holes above Archives.','Thatcher + Thermite on the main Tellers wall.','Plant Tellers behind the breach with Nomad holding the flank.'],
        plant:'Tellers corner closest to the breach.',
        threats:['Mira','Bandit','Kaid','Pulse']}},
    {id:'bank-b', f:'B', n:'CCTV Room / Lockers', pop:3, bias:8,
      d:{core:[['Mira','Mirror on the Lockers wall'],['Kaid','Protect Lockers/Server walls'],['Smoke','Anchor CCTV/Server'],['Thorn','Deny the tunnel/stairs push'],['Valkyrie','Cams in Lobby/Square + roam']],
        flex:['Mute','Jäger','Azami','Echo','Denari'],
        setup:'The classic Bank defense. Two anchors plus Mira in Lockers, one Server player, one roamer top floor/Lobby. Rotate through CCTV only.',
        reinf:'Lockers walls, CCTV/Server walls and the hatch from Tellers. Keep one rotate from CCTV to Server.',
        tips:['Valk cam in Lobby catches the default Vault Lobby take.','Echo in Server stops the late plant.'],
        threats:['Ace','Thatcher','Thermite','Maverick','Hibana']},
      a:{name:'Vault Lobby breach',
        core:[['Thatcher','EMP the Lockers wall'],['Ace','Main Lockers breach'],['Hibana','Hatch/murder holes'],['Solid Snake','Map info + roamer clear'],['Capitão','Post-plant denial']],
        flex:['Kali','Thermite','Gridlock','Iana','Maverick'],
        steps:['Take Lobby and Square, drone Vault Lobby and the tunnel.','Hibana opens the hatch above CCTV to pin anchors.','Thatcher + Ace on the Lockers wall, cross with the hatch.','Plant Lockers and hold with Capitão bolts.'],
        plant:'Lockers default, behind the breach.',
        threats:['Mira','Kaid','Smoke','Thorn','Bandit']}}
  ]
});

