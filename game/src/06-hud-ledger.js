/* STARFALL SURVEY 3D · 06-hud-ledger.js — HUD & panels: expedition aggregates, discovery log, all-sector Star Atlas, Route Ledger forecast, shop, onboarding, input. */
// ---------- HUD/log/panels ----------
const mm=$("minimap"),mmx=mm.getContext("2d");
function fmtTime(ms){const s=M.floor(ms/1000);return String(M.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function log(html,cls){const el=document.createElement("div");el.className="entry "+(cls||"");el.innerHTML=html+' <span class="t">T+'+fmtTime(performance.now()-startTime)+"</span>";
$("log").prepend(el)}
function toast(msg){const t=$("toast");t.textContent=msg;t.style.display="block";toastTimer=2600}
function damage(amount,why){if(finished||amount<=0)return;ship.hull=M.max(0,ship.hull-amount);shake=M.min(1.2,shake+amount*.05);dmgFlashT=1;Audio3.damage();
if(ship.hull<=0){ship.hull=0;endGame(false,"hull")}updateHUD()}
function computeScore(){const sc=specimenCounts();const mins=(performance.now()-startTime)/60000;
return M.round(chartedCount()*10+artifactsFound*30+anomaliesFound*8+sc.got*4+sc.rare*8+medalTierTotal()*3
+creditsEarned/25+ship.hull*.4-mins*2+(boss.defeated?40:0)+roverCoresTotal*6)}
function rankOf(score){return score>=520?"S":score>=400?"A":score>=280?"B":"C"}
function updateHUD(){
planetsFound=chartedCount();$("fuelFill").style.width=ship.fuel+"%";$("fuelNum").textContent=M.round(ship.fuel);$("fuelFill").className="fill"+(ship.fuel<25?" low":"");
$("hullFill").style.width=(ship.hull/ship.hullMax*100)+"%";$("hullNum").textContent=M.round(ship.hull)+"/"+ship.hullMax;$("hullFill").className="fill"+(ship.hull<30?" low":"");
$("cargoFill").style.width=(ship.cargo/ship.cargoMax*100)+"%";$("cargoNum").textContent=ship.cargo+" / "+ship.cargoMax;
$("statFound").textContent=planetsFound+"/"+TOTAL_WORLDS;$("statArt").textContent=artifactsFound+"/3";
{const sc2=specimenCounts();$("statSpec").textContent=sc2.got+"/"+TOTAL_WORLDS;$("statMedal").textContent=medalTierTotal()+"/90";
$("aggWorlds").textContent=planetsFound+"/"+TOTAL_WORLDS;$("aggSpec").textContent=sc2.got+"/"+TOTAL_WORLDS;
$("aggMedal").textContent=medalTierTotal()+"/90";$("aggContracts").textContent=contractsDone}
$("statCredits").textContent=ship.credits;$("statAnom").textContent=anomaliesFound+"/6";
$("upEng").textContent="Lv"+upgrades.engine;$("upScan").textContent="Lv"+upgrades.scanner;$("upCargo").textContent="Lv"+upgrades.cargo;
$("rivalStat").textContent=totalClaims()+" WORLD"+(totalClaims()===1?"":"S")+" CLAIMED";$("dayVal").textContent=day+(endless||MODE==="endless"?" ∞":"/12");
$("dayFill").style.width=M.min(100,dayT/DAY_LEN*100)+"%";
$("weatherVal").textContent=weather.kind==="clear"?"CLEAR SKIES":weather.kind==="storm"?"☀ SOLAR STORM":weather.kind==="ion"?"⚡ ION VEIL":"◌ VOID CALM";
$("chainVal").textContent="×"+chainMult().toFixed(1);$("rankVal").textContent=rankOf(computeScore());
$("crewStat").textContent=crewHired.size?CREW.filter(c=>crewHired.has(c.id)).map(c=>c.name.split(" ")[0]).join(", "):"none hired";$("modStat").textContent=modules.size+"/8";
renderContracts();renderAtlas();renderLedger()}
function renderContracts(){const el=$("contracts");el.innerHTML=contracts.map(c=>
"<div class='contract"+(c.done?" done":"")+"'><span class='rew'>"+c.reward+" cr</span>"+c.text+
"<br><span class='prog'>"+(c.done?"✓ COMPLETE":"Progress "+M.floor(c.prog)+" / "+c.goal)+"</span></div>").join("")}
function typeDot(p){const c=p.type.c1;return "rgb("+M.floor(c[0]*255)+","+M.floor(c[1]*255)+","+M.floor(c[2]*255)+")"}
function renderAtlas(){const g=$("atlasGrid");if(!g)return;g.innerHTML=sectorsData.map((sd,si)=>{const ch=sd.planets.filter(p=>p.scanned).length;
return "<div class='sectorHead'><span>"+SECTORS[si].name+"</span><b>"+ch+"/"+PER_SECTOR+" CHARTED</b></div><div class='sectorGrid'>"+
sd.planets.map(p=>"<div class='stamp"+(p.scanned?" got":(p.claimed?" rival":""))+"'><div class='dot' style='"+(p.scanned?"background:"+typeDot(p)+";box-shadow:0 0 8px "+typeDot(p):"")+"'></div>"+
(p.scanned?(p.artifact?"✦ ":"")+p.name:(p.claimed?"⚔ "+(p.claimedBy?p.claimedBy.split(" ")[1]||p.claimedBy:"RIVAL"):(p.revealed?p.name:"? ? ?")))+"</div>").join("")+"</div>"}).join("");
const sc=specimenCounts();$("specCount").textContent=sc.got+"/"+TOTAL_WORLDS+" · "+sc.rare+" RARE";
$("specGrid").innerHTML=sectorsData.flatMap(sd=>sd.planets).map(p=>"<div class='spec"+(p.specimen.rareGot?" rare":(p.specimen.got?" got":""))+"'>"+
(p.specimen.got?(p.specimen.rareGot?"✦ ":"")+p.specimen.name:"· · ·")+"</div>").join("");
$("medalCount").textContent=medalTierTotal()+"/90 TIERS · "+[...medalTiers.values()].filter(v=>v>0).length+"/30 MEDALS";
const tierIcon=["","🥉","🥈","🥇"];$("medals").innerHTML=MEDALS.map(m=>{const t=medalTiers.get(m.id)||0;
return "<span class='medal"+(t>0?" got":"")+"'>"+(t?tierIcon[t]+" ":"")+m.name+"</span>"}).join("")}
// ---------- Route Ledger: forecast graph for the plotted course ----------
function fuelRate(){return .0058*(weather.kind==="calm"?.5:1)*(modules.has("scoop")?.8:1)}
function forecastLeg(fromX,fromY,p){const d=dist2(fromX,fromY,p.x,p.y);
const fuel=1.2+d*fuelRate()*(1+p.wear*.04);
const etaSec=d/(225*(1+(upgrades.engine-1)*.35)*hullCfg().speed);const etaDays=etaSec/DAY_LEN;
const surveyPay=p.scanned?0:M.round((60+p.resAmount*7)*p.type.pay*(p.claimed?.5:1));
const cargoVal=M.round(p.resAmount*9*priceMul(p.type.key)*(p.claimed?.5:1));
const rival=captains.find(c=>c.target===p);
const race=rival?M.max(0,M.round((1-dist2(rival.x,rival.y,p.x,p.y)/M.max(1,d))*100)):0;return{p,d,fuel,etaSec,etaDays,surveyPay,cargoVal,total:surveyPay+cargoVal,rival,race}}
function routeChain(){const target=(waypoint&&waypoint.planet)||nearPlanet||nearestUnscanned();
const stops=[];let fx=ship.x,fy=ship.y;const pool=planets.filter(p=>!p.scanned);if(target&&!target.scanned){stops.push(forecastLeg(fx,fy,target));fx=target.x;fy=target.y}
while(stops.length<3){let best=null,bs=-1;for(const p of pool){if(stops.some(s2=>s2.p===p))continue;const f=forecastLeg(fx,fy,p);
const score=f.total/M.max(60,f.d)*(p.artifact?1.6:1);if(score>bs){bs=score;best=f}}
if(!best)break;stops.push(best);fx=best.p.x;fy=best.p.y}
return stops}
function renderLedger(){const el=$("ledgerBody");if(!el)return;
const stops=routeChain();if(!stops.length){el.innerHTML="<div class='lrow'><span>All worlds charted</span><b class='gold'>SURVEY COMPLETE</b></div>";return}
const f=stops[0];const fuelLeft=ship.fuel-f.fuel;
const maxTot=M.max(...stops.map(s2=>s2.total),1);el.innerHTML=
"<div class='lrow'><span>TARGET</span><b>"+(f.p.artifact?"✦ ":"")+f.p.name+" · "+f.p.type.label+"</b></div>"+"<div class='lrow'><span>DISTANCE</span><b>"+M.round(f.d*S*10)/10+" Mm</b></div>"+
"<div class='lrow'><span>FUEL FORECAST</span><b class='"+(fuelLeft<15?"bad":"good")+"'>−"+f.fuel.toFixed(1)+" → "+M.max(0,fuelLeft).toFixed(0)+" left</b></div>"+
"<div class='lrow'><span>ETA</span><b>"+M.round(f.etaSec)+"s · "+M.round(f.etaDays*100)+"% of Day "+day+"/12</b></div>"+"<div class='lrow'><span>SURVEY + CARGO</span><b class='gold'>+"+f.total+" cr</b></div>"+
"<div class='lrow'><span>MARKET</span><b>"+f.p.type.res+" ×"+priceMul(f.p.type.key).toFixed(2)+"</b></div>"+
"<div class='lrow'><span>RIVAL RACE</span><b class='"+(f.rival?"bad":"good")+"'>"+(f.rival?f.rival.name+" "+f.race+"% there":"clear")+"</b></div>"+
"<div class='lrow'><span>SPECIMEN</span><b>"+(f.p.specimen.got?f.p.specimen.name:"uncatalogued")+"</b></div>"+
stops.map((s2,i)=>"<div class='routeStop'>"+(i+1)+". "+s2.p.name+" <b style='color:#ffd23c'>+"+s2.total+" cr</b> · −"+s2.fuel.toFixed(0)+" fuel<div class='bar2'><div style='width:"+M.round(s2.total/maxTot*100)+"%'></div></div></div>").join("")+
"<div class='lrow' style='margin-top:5px'><span>"+stops.length+"-STOP ROUTE</span><b class='gold'>+"+stops.reduce((a,s2)=>a+s2.total,0)+" cr · −"+stops.reduce((a,s2)=>a+s2.fuel,0).toFixed(0)+" fuel</b></div>"}
function checkMedals(){const tierNames=["","BRONZE","SILVER","GOLD"];MEDALS.forEach(m=>{const v=m.m();const t=v>=m.t[2]?3:v>=m.t[1]?2:v>=m.t[0]?1:0;
const prev=medalTiers.get(m.id)||0;if(t>prev){medalTiers.set(m.id,t);log("<b>🏅 MEDAL "+tierNames[t]+" — "+m.name+"</b> stamped into your Star Atlas ("+medalTierTotal()+"/90 tiers)","artifact");
toast("🏅 "+m.name+" "+tierNames[t]);Audio3.contract()}})}
function contractProgress(kind,data){let changed=false;contracts.forEach(c=>{if(c.done)return;if(c.kind===kind){if(kind==="haul"||kind==="bid"){if(data===c.planet)c.prog=1}
else if(kind==="typescan"){if(data===c.typeKey)c.prog++}
else if(kind==="quota"){c.prog+=data}
else c.prog++;changed=true}
if(!c.done&&c.prog>=c.goal){c.done=true;contractsDone++;earn(c.reward);log("<b>📜 CONTRACT COMPLETE</b> — "+c.text.replace(/<[^>]+>/g,"")+" <b>+"+c.reward+" cr</b>","artifact");
toast("📜 Contract complete +"+c.reward+" cr");Audio3.contract();
const w=W3(ship.x,ship.y);burst(w[0],1.2,w[2],26,1,.85,.4,2.4,.9,3);setTimeout(()=>{const i=contracts.indexOf(c);if(i>=0){contracts[i]=newContract();renderContracts()}},4000)}});
if(changed){renderContracts();checkMedals();updateHUD()}}
function showCard(p){const c=$("planetCard");c.style.display="block";$("pcName").textContent=(p.artifact&&p.scanned?"✦ ":"")+p.name+(p.claimed?"  ⚔ RIVAL-CLAIMED":"");
$("pcType").textContent=p.type.label+(p.scanned?" · SURVEYED":" · UNSURVEYED");
$("pcDesc").textContent=p.scanned?p.type.desc:"Long-range sensors show a planetary body. Move close and press E to run the timing-lock survey.";
$("pcRes").textContent=p.scanned?("Resources: "+p.resAmount+"t "+p.type.res+(p.collected?" (collected)":" · press E to collect · HOLD E for deep-scan gamble")+(p.artifact?" · ✦ Artifact signature":"")+(p.claimed?" · ⚔ Rival claim: market flooded, pays half":"")):"";
$("pcMech").textContent="Survey profile: "+p.type.mech
+" · Specimen: "+(p.specimen.got?p.specimen.name+(p.specimen.rareGot?" ✦ rare secured":" (rare: deep-bank 250+ or rover core)"):"unknown — survey to catalogue")
+(p.landable?" · 🛻 LANDABLE — press L for rover ops":"")
+(p.wear>0?" · Lane wear +"+M.round(p.wear*4)+"% fuel":"")
+(p.stolen?" · 🐦 magpie-stripped: yield reduced":"")
+" · Market ×"+priceMul(p.type.key).toFixed(2);$("scanUI").style.display=(scan&&scan.target===p)?"block":"none";$("gambleUI").style.display=(gamble&&gamble.planet===p)?"block":"none"}
function showStationPanel(){const el=$("stationPanel");el.style.display=nearStation?"block":"none";
$("atlasPanel").style.display=(nearStation||SHOT==="3")?"block":"none";if(SHOT==="3"){const ap=$("atlasPanel");ap.style.top="14px";ap.style.bottom="14px";ap.style.width="362px";ap.style.overflow="hidden";$("logPanel").style.display="none"}
if(!nearStation)return;
const set=(id,kind)=>{$(id).textContent=upgrades[kind]>=3?"MAX":UPGRADE_COST(upgrades[kind])+" cr · Lv"+upgrades[kind]+"→"+(upgrades[kind]+1)};
set("costEng","engine");set("costScan","scanner");set("costCargo","cargo");renderShop()}
function renderShop(){
$("hullGrid").innerHTML=HULLS.map(h=>"<div class='shopCard"+(hullId===h.id?" sel":"")+"'><b>"+h.name+"</b><br>"+h.role+"<br>Speed ×"+h.speed+" · Hull "+h.hullMax+" · Cargo "+h.cargo+"t<br>"+
(hullId===h.id?"<span class='cost'>ACTIVE HULL</span>":"<button class='shopBtn' data-hull='"+h.id+"'>"+(hullsOwned.has(h.id)?"SELECT HULL":"BUY · "+h.cost+" cr")+"</button>")+"</div>").join("");
$("marketList").innerHTML=PLANET_TYPES.map(t=>{const m=priceMul(t.key),prev=marketPrev[t.key]||m;
const arrow=m>prev+.01?"<span class='up'>▲</span>":m<prev-.01?"<span class='dn'>▼</span>":"▬";return t.label.split(" ")[0]+": <b>×"+m.toFixed(2)+"</b> "+arrow}).join(" · ");
$("crewGrid").innerHTML=CREW.map(c=>"<div class='shopCard"+(crewHired.has(c.id)?" sel":"")+"'><b>"+c.name+"</b> · "+c.role+"<br>"+c.desc+"<br>"+
(crewHired.has(c.id)?"<span class='cost'>ON CREW ✓</span>":"<button class='shopBtn' data-crew='"+c.id+"'>HIRE · "+c.cost+" cr</button>")+"</div>").join("");
$("craftGrid").innerHTML=MODULES.map(m=>{const got=modules.has(m.id);
const haveA=ship.cargoByType[m.a]||0,haveB=ship.cargoByType[m.b]||0;return "<div class='craftCard"+(got?" got":"")+"'><b>"+m.name+"</b><br>"+m.desc+"<br>"+
(got?"INSTALLED ✓":m.a+" "+haveA+"/5 · "+m.b+" "+haveB+"/5<br><button class='shopBtn' data-craft='"+m.id+"' "+((haveA>=5&&haveB>=5)?"":"disabled")+">CRAFT</button>")+"</div>"}).join("");
document.querySelectorAll("[data-hull]").forEach(b=>b.addEventListener("click",()=>selectHull(b.dataset.hull)));
document.querySelectorAll("[data-crew]").forEach(b=>b.addEventListener("click",()=>hireCrew(b.dataset.crew)));
document.querySelectorAll("[data-craft]").forEach(b=>b.addEventListener("click",()=>craftModule(b.dataset.craft)))}
function selectHull(id){const h=HULLS.find(x=>x.id===id);if(!h)return;if(!hullsOwned.has(id)){if(ship.credits<h.cost){toast("Need "+h.cost+" credits for "+h.name);return}
ship.credits-=h.cost;hullsOwned.add(id)}
hullId=id;applyHull();ship.hull=M.min(ship.hull,ship.hullMax);log("<b>"+station.name+"</b> — hull swapped: <b>"+h.name+"</b> ("+h.role+")");
toast("🚀 "+h.name+" active");Audio3.contract();updateHUD();renderShop()}
function hireCrew(id){const c=CREW.find(x=>x.id===id);if(!c||crewHired.has(id))return;if(ship.credits<c.cost){toast("Need "+c.cost+" credits to hire "+c.name);return}
ship.credits-=c.cost;crewHired.add(id);log("<b>"+station.name+"</b> — <b>"+c.name+"</b> ("+c.role+") joins the crew: "+c.desc,"artifact");toast("🧑‍🚀 "+c.name+" hired");Audio3.contract();
if(id==="cart")loadSector(sectorIdx,"stay");checkMedals();updateHUD();renderShop()}
function craftModule(id){const m=MODULES.find(x=>x.id===id);if(!m||modules.has(id))return;if((ship.cargoByType[m.a]||0)<5||(ship.cargoByType[m.b]||0)<5){toast("Need 5t "+m.a+" + 5t "+m.b);return}
ship.cargoByType[m.a]-=5;ship.cargoByType[m.b]-=5;ship.cargo-=10;modules.add(id);craftsDone++;applyHull();
log("<b>🔧 MODULE CRAFTED — "+m.name+"</b>: "+m.desc,"artifact");toast("🔧 "+m.name+" installed");Audio3.contract();checkMedals();updateHUD();renderShop()}
// ---------- Onboarding (30-second guided intro) ----------
const ONBOARD=[
{text:"Welcome aboard, surveyor. Fly with <b>W A S D</b> — or <b>click</b> anywhere to set an autopilot course. Drag to orbit the camera.",target:()=>null},
{text:"Chart the marked world: fly close, press <b>E</b>, then press <b>E</b> again as the marker crosses the green to lock each survey node. <b>Q</b> vents heat. Landable worlds (🛻) take a rover with <b>L</b>.",target:()=>nearestUnscanned()},
{text:"Dock at your <b>sector station</b> (gold marker) and press <b>F</b> to refuel, sell cargo, swap hulls and craft modules. Artifacts open <b>sector gates</b> — and three rival captains are claiming worlds.",target:()=>station}
];
function nearestUnscanned(){let best=null,bd=1e18;for(const p of planets){if(p.scanned)continue;
const d=M.hypot(p.x-ship.x,p.y-ship.y);if(d<bd){bd=d;best=p}}return best}
function onboardTarget(){if(onboardStep>=3)return null;return ONBOARD[onboardStep].target()}
function renderOnboard(){const el=$("onboard");if(onboardStep>=3){el.style.display="none";return}
el.style.display="block";$("onboardText").innerHTML=ONBOARD[onboardStep].text;
$("onboardSteps").innerHTML=ONBOARD.map((_,i)=>"<span class='"+(i<onboardStep?"on":"")+"'>"+(i<onboardStep?"●":"○")+"</span>").join(" ")}
$("onboardSkip").addEventListener("click",()=>{onboardStep=99;renderOnboard()});
function onboardAdvance(n){if(onboardStep===n){onboardStep++;renderOnboard();if(onboardStep>=3)toast("Briefing complete — good hunting, surveyor")}}
// ---------- Input ----------
let camYaw=0,camPitch=.32,camDist=9.5,dragging=false,dragMoved=0,lastMX=0,lastMY=0;addEventListener("keydown",e=>{const k=e.key.toLowerCase();keys[k]=true;if(k===" "){e.preventDefault();pressE()}
if(k==="e"&&!e.repeat)pressE();if(k==="q")ventHeat();if(k==="f"){if(nearGate)tryGate();else tryRefuel()}
if(k==="l"){if(rover.active)exitRover();else if(nearPlanet&&nearPlanet.landable&&nearPlanet.scanned)enterRover(nearPlanet);else if(nearPlanet&&nearPlanet.landable)toast("Survey "+nearPlanet.name+" before landing")}
if(k==="c")rerollContracts();if(k==="m")setMute(Audio3.toggleMute());if(k==="1")buyUpgrade("engine");if(k==="2")buyUpgrade("scanner");if(k==="3")buyUpgrade("cargo")});
addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false});cv.addEventListener("pointerdown",e=>{dragging=true;dragMoved=0;lastMX=e.clientX;lastMY=e.clientY});
addEventListener("pointermove",e=>{if(!dragging)return;
const dx=e.clientX-lastMX,dy=e.clientY-lastMY;lastMX=e.clientX;lastMY=e.clientY;dragMoved+=M.abs(dx)+M.abs(dy);camYaw-=dx*.005;camPitch=M.max(.05,M.min(1.2,camPitch+dy*.004))});
addEventListener("pointerup",e=>{if(dragging&&dragMoved<6)clickCourse(e.clientX,e.clientY);dragging=false});
addEventListener("wheel",e=>{camDist=M.max(5.5,M.min(18,camDist+e.deltaY*.01))},{passive:true});
function clickCourse(mx,my){if(finished)return;
const ray=screenRay(mx,my);if(!ray)return;
let best=null,bd=1e18;for(const p of planets){const c=planetPos(p),R=p.r*S*1.7;
const oc=[ray.o[0]-c[0],ray.o[1]-c[1],ray.o[2]-c[2]];
const b=oc[0]*ray.d[0]+oc[1]*ray.d[1]+oc[2]*ray.d[2];
const cc=oc[0]*oc[0]+oc[1]*oc[1]+oc[2]*oc[2]-R*R;const disc=b*b-cc;if(disc>0){const t=-b-M.sqrt(disc);if(t>0&&t<bd){bd=t;best=p}}}
if(best){waypoint={x:best.x,y:best.y,planet:best};Audio3.blip();toast("Course set: "+best.name);return}
if(M.abs(ray.d[1])<1e-4)return;const t=-ray.o[1]/ray.d[1];if(t<0)return;
const hx=ray.o[0]+ray.d[0]*t,hz=ray.o[2]+ray.d[2]*t;
const gx=hx/S+WORLD.w/2,gy=hz/S+WORLD.h/2;waypoint={x:M.max(40,M.min(WORLD.w-40,gx)),y:M.max(40,M.min(WORLD.h-40,gy))};Audio3.blip()}
function screenRay(mx,my){const r=cv.getBoundingClientRect();
const nx=((mx-r.left)/r.width)*2-1,ny=1-((my-r.top)/r.height)*2;
const asp=cv.width/cv.height,tan=M.tan(camFov/2);
const d=norm3([camBasis.fwd[0]+camBasis.right[0]*nx*tan*asp+camBasis.up[0]*ny*tan,camBasis.fwd[1]+camBasis.right[1]*nx*tan*asp+camBasis.up[1]*ny*tan,
camBasis.fwd[2]+camBasis.right[2]*nx*tan*asp+camBasis.up[2]*ny*tan]);return{o:camPos,d}}
