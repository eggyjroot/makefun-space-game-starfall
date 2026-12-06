/* STARFALL SURVEY 3D · 08-render.js — Render: scene rendering, projected labels, minimap. */
// ---------- Render ----------
function bindAttr(prog,name,buf,size){const loc=prog.a[name];if(loc===undefined||loc<0)return;
gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0)}
function drawLit(geo,model,vp,emis,panel){gl.useProgram(litProg.p);gl.uniformMatrix4fv(litProg.u.uMVP,false,mMul(vp,model));gl.uniformMatrix4fv(litProg.u.uModel,false,model);
gl.uniform3fv(litProg.u.uSun,SUN);gl.uniform3fv(litProg.u.uCam,camPos);gl.uniform1f(litProg.u.uEmis,emis||0);
gl.uniform1f(litProg.u.uPanel,panel||0);gl.uniform1f(litProg.u.uFogD,.0032);gl.uniform1f(litProg.u.uTime,perfT);
bindAttr(litProg,"aPos",geo.pos,3);bindAttr(litProg,"aNorm",geo.nor,3);bindAttr(litProg,"aCol",geo.col,3);if(geo.mat)bindAttr(litProg,"aMat",geo.mat,2);
if(geo.idx){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,geo.idx);gl.drawElements(gl.TRIANGLES,geo.n,gl.UNSIGNED_SHORT,0)}
else gl.drawArrays(gl.TRIANGLES,0,geo.n)}
function drawRibbons(model,vp,len,alpha,col){gl.useProgram(ribbonProg.p);gl.uniformMatrix4fv(ribbonProg.u.uMVP,false,mMul(vp,model));
gl.uniform1f(ribbonProg.u.uTime,perfT);gl.uniform1f(ribbonProg.u.uLen,len);gl.uniform1f(ribbonProg.u.uAlpha,alpha);gl.uniform3fv(ribbonProg.u.uColor,col);
bindAttr(ribbonProg,"aPos",ribbonGeo.pos,3);bindAttr(ribbonProg,"aT",ribbonGeo.t,1);bindAttr(ribbonProg,"aSide",ribbonGeo.side,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ribbonGeo.idx);gl.drawElements(gl.TRIANGLES,ribbonGeo.n,gl.UNSIGNED_SHORT,0)}
function drawGlow(center,size,col,alpha,vp){gl.useProgram(glowProg.p);gl.uniformMatrix4fv(glowProg.u.uVP,false,vp);gl.uniform3fv(glowProg.u.uCenter,center);
gl.uniform3fv(glowProg.u.uRight,camBasis.right);gl.uniform3fv(glowProg.u.uUp,camBasis.up);
gl.uniform1f(glowProg.u.uSize,size);gl.uniform3fv(glowProg.u.uColor,col);gl.uniform1f(glowProg.u.uAlpha,alpha);bindAttr(glowProg,"aCorner",quadBuf,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
let shootStar=null;
function render(){if(rover.active){renderRover();return}const asp=cv.width/cv.height;
const proj=mPersp(camFov,asp,.1,900);
const view=mLook(camPos,camLook,[0,1,0]);const vp=mMul(proj,view);gl.clearColor(.004,.008,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(skyProg.p);
gl.uniform3fv(skyProg.u.uRight,camBasis.right);gl.uniform3fv(skyProg.u.uUp,camBasis.up);gl.uniform3fv(skyProg.u.uFwd,camBasis.fwd);
gl.uniform1f(skyProg.u.uTan,M.tan(camFov/2));gl.uniform1f(skyProg.u.uAsp,asp);gl.uniform1f(skyProg.u.uTime,perfT);gl.uniform1f(skyProg.u.uPalette,sectorIdx);
bindAttr(skyProg,"aPos",skyBuf,2);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.useProgram(pointsProg.p);gl.uniform1f(pointsProg.u.uStar,1);
const starModel=mTrans(camPos[0],camPos[1],camPos[2]);gl.uniformMatrix4fv(pointsProg.u.uMVP,false,mMul(vp,starModel));
bindAttr(pointsProg,"aPos",starPosBuf,3);bindAttr(pointsProg,"aCol",starColBuf,4);bindAttr(pointsProg,"aSize",starSizeBuf,1);gl.drawArrays(gl.POINTS,0,starCount);
gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
const typeIdx=k=>PLANET_TYPES.findIndex(t=>t.key===k);for(const p of planets){const c=planetPos(p);const R=p.r*S*1.7;
const model=mMul(mTrans(c[0],c[1],c[2]),mMul(mRotZ(p.tilt),mMul(mRotY(perfT*p.rotSpeed+p.seed),mScale(R,R,R))));gl.useProgram(planetProg.p);
gl.uniformMatrix4fv(planetProg.u.uMVP,false,mMul(vp,model));gl.uniformMatrix4fv(planetProg.u.uModel,false,model);gl.uniform3fv(planetProg.u.uC1,p.type.c1);gl.uniform3fv(planetProg.u.uC2,p.type.c2);
gl.uniform3fv(planetProg.u.uSun,SUN);gl.uniform3fv(planetProg.u.uCam,camPos);gl.uniform1f(planetProg.u.uType,typeIdx(p.type.key));gl.uniform1f(planetProg.u.uSeed,p.seed);
gl.uniform1f(planetProg.u.uTime,perfT);gl.uniform1f(planetProg.u.uClaimed,p.claimed?1:0);gl.uniform1f(planetProg.u.uFogD,.0032);
gl.uniform1f(planetProg.u.uScan,(scan&&scan.target===p)?scan.locks/scan.needed:-1);gl.uniform1f(planetProg.u.uGamble,(gamble&&gamble.planet===p)?(perfT*.35)%1.1:-1);
bindAttr(planetProg,"aPos",planetGeo.pos,3);bindAttr(planetProg,"aNorm",planetGeo.nor,3);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,planetGeo.idx);gl.drawElements(gl.TRIANGLES,planetGeo.n,gl.UNSIGNED_SHORT,0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
gl.useProgram(atmoProg.p);gl.uniformMatrix4fv(atmoProg.u.uMVP,false,mMul(vp,model));gl.uniformMatrix4fv(atmoProg.u.uModel,false,model);
gl.uniform3fv(atmoProg.u.uCam,camPos);gl.uniform3fv(atmoProg.u.uColor,[p.type.c1[0]*.8,p.type.c1[1]*.8,p.type.c1[2]*.8]);gl.uniform1f(atmoProg.u.uPow,2.6);
bindAttr(atmoProg,"aPos",atmoGeo.pos,3);bindAttr(atmoProg,"aNorm",atmoGeo.nor,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,atmoGeo.idx);gl.drawElements(gl.TRIANGLES,atmoGeo.n,gl.UNSIGNED_SHORT,0);
gl.uniform3fv(atmoProg.u.uColor,[p.type.c1[0]*.26,p.type.c1[1]*.26,p.type.c1[2]*.26]);gl.uniform1f(atmoProg.u.uPow,5.5);
bindAttr(atmoProg,"aPos",atmoGeo2.pos,3);bindAttr(atmoProg,"aNorm",atmoGeo2.nor,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,atmoGeo2.idx);gl.drawElements(gl.TRIANGLES,atmoGeo2.n,gl.UNSIGNED_SHORT,0);
gl.depthMask(true);gl.disable(gl.BLEND);if(p.ring){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);
const rm=mMul(mTrans(c[0],c[1],c[2]),mMul(mRotZ(p.tilt+.35),mScale(R,R,R)));gl.useProgram(ringProg.p);gl.uniformMatrix4fv(ringProg.u.uMVP,false,mMul(vp,rm));
gl.uniform3fv(ringProg.u.uColor,[.9,.8,.62]);gl.uniform1f(ringProg.u.uSeed,p.seed);bindAttr(ringProg,"aPos",ringGeo.pos,3);bindAttr(ringProg,"aR",ringGeo.r,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringGeo.idx);gl.drawElements(gl.TRIANGLES,ringGeo.n,gl.UNSIGNED_SHORT,0);gl.disable(gl.BLEND)}
if(scan&&scan.target===p){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.disable(gl.CULL_FACE);
const pulse=.62+((perfT*.5)%.22);
const rm=mMul(mTrans(c[0],c[1],c[2]),mMul(mRotX(.55),mScale(R*pulse,R*pulse,R*pulse)));gl.useProgram(ringProg.p);gl.uniformMatrix4fv(ringProg.u.uMVP,false,mMul(vp,rm));
gl.uniform3fv(ringProg.u.uColor,[.2,.9,1.0]);gl.uniform1f(ringProg.u.uSeed,perfT*3);bindAttr(ringProg,"aPos",ringGeo.pos,3);bindAttr(ringProg,"aR",ringGeo.r,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringGeo.idx);gl.drawElements(gl.TRIANGLES,ringGeo.n,gl.UNSIGNED_SHORT,0);gl.disable(gl.BLEND)}
if(gamble&&gamble.planet===p){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.disable(gl.CULL_FACE);
const pulse=.64+((perfT*.8)%.3);
const rm=mMul(mTrans(c[0],c[1],c[2]),mMul(mRotX(.55),mScale(R*pulse,R*pulse,R*pulse)));gl.useProgram(ringProg.p);gl.uniformMatrix4fv(ringProg.u.uMVP,false,mMul(vp,rm));
gl.uniform3fv(ringProg.u.uColor,[1.0,.2,.12]);gl.uniform1f(ringProg.u.uSeed,perfT*5);bindAttr(ringProg,"aPos",ringGeo.pos,3);bindAttr(ringProg,"aR",ringGeo.r,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringGeo.idx);gl.drawElements(gl.TRIANGLES,ringGeo.n,gl.UNSIGNED_SHORT,0);gl.disable(gl.BLEND)}}
debrisFields.forEach((f,i)=>{const w=W3(f.x,f.y);drawLit(rockGeos[i],mMul(mTrans(w[0],.3,w[2]),mRotY(f.rot+perfT*.02)),vp,0)});
const st=W3(station.x,station.y);drawLit(stationCoreGeo,mTrans(st[0],station.alt,st[2]),vp,.08,5.0);drawLit(stationRingGeo,mMul(mTrans(st[0],station.alt,st[2]),mRotY(perfT*.25)),vp,.05,0);
anomalies.forEach((a,i)=>{if(a.found)return;const w=W3(a.x,a.y);drawLit(anomalyGeos[i],mMul(mTrans(w[0],a.alt+M.sin(perfT*.8+i)*.15,w[2]),mRotY(perfT*.4+i)),vp,.15);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);drawGlow([w[0],a.alt,w[2]],2.2+M.sin(perfT*2.4+i*1.7)*.4,a.col,.55,vp);gl.depthMask(true);gl.disable(gl.BLEND)});
for(const g of[gateNext,gatePrev]){if(!g)continue;const gw=W3(g.x,g.y);
const unlocked=gateUnlocked(g);drawLit(stationRingGeo,mMul(mTrans(gw[0],1.2,gw[2]),mMul(mRotZ(M.PI/2),mScale(2.3,2.3,2.3))),vp,.1,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);drawGlow([gw[0],1.2,gw[2]],3.4+M.sin(perfT*2.2)*.3,unlocked?[1,.85,.35]:[1,.3,.25],.75,vp);
gl.depthMask(true);gl.disable(gl.BLEND)}
captains.forEach((cap,ci)=>{const rw=W3(cap.x,cap.y);const rAng=cap.visAngle===null?cap.angle:cap.visAngle;
drawLit(captainGeos[ci],mMul(mTrans(rw[0],.55+M.sin(perfT*1.1+ci*2)*.05,rw[2]),mMul(mRotY(-rAng),mRotX(M.sin(perfT*1.7+ci)*.04))),vp,.12,2.2);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);drawGlow([rw[0]-M.cos(rAng)*.95,.5,rw[2]-M.sin(rAng)*.95],.85,cap.accent,.85,vp);
gl.depthMask(true);gl.disable(gl.BLEND)});for(const d of drones){const w=W3(d.x,d.y);
drawLit(d.kind==="magpie"?droneGeoMagpie:droneGeoWraith,mMul(mTrans(w[0],.65+M.sin(perfT*3+d.x)*.08,w[2]),mMul(mRotY(-d.angle),mRotY(perfT*2.4))),vp,.25,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);drawGlow([w[0],.65,w[2]],.7,d.kind==="magpie"?[1,.7,.25]:[.6,.35,1],.8,vp);gl.depthMask(true);gl.disable(gl.BLEND)}
if(sectorIdx===2&&!boss.defeated){const bp=bossPos3();
const bobY=M.sin(perfT*.7)*.25;drawLit(bossCoreGeo,mMul(mTrans(bp[0],bp[1]+bobY,bp[2]),mMul(mRotY(perfT*.22),mScale(1.5,1.5,1.5))),vp,boss.phase===2?.35:.12,0);
drawLit(bossRingGeo,mMul(mTrans(bp[0],bp[1]+bobY,bp[2]),mMul(mRotZ(.5),mMul(mRotY(perfT*.35),mScale(1.5,1.5,1.5)))),vp,.15,0);
boss.nodes.forEach((alive,i)=>{if(!alive)return;const a=perfT*.55+i*M.PI*2/3;
const np=[bp[0]+M.cos(a)*4.4,bp[1]+bobY+M.sin(perfT*1.3+i)*.4,bp[2]+M.sin(a)*4.4];drawLit(bossNodeGeo,mTrans(np[0],np[1],np[2]),vp,.4,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);drawGlow(np,1.5,[1,.4,.12],.9,vp);gl.depthMask(true);gl.disable(gl.BLEND)});
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);drawGlow([bp[0],bp[1]+bobY,bp[2]],4.6,[1,.5,.2],boss.phase===2?.75:.45,vp);if(boss.pulseR>=0){gl.disable(gl.CULL_FACE);
const rm=mMul(mTrans(bp[0],bp[1]+bobY,bp[2]),mScale(boss.pulseR,boss.pulseR,boss.pulseR));gl.useProgram(ringProg.p);gl.uniformMatrix4fv(ringProg.u.uMVP,false,mMul(vp,rm));
gl.uniform3fv(ringProg.u.uColor,[.9,.38,.18]);gl.uniform1f(ringProg.u.uSeed,perfT*4);bindAttr(ringProg,"aPos",ringGeo.pos,3);bindAttr(ringProg,"aR",ringGeo.r,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringGeo.idx);gl.drawElements(gl.TRIANGLES,ringGeo.n,gl.UNSIGNED_SHORT,0)}
else if(boss.active&&boss.pulseT<1.2){drawGlow([bp[0],bp[1]+bobY,bp[2]],2.2+M.sin(perfT*16)*.3,[1,.3,.15],.9,vp)}
gl.depthMask(true);gl.disable(gl.BLEND)}
if(waypoint){const w=W3(waypoint.x,waypoint.y);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.disable(gl.CULL_FACE);gl.depthMask(false);
const rm=mMul(mTrans(w[0],.4,w[2]),mMul(mRotX(M.PI/2),mScale(1.6+M.sin(perfT*4)*.2,1.6,1.6)));gl.useProgram(ringProg.p);gl.uniformMatrix4fv(ringProg.u.uMVP,false,mMul(vp,rm));
gl.uniform3fv(ringProg.u.uColor,[1.0,.85,.3]);gl.uniform1f(ringProg.u.uSeed,perfT*2);bindAttr(ringProg,"aPos",ringGeo.pos,3);bindAttr(ringProg,"aR",ringGeo.r,1);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringGeo.idx);gl.drawElements(gl.TRIANGLES,ringGeo.n,gl.UNSIGNED_SHORT,0);drawGlow([w[0],1.6,w[2]],1.4,[1,.85,.3],.7,vp);
gl.depthMask(true);gl.disable(gl.BLEND)}
const sp=shipPos3();const vAng=shipVisAngle===null?ship.angle:shipVisAngle;
const shipModel=mMul(mTrans(sp[0],sp[1],sp[2]),mMul(mRotY(-vAng),mMul(mRotX(bankSm),mRotZ(pitchSm))));drawLit(shipGeo,shipModel,vp,.1,2.2);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);drawRibbons(shipModel,vp,.5+engSm*.55,.42*engSm+.1,[.45,.75,1.0]);
const fwd3=[M.cos(vAng),0,M.sin(vAng)],lat3=[-M.sin(vAng),0,M.cos(vAng)];
[.28,-.28].forEach(lz=>{drawGlow([sp[0]-fwd3[0]*1.05+lat3[0]*lz,sp[1]-.02,sp[2]-fwd3[2]*1.05+lat3[2]*lz],.62*engSm,[.45,.75,1.0],.9,vp)});
drawGlow([sp[0]+fwd3[0]*.5,sp[1]+.2,sp[2]+fwd3[2]*.5],.38,[.4,.9,1.0],.5,vp);
const blink=(M.sin(perfT*3.2)>0)?.9:.15;drawGlow([st[0],station.alt+3.6,st[2]],.7,[1,.3,.25],blink,vp);drawGlow([st[0],station.alt+1.9,st[2]],1.1,[.5,.8,1.0],.5,vp);
gl.useProgram(pointsProg.p);gl.uniform1f(pointsProg.u.uStar,0);gl.uniformMatrix4fv(pointsProg.u.uMVP,false,vp);
bindAttr(pointsProg,"aPos",pPosBuf,3);bindAttr(pointsProg,"aCol",pColBuf,4);bindAttr(pointsProg,"aSize",pSizeBuf,1);gl.drawArrays(gl.POINTS,0,PMAX);
gl.useProgram(lineProg.p);gl.uniformMatrix4fv(lineProg.u.uMVP,false,vp);bindAttr(lineProg,"aPos",slPosBuf,3);bindAttr(lineProg,"aCol",slColBuf,4);gl.drawArrays(gl.LINES,0,SLN*2);
gl.depthMask(true);gl.disable(gl.BLEND);if(!shootStar&&M.random()<.004)shootStar={t:0,a:M.random()*6.28,e:.4+M.random()*.5};if(shootStar){shootStar.t+=.016;if(shootStar.t>.9)shootStar=null}
drawLabels(vp);drawMinimap()}
// ---------- Projected labels ----------
const labelEls={};
function getLabel(key){if(!labelEls[key]){const d=document.createElement("div");d.className="lbl3d";$("labels").appendChild(d);labelEls[key]=d}return labelEls[key]}
function project(vp,v){const x=vp[0]*v[0]+vp[4]*v[1]+vp[8]*v[2]+vp[12],y=vp[1]*v[0]+vp[5]*v[1]+vp[9]*v[2]+vp[13],z=vp[2]*v[0]+vp[6]*v[1]+vp[10]*v[2]+vp[14],w=vp[3]*v[0]+vp[7]*v[1]+vp[11]*v[2]+vp[15];
if(w<=.1)return null;return[(x/w*.5+.5)*innerWidth,(.5-y/w*.5)*innerHeight,z/w]}
let placedLbl=[];
function placeLabel(key,vp,pos3,html,cls){const el=getLabel(key);const s=project(vp,pos3);if(!s||s[0]<50||s[0]>innerWidth-50||s[1]<30||s[1]>innerHeight-30){el.style.display="none";return}
for(const q of placedLbl){if(M.abs(q[0]-s[0])<118&&M.abs(q[1]-s[1])<32){el.style.display="none";return}}
placedLbl.push(s);el.style.display="block";el.style.left=s[0]+"px";el.style.top=s[1]+"px";el.innerHTML=html;el.className="lbl3d "+(cls||"")}
function drawLabels(vp){placedLbl=[];const st=W3(station.x,station.y);
let stOccluded=false;const sSt=project(vp,[st[0],station.alt+4.4,st[2]]);if(sSt){const dSt=M.hypot(camPos[0]-st[0],camPos[1]-st[1],camPos[2]-st[2]);
for(const p of planets){const c=planetPos(p);const sP=project(vp,c);if(!sP)continue;
const dP=M.hypot(camPos[0]-c[0],camPos[1]-c[1],camPos[2]-c[2]);
const rPx=(p.r*S*1.7)/M.max(1,dP)*(innerHeight/2)/M.tan(camFov/2);if(dP<dSt&&M.hypot(sP[0]-sSt[0],sP[1]-sSt[1])<rPx){stOccluded=true;break}}}
if(!stOccluded&&dist2(ship.x,ship.y,station.x,station.y)<1150)placeLabel("station",vp,[st[0],station.alt+4.4,st[2]],station.name.toUpperCase()+"<small>REFUEL · HULLS · MARKET · CRAFTING</small>");
else if(labelEls["station"])labelEls["station"].style.display="none";
const sorted=[...planets].sort((a,b)=>dist2(ship.x,ship.y,a.x,a.y)-dist2(ship.x,ship.y,b.x,b.y)).slice(0,3);
planets.forEach(p=>{if(!sorted.includes(p)&&labelEls["p"+p.id])labelEls["p"+p.id].style.display="none"});
sorted.forEach(p=>{const c=planetPos(p);const d=M.round(dist2(ship.x,ship.y,p.x,p.y)*S*10)/10;placeLabel("p"+p.id,vp,[c[0],c[1]+p.r*S*1.7+.9,c[2]],
(p.artifact&&p.scanned?"✦ ":"")+p.name+"<small>"+p.type.label+(p.scanned?" · CHARTED":(p.claimed?" · ⚔ CLAIMED":" · "+d+" Mm"))+(p.landable?" · 🛻 LANDABLE":"")+"</small>",
(waypoint&&waypoint.planet===p)||nearPlanet===p?"target":(p.claimed?"rival":""))});captains.forEach((cap,ci)=>{const rw=W3(cap.x,cap.y);
if(dist2(ship.x,ship.y,cap.x,cap.y)<1350)placeLabel("cap"+ci,vp,[rw[0],2.1,rw[2]],"⚔ "+cap.name.toUpperCase()+"<small>"+(cap.target?"CLAIMING "+cap.target.name:cap.title.toUpperCase())+"</small>","rival");
else if(labelEls["cap"+ci])labelEls["cap"+ci].style.display="none"});for(const g of[gateNext,gatePrev]){if(!g)continue;const gw=W3(g.x,g.y);
if(dist2(ship.x,ship.y,g.x,g.y)<1600)placeLabel("gate"+g.to,vp,[gw[0],4.6,gw[2]],"◉ GATE → "+SECTORS[g.to].name+"<small>"+(gateUnlocked(g)?"PRESS F TO JUMP":"SEALED — ARTIFACT "+g.to+" REQUIRED")+"</small>",gateUnlocked(g)?"target":"rival");
else if(labelEls["gate"+g.to])labelEls["gate"+g.to].style.display="none"}
if(sectorIdx===2&&!boss.defeated){const bp=bossPos3();
placeLabel("boss",vp,[bp[0],bp[1]+3.4,bp[2]],"☀ ECLIPSE WARDEN<small>"+(boss.phase===1?"SHIELD NODES "+boss.nodes.filter(Boolean).length+"/3":"CORE "+M.round(boss.core)+"%")+"</small>","rival")}
else if(labelEls["boss"])labelEls["boss"].style.display="none";drones.forEach((d,i)=>{const w=W3(d.x,d.y);
if(dist2(ship.x,ship.y,d.x,d.y)<700)placeLabel("dr"+i,vp,[w[0],1.7,w[2]],(d.kind==="magpie"?"🐦 MAGPIE DRONE":"👁 VEIL WRAITH")+"<small>PULSE-LOCK (E)</small>","rival");
else if(labelEls["dr"+i])labelEls["dr"+i].style.display="none"});
anomalies.forEach((a,i)=>{if(a.found||dist2(ship.x,ship.y,a.x,a.y)>1150){if(labelEls["a"+a.id])labelEls["a"+a.id].style.display="none";return}
const w=W3(a.x,a.y);placeLabel("a"+a.id,vp,[w[0],a.alt+1.6,w[2]],a.icon+" "+a.short+"<small>ANOMALY</small>")});
const tgt=onboardTarget()||(waypoint?waypoint:null);
const arrow=$("objectiveArrow");if(tgt){const tp=tgt===station?[st[0],station.alt,st[2]]:(tgt.r!==undefined?planetPos(tgt):W3(tgt.x,tgt.y));
const s=project(vp,tp);if(s&&s[0]>30&&s[0]<innerWidth-30&&s[1]>30&&s[1]<innerHeight-30){arrow.style.display="none"}
else{const cx=innerWidth/2,cy=innerHeight/2;
const dx=(s?s[0]:cx)-cx,dy=(s?s[1]:cy)-cy;const ang=M.atan2(dy,dx);
const R=M.min(cx,cy)-70;arrow.style.display="block";arrow.style.left=(cx+M.cos(ang)*R-11)+"px";arrow.style.top=(cy+M.sin(ang)*R-9)+"px";arrow.style.transform="rotate("+(ang+M.PI/2)+"rad)"}}
else arrow.style.display="none"}
// ---------- Minimap ----------
function drawMinimap(){const W=400,H=300;mmx.clearRect(0,0,W,H);mmx.fillStyle="rgba(4,8,20,0.9)";mmx.fillRect(0,0,W,H);
const mx=x=>x/WORLD.w*W,my=y=>y/WORLD.h*H;mmx.strokeStyle="rgba(90,140,230,0.15)";mmx.lineWidth=1;for(let i=1;i<6;i++){mmx.beginPath();mmx.moveTo(W/6*i,0);mmx.lineTo(W/6*i,H);mmx.stroke();
mmx.beginPath();mmx.moveTo(0,H/5*i);mmx.lineTo(W,H/5*i);mmx.stroke()}
debrisFields.forEach(f=>{mmx.fillStyle="rgba(255,150,60,0.16)";mmx.beginPath();mmx.arc(mx(f.x),my(f.y),f.r/WORLD.w*W,0,6.29);mmx.fill();
mmx.fillStyle="#ffb84d";for(let i=0;i<8;i++){const a=i*2.4+perfT*.1;mmx.fillRect(mx(f.x)+M.cos(a)*f.r/WORLD.w*W*.6,my(f.y)+M.sin(a)*f.r/WORLD.h*H*.6,2,2)}});
planets.forEach(p=>{mmx.beginPath();mmx.arc(mx(p.x),my(p.y),M.max(3,p.r*.14),0,6.29);
mmx.fillStyle=p.scanned?typeDot(p):(p.claimed?"#ff5040":(p.revealed?"rgba(160,220,255,0.9)":"rgba(160,190,240,0.55)"));mmx.fill();
if(p.claimed){mmx.strokeStyle="#ff4040";mmx.lineWidth=1.6;mmx.beginPath();mmx.arc(mx(p.x),my(p.y),M.max(5,p.r*.2),0,6.29);mmx.stroke()}
if(p.landable){mmx.strokeStyle="#8fffc9";mmx.lineWidth=1.2;mmx.beginPath();mmx.arc(mx(p.x),my(p.y),M.max(6,p.r*.24),0,6.29);mmx.stroke()}
if(p.artifact&&p.scanned){mmx.fillStyle="#ffd23c";mmx.font="9px sans-serif";mmx.fillText("✦",mx(p.x)-3,my(p.y)-6)}});
anomalies.forEach(a=>{mmx.fillStyle=a.found?"#8fffc9":"#ffd76e";const x=mx(a.x),y=my(a.y);
mmx.beginPath();mmx.moveTo(x,y-4.5);mmx.lineTo(x+4.5,y);mmx.lineTo(x,y+4.5);mmx.lineTo(x-4.5,y);mmx.closePath();mmx.fill()});
mmx.fillStyle="#ffd23c";mmx.beginPath();mmx.arc(mx(station.x),my(station.y),5,0,6.29);mmx.fill();
mmx.strokeStyle="#ffd23c";mmx.beginPath();mmx.arc(mx(station.x),my(station.y),8.5,0,6.29);mmx.stroke();for(const g of[gateNext,gatePrev]){if(!g)continue;
mmx.fillStyle=gateUnlocked(g)?"#ffd23c":"#ff5040";mmx.fillRect(mx(g.x)-4,my(g.y)-4,8,8);mmx.strokeStyle=mmx.fillStyle;mmx.beginPath();mmx.arc(mx(g.x),my(g.y),9,0,6.29);mmx.stroke()}
if(sectorIdx===2&&!boss.defeated){mmx.fillStyle="#ff7a3c";mmx.font="13px sans-serif";mmx.fillText("☀",mx(bossPlanet.x)-6,my(bossPlanet.y)-10)}
drones.forEach(d=>{mmx.fillStyle=d.kind==="magpie"?"#ffb84d":"#b48cff";mmx.beginPath();mmx.arc(mx(d.x),my(d.y),3,0,6.29);mmx.fill()});
captains.forEach(cap=>{mmx.fillStyle="rgb("+M.floor(cap.accent[0]*255)+","+M.floor(cap.accent[1]*255)+","+M.floor(cap.accent[2]*255)+")";
mmx.save();mmx.translate(mx(cap.x),my(cap.y));mmx.rotate(cap.angle);mmx.beginPath();mmx.moveTo(6,0);mmx.lineTo(-4,-3.4);mmx.lineTo(-4,3.4);mmx.closePath();mmx.fill();mmx.restore()});
if(waypoint){mmx.strokeStyle="#ffd23c";mmx.lineWidth=1.4;const x=mx(waypoint.x),y=my(waypoint.y);mmx.beginPath();mmx.arc(x,y,5+M.sin(perfT*4)*1.4,0,6.29);mmx.stroke()}
mmx.fillStyle="#fff";mmx.save();mmx.translate(mx(ship.x),my(ship.y));mmx.rotate(ship.angle);
mmx.beginPath();mmx.moveTo(7,0);mmx.lineTo(-5,-4);mmx.lineTo(-5,4);mmx.closePath();mmx.fill();mmx.restore();
mmx.fillStyle="rgba(160,200,255,0.85)";mmx.font="10px sans-serif";mmx.fillText(SECTORS[sectorIdx].name+" · "+(sectorIdx+1)+"/3",8,14);mmx.fillStyle="#ff8a7a";mmx.fillText("⚔ captains",W-66,14)}
