/* STARFALL SURVEY 3D · 03-audio.js — Audio: synthesized WebAudio engine (no audio files). Provides: Audio3, setMute. */
// ---------- Audio: fully synthesized WebAudio (no files) ----------
const Audio3=(()=>{
let ctx=null,master=null,engineOsc=null,engineGain=null,muted=false;
function init(){if(ctx)return;try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
const padG=ctx.createGain();padG.gain.value=.035;padG.connect(master);[110,164.8,220].forEach((f,i)=>{const o=ctx.createOscillator();o.type="sine";o.frequency.value=f;
const g=ctx.createGain();g.gain.value=.5/(i+1);o.connect(g);g.connect(padG);o.start()});
const lfo=ctx.createOscillator();lfo.frequency.value=.07;const lg=ctx.createGain();lg.gain.value=.015;lfo.connect(lg);lg.connect(padG.gain);lfo.start();
engineOsc=ctx.createOscillator();engineOsc.type="sawtooth";engineOsc.frequency.value=55;
const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=320;engineGain=ctx.createGain();engineGain.gain.value=0;
engineOsc.connect(lp);lp.connect(engineGain);engineGain.connect(master);engineOsc.start()}catch(e){}}
function tone(f0,f1,dur,type,vol,when){if(!ctx||muted)return;const t=ctx.currentTime+(when||0);
const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(M.max(20,f1),t+dur);
g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
function noise(dur,vol,freq){if(!ctx||muted)return;const t=ctx.currentTime;
const len=M.floor(ctx.sampleRate*dur),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(M.random()*2-1)*(1-i/len);
const src=ctx.createBufferSource();src.buffer=buf;
const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=freq||800;
const g=ctx.createGain();g.gain.value=vol||.2;src.connect(f);f.connect(g);g.connect(master);src.start(t)}
return{
init,toggleMute(){muted=!muted;if(master)master.gain.value=muted?0:.5;return muted},isMuted(){return muted},
engine(level,boost){if(!ctx)return;engineGain.gain.setTargetAtTime(muted?0:level*.10,ctx.currentTime,.08);
engineOsc.frequency.setTargetAtTime(50+level*55+(boost?35:0),ctx.currentTime,.1)},blip(){tone(880,660,.09,"sine",.10)},lock(){tone(660,990,.14,"triangle",.16);tone(1320,1320,.1,"sine",.08,.05)},
miss(){tone(220,140,.16,"square",.08)},scanDone(){[523,659,784,1046].forEach((f,i)=>tone(f,f,.22,"triangle",.13,i*.07))},collect(){tone(740,1180,.16,"sine",.13);noise(.12,.05,2400)},
dock(){tone(90,55,.3,"sine",.3);noise(.18,.16,400);tone(440,660,.2,"triangle",.1,.12)},sell(){[880,1174,1568].forEach((f,i)=>tone(f,f,.16,"sine",.11,i*.06))},
alarm(){tone(740,740,.14,"square",.09);tone(554,554,.14,"square",.09,.17)},damage(){noise(.22,.22,500);tone(120,60,.22,"sawtooth",.12)},
artifact(){[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,f,.4,"triangle",.14,i*.09))},contract(){[659,880,1108].forEach((f,i)=>tone(f,f,.2,"triangle",.13,i*.07))},
rival(){tone(196,147,.3,"sawtooth",.09)},gambleTick(mult){tone(500+mult*60,500+mult*60,.06,"sine",.05)},bank(){[784,988,1174,1568].forEach((f,i)=>tone(f,f,.24,"triangle",.14,i*.06))},
win(){[523,659,784,1046,1318,1568].forEach((f,i)=>tone(f,f,.55,"triangle",.15,i*.11))},lose(){[392,330,262,196].forEach((f,i)=>tone(f,f*.94,.5,"sine",.14,i*.16))}
}})();addEventListener("pointerdown",()=>Audio3.init(),{once:false});addEventListener("keydown",()=>Audio3.init(),{once:false});
function setMute(m){const b=document.getElementById("muteBtn");b.textContent=m?"🔇 MUTED":"🔊 SOUND ON"}
document.getElementById("muteBtn").addEventListener("click",()=>setMute(Audio3.toggleMute()));
