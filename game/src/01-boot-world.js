/* STARFALL SURVEY 3D · 01-boot-world.js — Boot: seeded RNG, params, world generation (3 sectors x 16 worlds), sector loading. Provides: mulberry32, SEED, SHOT, sectorsData, planets, station, chartedCount, loadSector. */
// ---------- Seeded RNG ----------
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=M.imul(a^a>>>15,1|a);t=t+M.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const params=new URLSearchParams(location.search);
const MODE=params.get("mode")||"expedition";
const DAILY_SEED=(()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()})();
const SEED=parseInt(params.get("seed")||(MODE==="daily"?String(DAILY_SEED):"44207"),10);
const SHOT=params.get("shot")||"";
const $=id=>document.getElementById(id);
const M=Math;document.getElementById("seedVal").textContent=SEED;
// ---------- World data: 3 sectors x 16 worlds (48 worlds) ----------
const WORLD={w:3800,h:2800};
const PER_SECTOR=16,TOTAL_WORLDS=PER_SECTOR*3,WIN_WORLDS=24;
const S=.05;
const W3=(x,y)=>[(x-WORLD.w/2)*S,0,(y-WORLD.h/2)*S];
const PLANET_TYPES=[
{key:"ocean",label:"OCEAN WORLD",c1:[.35,.85,1.0],c2:[.05,.28,.75],res:"Water Ice",pay:1.0,locks:3,heat:5,mech:"Bio-gel seas: survey repairs +8 hull. Balanced payout.",desc:"A deep global ocean under thin cloud bands, rich in mineral vents."},
{key:"rocky",label:"ROCKY WORLD",c1:[.92,.76,.58],c2:[.5,.33,.19],res:"Iron Ore",pay:1.0,locks:3,heat:5,mech:"Heavy ore: +50% cargo yield per survey.",desc:"Cratered highlands and rust-red dust plains. Surface scans show dense metallic deposits just below the regolith."},
{key:"gas",label:"GAS GIANT",c1:[1.0,.84,.6],c2:[.7,.4,.16],res:"Helium-3",pay:2.5,locks:5,heat:4,mech:"Slow survey (5 locks) but 2.5x payout. Turbulence shakes the hull up close.",desc:"A banded giant with a centuries-old storm; scooping yields fusion fuel."},
{key:"ice",label:"ICE WORLD",c1:[.92,.97,1.0],c2:[.35,.55,.85],res:"Water Ice",pay:.9,locks:3,heat:3,mech:"Fuel siphon: collecting grants +18 fuel. Cool scanners, low heat.",desc:"A frozen shell over a hidden ocean; cryovolcanoes vent glittering ice."},
{key:"lava",label:"VOLCANIC WORLD",c1:[1.0,.68,.22],c2:[.5,.1,.02],res:"Rare Crystals",pay:2.0,locks:3,heat:15,mech:"Heat risk: scanner heat climbs fast, hull scorches while surveying — but 2x payout.",desc:"Rivers of magma light the night side. Crystal formations grow in the cooling lava tubes — valuable, but the approach is rough."},
{key:"crystal",label:"CRYSTAL WORLD",c1:[.88,.7,1.0],c2:[.4,.17,.7],res:"Rare Crystals",pay:1.8,locks:4,heat:6,mech:"Artifact resonance: +150 cr resonance bonus per survey; deep scans here find rare crystal veins.",desc:"Continents of violet crystal sing in the solar wind. The refraction patterns defy every model on file."},
{key:"jungle",label:"JUNGLE WORLD",c1:[.62,1.0,.68],c2:[.1,.45,.2],res:"Bio Samples",pay:1.2,locks:3,heat:5,mech:"Living signal: surveying reveals the nearest uncharted world on your charts.",desc:"A warm, wet world wrapped in emerald canopy. Orbital spectra show oxygen, methane — and something moving."},
{key:"desert",label:"DESERT WORLD",c1:[1.0,.9,.65],c2:[.72,.48,.15],res:"Silicates",pay:1.0,locks:3,heat:7,mech:"Buried structures: 50% chance of a +120 cr cache on survey.",desc:"Endless dune seas carved by supersonic winds. Buried structures show up as perfect circles in radar."}
];
const NAMES=["Aurelia","Vesper","Tantalus","Mireille","Kestrel","Ondine","Pyrrha","Halcyon","Zephyrine","Corvina","Lumen","Sable","Threnos","Iolanthe","Marisol","Fenwick"];
const SPEC_POOL={ocean:["Glasswing Moth","Tideglass Eel","Pearlback Drifter"],rocky:["Basalt Beetle","Rustmite Colony","Echo Lichen"],
gas:["Storm Kite","Helium Manta","Cyclone Plankton"],ice:["Frostveil Fox","Cryomite Bloom","Aurora Skimmer"],
lava:["Ember Newt","Obsidian Crab","Magma Firefly"],crystal:["Prism Mantis","Resonant Snail","Violet Choir Coral"],
jungle:["Canopy Glider","Lantern Frog","Sporewing Bat"],desert:["Dune Runner","Glass Scorpion","Mirage Beetle"]};
const SECTORS=[
{name:"KEPLER-442 REACH",station:"Waystation Meridian",palette:0,weights:{ocean:2,rocky:2,gas:1,ice:1,lava:1,crystal:1,jungle:1,desert:1}},
{name:"VESPERINE DRIFT",station:"Tern Outpost",palette:1,weights:{crystal:2,gas:2,ice:2,ocean:1,jungle:1,rocky:1,lava:1,desert:1}},
{name:"CINDER EXPANSE",station:"Cinder Anchorage",palette:2,weights:{lava:3,desert:2,rocky:2,gas:1,crystal:1,ice:1,ocean:1,jungle:1}}
];
const ANOMALY_DEFS=[
{name:"Derelict Ark 'Meridian-9'",short:"Derelict Ark",icon:"🛰",lore:"A colony ark adrift for 90 years, its gardens still green under glass. Salvage crews will pay well for the coordinates.",reward:{credits:220},col:[1.0,.85,.4]},
{name:"Singing Comet",short:"Singing Comet",icon:"☄",lore:"A comet whose tail resonates at 432 Hz. The recording alone is worth a fortune to the sector's composers.",reward:{credits:160},col:[.6,.9,1.0]},
{name:"Fuel Cache Beacon",short:"Fuel Cache",icon:"⛽",lore:"An old survey cache, tanks still full. You siphon what the Starfall can hold and mark the rest for Meridian.",reward:{fuel:55},col:[1.0,.7,.3]},
{name:"The Listening Void",short:"Listening Void",icon:"◉",lore:"A patch of space where every instrument reads exactly zero — except the artifact key, which will not stop humming.",reward:{credits:300},col:[.75,.5,1.0]},
{name:"Glass Reef Shoal",short:"Glass Reef",icon:"◆",lore:"A reef of fused glass asteroids, each one a lens. Through them, the sector's stars double — navigators pay for the chart.",reward:{credits:240},col:[.7,1.0,.85]},
{name:"Ember Whale Graveyard",short:"Ember Graveyard",icon:"✦",lore:"Titanic ribcages of void-whales, warm to the touch after a century. Their marrow still glows with stored starlight.",reward:{credits:280},col:[1.0,.6,.35]}
];
function pickType(rngS,weights){let tot=0;for(const k in weights)tot+=weights[k];
let r=rngS()*tot;for(const t of PLANET_TYPES){r-=weights[t.key]||0;if(r<=0)return t}return PLANET_TYPES[0]}
function genSector(si){const rngS=mulberry32(SEED+si*7919+13);const cfg=SECTORS[si];
const station={x:WORLD.w/2,y:WORLD.h/2,name:cfg.station,alt:.6};
const planets=[];const used=[];for(let i=0;i<PER_SECTOR;i++){let x,y,ok,tries=0;do{x=180+rngS()*(WORLD.w-360);y=160+rngS()*(WORLD.h-320);ok=true;tries++;
for(const u of used){const dx=u.x-x,dy=u.y-y;if(dx*dx+dy*dy<380*380){ok=false;break}}
}while(!ok&&tries<140);used.push({x,y});
const t=pickType(rngS,cfg.weights);const r=26+rngS()*30;
const specName=SPEC_POOL[t.key][i%3];
planets.push({id:si*PER_SECTOR+i,sector:si,name:NAMES[(i+si*5)%NAMES.length]+"-"+(2+((i*7+si*3)%8)),x,y,r,type:t,resAmount:6+M.floor(rngS()*14),hazard:t.key==="lava"?.5:(t.key==="gas"?.25:.08),
artifact:false,discovered:false,scanned:false,collected:false,deepDone:false,revealed:false,ring:t.key==="gas"&&rngS()>.35,seed:rngS()*100,rotSpeed:.02+rngS()*.05,
alt:(rngS()-.5)*3.2,tilt:(rngS()-.5)*.5,claimed:false,claimedBy:null,rivalClaimT:0,wear:0,stolen:false,landable:false,specimen:{name:specName,rareName:"Gilded "+specName,got:false,rareGot:false}})
}
const artIdx=[1,5,9][si];planets[artIdx].artifact=true;planets[artIdx].lore=["Artifact I — a star-chart etched in crystal older than the sector's sun. One route is marked in gold: home.",
"Artifact II — a resonant key that hums when pointed at uncharted worlds. The log records a chord, not a tone.",
"Artifact III — a sealed logbook in a language of tides. Its final entry is dated tomorrow."][si];
const landPref=["ocean","crystal","lava"][si];
const landP=planets.find(p=>p.type.key===landPref)||planets[3];landP.landable=true;
const anomalies=[0,1].map(k=>{const d=ANOMALY_DEFS[(si*2+k)%ANOMALY_DEFS.length];
let x,y,ok,tries=0;do{x=240+rngS()*(WORLD.w-480);y=200+rngS()*(WORLD.h-400);ok=true;tries++;if(M.hypot(x-station.x,y-station.y)<380)ok=false;
for(const p of planets){if(M.hypot(x-p.x,y-p.y)<300){ok=false;break}}
}while(!ok&&tries<80);return{id:si*2+k,x,y,r:20,...d,found:false,alt:(rngS()-.5)*2.4}});
const debrisFields=[0,1].map(()=>{let x,y,ok,tries=0;do{x=300+rngS()*(WORLD.w-600);y=260+rngS()*(WORLD.h-520);ok=M.hypot(x-station.x,y-station.y)>460;tries++}while(!ok&&tries<60);
return{x,y,r:190+rngS()*70,seed:rngS()*100,rot:rngS()*6.28}});
const gateNext=si<2?{x:WORLD.w-260,y:WORLD.h/2,to:si+1}:null;
const gatePrev=si>0?{x:260,y:WORLD.h/2,to:si-1}:null;return{planets,anomalies,debrisFields,station,gateNext,gatePrev,rockGeos:null,visited:false}}
const sectorsData=[genSector(0),genSector(1),genSector(2)];
let sectorIdx=0;let shipVisAngle=null;
let planets=sectorsData[0].planets,anomalies=sectorsData[0].anomalies,debrisFields=sectorsData[0].debrisFields,station=sectorsData[0].station;
let gateNext=sectorsData[0].gateNext,gatePrev=sectorsData[0].gatePrev;
const bossPlanet=sectorsData[2].planets[9];
function chartedCount(){let n=0;for(const sd of sectorsData)for(const p of sd.planets)if(p.scanned)n++;return n}
function specimenCounts(){let got=0,rare=0;for(const sd of sectorsData)for(const p of sd.planets){if(p.specimen.got)got++;if(p.specimen.rareGot)rare++}return{got,rare}}
function totalClaims(){return captains.reduce((a,c)=>a+c.claims,0)}
function loadSector(si,entry){sectorIdx=si;const sd=sectorsData[si];sd.visited=true;planets=sd.planets;anomalies=sd.anomalies;debrisFields=sd.debrisFields;station=sd.station;
gateNext=sd.gateNext;gatePrev=sd.gatePrev;if(!sd.rockGeos&&typeof buildRocks==="function")sd.rockGeos=debrisFields.map(buildRocks);rockGeos=sd.rockGeos||[];waypoint=null;scan=null;gamble=null;
captains.forEach(c=>{c.target=null;c.claimT=0;c.x=station.x+(M.random()-.5)*900;c.y=station.y+(M.random()-.5)*700});drones.length=0;
if(entry==="next"&&gatePrev){ship.x=gatePrev.x+180;ship.y=gatePrev.y;ship.angle=0}
else if(entry==="prev"&&gateNext){ship.x=gateNext.x-180;ship.y=gateNext.y;ship.angle=M.PI}
else if(entry!=="stay"){ship.x=station.x+120;ship.y=station.y+80;ship.angle=-.6}
ship.vx=0;ship.vy=0;shipVisAngle=null;if(crewHired.has("cart")){let n=0;const sorted=[...planets].filter(p=>!p.scanned&&!p.revealed)
.sort((a,b)=>M.hypot(a.x-ship.x,a.y-ship.y)-M.hypot(b.x-ship.x,b.y-ship.y));for(const p of sorted){if(n>=3)break;p.revealed=true;n++}}
$("sectorName").textContent=SECTORS[si].name;updateHUD()}
