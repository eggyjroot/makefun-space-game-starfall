/* STARFALL SURVEY 3D · 09-rover-shots.js — Rover surface ops, deterministic screenshot presets (?shot=1..4), main loop. */
// ---------- Rover surface ops ----------
function terrainAmp(p){return p.type.key==="lava"?2.4:p.type.key==="crystal"?3.0:p.type.key==="ocean"?1.6:2.1}
function hAt(x,z){const sd=rover.terrainSeed;const amp=terrainAmp(rover.planet);
let h=(vnoiseJS(x*.07+sd,z*.07,sd)-.5)*2*amp+(vnoiseJS(x*.24+sd*2,z*.24,sd)-.5)*amp*.55
+(vnoiseJS(x*.6+sd*3,z*.6,sd)-.5)*amp*.22;
const d=M.hypot(x,z);h*=M.min(1,d/9+.15);if(d>26)h+=(d-26)*.14*(.6+vnoiseJS(x*.1+sd*5,z*.1,sd));return h}
function buildTerrain(p){const s=Smooth();const N=160,SIZE=112;
const pal={ocean:[[.7,.82,.88],[.18,.48,.7]],crystal:[[.24,.14,.45],[.55,.38,.88]],lava:[[.1,.07,.07],[.42,.18,.1]],rocky:[[.5,.38,.27],[.72,.57,.4]],
ice:[[.82,.9,1.0],[.48,.68,.95]],gas:[[.82,.68,.48],[.68,.43,.2]],jungle:[[.13,.42,.23],[.38,.72,.38]],desert:[[.83,.68,.43],[.68,.48,.24]]}[p.type.key];
const fnP=(u,v)=>{const x=(u-.5)*SIZE,z=(v-.5)*SIZE;return[x,hAt(x,z),z]};sGrid(s,N,N,fnP,(u,v,p3)=>{const x=p3[0],z=p3[2],h=p3[1];const amp=terrainAmp(p);
const t=M.max(0,M.min(1,h/(amp*1.7)+.5));
let col=[pal[0][0]+(pal[1][0]-pal[0][0])*t,pal[0][1]+(pal[1][1]-pal[0][1])*t,pal[0][2]+(pal[1][2]-pal[0][2])*t];
let emis=.02;
const slope=M.min(1,M.abs(hAt(x+1.2,z)-h)+M.abs(hAt(x,z+1.2)-h));
const vary=.9+.2*vnoiseJS(x*.35+9,z*.35,3);col=[col[0]*vary*(1-slope*.22),col[1]*vary*(1-slope*.22),col[2]*vary*(1-slope*.22)];
if(p.type.key==="lava"&&h<-amp*.55){col=[1.0,.45,.1];emis=1.3}
if(p.type.key==="crystal"&&vnoiseJS(x*1.1,z*1.1,7)>.8){emis=.3;col=[.74,.58,.98]}
if(p.type.key==="ocean"&&h<-amp*.5){col=[.15,.5,.75];emis=.15}
return[col,[.12,emis]]},false,()=>[0,1,0]);
const rS=mulberry32(M.floor(rover.terrainSeed*100)+5);for(let i=0;i<26;i++){const a=rS()*M.PI*2,d=8+rS()*24;
const x=M.cos(a)*d,z=M.sin(a)*d,y=hAt(x,z);
const hgt=1.0+rS()*1.7,rad=.22+rS()*.34,tilt=(rS()-.5)*.35;
const isCry=p.type.key==="crystal",isLava=p.type.key==="lava";
const col=isCry?[.45,.3,.8]:isLava?[.16,.1,.12]:[.5,.44,.38];
const spireP=(u,v)=>{const th=u*M.PI*2;const r=rad*(1-v*.94)*(1+.18*M.sin(th*3+i));return[x+M.cos(th)*r+tilt*v*hgt,y-.2+v*hgt,z+M.sin(th)*r]};
sGrid(s,10,6,spireP,(u,v)=>[col,[.45,isCry?v*.5:isLava?v*.35:.02]],true,(u,v,p3)=>[p3[0]-x-tilt*v*hgt,.35,p3[2]-z])}
return sFinish(s)}
function enterRover(p){rover.active=true;rover.planet=p;rover.terrainSeed=p.seed*3.1;rover.terrain=buildTerrain(p);rover.x=0;rover.z=6;rover.heading=M.PI;rover.speed=0;
rover.cores=[0,1,2].map(i=>{const a=i*2.2+.7,d=15+i*4.5;
const x=M.cos(a)*d,z=M.sin(a)*d;return{x,z,got:false}});$("roverHud").style.display="block";
$("roverText").innerHTML="Surface ops on <b>"+p.name+"</b> — drive <b>W A S D</b> to the 3 glowing sample sites. Cores: <b>0/3</b>. Press <b>L</b> to lift off.";
log("<b>🛻 ROVER DEPLOYED</b> on "+p.name+" — 3 sample sites marked. The Starfall holds orbit above.","artifact");toast("🛻 Rover deployed on "+p.name);Audio3.dock();updateRoverCamera(1)}
function exitRover(){rover.active=false;$("roverHud").style.display="none";
const p=rover.planet;ship.x=p.x+120;ship.y=p.y+90;ship.vx=0;ship.vy=0;shipVisAngle=null;log("<b>🛻 Rover recovered</b> — back in orbit over "+p.name);
toast("🛻 Back in orbit");Audio3.dock();updateHUD()}
function updateRoverCamera(dt){const fwd=[M.sin(rover.heading),0,M.cos(rover.heading)];
const rp=[rover.x,hAt(rover.x,rover.z)+.4,rover.z];
const tp=[rp[0]-fwd[0]*8.5,rp[1]+3.8,rp[2]-fwd[2]*8.5];
const lt=[rp[0]+fwd[0]*5,rp[1]+.6,rp[2]+fwd[2]*5];
const k=dt>=1?1:1-M.exp(-dt*4.5);camPos=[camPos[0]+(tp[0]-camPos[0])*k,camPos[1]+(tp[1]-camPos[1])*k,camPos[2]+(tp[2]-camPos[2])*k];
camLook=[camLook[0]+(lt[0]-camLook[0])*k,camLook[1]+(lt[1]-camLook[1])*k,camLook[2]+(lt[2]-camLook[2])*k];
const f=norm3([camLook[0]-camPos[0],camLook[1]-camPos[1],camLook[2]-camPos[2]]);
const r=norm3(cross3(f,[0,1,0]));camBasis={fwd:f,right:r,up:cross3(r,f)};camFov=1.05}
function updateRover(dt){const p=rover.planet;if(keys["w"]||keys["arrowup"])rover.speed=M.min(7.5,rover.speed+dt*7);else if(keys["s"]||keys["arrowdown"])rover.speed=M.max(-3,rover.speed-dt*7);
else rover.speed*=M.pow(.4,dt);if(keys["a"]||keys["arrowleft"])rover.heading+=dt*1.7*M.sign(rover.speed||1);if(keys["d"]||keys["arrowright"])rover.heading-=dt*1.7*M.sign(rover.speed||1);
rover.x+=M.sin(rover.heading)*rover.speed*dt;rover.z+=M.cos(rover.heading)*rover.speed*dt;
const rr=M.hypot(rover.x,rover.z);if(rr>30){rover.x*=30/rr;rover.z*=30/rr}
if(M.random()<M.abs(rover.speed)*dt*2.4)spawnP(rover.x,hAt(rover.x,rover.z)+.2,rover.z,(M.random()-.5)*.6,.5,(M.random()-.5)*.6,.7,.75,.7,.6,2.2,.5);
Audio3.engine(M.abs(rover.speed)/8,false);
let got=0;for(const c of rover.cores){if(c.got){got++;continue}
if(M.hypot(rover.x-c.x,rover.z-c.z)<2.4){c.got=true;got++;roverCoresTotal++;earn(120);
const cy=hAt(c.x,c.z);burst(c.x,cy+1,c.z,30,.5,1,.75,2.6,1.1,3.2);Audio3.collect();log("<b>🛻 SAMPLE CORE</b> secured on "+p.name+" ("+got+"/3) +120 cr","artifact");
if(got===3&&!p.specimen.rareGot){p.specimen.rareGot=true;p.specimen.got=true;log("<b>🦋 RARE SPECIMEN</b> — "+p.specimen.rareName+" collected by rover on "+p.name,"artifact")}
toast("🛻 Core "+got+"/3 · +120 cr");checkMedals();updateHUD()}}
$("roverText").innerHTML="Surface ops on <b>"+p.name+"</b> — drive <b>W A S D</b> to the glowing sample sites. Cores: <b>"+got+"/3</b>"+(got===3?" — all cores secured, press <b>L</b> to lift off.":" · Press <b>L</b> to lift off.");
updateRoverCamera(dt);updateSpeedLines(dt)}
function renderRover(){const asp=cv.width/cv.height;
const proj=mPersp(camFov,asp,.1,900);const view=mLook(camPos,camLook,[0,1,0]);const vp=mMul(proj,view);gl.clearColor(.02,.03,.07,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(skyProg.p);
gl.uniform3fv(skyProg.u.uRight,camBasis.right);gl.uniform3fv(skyProg.u.uUp,camBasis.up);gl.uniform3fv(skyProg.u.uFwd,camBasis.fwd);
gl.uniform1f(skyProg.u.uTan,M.tan(camFov/2));gl.uniform1f(skyProg.u.uAsp,asp);gl.uniform1f(skyProg.u.uTime,perfT);gl.uniform1f(skyProg.u.uPalette,sectorIdx);
bindAttr(skyProg,"aPos",skyBuf,2);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
const skyP=planets.find(q=>q.type.key==="gas")||planets[0];
const rFwd=[M.sin(rover.heading),0,M.cos(rover.heading)],rRight=[M.cos(rover.heading),0,-M.sin(rover.heading)];
let pPerp=[SUN[2],0,-SUN[0]];const ppl=M.hypot(pPerp[0],pPerp[2]);pPerp=[pPerp[0]/ppl,0,pPerp[2]/ppl];if(pPerp[0]*rFwd[0]+pPerp[2]*rFwd[2]<0)pPerp=[-pPerp[0],0,-pPerp[2]];
const pc=[rover.x+pPerp[0]*62+rFwd[0]*10,30,rover.z+pPerp[2]*62+rFwd[2]*10];const PR=17;
const model=mMul(mTrans(pc[0],pc[1],pc[2]),mMul(mRotZ(.3),mMul(mRotY(perfT*.01),mScale(PR,PR,PR))));gl.useProgram(planetProg.p);
gl.uniformMatrix4fv(planetProg.u.uMVP,false,mMul(vp,model));gl.uniformMatrix4fv(planetProg.u.uModel,false,model);
gl.uniform3fv(planetProg.u.uC1,skyP.type.c1);gl.uniform3fv(planetProg.u.uC2,skyP.type.c2);gl.uniform3fv(planetProg.u.uSun,SUN);gl.uniform3fv(planetProg.u.uCam,camPos);
gl.uniform1f(planetProg.u.uType,2);gl.uniform1f(planetProg.u.uSeed,skyP.seed);gl.uniform1f(planetProg.u.uTime,perfT);gl.uniform1f(planetProg.u.uClaimed,0);gl.uniform1f(planetProg.u.uFogD,.0012);
gl.uniform1f(planetProg.u.uScan,-1);gl.uniform1f(planetProg.u.uGamble,-1);bindAttr(planetProg,"aPos",planetGeo.pos,3);bindAttr(planetProg,"aNorm",planetGeo.nor,3);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,planetGeo.idx);gl.drawElements(gl.TRIANGLES,planetGeo.n,gl.UNSIGNED_SHORT,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);
const rm=mMul(mTrans(pc[0],pc[1],pc[2]),mMul(mRotZ(.55),mScale(PR,PR,PR)));gl.useProgram(ringProg.p);gl.uniformMatrix4fv(ringProg.u.uMVP,false,mMul(vp,rm));
gl.uniform3fv(ringProg.u.uColor,[.9,.8,.62]);gl.uniform1f(ringProg.u.uSeed,skyP.seed);bindAttr(ringProg,"aPos",ringGeo.pos,3);bindAttr(ringProg,"aR",ringGeo.r,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringGeo.idx);gl.drawElements(gl.TRIANGLES,ringGeo.n,gl.UNSIGNED_SHORT,0);gl.disable(gl.BLEND);drawLit(rover.terrain,mIdent(),vp,0,0);
rover.cores.forEach((c,i)=>{if(c.got)return;const cy=hAt(c.x,c.z);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);
drawGlow([c.x,cy+1.1,c.z],1.6+M.sin(perfT*3+i)*.25,[.5,1,.75],.95,vp);
const rmm=mMul(mTrans(c.x,cy+.25,c.z),mMul(mRotX(M.PI/2),mScale(1.3,1.3,1.3)));gl.useProgram(ringProg.p);gl.uniformMatrix4fv(ringProg.u.uMVP,false,mMul(vp,rmm));
gl.uniform3fv(ringProg.u.uColor,[.5,1,.75]);gl.uniform1f(ringProg.u.uSeed,perfT*2+i);bindAttr(ringProg,"aPos",ringGeo.pos,3);bindAttr(ringProg,"aR",ringGeo.r,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringGeo.idx);gl.drawElements(gl.TRIANGLES,ringGeo.n,gl.UNSIGNED_SHORT,0);gl.depthMask(true);gl.disable(gl.BLEND)});
const ry=hAt(rover.x,rover.z);
const ahead=hAt(rover.x+M.sin(rover.heading)*1.2,rover.z+M.cos(rover.heading)*1.2);
const side=hAt(rover.x+M.cos(rover.heading)*1.2,rover.z-M.sin(rover.heading)*1.2);
const pitch=M.atan2(ry-ahead,1.2)*.7,roll=M.atan2(side-ry,1.2)*.7;
drawLit(roverGeo,mMul(mTrans(rover.x,ry+.05,rover.z),mMul(mRotY(rover.heading-M.PI/2),mMul(mRotZ(pitch),mMul(mRotX(roll),mScale(1.55,1.55,1.55))))),vp,.06,1.6);
const shipSky=[rover.x+rFwd[0]*17+rRight[0]*8,ry+9.5+M.sin(perfT*.8)*.4,rover.z+rFwd[2]*17+rRight[2]*8];
drawLit(shipGeo,mMul(mTrans(shipSky[0],shipSky[1],shipSky[2]),mMul(mRotY(perfT*.15),mScale(1.6,1.6,1.6))),vp,.1,2.2);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
drawGlow([shipSky[0],shipSky[1]-.3,shipSky[2]],1.6,[.45,.75,1.0],.8,vp);gl.useProgram(pointsProg.p);gl.uniform1f(pointsProg.u.uStar,0);gl.uniformMatrix4fv(pointsProg.u.uMVP,false,vp);
bindAttr(pointsProg,"aPos",pPosBuf,3);bindAttr(pointsProg,"aCol",pColBuf,4);bindAttr(pointsProg,"aSize",pSizeBuf,1);gl.drawArrays(gl.POINTS,0,PMAX);gl.depthMask(true);gl.disable(gl.BLEND);
placedLbl=[];rover.cores.forEach((c,i)=>{if(c.got){if(labelEls["core"+i])labelEls["core"+i].style.display="none";return}
placeLabel("core"+i,vp,[c.x,hAt(c.x,c.z)+2.2,c.z],"⬢ SAMPLE SITE "+(i+1)+"<small>DRIVE HERE</small>","target")});
placeLabel("orbitShip",vp,[shipSky[0],shipSky[1]+2.2,shipSky[2]],hullCfg().name+"<small>ORBITAL SUPPORT</small>");drawMinimapRover()}
function drawMinimapRover(){const W=400,H=300;mmx.clearRect(0,0,W,H);mmx.fillStyle="rgba(4,10,16,0.92)";mmx.fillRect(0,0,W,H);
const mx=x=>(x+33)/66*W,my=z=>(z+33)/66*H;mmx.strokeStyle="rgba(120,220,180,0.18)";mmx.beginPath();mmx.arc(mx(0),my(0),30/66*W,0,6.29);mmx.stroke();
rover.cores.forEach(c=>{mmx.fillStyle=c.got?"#3ce08b":"#ffd76e";mmx.beginPath();mmx.arc(mx(c.x),my(c.z),5,0,6.29);mmx.fill()});
mmx.fillStyle="#fff";mmx.save();mmx.translate(mx(rover.x),my(rover.z));mmx.rotate(rover.heading);
mmx.beginPath();mmx.moveTo(0,-7);mmx.lineTo(-4.5,5);mmx.lineTo(4.5,5);mmx.closePath();mmx.fill();mmx.restore();mmx.fillStyle="rgba(160,255,210,0.9)";mmx.font="10px sans-serif";
mmx.fillText("SURFACE OPS",8,14)}
// ---------- Screenshot presets (deterministic, cinematic) ----------
function setupShot(){if(!SHOT)return;onboardStep=99;renderOnboard();
const setShip=(x,y,ang)=>{ship.x=x;ship.y=y;ship.vx=M.cos(ang)*120;ship.vy=M.sin(ang)*120;ship.angle=ang;shipVisAngle=ang};
const scanN=(sd,n)=>{sd.planets.forEach((p,i)=>{if(i<n){p.scanned=true;p.discovered=true;p.specimen.got=true}})};
const shotContracts=(done)=>{contracts=[
{kind:"quota",text:"Sell 40t of cargo at "+station.name,prog:26,goal:40,reward:200},{kind:"typescan",typeKey:"ocean",text:"Survey 2 <b>OCEAN WORLD</b> worlds",prog:1,goal:2,reward:230},
{kind:"haul",planet:planets[4],text:"Haul cargo from <b>"+planets[4].name+"</b> to "+station.name,prog:1,goal:1,reward:260,done:true}];contractsDone=done};if(SHOT==="1"){
scanN(sectorsData[0],10);artifactsFound=1;sectorsData[0].planets[1].artifactGot=true;loadSector(1,"start");hullsOwned.add("interceptor");hullId="interceptor";applyHull();
const gas=planets.find(p=>p.type.key==="gas")||planets[2];gas.ring=true;gas.alt=1.0;gas.r=M.max(gas.r,52);gas.scanned=false;gas.specimen.got=false;
const ang=M.atan2(SUN[2],SUN[0]);setShip(gas.x+M.cos(ang)*195,gas.y+M.sin(ang)*195,ang+M.PI);ship.fuel=72;ship.hull=64;ship.cargo=24;ship.cargoByType={gas:14,crystal:10};ship.credits=1240;
scanN(sectorsData[1],5);planets[1].specimen.rareGot=true;sectorsData[0].planets[2].specimen.rareGot=true;gas.scanned=false;gas.specimen.got=false;
debrisFields.forEach((f,fi)=>{f.x=station.x-1500+fi*300;f.y=station.y+1400});day=7;dayT=70;chain.count=2;chain.best=2;
captains[0].x=ship.x+(gas.x-ship.x)*.45+M.sin(ang+M.PI)*95;captains[0].y=ship.y+(gas.y-ship.y)*.45-M.cos(ang+M.PI)*95;
captains[0].angle=ang+2.9;captains[0].visAngle=captains[0].angle;captains[0].target=gas;captains[0].claimT=4;
captains[1].x=station.x-700;captains[1].y=station.y-600;captains[1].angle=2.4;captains[1].visAngle=2.4;
captains[2].x=station.x+800;captains[2].y=station.y+650;captains[2].angle=-.8;captains[2].visAngle=-.8;creditsEarned=2800;cargoSoldTotal=140;deepBestBank=320;shotContracts(4);checkMedals();
drones.push({kind:"magpie",x:gas.x+95,y:gas.y-120,angle:ang+2.2,target:gas,state:"hunt",dead:false});waypoint={x:gas.x,y:gas.y,planet:gas};camYaw=.38;camPitch=.13;camDist=6.4;boosting=true;
perfT=14.0;
const sp=shipPos3();const hd=ang+M.PI;for(let i=0;i<52;i++){const t=i/52;
spawnP(sp[0]-M.cos(hd)*t*8,sp[1]-.05+(M.random()-.5)*.2,sp[2]-M.sin(hd)*t*8,-M.cos(hd)*2,0,-M.sin(hd)*2,.5-t*.2,.45,.75,1.0,3.4-t*1.5,.5)}
log("<b>"+planets[0].name+"</b> charted — "+planets[0].type.label.toLowerCase()+", specimen <b>"+planets[0].specimen.name+"</b> catalogued");
log("<b>🌅 DAY 7</b> — Captain Haddad floods the Helium-3 market (×0.71)","rival");log("<b>⚔ Captain Brandt</b> sighted — racing for <b>"+gas.name+"</b>","rival");taunt(captains[0],true)
}else if(SHOT==="2"){
scanN(sectorsData[0],12);scanN(sectorsData[1],9);artifactsFound=2;sectorsData[0].planets[1].artifactGot=true;sectorsData[1].planets[5].artifactGot=true;loadSector(2,"start");
hullsOwned.add("interceptor");hullId="interceptor";applyHull();
const bp=bossPlanet;bp.r=M.max(bp.r,48);bp.scanned=true;bp.discovered=true;bp.specimen.got=true;
scanN(sectorsData[2],5);sectorsData[0].planets[3].specimen.rareGot=true;sectorsData[1].planets[2].specimen.rareGot=true;
boss.active=true;boss.nodes=[false,true,true];boss.phase=1;boss.pulseR=6.5;boss.pulseHit=true;bossProg=1;
const ang=.7;setShip(bp.x-M.cos(ang)*(bp.r+85),bp.y-M.sin(ang)*(bp.r+85),ang);captains.forEach((c,ci)=>{c.x=bp.x+(ci-1)*1300;c.y=bp.y-1100+ci*500;c.angle=1+ci;c.visAngle=c.angle;c.target=null});
ship.fuel=54;ship.hull=58;ship.cargo=31;ship.cargoByType={crystal:12,lava:19};ship.credits=2180;upgrades.scanner=2;day=10;dayT=90;chain.count=3;chain.best=3;
creditsEarned=4600;cargoSoldTotal=230;deepBestBank=520;roverCoresTotal=5;shotContracts(6);checkMedals();waypoint={x:bp.x,y:bp.y,planet:bp};gamble={planet:bp,pot:486,heat:63,t:6.4,tick:0};
nearPlanet=bp;showCard(bp);$("gambleCounter").innerHTML="+486 cr <small>×4.5 · CHAIN ×2.5 · RELEASE E TO BANK</small>";$("gambleFill").style.width="63%";updateBoss(.016);
camYaw=-.55;camPitch=.42;camDist=11.5;perfT=22.0;
const w=planetPos(bp);for(let i=0;i<44;i++){const a=i/44*6.28;spawnP(w[0]+M.cos(a)*bp.r*S*2.0,w[1]+(M.random()-.5)*2.4,w[2]+M.sin(a)*bp.r*S*2.0,0,.35,0,.85,1,.3,.2,3.6,.3)}
log("<b>☀ WARDEN SHIELD NODE 1 DESTROYED</b> — 2 node(s) remain","warn");log("<b>🎲 DEEP SCAN</b> on "+bp.name+" — pot climbing, hull draining","warn");
log("<b>✦ ARTIFACT SEALED</b> — the Eclipse Warden guards "+bp.name,"warn")}else if(SHOT==="3"){
loadSector(0,"start");setShip(station.x+90,station.y+70,-.5);hullsOwned.add("prospector");hullsOwned.add("interceptor");hullId="interceptor";applyHull();
ship.fuel=100;ship.hull=66;ship.cargo=38;ship.cargoByType={crystal:9,ice:7,gas:8,ocean:6,lava:5,rocky:3};ship.credits=2480;
upgrades.engine=2;upgrades.scanner=2;upgrades.cargo=2;applyHull();ship.hull=66;crewHired.add("eng");crewHired.add("gamb");crewHired.add("cart");
modules.add("coolant");modules.add("atlaslens");craftsDone=2;market.gas=1.42;marketPrev.gas=1.1;market.lava=.68;marketPrev.lava=.95;market.crystal=1.25;marketPrev.crystal=1.05;
scanN(sectorsData[0],14);planets[1].specimen.rareGot=true;planets[4].specimen.rareGot=true;artifactsFound=2;sectorsData[0].planets[1].artifactGot=true;sectorsData[1].planets[5].artifactGot=true;
scanN(sectorsData[1],10);scanN(sectorsData[2],3);sectorsData[1].planets[3].specimen.rareGot=true;sectorsData[1].planets[6].specimen.rareGot=true;anomaliesFound=3;anomalies[0].found=true;
planets[8].claimed=true;planets[8].claimedBy="Ilya Brandt";captains[0].claims=1;
captains[0].x=planets[8].x+150;captains[0].y=planets[8].y-120;captains[0].angle=2.2;captains[0].visAngle=2.2;captains[0].target=planets[9];
day=8;dayT=40;creditsEarned=5200;cargoSoldTotal=260;deepBestBank=520;chain.best=4;roverCoresTotal=6;craftsDone=4;modules.add("forge");modules.add("sail");weatherCounts.storm=2;checkMedals();
nearStation=true;showStationPanel();
shotContracts(7);contracts[0]={kind:"bid",planet:planets[15],text:"⚔ BIDDING: chart <b>"+planets[15].name+"</b> before a captain claims it",prog:0,goal:1,reward:340};
waypoint={x:planets[15].x,y:planets[15].y,planet:planets[15]};checkMedals();camYaw=.68;camPitch=.4;camDist=17;camLookOffset=[-7.5,0];perfT=9.0;
captains[1].x=station.x-1200;captains[1].y=station.y-1000;captains[1].visAngle=1;captains[2].x=station.x+1300;captains[2].y=station.y+1100;captains[2].visAngle=-1;
log("<b>🔧 MODULE CRAFTED — Coolant Lens</b>: scanner heat −30%","artifact");log("<b>🧑‍🚀 Vex Marlowe</b> (Gambler) joins the crew: Deep Scan +25%","artifact");
log("<b>⚔ CAPTAIN CLAIM</b> — Ilya Brandt claimed <b>"+planets[8].name+"</b>","rival");log("<b>🌅 DAY 8</b> — Helium-3 surges ×1.42 ▲ · Rare Crystals steady")}else if(SHOT==="4"){
scanN(sectorsData[0],11);scanN(sectorsData[1],7);sectorsData[0].planets[5].specimen.rareGot=true;artifactsFound=1;sectorsData[0].planets[1].artifactGot=true;loadSector(1,"start");
const lp=planets.find(p=>p.landable);lp.scanned=true;lp.discovered=true;lp.specimen.got=true;hullsOwned.add("interceptor");hullId="interceptor";applyHull();
ship.fuel=68;ship.hull=84;ship.cargo=22;ship.cargoByType={crystal:12,ice:10};ship.credits=1730;
day=8;dayT=100;roverCoresTotal=2;creditsEarned=3100;cargoSoldTotal=170;deepBestBank=410;shotContracts(5);checkMedals();enterRover(lp);rover.cores[0].got=true;rover.cores[1].got=true;
$("roverText").innerHTML="Surface ops on <b>"+lp.name+"</b> — drive <b>W A S D</b> to the glowing sample sites. Cores: <b>2/3</b> · Press <b>L</b> to lift off.";
const c=rover.cores[2];rover.x=c.x-M.sin(2.6)*7;rover.z=c.z-M.cos(2.6)*7;rover.heading=2.6;rover.speed=3;perfT=17.0;updateRoverCamera(1);
log("<b>🛻 SAMPLE CORE</b> secured on "+lp.name+" (2/3) +120 cr","artifact");log("<b>🛻 ROVER DEPLOYED</b> on "+lp.name+" — crystal flats, third site ahead","artifact");
log("<b>"+lp.name+"</b> charted — specimen <b>"+lp.specimen.name+"</b> catalogued")}
updateHUD();$("toast").style.display="none"}
loadSector(0,"start");setupShot();renderOnboard();if(modeSelect){const mo=$("modeOverlay");mo.style.display="flex";
mo.querySelectorAll("[data-best]").forEach(el=>{try{const b=localStorage.getItem("starfall_best_"+el.dataset.best);el.textContent=b?"Best score: "+b:""}catch(e){}});
mo.querySelectorAll(".modeBtn").forEach(b=>b.addEventListener("click",()=>{
location.search="?mode="+b.dataset.mode+(b.dataset.mode==="daily"?"":"&seed="+SEED)}))}
if(!SHOT)log("<b>Mission start</b> — chart 24+ worlds, recover 3 Ancient Artifacts, and out-chart the rival fleet. Waystation Meridian is your refuel point.");updateHUD();
// ---------- Main loop ----------
let lastT=performance.now(),shotFrames=0;
function frame(now){if(SHOT){if(shotFrames++<2)requestAnimationFrame(frame);if(!rover.active)updateCamera(1);updateParticles(.016);render();return}
requestAnimationFrame(frame);
let dt=(now-lastT)/1000;lastT=now;dt=M.min(dt,.05);if(SHOT){updateCamera(1);updateParticles(.016);render();return}
update(dt);updateCamera(dt);render()}
requestAnimationFrame(frame);
