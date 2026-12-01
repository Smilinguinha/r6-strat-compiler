/*
 * Best attacking side (per site) and best defensive positions (per site).
 *   atk: { side: where to attack from, spawn: suggested spawn (omitted when not certain), why }
 *   def: [ [position, who plays it, what it holds], ... ]  — the first entry is the key position.
 */
window.R6 = window.R6 || {};
R6.positions = {
  /* ---------------- BANK ---------------- */
  'bank-ceo': {
    atk:{side:'Roof & Skylight side', why:'Shortest path to Admin and Stock Trading; roof access lets you drone and pressure the Lounge from above-floor angles before the breach.'},
    def:[['Deep CEO, corner off the Lounge door','Smoke / anchor','Holds the Lounge doorway and stays safe from the Admin breach'],
         ['Behind the Lounge Mirror','Mira / Kaid player','Watches the breach wall through the Mirror window'],
         ['Stock Trading → Skylight stairs','Roamer (Valkyrie)','First contact, then falls back through the Lounge hallway']]},
  'bank-open': {
    atk:{side:'Front: Main Lobby & Square side', why:'Fastest map control; Lobby and Square give direct entries plus stairs to 2F for vertical.'},
    def:[['Deep Staff Room','Doc / anchor','Away from windows, plays the plant late'],
         ['Server stairs (B)','Pulse / vertical','Contests the plant from below and rotates to Square'],
         ['Square / Lobby','Roamer (Vigil)','Delays the front push and splits the attack']]},
  'bank-tellers': {
    atk:{side:'Square side (east)', why:'Square opens onto the main Tellers wall and connects to 2F above Archives for vertical.'},
    def:[['Tellers behind the Mirror','Mira player','Window into Square to deny the breach'],
         ['Archives back hallway','Anchor (Jäger)','Covers the Archives door and late plant'],
         ['2F above site','Roamer (Valkyrie)','Fights vertical players and gives early info']]},
  'bank-b': {
    atk:{side:'Vault Lobby / Square side', why:'Square + Lobby give you the Lockers wall from Vault Lobby and the hatch above CCTV at the same time.'},
    def:[['Lockers, behind the Mirror','Mira / Kaid player','Owns the Lockers wall and the breach'],
         ['Server Room','Smoke / anchor','Rotates through CCTV and gasses the default plant'],
         ['Tunnel → Garage','Roamer (Valkyrie)','Catches the Garage/Tunnel push and flanks late']]},

  /* ---------------- BORDER ---------------- */
  'border-armory': {
    atk:{side:'East side (East Balcony / East Stairs)', why:'East Balcony is the closest foothold to Archives and the main breach wall; it also controls the stairs flank.'},
    def:[['Armory Lockers corner','Smoke / anchor','Holds the breach wall and gasses Archives plants'],
         ['Armory Desk','Mira player','Mirror into Archives, rotates to Offices'],
         ['Offices / Break Room','Roamer (Valkyrie)','Contests East Balcony early, flanks via Fountain late']]},
  'border-vent': {
    atk:{side:'East side, via East Stairs to 2F', why:'Lets you set up vertical above Ventilation before breaching Workshop.'},
    def:[['Ventilation, back corner','Jäger / anchor','Covers the Vent door and hatch'],
         ['Workshop hallway','Goyo / Bandit','Plays the Workshop wall and plant'],
         ['East Stairs / Exit Corridor','Roamer (Vigil)','Stops the vertical set-up early']]},
  'border-customs': {
    atk:{side:'West / Main Lobby side', why:'Main Lobby and Waiting Room open straight onto the Customs wall.'},
    def:[['Supply Room','Smoke / anchor','Watches Customs through the Mirror, gasses the plant'],
         ['Customs desk (Kiba lines)','Azami','Locks the desk angles'],
         ['Detention','Roamer (Valkyrie)','Flanks Waiting Room after the attack commits']]},
  'border-tellers': {
    atk:{side:'West side (Main Lobby / West Balcony)', why:'Short walk to Tellers and quick access to 2F above Bathroom.'},
    def:[['Deep Bathroom','Doc / anchor','Out of reach of Tellers-side breaches'],
         ['2F above site','Pulse','Vertical denial during the plant'],
         ['Main Lobby','Roamer','Delays the fast take']]},

  /* ---------------- CHALET ---------------- */
  'chalet-master': {
    atk:{side:'Cliffside / Balcony side', spawn:'Cliffside', why:'Balcony and Library are the two main 2F entries; Cliffside gets you to both quickly.'},
    def:[['Master Bedroom, far corner','Azami / anchor','Holds Balcony entries behind Kibas'],
         ['Office behind the Mirror','Mira player','Watches the Library breach'],
         ['Library / Snowmobile stairs','Roamer (Valkyrie)','Delays Library, flanks late']]},
  'chalet-bar': {
    atk:{side:'Front Yard / Campfire side', spawn:'Front Yard', why:'Gives Trophy and Master for vertical plus the Bar windows.'},
    def:[['Gaming Room, back wall','Smoke / anchor','Plays Bar door and gasses the plant'],
         ['2F above Bar (Trophy)','Pulse','Vertical info and denial'],
         ['Mezzanine / Trophy','Roamer (Vigil)','Contests the vertical set-up']]},
  'chalet-kitchen': {
    atk:{side:'Front Yard (Main Entrance)', spawn:'Front Yard', why:'Main Entrance is the shortest route; Bedroom Hallway gives vertical over Kitchen.'},
    def:[['Deep Kitchen','Doc / anchor','Away from windows'],
         ['Under-floor Yokai spot','Echo','Denies the Dining plant'],
         ['Main Entrance / Bedroom Hallway','Roamer (Vigil)','Delays the fast push']]},
  'chalet-garage': {
    atk:{side:'Snowmobile / Garage side', spawn:'Lake', why:'Snowmobile stairs and the Main Garage door give the Garage wall and the Wine hatch.'},
    def:[['Wine Stock','Smoke / anchor','Holds Wine Cellar and gasses Garage plants'],
         ['Garage behind the Mirror','Mira / Kaid player','Owns the Garage wall'],
         ['Snowmobile stairs / Main Garage','Roamer (Valkyrie)','Early contact, then flanks']]},

  /* ---------------- CLUBHOUSE ---------------- */
  'club-gym': {
    atk:{side:'Construction / Junkyard side', spawn:'Construction Site', why:'Construction and the Gym windows are right next to site.'},
    def:[['Deep Bedroom','Doc / anchor','Out of window angles'],
         ['Logistics hallway','Kapkan / trap','Catches Gym entries'],
         ['Construction','Roamer (Vigil)','Delays the window take']]},
  'club-cctv': {
    atk:{side:'Construction side', spawn:'Construction Site', why:'Construction is the attackers\' best foothold next to the CCTV wall and Gym.'},
    def:[['Cash Room','Smoke / anchor','Holds CCTV through the Mirror and gasses the plant'],
         ['CCTV behind Kibas','Azami','Locks the CCTV doors'],
         ['Gym / Bedroom','Roamer (Valkyrie)','Contests Construction early, falls back through Logistics']]},
  'club-bar': {
    atk:{side:'Main Gate / Garage side', spawn:'Main Gate', why:'Gives the Garage foothold and stairs to 2F for vertical over Bar.'},
    def:[['Stock Room','Smoke / anchor','Holds the Bar door'],
         ['Kitchen side of Bar','Thorn / trap','Punishes the Bar entry'],
         ['2F above Bar','Valkyrie / roam','Fights vertical players']]},
  'club-church': {
    atk:{side:'Garage / Tunnel side', spawn:'Shipping Dock', why:'Garage and the Tunnel lead straight to the Church wall and the hatch above.'},
    def:[['Arsenal Room','Smoke / anchor','Mirror into Church, gasses plant'],
         ['Church door (Thorn)','Trap / anchor','Punishes the push'],
         ['Garage / Tunnel','Roamer (Valkyrie)','Early info and flank']]},

  /* ---------------- KAFE ---------------- */
  'kafe-bar': {
    atk:{side:'Roof / Cigar Balcony side', spawn:'River Docks', why:'Cigar Balcony is the strongest 3F foothold next to Cocktail Lounge.'},
    def:[['Bar, behind the counter','Smoke / anchor','Holds the Lounge breach'],
         ['Lounge behind Kibas','Azami','Locks Lounge angles'],
         ['Cigar Room / Washroom','Roamer (Valkyrie)','Contests Cigar Balcony and the roof']]},
  'kafe-mining': {
    atk:{side:'Train Museum / 3F side', spawn:'Christmas Market', why:'3F gives vertical over Fireplace; Train Museum is the main 2F approach.'},
    def:[['Mining Room','Smoke / anchor','Mirror into Fireplace, gasses plant'],
         ['Fireplace entry (Thorn)','Trap','Punishes the push'],
         ['3F above site','Roamer (Valkyrie)','Denies vertical set-ups']]},
  'kafe-reading': {
    atk:{side:'3F side via the White stairs', spawn:'Park', why:'Reach 3F early to open floors over Reading.'},
    def:[['Reading Room, back','Smoke / anchor','Holds Fireplace door'],
         ['Fireplace Hall','Thorn / trap','Main entry denial'],
         ['Train Museum','Roamer (Valkyrie)','Flank and early info']]},
  'kafe-kitchen': {
    atk:{side:'Bakery Parking / 1F side', why:'Bakery and Prep Room are the closest entries; 2F above for vertical.'},
    def:[['Kitchen Cooking','Doc / anchor','Away from windows'],
         ['2F above Service','Pulse','Vertical denial'],
         ['Bakery / Prep Room','Roamer (Vigil)','Delays the fast push']]},

  /* ---------------- LAIR ---------------- */
  'lair-master': {
    atk:{side:'2F entry side opposite Armory Hall', why:'Take the rooms next to R6 Room while keeping Armory Hall (the classic flank) in front of you.'},
    def:[['Master Office','Smoke / anchor','Holds R6 Room through the Mirror'],
         ['R6 Room doors (Kibas)','Azami','Locks the entries'],
         ['Armory Hall','Roamer (Valkyrie)','Times the flank after the breach']]},
  'lair-bunks': {
    atk:{side:'1F side closest to Bunks', why:'Lets you breach Bunks while a player goes 2F for vertical over Briefing.'},
    def:[['Briefing','Smoke / anchor','Mirror into Bunks'],
         ['2F above site','Valkyrie / Pulse','Vertical info'],
         ['1F hallways','Roamer','Delays the breach set-up']]},
  'lair-armory': {
    atk:{side:'Away from Armory Hall (2F + soft walls)', why:'Armory Hall is a defensive choke full of traps; vertical from 2F avoids it.'},
    def:[['Weapon Maintenance','Smoke / anchor','Plays the plant'],
         ['Armory Hall (tripwires)','Denari','Turns the hall into a death trap'],
         ['2F above','Roamer','Fights vertical']]},
  'lair-lab': {
    atk:{side:'Side with 1F access above Lab', why:'You need the floor above to open the hatch before the breach.'},
    def:[['Lab Support','Smoke / anchor','Mirror into Lab'],
         ['Stairs down (Thorn)','Trap','Punishes the push'],
         ['1F above site','Roamer (Valkyrie)','Contests the hatch']]},

  /* ---------------- NIGHTHAVEN LABS ---------------- */
  'nh-command': {
    atk:{side:'Top-floor / roof side', why:'Most rounds are decided on the top floor; roof access gets you there first.'},
    def:[['Servers','Smoke / anchor','Mirror into Command Center'],
         ['Command Center (Kibas)','Azami','Locks the doors'],
         ['Top-floor approaches','Roamer (Valkyrie)','Contests the roof entries']]},
  'nh-kitchen': {
    atk:{side:'Side with stairs to 2F above Kitchen', why:'Vertical pressure plus a stair squeeze beats the close-quarters anchors.'},
    def:[['Kitchen, deep','Smoke / anchor','Holds the plant'],
         ['2F above','Pulse','Vertical info'],
         ['Stairs','Roamer (Vigil)','Stair watch and flanks']]},
  'nh-control': {
    atk:{side:'1F side opposite Kitchen/Cafeteria', why:'Keeps the connected Kitchen site (rotation path) in front of you.'},
    def:[['Storage','Smoke / anchor','Mirror into Control Room'],
         ['Connector wall to Kitchen','Rotator','Retakes through the breakable walls'],
         ['1F hallways','Roamer','Early contact']]},
  'nh-tank': {
    atk:{side:'Outdoor side (the external wall)', why:'The basement site has a wall to the outside, which is the cleanest breach.'},
    def:[['Tank','Smoke / anchor','Holds Assembly through the Mirror'],
         ['Outdoor wall (Kaid)','Anti-breach player','Protects the main breach'],
         ['Stairs (Thorn)','Trap / roam','Stops the inside push']]},

  /* ---------------- VILLA ---------------- */
  'villa-aviator': {
    atk:{side:'2F side via the outside ladders/roof', why:'Get to the 2F hallways next to Aviator quickly and deny the Trophy-side roamer.'},
    def:[['Games Room','Smoke / anchor','Mirror into Aviator'],
         ['Aviator (Kibas)','Azami','Locks the doors'],
         ['Trophy side','Roamer (Valkyrie)','Flank and early info']]},
  'villa-trophy': {
    atk:{side:'2F side away from Aviator', why:'Keeps the Aviator-side flank in front of you while you breach Trophy.'},
    def:[['Statuary','Smoke / anchor','Mirror into Trophy'],
         ['Trophy entry (Thorn)','Trap','Punishes the push'],
         ['Aviator side','Roamer','Flank']]},
  'villa-dining': {
    atk:{side:'Garage side (now interior)', why:'The reworked Garage is the main foothold to Dining and the stairs.'},
    def:[['Kitchen','Smoke / anchor','Holds Dining door'],
         ['2F above','Pulse','Vertical denial'],
         ['Garage / Main Stairs','Roamer (Vigil)','Contests the Garage foothold']]},
  'villa-art': {
    atk:{side:'Side with 1F access above the basement', why:'New site: take 1F above to open hatches before committing down the stairs.'},
    def:[['Old Office','Smoke / anchor','Mirror into Art Storage'],
         ['Basement stairs (Thorn)','Trap','Stops the push down'],
         ['1F above site','Roamer (Valkyrie)','Contests the hatches']]},

  /* ---------------- FORTRESS ---------------- */
  'fort-commander': {
    atk:{side:'Rooftop / 2F side', why:'Commander\'s Office is on 2F; rooftop entries skip the Courtyard crossfire.'},
    def:[['Commander\'s Office','Smoke / anchor','Mirror into Bathroom'],
         ['Doors (Kibas)','Azami','Locks the entries'],
         ['Courtyard rooftop','Roamer (Valkyrie)','Contests the roof']]},
  'fort-dorm': {
    atk:{side:'2F side away from Commander\'s Office', why:'Keeps the Commander-side flank in front of you.'},
    def:[['Games Room','Smoke / anchor','Mirror into Dormitory'],
         ['Dormitory entry (Thorn)','Trap','Punishes the push'],
         ['Commander side','Roamer','Flank']]},
  'fort-cafeteria': {
    atk:{side:'Courtyard side', why:'Courtyard control gives you both the entries and the 2F above for vertical.'},
    def:[['Cafeteria','Smoke / anchor','Holds the plant'],
         ['2F above','Pulse','Vertical info'],
         ['Courtyard','Roamer (Vigil)','Contests the Courtyard early']]},
  'fort-hammam': {
    atk:{side:'Courtyard side', why:'Courtyard leads to Sitting Room and the floor above for vertical.'},
    def:[['Hammam','Smoke / anchor','Mirror into Sitting Room'],
         ['Sitting Room entry (Thorn)','Trap','Punishes the push'],
         ['Courtyard','Roamer (Valkyrie)','Flank']]},

  /* ---------------- CONSULATE ---------------- */
  'cons-consul': {
    atk:{side:'Police Line / balcony side', spawn:'Police Line', why:'Balcony and Admin are the main 2F footholds next to Meeting Room.'},
    def:[['Consul Office','Smoke / anchor','Mirror into Meeting Room'],
         ['Meeting Room (Kibas)','Azami','Locks the doors'],
         ['Admin / main stairs','Roamer (Valkyrie)','Delays the 2F take']]},
  'cons-piano': {
    atk:{side:'Riot Barricade / Lobby side', spawn:'Riot Barricade', why:'Lobby is next to site and has stairs up for vertical.'},
    def:[['Exposition, deep','Doc / anchor','Away from windows'],
         ['2F above','Pulse','Vertical denial'],
         ['Lobby','Roamer (Vigil)','Delays the push']]},
  'cons-tellers': {
    atk:{side:'Garage / basement hallway side', spawn:'Side Entrance', why:'Basement hallway gives the Tellers wall; 1F above for the hatch.'},
    def:[['Archives','Smoke / anchor','Mirror into Tellers'],
         ['Basement hallway (Thorn)','Trap','Punishes the push'],
         ['Garage','Roamer (Valkyrie)','Flank']]},
  'cons-garage': {
    atk:{side:'Garage ramp side', spawn:'Gas Station', why:'The Garage ramp is the main entry to the Garage wall.'},
    def:[['Cafeteria','Smoke / anchor','Mirror into Garage'],
         ['Garage door (Thorn)','Trap','Punishes the ramp push'],
         ['Basement hallways','Roamer (Valkyrie)','Early info and flank']]},

  /* ---------------- COASTLINE ---------------- */
  'coast-theater': {
    atk:{side:'Rooftop side', why:'Rooftop and the 2F windows let you pinch Theater from two directions.'},
    def:[['Penthouse','Smoke / anchor','Holds Theater'],
         ['Hallway (Banshee/Thorn)','Trap','Slows the Hallway push'],
         ['Rooftop','Roamer (Valkyrie)','Denies the roof early']]},
  'coast-hookah': {
    atk:{side:'VIP / Rooftop side', why:'VIP is the attackers\' best foothold next to Hookah; Rooftop adds a second angle.'},
    def:[['Billiards','Smoke / anchor','Mirror into Hookah'],
         ['Hookah (Kibas)','Azami','Locks the doors'],
         ['VIP / Hallway','Roamer (Valkyrie)','Contests VIP early']]},
  'coast-bluebar': {
    atk:{side:'Pool / Main Lobby side', why:'Short route to Blue Bar with stairs up for vertical.'},
    def:[['Sunrise Bar','Smoke / anchor','Holds Blue Bar'],
         ['2F above','Pulse','Vertical info'],
         ['Main Lobby / Pool','Roamer (Vigil)','Delays the push']]},
  'coast-kitchen': {
    atk:{side:'Service Entrance side', why:'Service Entrance is next to site, with 2F above for vertical.'},
    def:[['Kitchen, deep','Doc / anchor','Away from windows'],
         ['Under-site Yokai','Echo','Denies the plant'],
         ['Outside / Service','Roamer (Vigil)','Delays the fast push']]},

  /* ---------------- OREGON ---------------- */
  'oregon-dorms': {
    atk:{side:'Big Tower / Attic side', spawn:'Construction Site', why:'Attic and Big Tower control the 2F; both are needed before the breach.'},
    def:[['Kids\' Dorms','Smoke / anchor','Mirror into Main Hall'],
         ['Attic entry (Thorn)','Trap','Punishes the Attic push'],
         ['Attic / Big Tower','Roamer (Valkyrie)','Contests the towers']]},
  'oregon-kitchen': {
    atk:{side:'Tower side', spawn:'Junkyard', why:'Tower gives you 2F above Kitchen for vertical.'},
    def:[['Kitchen','Smoke / anchor','Holds Dining Hall'],
         ['2F above','Pulse','Vertical info'],
         ['Tower','Roamer (Vigil)','Contests the Tower early']]},
  'oregon-meeting': {
    atk:{side:'Tower / stairs side', spawn:'Junkyard', why:'Tower and the stairs lead to Meeting Hall and the floor above Kitchen.'},
    def:[['Kitchen','Smoke / anchor','Mirror into Meeting Hall'],
         ['Meeting Hall entry (Thorn)','Trap','Punishes the push'],
         ['Tower','Roamer (Valkyrie)','Early info']]},
  'oregon-laundry': {
    atk:{side:'Basement stairs side', spawn:'Street', why:'The basement stairs lead straight to Laundry; the floor above gives the hatch.'},
    def:[['Supply Room','Smoke / anchor','Mirror into Laundry'],
         ['Basement stairs (Thorn)','Trap','Stops the push down'],
         ['Freezer','Roamer (Valkyrie)','Flank']]},

  /* ---------------- KANAL ---------------- */
  'kanal-server': {
    atk:{side:'Bridge side', why:'Bridge control decides Kanal; take the bridges before breaching Radar.'},
    def:[['Server Room','Smoke / anchor','Mirror into Radar'],
         ['Radar entry (Thorn)','Trap','Punishes the push'],
         ['Bridges','Roamer (Valkyrie)','Contests the bridges']]},
  'kanal-security': {
    atk:{side:'Bridge / 2F side', why:'Go up for vertical over Map Room while keeping the bridge flank in front of you.'},
    def:[['Map Room','Smoke / anchor','Holds Security'],
         ['2F above','Pulse','Vertical info'],
         ['Bridge approaches','Roamer (Vigil)','Flank']]},
  'kanal-coast': {
    atk:{side:'Coast Guard building side', why:'Attack from inside the Coast Guard building to avoid the long water-side crosses.'},
    def:[['Lounge','Smoke / anchor','Mirror into Meeting Room'],
         ['Meeting Room entry (Thorn)','Trap','Punishes the push'],
         ['Coast Guard building','Roamer (Valkyrie)','Early info']]},
  'kanal-kayaks': {
    atk:{side:'Floating Dock side', why:'The Floating Dock gives the closest entry to the basement site.'},
    def:[['Supply Room','Smoke / anchor','Mirror into Kayaks'],
         ['Stairs (Thorn)','Trap','Stops the push down'],
         ['Floating Dock','Roamer (Valkyrie)','Contests the dock']]},

  /* ---------------- OUTBACK ---------------- */
  'outback-piano': {
    atk:{side:'2F / roof side', why:'Take the 2F approaches early; site is weak to a pinch.'},
    def:[['Laundry','Smoke / anchor','Holds Piano'],
         ['Piano entry (Thorn)','Trap','Punishes the push'],
         ['2F approaches','Roamer (Valkyrie)','Early contact']]},
  'outback-party': {
    atk:{side:'2F / roof side', why:'Party Room is on 2F; the roof gets you there without crossing the open ground.'},
    def:[['Office','Smoke / anchor','Mirror into Party Room'],
         ['Party Room (Kibas)','Azami','Locks the doors'],
         ['2F approaches','Roamer (Valkyrie)','Early contact']]},
  'outback-bedrooms': {
    atk:{side:'Side with stairs to 2F above the Bedrooms', why:'Vertical from 2F plus window peeks.'},
    def:[['Red Bedroom','Smoke / anchor','Holds Green Bedroom'],
         ['2F above','Pulse','Vertical info'],
         ['Outside','Roamer (Vigil)','Delays the push']]},
  'outback-mechanic': {
    atk:{side:'Garage-door / outside side', why:'The Mechanic Shop opens to the outside; attack from there with vertical support.'},
    def:[['Kitchen','Smoke / anchor','Mirror into Mechanic Shop'],
         ['Garage doors (Thorn)','Trap','Punishes the entry'],
         ['Outside','Roamer (Valkyrie)','Early info']]},

  /* ---------------- CALYPSO CASINO ---------------- */
  'casino-blackjack': {
    atk:{side:'Main casino floor side', why:'The main floor gives direct entries to Blackjack; 2F above for vertical.'},
    def:[['Poker','Smoke / anchor','Holds Blackjack'],
         ['Main floor (Castles)','Castle','Cuts the long lines'],
         ['Main floor','Roamer (Valkyrie)','Early info']]},
  'casino-bar': {
    atk:{side:'Roulette side', why:'Roulette is the closest foothold; watch the Aquarium Hallway flank.'},
    def:[['Betting','Smoke / anchor','Mirror into Bar'],
         ['2F above','Pulse','Vertical info'],
         ['Aquarium Hallway','Roamer (Vigil)','Flank']]},
  'casino-cigar': {
    atk:{side:'2F / roof side', why:'Cigar Room is on 2F; get there via the roof or upper entries.'},
    def:[['Pool','Smoke / anchor','Mirror into Cigar Room'],
         ['Cigar Room (Kibas)','Azami','Locks the doors'],
         ['2F approaches','Roamer (Valkyrie)','Early contact']]},
  'casino-vault': {
    atk:{side:'Construction side (Vault wall)', why:'Construction gives the hard breach into the Vault; then push into Checkpoint and plant Vault-side.'},
    def:[['Vault Checkpoint anchor','Mira / anchor','Holds the Vault breach; attackers must find this player first'],
         ['CCTV','Smoke','Gasses the Vault-side plant'],
         ['Secret / basement stairs','Roamer (Valkyrie)','Tracks every staircase down']]}
};
