let c;const N={};
const ctx=()=>{c=c||new (window.AudioContext||window.webkitAudioContext)();c.resume();return c};
const noise=brown=>{const x=ctx(),b=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=b.getChannelData(0);let l=0;
for(let i=0;i<d.length;i++){const w=Math.random()*2-1;d[i]=brown?(l=(l+.02*w)/1.02)*3.5:w}
const s=x.createBufferSource();s.buffer=b;s.loop=true;s.start();return s};
const CH=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[261.6,329.6,392,493.9],[196,246.9,293.7,392]];
export function setChannel(name,v){const x=ctx();
if(!N[name]){const g=x.createGain();g.gain.value=0;g.connect(x.destination);N[name]={g,v:0};const f=x.createBiquadFilter();
if(name==="rain"){f.type="highpass";f.frequency.value=1500;noise().connect(f).connect(g)}
if(name==="murmur"){f.type="bandpass";f.frequency.value=450;noise(1).connect(f).connect(g)}
if(name==="fire"){f.type="lowpass";f.frequency.value=900;noise(1).connect(f).connect(g);
setInterval(()=>g.gain.setTargetAtTime(N.fire.v*(.3+Math.random()*1.7),x.currentTime,.03),130)}
if(name==="lofi"){let i=0;setInterval(()=>{if(!N.lofi.v)return;CH[i++%4].forEach(fr=>{const o=x.createOscillator(),e=x.createGain();
o.type="triangle";o.frequency.value=fr;o.connect(e).connect(g);e.gain.setValueAtTime(0,x.currentTime);
e.gain.linearRampToValueAtTime(.12,x.currentTime+.4);e.gain.linearRampToValueAtTime(0,x.currentTime+2.3);o.start();o.stop(x.currentTime+2.4)})},2400)}}
N[name].v=v;if(name!=="fire")N[name].g.gain.setTargetAtTime(v,x.currentTime,.1)}
export const ping=(f=880)=>{try{const x=ctx(),o=x.createOscillator(),g=x.createGain();o.frequency.value=f;o.connect(g).connect(x.destination);
g.gain.setValueAtTime(.08,x.currentTime);g.gain.exponentialRampToValueAtTime(.001,x.currentTime+.3);o.start();o.stop(x.currentTime+.3)}catch{}};
const TR=[{n:"Midnight Rain",ch:CH,ms:2400},
{n:"Warm Latte",ch:[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]],ms:2000},
{n:"Neon Drift",ch:[[146.8,174.6,220],[130.8,164.8,196],[110,138.6,164.8],[123.5,146.8,185]],ms:2800}];
export const TRACKS=TR.map(t=>t.n);
let tk;
export function stopTrack(){if(tk){clearInterval(tk.h);tk.g.disconnect();tk=null}}
export function startTrack(i){stopTrack();const x=ctx(),t=TR[i%TR.length],g=x.createGain();g.gain.value=.6;g.connect(x.destination);let k=0;
const play=()=>{const ch=t.ch[k++%t.ch.length];ch.forEach(fr=>{const o=x.createOscillator(),e=x.createGain();o.type="triangle";o.frequency.value=fr;o.connect(e).connect(g);
e.gain.setValueAtTime(0,x.currentTime);e.gain.linearRampToValueAtTime(.14,x.currentTime+.4);e.gain.linearRampToValueAtTime(0,x.currentTime+t.ms/1000);o.start();o.stop(x.currentTime+t.ms/1000+.1)});
const b=x.createOscillator(),bg=x.createGain();b.type="sine";b.frequency.value=ch[0]/2;b.connect(bg).connect(g);bg.gain.setValueAtTime(.2,x.currentTime);bg.gain.exponentialRampToValueAtTime(.001,x.currentTime+t.ms/1000);b.start();b.stop(x.currentTime+t.ms/1000)};
play();tk={h:setInterval(play,t.ms),g}}
