/* STARFALL SURVEY 3D · 07-gameplay.js — Gameplay: survey locks, Deep Scan Gamble, economy actions, camera, world update, captains, drones, boss, particles. */
// ---------- Survey loop: timing-lock minigame + deep-scan gamble ----------
function pressE(){if(finished||modeSelect)return;if(rover.active)return;if(scan){lockAttempt();return}
if(gamble)return;if(nearDrone){startScanDrone(nearDrone);return}
if(boss.active&&!boss.defeated&&boss.phase===1&&sectorIdx===2&&dist2(ship.x,ship.y,bossPlanet.x,bossPlanet.y)<bossPlanet.r+320){startScanBossNode();return}
if(nearAnomaly&&!nearAnomaly.found){startScan(nearAnomaly,true);return}
if(nearPlanet&&!nearPlanet.scanned){startScan(nearPlanet,false);return}
if(nearPlanet&&nearPlanet.scanned&&!nearPlanet.collected){collect(nearPlanet)}}
function heatMul(){return(weather.kind==="ion"?2:1)*(modules.has("coolant")?.7:1)*(wraithNear?1.5:1)}
function startScanDrone(d){scan={target:d,isDrone:true,isAnomaly:false,locks:0,needed:1,heat:0,marker:0,dir:1,ventT:0,speed:1.05,heatRate:6*heatMul(),zoneC:.3+M.random()*.4,zoneW:.2};
Audio3.blip();toast("Pulse-lock the "+(d.kind==="magpie"?"magpie drone":"veil wraith")+" — press E in the green")}
function startScanBossNode(){const idx=boss.nodes.findIndex(Boolean);if(idx<0)return;scan={target:bossPlanet,isBoss:true,nodeIdx:idx,isAnomaly:false,locks:0,needed:2,heat:0,marker:0,dir:1,ventT:0,
speed:1.1,heatRate:9*heatMul(),zoneC:.3+M.random()*.4,zoneW:(.13+upgrades.scanner*.035)*(modules.has("atlaslens")?1.3:1)};
Audio3.blip();showCard(bossPlanet);toast("Scan-locking Warden shield node "+(idx+1)+" — press E in the green")}
function startScan(target,isAnomaly){const t=isAnomaly?null:target.type;
const needed=isAnomaly?2:M.max(2,t.locks-(upgrades.scanner>=3?1:0));
scan={target,isAnomaly,locks:0,needed,heat:0,marker:0,dir:1,ventT:0,speed:isAnomaly?.55:(t.key==="lava"?1.15:t.key==="gas"?.7:.85),heatRate:(isAnomaly?4:t.heat)*heatMul(),zoneC:.3+M.random()*.4,
zoneW:(.13+upgrades.scanner*.035)*(modules.has("atlaslens")?1.3:1)};Audio3.blip();if(!isAnomaly)showCard(target)}
function lockAttempt(){if(!scan)return;
const inZone=M.abs(scan.marker-scan.zoneC)<=scan.zoneW/2;if(inZone){scan.locks++;scan.heat=M.max(0,scan.heat-24);Audio3.lock();
const w=scan.isDrone?W3(scan.target.x,scan.target.y):scan.isAnomaly?W3(scan.target.x,scan.target.y):planetPos(scan.target);burst(w[0],w[1]+.5,w[2],16,.4,1,.75,2.2,.8,3);
if(scan.locks>=scan.needed){const t=scan.target,a=scan.isAnomaly,dr=scan.isDrone,bo=scan.isBoss,ni=scan.nodeIdx;scan=null;
if(dr)finishDrone(t);else if(bo)finishBossNode(ni);else if(a)finishAnomaly(t);else finishScan(t);return}
scan.zoneC=.18+M.random()*.64;scan.speed*=1.12}else{scan.heat+=17;shake=M.min(1,shake+.25);Audio3.miss();toast("Lock missed — heat rising")}
if(!scan.isAnomaly&&!scan.isDrone)showCard(scan.target)}
function finishDrone(d){d.dead=true;dronesDisabled++;earn(40);
const w=W3(d.x,d.y);burst(w[0],.7,w[2],26,1,.7,.3,2.6,.9,3);Audio3.scanDone();log("<b>🎯 "+(d.kind==="magpie"?"Magpie drone":"Veil wraith")+" disabled</b> by pulse-lock (+40 cr salvage)");
toast("🎯 Drone disabled +40 cr");checkMedals();updateHUD()}
function finishBossNode(idx){boss.nodes[idx]=false;bossProg=M.max(bossProg,3-boss.nodes.filter(Boolean).length);
const bp=bossPos3();burst(bp[0],bp[1],bp[2],46,1,.55,.25,3.4,1.2,3.6);Audio3.artifact();shake=M.min(1.2,shake+.6);
const alive=boss.nodes.filter(Boolean).length;log("<b>☀ WARDEN SHIELD NODE "+(idx+1)+" DESTROYED</b> — "+alive+" node(s) remain","warn");toast("☀ Shield node destroyed ("+alive+" left)");
if(alive===0){boss.phase=2;boss.core=0;boss.heat=0;log("<b>☀ THE ECLIPSE WARDEN'S CORE IS EXPOSED</b> — hold E near "+bossPlanet.name+" to channel the Deep Scan. Q vents heat.","warn");
toast("☀ Core exposed — hold E to channel!")}
checkMedals();updateHUD()}
function ventHeat(){if(scan){scan.heat=M.max(0,scan.heat-42);scan.ventT=.9;Audio3.blip();
const w=W3(ship.x,ship.y);burst(w[0],.4,w[2],10,.8,.9,1,1.2,.6,2.4)}
if(gamble){gamble.heat=M.max(0,gamble.heat-30)}
if(boss.active&&boss.phase===2){boss.heat=M.max(0,boss.heat-34)}}
function finishScan(p){p.scanned=true;p.discovered=true;p.wear++;
const w=planetPos(p);burst(w[0],w[1],w[2],40,.4,.9,1,3,1.1,3.4);Audio3.scanDone();p.specimen.got=true;
log("<b>"+p.name+"</b> charted — "+p.type.label.toLowerCase()+", "+p.resAmount+"t "+p.type.res+" · specimen <b>"+p.specimen.name+"</b> catalogued · Atlas stamped");
if(p.type.key==="ocean"){ship.hull=M.min(ship.hullMax,ship.hull+8);log("<b>"+p.name+"</b> — bio-gel seas patch the hull +8")}
if(p.type.key==="crystal"){earn(150);log("<b>"+p.name+"</b> — artifact resonance +150 cr","artifact")}
if(p.type.key==="desert"&&M.random()<.5){earn(120);log("<b>"+p.name+"</b> — buried cache unearthed +120 cr","artifact")}
if(p.type.key==="jungle"){const n=nearestUnscanned();if(n){waypoint={x:n.x,y:n.y,planet:n};log("<b>"+p.name+"</b> — living signal reveals <b>"+n.name+"</b>; course plotted")}}
if(p.claimed)log("<b>"+p.name+"</b> was claimed by "+p.claimedBy+" — its market is flooded, cargo pays half","rival");if(p.artifact){if(p.sector===2&&!boss.defeated){
log("<b>✦ ARTIFACT SEALED</b> — the Eclipse Warden guards "+p.name+". Destroy its 3 shield nodes, then channel the core.","warn");toast("✦ Artifact sealed by the Eclipse Warden")
}else grantArtifact(p)}
for(const m of[6,12,18,24,30,36,42,48]){if(chartedCount()>=m&&!milestonesHit.has(m)){milestonesHit.add(m);
const bonus=m*10;earn(bonus);log("<b>★ SURVEY BONUS</b> — "+m+" worlds charted across the sectors, bonus +"+bonus+" cr","artifact");toast("★ Survey bonus +"+bonus+" credits")}}
contractProgress("chart");contractProgress("typescan",p.type.key);contractProgress("bid",p);onboardAdvance(1);showCard(p);checkMedals();updateHUD();checkWin()}
function grantArtifact(p){if(p.artifactGot)return;p.artifactGot=true;artifactsFound++;Audio3.artifact();
const w=planetPos(p);log("<b>✦ ANCIENT ARTIFACT</b> recovered on "+p.name+"! ("+artifactsFound+"/3)","artifact");
if(p.lore)log("<i>"+p.lore+"</i>","artifact");toast("✦ Artifact recovered ("+artifactsFound+"/3)");burst(w[0],w[1],w[2],50,1,.85,.3,3.4,1.4,3.6);
if(artifactsFound===1)log("<b>◉ SECTOR GATE UNLOCKED</b> — the Vesperine Drift gate (east edge) is open","artifact");
if(artifactsFound===2)log("<b>◉ SECTOR GATE UNLOCKED</b> — the Cinder Expanse gate is open. Something eclipses its sun…","artifact");checkMedals();updateHUD();checkWin()}
function collect(p){let take=M.min(p.resAmount,ship.cargoMax-ship.cargo);if(p.type.key==="rocky")take=M.min(M.floor(take*1.5),ship.cargoMax-ship.cargo);
if(take<=0){toast("Cargo hold full — sell at "+station.name+" (F)");return}
ship.cargo+=take;ship.cargoByType[p.type.key]=(ship.cargoByType[p.type.key]||0)+take;p.collected=true;p.resAmount-=take;p.wear++;collectedFrom.add(p);
let val=M.round(take*12*p.type.pay*priceMul(p.type.key)*(weather.kind==="ion"?1.5:1));if(p.claimed)val=M.floor(val/2);earn(val);Audio3.collect();
const w=planetPos(p);burst(w[0],w[1],w[2],22,1,.8,.4,2,.8,3);
log("<b>"+p.name+"</b> — collected "+take+"t "+p.type.res+" (+"+val+" cr · market ×"+priceMul(p.type.key).toFixed(2)+")"+(p.claimed?" · captain's claim halved the price":""));
toast("+"+take+"t "+p.type.res+"  ·  +"+val+" credits");if(p.type.key==="ice"){ship.fuel=M.min(100,ship.fuel+18);log("<b>"+p.name+"</b> — ice siphon +18 fuel")}
if(p.hazard>.3){damage(6);log("<b>"+p.name+"</b> — rough approach, hull −6","warn")}
showCard(p);updateHUD();checkWin()}
function finishAnomaly(a){a.found=true;anomaliesFound++;let gain="";if(a.reward.credits){earn(a.reward.credits);gain="+"+a.reward.credits+" credits"}
if(a.reward.fuel){ship.fuel=M.min(100,ship.fuel+a.reward.fuel);gain="+"+a.reward.fuel+" fuel"}
log("<b>"+a.icon+" ANOMALY — "+a.name+"</b> "+a.lore+" <b>"+gain+"</b>","artifact");toast(a.icon+" "+a.name+" · "+gain);Audio3.artifact();
const w=W3(a.x,a.y);burst(w[0],a.alt,w[2],36,a.col[0],a.col[1],a.col[2],2.6,1.2,3.4);contractProgress("anomaly");checkMedals();updateHUD();checkWin()}
function updateGamble(dt){const held=keys["e"]&&nearPlanet&&nearPlanet.scanned&&!scan&&!finished;if(held&&!gamble){gamble={planet:nearPlanet,pot:0,heat:0,t:0,tick:0};showCard(nearPlanet)}
if(gamble){const p=gamble.planet;if(!held||nearPlanet!==p){
const banked=M.floor(gamble.pot);earn(banked);deepBestBank=M.max(deepBestBank,banked);if(banked>0){gamblesBanked++;chain.count++;chain.best=M.max(chain.best,chain.count);
log("<b>🎲 DEEP SCAN BANKED</b> on "+p.name+" — +"+banked+" cr · chain ×"+chainMult().toFixed(1)+" (dock to reset)","artifact");
toast("🎲 Banked +"+banked+" cr · chain ×"+chainMult().toFixed(1));Audio3.bank();if(banked>=250&&!p.specimen.rareGot&&!p.stolen){p.specimen.rareGot=true;
log("<b>🦋 RARE SPECIMEN</b> — "+p.specimen.rareName+" secured from "+p.name,"artifact")}
const w=planetPos(p);burst(w[0],w[1],w[2],30,1,.8,.3,2.6,1,3.4)}
gamble=null;showCard(p);checkMedals();updateHUD();return}
gamble.t+=dt;const mult=1+gamble.t*.55;gamble.pot+=dt*22*mult*p.type.pay*(p.type.key==="crystal"?1.6:1)*chainMult()
*(crewHired.has("gamb")?1.25:1)*(modules.has("resonance")?1.2:1)*(weather.kind==="ion"?1.5:1);gamble.heat+=dt*(7+gamble.t*1.6)*(p.type.key==="lava"?1.8:1)*heatMul();
ship.hull=M.max(1,ship.hull-dt*1.1);shake=M.min(.7,shake+dt*.35);gamble.tick-=dt;if(gamble.tick<=0){gamble.tick=.28;Audio3.gambleTick(mult)}
if(M.random()<dt*.045&&weather.kind==="clear"&&weather.t>6){weather.t=4;log("<b>🎲 DEEP SCAN</b> — the pulse woke a weather front!","warn")}
if(gamble.heat>=100){const kept=M.floor(gamble.pot/2);earn(kept);chain.count=0;log("<b>🎲 DEEP SCAN REDLINE</b> on "+p.name+" — forced abort, half the pot burned, chain lost (+"+kept+" cr)","warn");
toast("🎲 Redline abort — +"+kept+" cr");damage(4);gamble=null;showCard(p);updateHUD();return}
const w=planetPos(p);if(M.random()<.6)spawnP(w[0]+(M.random()-.5)*2,w[1]+(M.random()-.5)*2,w[2]+(M.random()-.5)*2,0,.4,0,.7,1,.3,.2,3,0);
$("gambleCounter").innerHTML="+"+M.floor(gamble.pot)+" cr <small>×"+mult.toFixed(1)+" · CHAIN ×"+chainMult().toFixed(1)+" · RELEASE E TO BANK</small>";
$("gambleFill").style.width=M.min(100,gamble.heat)+"%"}}
function tryRefuel(){if(!nearStation||finished)return;
let sold=0,gain=0;for(const k in ship.cargoByType){const t=ship.cargoByType[k];if(t>0){sold+=t;gain+=M.round(t*4*priceMul(k))}}
earn(gain);ship.cargo=0;ship.cargoByType={};cargoSoldTotal+=sold;
let repair=0,repairCost=0;if(MODE==="ironman"&&!endless){log("<b>"+station.name+"</b> — Ironman rules: no station repairs. Hull comes from bio-gel, modules and crew.","warn")}
else{const perPoint=crewHired.has("eng")?1:2;repair=M.min(M.ceil(ship.hullMax-ship.hull),M.floor(ship.credits/perPoint));repairCost=repair*perPoint;ship.credits-=repairCost;ship.hull+=repair}
ship.fuel=100;chain.count=0;Audio3.dock();if(sold>0)setTimeout(()=>Audio3.sell(),160);
const w=W3(station.x,station.y);burst(w[0],1,w[2],26,.5,1,.7,2,.9,3);
log("<b>"+station.name+"</b> — refueled"+(sold?", sold "+sold+"t cargo at market prices (+"+gain+" cr)":"")+(repair?", hull repaired +"+repair+" (−"+repairCost+" cr)":"")+" · chain reset");
toast("Refueled"+(sold?" · Cargo sold":"")+(repair?" · Hull +"+repair:""));contracts.forEach(c=>{if(c.kind==="haul"&&!c.done&&collectedFrom.has(c.planet)&&sold>0)contractProgress("haul",c.planet)});
if(sold>0)contractProgress("quota",sold);onboardAdvance(2);updateHUD();renderShop()}
function gateUnlocked(g){return g.to===1?artifactsFound>=1:g.to===2?artifactsFound>=2:true}
function tryGate(){if(!nearGate||finished)return;const g=nearGate;if(!gateUnlocked(g)){toast("◉ Gate sealed — recover Artifact "+(g.to)+" to open the "+SECTORS[g.to].name);Audio3.miss();return}
const entry=g.to>sectorIdx?"next":"prev";log("<b>◉ SECTOR GATE</b> — jumping to <b>"+SECTORS[g.to].name+"</b> ("+SECTORS[g.to].station+")","artifact");
toast("◉ "+SECTORS[g.to].name);Audio3.artifact();loadSector(g.to,entry);checkMedals();updateHUD()}
function rerollContracts(){if(!nearStation)return;contracts=[newContract(),newContract(),newContract()];log("<b>Waystation Meridian</b> — new contracts posted");Audio3.blip();renderContracts()}
function buyUpgrade(kind){if(!nearStation||finished)return;
const lv=upgrades[kind];if(lv>=3){toast("Already at max level");return}
const cost=UPGRADE_COST(lv);if(ship.credits<cost){toast("Need "+cost+" credits for that upgrade");return}
ship.credits-=cost;upgrades[kind]++;if(kind==="cargo"){applyHull();ship.hull=M.min(ship.hullMax,ship.hull+15)}
const names={engine:"Ion Engine",scanner:"Deep Scanner",cargo:"Cargo Expansion"};log("<b>Waystation Meridian</b> — "+names[kind]+" upgraded to Lv"+upgrades[kind]+" (−"+cost+" cr)");
toast("⚙ "+names[kind]+" Lv"+upgrades[kind]);Audio3.contract();updateHUD();showStationPanel()}
function checkWin(){if(finished)return;if(artifactsFound>=3&&chartedCount()>=WIN_WORLDS)endGame(true);else if(ship.fuel<=0&&M.hypot(ship.vx,ship.vy)<4&&!nearStation)endGame(false,"fuel")}
function endGame(win,why){if(finished)return;finished=true;
const score=computeScore();const rank=!win?"—":rankOf(score);
const sc=specimenCounts();$("ovRank").textContent=rank;$("ovRankLabel").textContent=win?"SURVEYOR RANK":"MISSION ENDED";
$("ovTitle").textContent=win?"✦ SURVEY COMPLETE ✦":(why==="hull"?"HULL BREACH — SHIP LOST":why==="time"?"DAY 12 — EXPEDITION OVER":"STRANDED IN THE DARK");
$("ovText").textContent=win?"All three Ancient Artifacts recovered — the Eclipse Warden broken, "+chartedCount()+" worlds charted across three sectors, "+sc.got+" specimens catalogued ("+sc.rare+" rare), "+medalTierTotal()+" medal tiers stamped, "+totalClaims()+" worlds lost to the captains. The Starfall Survey returns home heavy with crystal, ice, and answers older than the stars."
:(why==="hull"?"The hull gave out between the stars. A rescue tug is already burning toward your beacon. The sectors keep their secrets… this time."
:why==="time"?"Twelve days gone. The captains keep their claims, the markets keep their tides — but your atlas, "+chartedCount()+" worlds strong, still tells the truest story of the Reach."
:"Your tanks ran dry between the stars. A rescue tug is already burning toward your beacon. Route planning is everything out here.");
$("ovPlanets").textContent=chartedCount()+"/"+TOTAL_WORLDS;$("ovArt").textContent=artifactsFound+"/3";$("ovCredits").textContent=ship.credits;$("ovMedals").textContent=medalTierTotal()+"/90";
$("ovTime").textContent=fmtTime(performance.now()-startTime);
$("ovSeed").textContent="SECTOR SEED "+SEED+" · MODE "+MODE.toUpperCase()+" · SCORE "+score+" · CAPTAIN CLAIMS "+totalClaims()+" · SPECIMENS "+sc.got+"/"+TOTAL_WORLDS;
try{const k="starfall_best_"+MODE;const prev=parseInt(localStorage.getItem(k)||"0",10);if(score>prev)localStorage.setItem(k,String(score))}catch(e){}
$("ovNewSector").textContent=win?"CONTINUE — ENDLESS DRIFT":"⟳ NEW SECTOR";$("overlay").style.display="flex";if(win)Audio3.win();else Audio3.lose()}
$("ovNewSector").addEventListener("click",()=>{if(finished&&artifactsFound>=3&&chartedCount()>=WIN_WORLDS&&!endless){
endless=true;finished=false;$("overlay").style.display="none";log("<b>∞ ENDLESS DRIFT</b> — the survey continues. Chart all 48 worlds, chase the S-rank.","artifact");
toast("∞ Endless Drift — score chase on");updateHUD();return}
location.search="?mode="+MODE+"&seed="+M.floor(M.random()*900000+1000)});$("ovBtn").addEventListener("click",()=>{location.search="?mode="+MODE+(MODE==="daily"?"":"&seed="+SEED)});
// ---------- Camera ----------
let camPos=[0,6,14],camFov=1.0,camBasis={fwd:[0,0,-1],right:[1,0,0],up:[0,1,0]};
let camTargetPos=[0,0,0],camLook=[0,0,0];
let bankSm=0,pitchSm=0,engSm=.6;let camLookOffset=[0,0];
function angLerp(cur,target,k){let d=(target-cur)%(M.PI*2);if(d>M.PI)d-=M.PI*2;if(d<-M.PI)d+=M.PI*2;return cur+d*k}
const SUN=norm3([.55,.75,.35]);
function planetPos(p){const w=W3(p.x,p.y);return[w[0],p.alt,w[2]]}
function shipPos3(){const w=W3(ship.x,ship.y);return[w[0],.55+M.sin(perfT*1.3)*.06,w[2]]}
let perfT=0;
function updateCamera(dt){const sp=shipPos3();
const heading=ship.angle;
const yaw=heading+M.PI+camYaw;
const back=[M.cos(yaw)*M.cos(camPitch),M.sin(camPitch),M.sin(yaw)*M.cos(camPitch)];camTargetPos=[sp[0]+back[0]*camDist,sp[1]+back[1]*camDist+1.2,sp[2]+back[2]*camDist];
const rXZ=norm3([-back[2],0,back[0]]);
const lookT=[sp[0]-back[0]*3+rXZ[0]*camLookOffset[0],sp[1]+.4+camLookOffset[1],sp[2]-back[2]*3+rXZ[2]*camLookOffset[0]];
const kp=SHOT?1:1-M.exp(-dt*3.8);
const kl=SHOT?1:1-M.exp(-dt*5.0);camPos=[camPos[0]+(camTargetPos[0]-camPos[0])*kp,camPos[1]+(camTargetPos[1]-camPos[1])*kp,camPos[2]+(camTargetPos[2]-camPos[2])*kp];
camLook=[camLook[0]+(lookT[0]-camLook[0])*kl,camLook[1]+(lookT[1]-camLook[1])*kl,camLook[2]+(lookT[2]-camLook[2])*kl];
if(shake>.01){camPos[0]+=(M.random()-.5)*shake*.5;camPos[1]+=(M.random()-.5)*shake*.4;camPos[2]+=(M.random()-.5)*shake*.5}
const fwd=norm3([camLook[0]-camPos[0],camLook[1]-camPos[1],camLook[2]-camPos[2]]);
const right=norm3(cross3(fwd,[0,1,0]));const up=cross3(right,fwd);camBasis={fwd,right,up};
const targetFov=boosting?1.22:1.0;fovKick+=(targetFov-fovKick)*(SHOT?1:1-M.exp(-dt*3.2));camFov=fovKick;
const kv=SHOT?1:1-M.exp(-dt*6);shipVisAngle=shipVisAngle===null?ship.angle:angLerp(shipVisAngle,ship.angle,kv);
const spd=M.hypot(ship.vx,ship.vy);
const bankT=M.max(-.5,M.min(.5,((ship.vx*M.sin(ship.angle)-ship.vy*M.cos(ship.angle))*-.0012)));bankSm+=(bankT-bankSm)*(SHOT?1:1-M.exp(-dt*5));
const pitchT=-M.min(.18,spd*.0003)+M.sin(perfT*.9)*.015;pitchSm+=(pitchT-pitchSm)*(SHOT?1:1-M.exp(-dt*4));
const engT=(keys["w"]||keys["a"]||keys["s"]||keys["d"]||waypoint||SHOT==="1")?(boosting?1.5:1.0):.55;
const flick=.93+.07*M.sin(perfT*23)+.04*M.sin(perfT*41);engSm+=(engT*flick-engSm)*(SHOT?1:1-M.exp(-dt*9))}
// ---------- Update ----------
function dist2(ax,ay,bx,by){return M.hypot(ax-bx,ay-by)}
function endDay(){day++;dayT=0;
let topMover="",topDelta=0;PLANET_TYPES.forEach(t=>{marketPrev[t.key]=market[t.key];market[t.key]=M.max(.55,M.min(1.8,market[t.key]*(1+(M.random()-.5)*.26)));
const d=M.abs(market[t.key]-marketPrev[t.key]);if(d>topDelta){topDelta=d;topMover=t.res+" ×"+market[t.key].toFixed(2)}});
if(M.random()<.3){const t=PLANET_TYPES[M.floor(M.random()*PLANET_TYPES.length)];market[t.key]=M.max(.5,market[t.key]*.68);
log("<b>📉 PRICE WAR</b> — Captain Haddad floods the "+t.res+" market (×"+market[t.key].toFixed(2)+")","rival");taunt(captains[1],true)}
captains.forEach(c=>{c.claimT+=2.5});log("<b>🌅 DAY "+day+"</b> — captains claimed "+claimsToday+" world(s) yesterday · biggest market move: "+topMover+" · charted "+chartedCount()+"/"+TOTAL_WORLDS);
claimsToday=0;toast("🌅 Day "+day+(endless||MODE==="endless"?"":" of 12"));if(day>12&&!endless&&MODE!=="endless"){endGame(artifactsFound>=3&&chartedCount()>=WIN_WORLDS,"time");return}
checkMedals();updateHUD()}
function updateWeather(dt){const banner=$("stormBanner");if(weather.kind==="clear"){weather.t-=dt;if(weather.t<15&&weather.t>0){banner.style.display="block";
banner.textContent="⚠ WEATHER FRONT IN "+M.ceil(weather.t)+"s";if(!weather.warned){weather.warned=true;Audio3.alarm()}}
if(weather.t<=0){const r=M.random();weather.kind=r<.45?"storm":r<.75?"ion":"calm";weather.left=26+M.random()*10;weather.warned=false;Audio3.alarm();
if(weather.kind==="storm")toast("☀ SOLAR STORM — hull draining outside the station shield");if(weather.kind==="ion")toast("⚡ ION VEIL — scanner heat ×2, payouts +50%, wraiths inbound");
if(weather.kind==="calm")toast("◌ VOID CALM — fuel burn halved, captains faster");
log("<b>"+(weather.kind==="storm"?"☀ Solar storm":weather.kind==="ion"?"⚡ Ion veil":"◌ Void calm")+"</b> rolls across "+SECTORS[sectorIdx].name,"warn")}}
else{weather.left-=dt;banner.style.display="block";if(weather.kind==="storm"){banner.textContent="☀ SOLAR STORM — "+M.ceil(weather.left)+"s"+(nearStation?" · SHELTERED":" · HULL DRAINING");
if(!nearStation){ship.hull-=1.35*dt;shake=M.min(.8,shake+dt*.5);if(modules.has("capacitor"))earn(4*dt);if(M.random()<dt*1.4)dmgFlashT=M.max(dmgFlashT,.35);
if(ship.hull<=0){ship.hull=0;endGame(false,"hull")}}}
else if(weather.kind==="ion"){banner.textContent="⚡ ION VEIL — "+M.ceil(weather.left)+"s · HEAT ×2 · PAYOUT +50%"}
else banner.textContent="◌ VOID CALM — "+M.ceil(weather.left)+"s · FUEL ×0.5 · CAPTAINS FAST";if(weather.left<=0){weatherCounts[weather.kind]++;const done=weather.kind;
weather.kind="clear";weather.t=55+M.random()*35;banner.style.display="none";log("<b>Weather passed</b> — the sector breathes again");if(done==="storm")contractProgress("storm");checkMedals()}}}
function update(dt){perfT+=dt;if(toastTimer>0){toastTimer-=dt*1000;if(toastTimer<=0)$("toast").style.display="none"}
if(tickerT>0){tickerT-=dt;if(tickerT<=0)$("ticker").style.display="none"}
if(dmgFlashT>0){dmgFlashT=M.max(0,dmgFlashT-dt*2.2);$("dmgFlash").style.opacity=dmgFlashT*.85}
shake=M.max(0,shake-dt*1.6);if(modeSelect){updateParticles(dt);return}
if(rover.active){updateRover(dt);updateParticles(dt);return}
if(finished){updateParticles(dt);return}
dayT+=dt;if(dayT>=DAY_LEN){endDay();if(finished)return}
nearPlanet=null;for(const p of planets){if(dist2(ship.x,ship.y,p.x,p.y)<p.r+150){nearPlanet=p;break}}
nearAnomaly=null;for(const a of anomalies){if(!a.found&&dist2(ship.x,ship.y,a.x,a.y)<a.r+130){nearAnomaly=a;break}}
nearStation=dist2(ship.x,ship.y,station.x,station.y)<190;nearGate=null;for(const g of[gateNext,gatePrev]){if(g&&dist2(ship.x,ship.y,g.x,g.y)<210){nearGate=g;break}}
nearDrone=null;{let bd=200;for(const d of drones){if(d.dead)continue;const dd=dist2(ship.x,ship.y,d.x,d.y);if(dd<bd){bd=dd;nearDrone=d}}}
const engMul=(1+(upgrades.engine-1)*.35)*hullCfg().speed;
let ax=0,ay=0;const THR=340*engMul;if(keys["w"]||keys["arrowup"])ay-=1;if(keys["s"]||keys["arrowdown"])ay+=1;if(keys["a"]||keys["arrowleft"])ax-=1;if(keys["d"]||keys["arrowright"])ax+=1;
boosting=!!keys["shift"]&&ship.fuel>0;
let thrusting=false;if(ax||ay){const l=M.hypot(ax,ay);ax/=l;ay/=l;thrusting=true;waypoint=null}
else if(waypoint){const dx=waypoint.x-ship.x,dy=waypoint.y-ship.y,d=M.hypot(dx,dy);
const stopR=waypoint.planet?waypoint.planet.r+95:26;if(d<stopR){if(waypoint.planet)nearPlanet=waypoint.planet;waypoint=null}
else{ax=dx/d;ay=dy/d;thrusting=true;
const want=M.min(300*engMul,d*1.1);const cur=ship.vx*ax+ship.vy*ay;if(cur>want){ax*=-.4;ay*=-.4}}}
const wearMul=nearPlanet?M.min(.4,nearPlanet.wear*.04):0;
const fuelRate=(thrusting?(boosting?6.2:2.3):.12)*(weather.kind==="calm"?.5:1)*(modules.has("scoop")?.8:1)*(1+wearMul);
if(ship.fuel>0){ship.vx+=ax*THR*(boosting?1.9:1)*dt;ship.vy+=ay*THR*(boosting?1.9:1)*dt;ship.fuel=M.max(0,ship.fuel-fuelRate*dt)}
const dragF=M.pow(.55,dt);ship.vx*=dragF;ship.vy*=dragF;
const spd=M.hypot(ship.vx,ship.vy),maxSpd=(boosting?560:330)*engMul;if(spd>maxSpd){ship.vx*=maxSpd/spd;ship.vy*=maxSpd/spd}
ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;ship.x=M.max(30,M.min(WORLD.w-30,ship.x));ship.y=M.max(30,M.min(WORLD.h-30,ship.y));if(spd>12)ship.angle=M.atan2(ship.vy,ship.vx);
if(onboardStep===0&&dist2(ship.x,ship.y,onboardStart.x,onboardStart.y)>160)onboardAdvance(0);
const regen=(crewHired.has("eng")?.4:0)+(modules.has("bioseal")?.5:0);if(regen>0)ship.hull=M.min(ship.hullMax,ship.hull+regen*dt);
const sp3=shipPos3();const back3=[-M.cos(ship.angle),0,-M.sin(ship.angle)];if(thrusting&&ship.fuel>0){const n=boosting?3:2;
for(let i=0;i<n;i++)spawnP(sp3[0]+back3[0]*.9,sp3[1]-.05,sp3[2]+back3[2]*.9,back3[0]*(2.2+M.random()*1.4)+(M.random()-.5)*.5,(M.random()-.5)*.4,back3[2]*(2.2+M.random()*1.4)+(M.random()-.5)*.5,
boosting?.55:.4,.45,.75,1.0,boosting?3.4:2.6,.6)}
Audio3.engine(thrusting?(boosting?1:.6):.12,boosting);for(const f of debrisFields){if(dist2(ship.x,ship.y,f.x,f.y)<f.r){ship.vx*=M.pow(.6,dt);ship.vy*=M.pow(.6,dt);
if(!modules.has("dunefilter")&&M.random()<dt*2.2){damage(1.6);log("<b>Debris field</b> — hull scraped","warn")}}}
if(nearPlanet&&nearPlanet.type.key==="gas"&&dist2(ship.x,ship.y,nearPlanet.x,nearPlanet.y)<nearPlanet.r+90)shake=M.min(.5,shake+dt*.3);updateWeather(dt);
if(ship.fuel>0&&ship.fuel<22&&!update._fuelWarn){update._fuelWarn=true;toast("⚠ Fuel low — plan a route to "+station.name);Audio3.alarm()}
if(ship.fuel>=22)update._fuelWarn=false;if(scan){const t=scan.target;
const inRange=scan.isDrone?dist2(ship.x,ship.y,t.x,t.y)<240
:scan.isBoss?dist2(ship.x,ship.y,bossPlanet.x,bossPlanet.y)<bossPlanet.r+360
:scan.isAnomaly?dist2(ship.x,ship.y,t.x,t.y)<t.r+170:dist2(ship.x,ship.y,t.x,t.y)<t.r+190;if(!inRange){scan=null;toast("Survey aborted — out of range")}
else{if(scan.ventT>0)scan.ventT-=dt;else{scan.marker+=scan.dir*scan.speed*dt;if(scan.marker>1){scan.marker=1;scan.dir=-1}if(scan.marker<0){scan.marker=0;scan.dir=1}}
scan.heat+=scan.heatRate*dt*(1-scan.locks*.06);if(!scan.isAnomaly&&!scan.isDrone&&t.type&&t.type.key==="lava")ship.hull=M.max(1,ship.hull-dt*.7);
if(scan.heat>=100){scan=null;damage(5);Audio3.alarm();log("<b>Survey overheated</b> — scan aborted, hull scorched −5","warn");toast("🔥 Scanner overheated — survey aborted")}
else{$("lockMarker").style.left=(scan.marker*100)+"%";$("lockZone").style.left=((scan.zoneC-scan.zoneW/2)*100)+"%";$("lockZone").style.width=(scan.zoneW*100)+"%";
$("heatFill").style.width=scan.heat+"%";$("heatPct").textContent=M.round(scan.heat)+"%";$("scanPct").textContent=M.round(scan.locks/scan.needed*100)+"%";
$("lockPips").innerHTML=Array.from({length:scan.needed},(_,i)=>"<span class='"+(i<scan.locks?"on":"")+"'>◆</span>").join("")}}}
updateGamble(dt);updateCaptains(dt);updateDrones(dt);updateBoss(dt);
const comet=anomalies.find(a=>a.short==="Singing Comet");if(comet&&!comet.found&&M.random()<.5){const w=W3(comet.x,comet.y);
spawnP(w[0],comet.alt,w[2],-.8-M.random(),(M.random()-.5)*.3,.4,1.1,.6,.85,1,2.6,.4)}
updateParticles(dt);updateSpeedLines(dt);if(nearPlanet)showCard(nearPlanet);else if(!scan&&!gamble)$("planetCard").style.display="none";if(scan&&scan.isBoss)showCard(bossPlanet);
if(nearAnomaly&&!scan&&!nearPlanet){const c=$("planetCard");c.style.display="block";
$("pcName").textContent=nearAnomaly.icon+" "+nearAnomaly.name;$("pcType").textContent="DEEP-SPACE ANOMALY · UNSURVEYED";
$("pcDesc").textContent="An anomalous signature. Press E to run the timing-lock survey (2 locks).";
$("pcRes").textContent="";$("pcMech").textContent="Survey profile: anomalies pay lore, credits or fuel.";$("scanUI").style.display="none";$("gambleUI").style.display="none"}
if(scan&&scan.isAnomaly){$("scanUI").style.display="block"}
showStationPanel();$("statTime").textContent=fmtTime(performance.now()-startTime);$("velVal").textContent=(spd*S*3.2).toFixed(1);updateHUDLite();checkWin()}
let hudTick=0;
function updateHUDLite(){if(++hudTick%12===0){$("fuelFill").style.width=ship.fuel+"%";$("fuelNum").textContent=M.round(ship.fuel);$("fuelFill").className="fill"+(ship.fuel<25?" low":"");
$("hullFill").style.width=ship.hull+"%";$("hullNum").textContent=M.round(ship.hull);$("hullFill").className="fill"+(ship.hull<30?" low":"")}}
function updateCaptains(dt){const calmBoost=weather.kind==="calm"?1.5:1;for(const cap of captains){
if(!cap.target||cap.target.scanned||cap.target.claimed){let best=null,bd=1e18;for(const p of planets){if(p.scanned||p.claimed)continue;
if(cap.behavior==="broker"&&!(p.type.key==="gas"||p.type.key==="crystal"))continue;
const d=dist2(cap.x,cap.y,p.x,p.y);if(d<bd){bd=d;best=p}}
if(!best&&cap.behavior==="broker"){for(const p of planets){if(p.scanned||p.claimed)continue;
const d=dist2(cap.x,cap.y,p.x,p.y);if(d<bd){bd=d;best=p}}}
cap.target=best;cap.claimT=0}
if(cap.target){const t=cap.target;const d=dist2(cap.x,cap.y,t.x,t.y);if(d>t.r+120){const dx=(t.x-cap.x)/d,dy=(t.y-cap.y)/d;
cap.vx=dx*cap.speed*calmBoost;cap.vy=dy*cap.speed*calmBoost;cap.angle=M.atan2(dy,dx);cap.x+=cap.vx*dt;cap.y+=cap.vy*dt;cap.claimT=0}
else{cap.vx*=.9;cap.vy*=.9;cap.claimT+=dt*calmBoost;t.rivalClaimT=cap.claimT;if(cap.claimT>=cap.claimTime){t.claimed=true;t.claimedBy=cap.name;cap.claims++;claimsToday++;cap.target=null;
Audio3.rival();log("<b>⚔ CAPTAIN CLAIM</b> — "+cap.name+" ("+cap.title+") claimed <b>"+t.name+"</b>. Its market is flooded: cargo pays half.","rival");
toast("⚔ "+cap.name.split(" ")[1]+" claimed "+t.name);taunt(cap);if(cap.behavior==="broker"){market[t.type.key]=M.max(.5,market[t.type.key]*.85);
log("<b>📉 Haddad</b> dumps "+t.type.res+" — market ×"+market[t.type.key].toFixed(2),"rival")}
contracts.forEach((c,i)=>{if(c.kind==="bid"&&c.planet===t&&!c.done){
log("<b>⚔ OUTBID</b> — "+cap.name+" took "+t.name+" before you charted it. Contract lost.","rival");contracts[i]=newContract()}});updateHUD()}}}
cap.visAngle=cap.visAngle===null?cap.angle:angLerp(cap.visAngle,cap.angle,1-M.exp(-dt*6));if(M.random()<.4){const w=W3(cap.x,cap.y);
spawnP(w[0]-M.cos(cap.angle)*.8,.5,w[2]-M.sin(cap.angle)*.8,-M.cos(cap.angle)*1.6,0,-M.sin(cap.angle)*1.6,.4,cap.accent[0],cap.accent[1],cap.accent[2],2.4,.5)}
if(cap.behavior==="saboteur"){cap.timer-=dt;if(cap.timer<=0){cap.timer=24+M.random()*14;if(M.random()<.55)spawnMagpie();
else if(scan&&M.random()<.75){scan.heat+=26;log("<b>⚔ VANE JAM</b> — Cass Vane spikes your scanner heat +26","rival");taunt(cap,true);Audio3.alarm()}}}
}}
function spawnMagpie(){const open=planets.filter(p=>!p.scanned);if(!open.length)return;if(drones.filter(d=>d.kind==="magpie"&&!d.dead).length>=3)return;
const t=open[M.floor(M.random()*open.length)];drones.push({kind:"magpie",x:t.x+(M.random()-.5)*1200,y:t.y+(M.random()-.5)*900,angle:0,target:t,state:"hunt",dead:false});
log("<b>🐦 Magpie drone</b> sighted — it races to strip an uncharted world. Pulse-lock it (E) to stop it.","warn")}
function updateDrones(dt){droneTimer-=dt;if(droneTimer<=0){droneTimer=30+M.random()*18;spawnMagpie()}
if(weather.kind==="ion"&&drones.filter(d=>d.kind==="wraith"&&!d.dead).length<4&&M.random()<dt*.5){
drones.push({kind:"wraith",x:ship.x+(M.random()-.5)*700,y:ship.y+(M.random()-.5)*500,angle:0,state:"chase",dead:false})}
wraithNear=false;for(const d of drones){if(d.dead)continue;if(d.kind==="magpie"){if(d.state==="hunt"){if(!d.target||d.target.scanned){d.state="flee"}
else{const t=d.target;const dd=dist2(d.x,d.y,t.x,t.y);if(dd<t.r+46){t.resAmount=M.max(2,t.resAmount-6);t.stolen=true;d.state="flee";
log("<b>🐦 Magpie stripped "+t.name+"</b> — yield reduced, rare specimen lost. Pulse-lock magpies sooner.","warn");toast("🐦 Magpie stripped "+t.name);Audio3.miss()}
else{const dx=(t.x-d.x)/dd,dy=(t.y-d.y)/dd;d.angle=M.atan2(dy,dx);d.x+=dx*195*dt;d.y+=dy*195*dt}}}
else{const dx=d.x-ship.x,dy=d.y-ship.y,dd=M.hypot(dx,dy)||1;d.angle=M.atan2(dy,dx);d.x+=dx/dd*260*dt;d.y+=dy/dd*260*dt;if(dd>1500)d.dead=true}}
else{if(weather.kind!=="ion"){d.dead=true;continue}
const dd=dist2(d.x,d.y,ship.x,ship.y);if(dd<240)wraithNear=true;
const dx=(ship.x-d.x)/(dd||1),dy=(ship.y-d.y)/(dd||1);d.angle=M.atan2(dy,dx);d.x+=dx*235*dt;d.y+=dy*235*dt}
if(M.random()<.3){const w=W3(d.x,d.y);spawnP(w[0],.6,w[2],0,.2,0,.4,d.kind==="magpie"?1:.6,d.kind==="magpie"?.7:.35,d.kind==="magpie"?.25:1,2,.3)}}
for(let i=drones.length-1;i>=0;i--)if(drones[i].dead)drones.splice(i,1)}
function bossPos3(){const c=planetPos(bossPlanet);const R=bossPlanet.r*S*1.7;return[c[0]-R*.55,c[1]+R*.85,c[2]-R*.7]}
function defeatBoss(){boss.defeated=true;bossProg=4;earn(500);
const bp=bossPos3();burst(bp[0],bp[1],bp[2],90,1,.6,.25,4.2,1.6,3.8);burst(bp[0],bp[1],bp[2],50,1,.85,.4,3,1.2,3.2);shake=1.2;Audio3.artifact();
log("<b>☀ THE ECLIPSE WARDEN FALLS</b> — its eclipse ring shatters into a slow rain of light. +500 cr salvage. The seal on "+bossPlanet.name+" breaks.","artifact");
toast("☀ Eclipse Warden defeated!");if(bossPlanet.scanned)grantArtifact(bossPlanet);checkMedals();updateHUD()}
function updateBoss(dt){const bar=$("bossBar");if(sectorIdx!==2||boss.defeated){bar.style.display="none";boss.active=false;return}
const dShip=dist2(ship.x,ship.y,bossPlanet.x,bossPlanet.y);boss.active=dShip<bossPlanet.r+380;bar.style.display=(boss.active||SHOT==="2")?"block":"none";
if(boss.active){$("bossHpFill").style.width=bossHp()+"%";$("bossNodes").innerHTML=boss.nodes.map(n=>"<span class='"+(n?"on":"")+"'>⬢</span>").join("");
$("bossPhase").textContent=boss.phase===1?"SHIELD NODES "+boss.nodes.filter(Boolean).length+"/3 — SCAN-LOCK A NODE (E) · DODGE PULSES AT SPEED"
:"CORE CHANNEL "+M.round(boss.core)+"% · HEAT "+M.round(boss.heat)+"% — HOLD E · Q VENTS";boss.pulseT-=dt;if(boss.pulseT<=0&&boss.pulseR<0){boss.pulseR=0;boss.pulseHit=false;Audio3.alarm()}
if(boss.pulseR>=0){boss.pulseR+=dt*13;
const bp=bossPos3();const sp=shipPos3();
const d3=M.hypot(sp[0]-bp[0],sp[1]-bp[1],sp[2]-bp[2]);if(!boss.pulseHit&&M.abs(boss.pulseR-d3)<.9){boss.pulseHit=true;
const spd=M.hypot(ship.vx,ship.vy);if(spd>180){log("<b>☀ Eclipse pulse dodged</b> — speed carries you through the ring")}
else{damage(8);log("<b>☀ Eclipse pulse hit</b> — hull −8. Boost through the ring to dodge.","warn")}}
if(boss.pulseR>26){boss.pulseR=-1;boss.pulseT=boss.phase===1?7:5}}
if(boss.phase===2&&keys["e"]&&!scan&&dShip<bossPlanet.r+300){
boss.core+=dt*11;boss.heat+=dt*8.5*heatMul();
const bp=bossPos3();if(M.random()<.7)spawnP(bp[0]+(M.random()-.5)*3,bp[1]+(M.random()-.5)*3,bp[2]+(M.random()-.5)*3,0,.5,0,.7,1,.6,.25,3.2,0);
if(boss.heat>=100){boss.core=M.max(0,boss.core-25);boss.heat=40;damage(5);log("<b>☀ Channel overheated</b> — core progress slips. Vent with Q.","warn")}
if(boss.core>=100){defeatBoss();return}}
else if(boss.phase===2)boss.heat=M.max(0,boss.heat-dt*6)}}
function updateParticles(dt){for(const p of particles){if(p.life<=0)continue;p.life-=dt;
const dr=M.pow(1-(p.drag||0)*.4,dt*4);p.vx*=dr;p.vy*=dr;p.vz*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}
for(let i=0;i<PMAX;i++){const p=particles[i];pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;
const a=p.life>0?M.min(1,p.life/p.max*1.6):0;pCol[i*4]=p.r;pCol[i*4+1]=p.g;pCol[i*4+2]=p.b;pCol[i*4+3]=a*.85;pSize[i]=p.size*(1+(p.life>0?(1-p.life/p.max)*.7:0))}
gl.bindBuffer(gl.ARRAY_BUFFER,pPosBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pPos);gl.bindBuffer(gl.ARRAY_BUFFER,pColBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pCol);
gl.bindBuffer(gl.ARRAY_BUFFER,pSizeBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pSize)}
function updateSpeedLines(dt){const sp=shipPos3();const fwd=[M.cos(ship.angle),0,M.sin(ship.angle)];
const right=[-fwd[2],0,fwd[0]];for(let i=0;i<SLN;i++){const L=speedLines[i];L.d-=dt*(boosting?46:14);if(L.d<1){L.d=20+M.random()*6;L.a=M.random()*6.28;L.r=2.2+M.random()*5.5}
const ox=M.cos(L.a)*L.r,oy=M.sin(L.a)*L.r*.6;
const cx=sp[0]+fwd[0]*L.d+right[0]*ox,cy=sp[1]+oy,cz=sp[2]+fwd[2]*L.d+right[2]*ox;
const len=boosting?2.6:1.1;slPos[i*6]=cx;slPos[i*6+1]=cy;slPos[i*6+2]=cz;slPos[i*6+3]=cx-fwd[0]*len;slPos[i*6+4]=cy;slPos[i*6+5]=cz-fwd[2]*len;
const a=boosting?.5:M.min(.22,M.hypot(ship.vx,ship.vy)/1400);slCol[i*8]=.7;slCol[i*8+1]=.85;slCol[i*8+2]=1;slCol[i*8+3]=a;slCol[i*8+4]=.7;slCol[i*8+5]=.85;slCol[i*8+6]=1;slCol[i*8+7]=0}
gl.bindBuffer(gl.ARRAY_BUFFER,slPosBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,slPos);gl.bindBuffer(gl.ARRAY_BUFFER,slColBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,slCol)}
