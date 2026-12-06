/* STARFALL SURVEY 3D · 02-state-economy.js — State & economy: ship, hulls, market, crew, modules, weather, chain, captains, drones, boss, rover state, medals, contracts. */
// ---------- Game state ----------
const ship={x:station.x+120,y:station.y+80,vx:0,vy:0,angle:-.6,fuel:100,hull:100,hullMax:100,cargo:0,cargoMax:60,cargoByType:{},credits:0,bank:0};
let keys={},waypoint=null,finished=false,endless=false,modeSelect=!SHOT&&!params.get("mode");
let startTime=performance.now(),artifactsFound=0,planetsFound=0,anomaliesFound=0;
let nearPlanet=null,nearStation=false,nearAnomaly=null,nearGate=null,nearDrone=null,toastTimer=0;
let scan=null,gamble=null,deepHeld=false;
const upgrades={engine:1,scanner:1,cargo:1};
const UPGRADE_COST=lv=>150+(lv-1)*150;
const milestonesHit=new Set();
let shake=0,dmgFlashT=0,fovKick=0,boosting=false;
let contractsDone=0,cargoSoldTotal=0,deepBestBank=0,collectedFrom=new Set();
let creditsEarned=0,gamblesBanked=0,dronesDisabled=0,roverCoresTotal=0,craftsDone=0;
let claimsToday=0,bossProg=0;
function earn(n){ship.credits+=n;creditsEarned+=n}
const HULL_SURVEYOR={hull:[.82,.87,.95],accent:[.98,.52,.16],dark:[.22,.27,.38],canopy:[.30,.78,1.0],nozzle:[.6,.9,1.0],
profile:[[-1.12,.015],[-1.05,.13],[-.85,.21],[-.4,.255],[.1,.265],[.5,.235],[.85,.175],[1.15,.115],[1.4,.06],[1.62,.006]],
stripe:[-.98,-.84],noseAccent:1.42,canopyC:[.52,.13,0],canopyR:[.42,.17,.19],
wing:{span:1.18,chord:.92,sweep:.95,xLead:.32,thick:.11,dihedral:.14,y0:-.02,hull:[.82,.87,.95],accent:[.98,.52,.16]},finH:.52,stab:true,nacelles:[.28,-.28],pods:false};
const HULL_PROSPECTOR={hull:[.78,.62,.42],accent:[.35,.75,.55],dark:[.3,.24,.18],canopy:[.5,.95,.75],nozzle:[.6,1.0,.8],
profile:[[-1.25,.02],[-1.15,.2],[-.9,.34],[-.4,.42],[.15,.44],[.6,.38],[.95,.27],[1.2,.16],[1.4,.06],[1.52,.006]],
stripe:[-1.05,-.88],noseAccent:1.38,canopyC:[.55,.2,0],canopyR:[.46,.2,.24],
wing:{span:.95,chord:1.05,sweep:.7,xLead:.3,thick:.14,dihedral:.06,y0:-.04,hull:[.78,.62,.42],accent:[.35,.75,.55]},finH:.42,stab:true,nacelles:[.34,-.34],pods:true};
const HULL_INTERCEPTOR={hull:[.55,.8,.92],accent:[.25,.95,.85],dark:[.14,.22,.3],canopy:[.4,.95,1.0],nozzle:[.5,1.0,.95],
profile:[[-1.2,.012],[-1.1,.09],[-.85,.15],[-.35,.185],[.2,.19],[.65,.16],[1.05,.11],[1.4,.06],[1.68,.02],[1.86,.003]],
stripe:[-.95,-.8],noseAccent:1.6,canopyC:[.6,.1,0],canopyR:[.44,.13,.15],wing:{span:1.45,chord:.85,sweep:1.15,xLead:.35,thick:.08,dihedral:.2,y0:-.01,hull:[.55,.8,.92],accent:[.25,.95,.85]},
finH:.66,stab:true,nacelles:[.24,-.24],pods:false};
const HULLS=[
{id:"surveyor",name:"SSV STARFALL",role:"Surveyor · balanced",cost:0,speed:1.0,hullMax:100,cargo:60,cfg:HULL_SURVEYOR},
{id:"prospector",name:"MULE OF MERIDIAN",role:"Prospector · big cargo, slow, tough",cost:600,speed:.8,hullMax:135,cargo:115,cfg:HULL_PROSPECTOR},
{id:"interceptor",name:"TERN DART",role:"Interceptor · fast, fragile",cost:750,speed:1.35,hullMax:72,cargo:36,cfg:HULL_INTERCEPTOR}
];
let hullId="surveyor";const hullsOwned=new Set(["surveyor"]);
function hullCfg(){return HULLS.find(h=>h.id===hullId)}
function applyHull(){const h=hullCfg();ship.hullMax=h.hullMax+(modules.has("forge")?20:0);ship.hull=M.min(ship.hull,ship.hullMax);ship.cargoMax=h.cargo+(upgrades.cargo-1)*30;
shipGeo=buildShipGeo(h.cfg)}
const market={},marketPrev={};PLANET_TYPES.forEach(t=>{market[t.key]=.9+M.random()*.3;marketPrev[t.key]=market[t.key]});
function priceMul(k){return market[k]||1}
const CREW=[
{id:"eng",name:"Mira Solace",role:"Engineer",cost:350,desc:"Repairs half price · hull regen +0.4/s"},{id:"cart",name:"Jun Park",role:"Cartographer",cost:300,desc:"Reveals 3 worlds per sector"},
{id:"gamb",name:"Vex Marlowe",role:"Gambler",cost:400,desc:"Deep Scan +25% · chain builds faster"}
];
const crewHired=new Set();
const MODULES=[
{id:"coolant",name:"Coolant Lens",a:"crystal",b:"ice",desc:"Scanner heat −30%"},{id:"forge",name:"Forge Plating",a:"lava",b:"rocky",desc:"Hull max +20"},
{id:"scoop",name:"Ion Scoop",a:"gas",b:"ice",desc:"Fuel burn −20%"},{id:"resonance",name:"Resonance Array",a:"crystal",b:"jungle",desc:"Deep Scan +20%"},
{id:"bioseal",name:"Bio-Sealant",a:"ocean",b:"jungle",desc:"Hull regen +0.5/s"},{id:"dunefilter",name:"Dune Filter",a:"desert",b:"rocky",desc:"Debris fields harmless"},
{id:"capacitor",name:"Storm Capacitor",a:"gas",b:"lava",desc:"Solar storms pay +4 cr/s"},{id:"atlaslens",name:"Atlas Lens",a:"ocean",b:"crystal",desc:"Lock zone +30%"}
];
const modules=new Set();
const DAY_LEN=150;let day=1,dayT=0;
let weather={kind:"clear",t:45+M.random()*30,left:0,warned:false};
const weatherCounts={storm:0,ion:0,calm:0};
let wraithNear=false;
const chain={count:0,best:0};
function chainMult(){return M.min(4,1+chain.count*.5)}
const CAPTAIN_DEFS=[
{name:"Ilya Brandt",title:"the Claimant",behavior:"claim",speed:168,claimTime:7,hull:[.52,.15,.13],accent:[1.0,.3,.2],canopy:[1.0,.45,.3],
taunts:["Brandt: “Chart faster, Starfall. The Reach keeps what it catches.”","Brandt: “Another world under my flag. Keep up.”","Brandt: “Your atlas looks thin from up here.”"]},
{name:"Noor Haddad",title:"the Broker",behavior:"broker",speed:142,claimTime:9,hull:[.62,.36,.1],accent:[1.0,.75,.25],canopy:[1.0,.85,.4],
taunts:["Haddad: “Prices are a tide, darling. I am the moon.”","Haddad: “Sell now, or watch me flood your market.”","Haddad: “Every world has a price. Mine is lower.”"]},
{name:"Cass Vane",title:"the Saboteur",behavior:"saboteur",speed:152,claimTime:14,hull:[.3,.15,.45],accent:[.7,.4,1.0],canopy:[.8,.5,1.0],
taunts:["Vane: “Nice scanner. Shame if it… overheated.”","Vane: “My magpies send their regards.”","Vane: “The dark between stars is mine to stir.”"]}
];
const captains=CAPTAIN_DEFS.map((d,i)=>({...d,x:station.x-500+i*220,y:station.y-400+i*160,vx:0,vy:0,angle:0,target:null,claimT:0,claims:0,visAngle:null,timer:20+i*9}));
let tickerT=0,tickerIdx=0;
function taunt(cap,force){const el=$("ticker");el.textContent="⚔ "+cap.taunts[M.floor(M.random()*cap.taunts.length)];el.style.display="block";tickerT=force?7:5}
const drones=[];let droneTimer=26;
const boss={defeated:false,active:false,nodes:[true,true,true],phase:1,pulseT:6,pulseR:-1,pulseHit:false,core:0,heat:0};
function bossHp(){if(boss.defeated)return 0;const alive=boss.nodes.filter(Boolean).length;return boss.phase===1?M.round(34+22*alive):M.round(34*(1-boss.core/100))}
const rover={active:false,planet:null,x:0,z:0,heading:0,speed:0,cores:[],terrain:null,terrainSeed:0};
function medalMetrics(){const sc=specimenCounts();
const types=new Set();const perType={};for(const sd of sectorsData)for(const p of sd.planets){if(p.scanned){types.add(p.type.key);perType[p.type.key]=(perType[p.type.key]||0)+1}}
return{charted:chartedCount(),artifacts:artifactsFound,anomalies:anomaliesFound,deepBest:deepBestBank,chainBest:chain.best,contracts:contractsDone,cargoSold:cargoSoldTotal,specimens:sc.got,rares:sc.rare,
sectors:sectorsData.filter(sd=>sd.visited).length,boss:bossProg,cores:roverCoresTotal,storms:weatherCounts.storm,ions:weatherCounts.ion,calms:weatherCounts.calm,drones:dronesDisabled,
rivalDiff:chartedCount()-totalClaims(),upgradesLv:upgrades.engine+upgrades.scanner+upgrades.cargo,crafts:craftsDone,crew:crewHired.size,credits:creditsEarned,days:day,types:types.size,perType}}
const MEDALS=[
{id:"first",name:"FIRST CHART",m:()=>medalMetrics().charted,t:[1,6,12]},{id:"sector",name:"SECTOR SURVEYOR",m:()=>medalMetrics().charted,t:[24,36,48]},
{id:"art",name:"ARTIFACT HUNTER",m:()=>medalMetrics().artifacts,t:[1,2,3]},{id:"anom",name:"ANOMALY SEEKER",m:()=>medalMetrics().anomalies,t:[1,3,6]},
{id:"deep",name:"DEEP DIVER",m:()=>medalMetrics().deepBest,t:[150,300,600]},{id:"chain",name:"CHAIN GAMBLER",m:()=>medalMetrics().chainBest,t:[2,3,5]},
{id:"ace",name:"CONTRACT ACE",m:()=>medalMetrics().contracts,t:[2,5,10]},{id:"haul",name:"HAULER",m:()=>medalMetrics().cargoSold,t:[40,120,300]},
{id:"spec",name:"SPECIMEN KEEPER",m:()=>medalMetrics().specimens,t:[8,24,48]},{id:"rare",name:"RARE HUNTER",m:()=>medalMetrics().rares,t:[2,6,12]},
{id:"hop",name:"SECTOR HOPPER",m:()=>medalMetrics().sectors,t:[1,2,3]},{id:"warden",name:"WARDEN BREAKER",m:()=>medalMetrics().boss,t:[1,2,4]},
{id:"rover",name:"ROVER PILOT",m:()=>medalMetrics().cores,t:[1,3,9]},{id:"storm",name:"STORM SURVIVOR",m:()=>medalMetrics().storms,t:[1,3,6]},{id:"ion",name:"ION RUNNER",m:()=>medalMetrics().ions,t:[1,2,4]},
{id:"calm",name:"CALM DRIFTER",m:()=>medalMetrics().calms,t:[1,2,3]},{id:"drone",name:"DRONE WARDEN",m:()=>medalMetrics().drones,t:[2,6,12]},
{id:"rival",name:"CAPTAINS' BANE",m:()=>medalMetrics().rivalDiff,t:[3,8,15]},{id:"ship",name:"SHIPWRIGHT",m:()=>medalMetrics().upgradesLv,t:[5,7,9]},
{id:"smith",name:"MODULE SMITH",m:()=>medalMetrics().crafts,t:[2,5,8]},{id:"crew",name:"CREW CAPTAIN",m:()=>medalMetrics().crew,t:[1,2,3]},
{id:"market",name:"MARKET SHARK",m:()=>medalMetrics().credits,t:[1000,3000,6000]},{id:"days",name:"EXPEDITIONER",m:()=>medalMetrics().days,t:[3,7,12]},
{id:"carto",name:"CARTOGRAPHER",m:()=>medalMetrics().types,t:[4,6,8]},...PLANET_TYPES.map(t=>({id:"type_"+t.key,name:t.label.split(" ")[0]+" SURVEYOR",m:()=>medalMetrics().perType[t.key]||0,t:[1,2,3]}))
];
const medalTiers=new Map();
function medalTierTotal(){let n=0;for(const v of medalTiers.values())n+=v;return n}
let contracts=[];
function newContract(){
const kinds=["haul","typescan","chart","storm","anomaly","quota","bid"];
const kind=kinds[M.floor(M.random()*kinds.length)];
if(kind==="haul"){const p=planets[M.floor(M.random()*planets.length)];return{kind,planet:p,text:"Haul cargo from <b>"+p.name+"</b> to "+station.name,prog:0,goal:1,reward:190}}
if(kind==="typescan"){const t=PLANET_TYPES[M.floor(M.random()*PLANET_TYPES.length)];return{kind,typeKey:t.key,text:"Survey 2 <b>"+t.label+"</b> worlds",prog:0,goal:2,reward:230}}
if(kind==="chart")return{kind,text:"Chart 3 new planets",prog:0,goal:3,reward:170};if(kind==="storm")return{kind,text:"Survive a solar storm",prog:0,goal:1,reward:210};
if(kind==="anomaly")return{kind,text:"Investigate a deep-space anomaly",prog:0,goal:1,reward:170};if(kind==="bid"){const open=planets.filter(p=>!p.scanned&&!p.claimed);
if(open.length){const p=open[M.floor(M.random()*open.length)];return{kind,planet:p,text:"⚔ BIDDING: chart <b>"+p.name+"</b> before a captain claims it",prog:0,goal:1,reward:340}}}
return{kind:"quota",text:"Sell 40t of cargo at "+station.name,prog:0,goal:40,reward:200}}
for(let i=0;i<3;i++)contracts.push(newContract());
let onboardStep=SHOT?99:0;
const onboardStart={x:ship.x,y:ship.y};
