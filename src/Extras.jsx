import {useEffect,useRef,useState} from "react";
import {motion,AnimatePresence} from "framer-motion";
import {setDoc} from "firebase/firestore";
import {startTrack,stopTrack,TRACKS} from "./sound";

const BTN="px-4 py-2 rounded-xl bg-amber-400/90 text-slate-900 font-semibold hover:bg-amber-300 transition";
const IN="w-full px-3 py-2 rounded-xl bg-black/30 outline-none text-sm";

/* ---------- Rock Paper Scissors ---------- */
const MV={rock:"✊",paper:"✋",scissors:"✌️"},BEATS={rock:"scissors",paper:"rock",scissors:"paper"};
export function RPS({r,rd,uid,online}){
 const g=r.rps||{phase:"idle",picks:{},sc:{}},[now,setNow]=useState(Date.now()),sent=useRef(0);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),200);return()=>clearInterval(t)},[]);
 const host=online[0]?.id===uid,nm=id=>online.find(m=>m.id===id)?.name||"Player";
 const ps=Object.entries(g.picks||{}).sort((a,b)=>a[1].at-b[1].at).slice(0,2);
 const left=Math.ceil(3-(now-(g.start||0))/1000);
 const outcome=()=>{if(ps.length<2)return{w:null,t:"Need two players to pick!"};const[[u1,p1],[u2,p2]]=ps;
  if(p1.c===p2.c)return{w:null,t:"Draw!"};const w=BEATS[p1.c]===p2.c?u1:u2;return{w,t:nm(w)+" wins!"}};
 useEffect(()=>{if(g.phase==="count"&&host&&now-g.start>3400&&sent.current!==g.start){sent.current=g.start;const o=outcome();
  setDoc(rd,{rps:{phase:"reveal",sc:{...(g.sc||{}),...(o.w?{[o.w]:(g.sc?.[o.w]||0)+1}:{})}}},{merge:true})}},[now,g.phase]);
 const start=()=>setDoc(rd,{rps:{phase:"count",start:Date.now(),picks:{},sc:g.sc||{}}},{mergeFields:["rps"]});
 const pick=c=>{if(g.phase!=="count"||left<1||g.picks?.[uid])return;setDoc(rd,{rps:{picks:{[uid]:{c,at:Date.now()}}}},{merge:true})};
 return <div className="space-y-3"><h3 className="font-semibold">Rock · Paper · Scissors</h3>
 <div className="grid h-28 place-items-center rounded-xl bg-black/30 text-center">
  {g.phase==="idle"&&<span className="text-slate-300">First two to pick play head-to-head</span>}
  {g.phase==="count"&&<AnimatePresence mode="wait"><motion.div key={left} initial={{scale:2,opacity:0}} animate={{scale:1,opacity:1}} exit={{opacity:0}} className="px text-4xl text-amber-300">{left>0?left:"Shoot!"}</motion.div></AnimatePresence>}
  {g.phase==="reveal"&&<div><div className="flex justify-center gap-6 text-5xl">{ps.map(([u,p])=><motion.div key={u} initial={{rotate:-180,scale:0}} animate={{rotate:0,scale:1}}>{MV[p.c]}<div className="text-xs">{nm(u)}</div></motion.div>)}</div><div className="mt-1 text-amber-200">{outcome().t}</div></div>}</div>
 {g.phase==="count"&&<div className="flex justify-center gap-2">{Object.keys(MV).map(c=><motion.button whileTap={{scale:.85}} key={c} onClick={()=>pick(c)} className={"rounded-xl bg-black/30 px-4 py-3 text-3xl "+(g.picks?.[uid]?.c===c?"ring-2 ring-amber-300":"")}>{MV[c]}</motion.button>)}</div>}
 <button className={BTN} onClick={start}>{g.phase==="count"?"Restart":"Start round"}</button>
 <div className="text-sm text-slate-300">Wins: {Object.entries(g.sc||{}).map(([u,n])=>nm(u)+" "+n).join(" · ")||"—"}</div></div>}

/* ---------- Trivia / Truth or Dare ---------- */
const TRIVIA=[["Which country drinks the most coffee per person?","Finland"],["What is matcha made from?","Powdered green tea leaves"],["How many hearts does an octopus have?","Three"],["What is the capital of Australia?","Canberra"],["Which planet has the most known moons?","Saturn"],["What is the hardest natural substance?","Diamond"],["Which sea creature has no brain?","Jellyfish"],["Which empire's coffeehouses were nicknamed 'schools of the wise'?","The Ottoman Empire"]];
const TRUTH=["What's your most embarrassing café moment?","What song do you secretly love?","What's the last lie you told?","Who here would you trust with your phone unlocked?","What's your weirdest habit?","What's a dream you've never told anyone?","What's the worst gift you ever received?","What's your most irrational fear?"];
const DARE=["Speak in a pirate accent for 3 minutes.","Send a heart emoji to the 5th contact in your phone.","Do your best impression of someone in the room.","Type your next 3 messages using only emojis.","Sing the chorus of a song of the group's choice.","Do 10 jumping jacks on camera.","Say the alphabet backwards.","Compliment everyone here in one sentence each."];
export function Deck({r,rd}){
 const d=r.deck||{mode:"trivia",i:0,flip:false,ans:false},L={trivia:TRIVIA,truth:TRUTH,dare:DARE};
 const set=o=>setDoc(rd,{deck:{...d,...o}},{merge:true}),rnd=m=>Math.floor(Math.random()*L[m].length);
 const card=L[d.mode][d.i%L[d.mode].length],q=Array.isArray(card)?card[0]:card;
 return <div className="space-y-3"><h3 className="font-semibold">Card deck</h3>
 <div className="flex gap-1">{[["trivia","Trivia"],["truth","Truth"],["dare","Dare"]].map(([m,l])=><button key={m} onClick={()=>set({mode:m,i:rnd(m),flip:false,ans:false})} className={"flex-1 rounded-lg py-1 text-sm "+(d.mode===m?"bg-amber-400 text-slate-900":"bg-black/30")}>{l}</button>)}</div>
 <div style={{perspective:900}} className="h-48 cursor-pointer" onClick={()=>set({flip:!d.flip})}>
  <motion.div animate={{rotateY:d.flip?180:0}} transition={{duration:.6}} style={{transformStyle:"preserve-3d"}} className="relative h-full w-full">
   <div style={{backfaceVisibility:"hidden"}} className="absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-rose-700 text-5xl shadow-xl">☕</div>
   <div style={{backfaceVisibility:"hidden",transform:"rotateY(180deg)"}} className="absolute inset-0 grid place-items-center rounded-2xl bg-slate-100 p-4 text-center text-slate-900 shadow-xl">
    <div><div className="mb-2 text-xs uppercase tracking-widest text-rose-700">{d.mode}</div><div className="font-semibold">{q}</div>
    {d.mode==="trivia"&&d.ans&&<div className="mt-2 text-emerald-700">→ {card[1]}</div>}</div></div></motion.div></div>
 <div className="flex gap-2"><button className={BTN} onClick={()=>set({i:rnd(d.mode),flip:false,ans:false})}>Draw card</button>
  {d.mode==="trivia"&&<button className={BTN} onClick={()=>set({ans:true,flip:true})}>Reveal answer</button>}</div></div>}

/* ---------- Shared Jukebox ---------- */
const yt=u=>u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1];
const LOFI=TRACKS.map((n,i)=>({k:"lofi",ref:String(i),title:"🎹 "+n}));
function Eq({on}){return <div className="flex h-5 items-end gap-0.5">{[0,1,2,3,4,5].map(k=><motion.i key={k} className="block w-1 rounded bg-amber-300" animate={on?{height:["15%","100%","35%","85%","15%"]}:{height:"15%"}} transition={{repeat:Infinity,duration:.7+k*.11}}/>)}</div>}
const J0={q:[],i:0,on:false};
export function JukePlayer({r,rd,host}){
 const j=r.jukebox||J0,t=j.q[j.i];
 useEffect(()=>{if(j.on&&t?.k==="lofi")startTrack(+t.ref);else stopTrack();return stopTrack},[j.on,t?.k,t?.ref]);
 const next=()=>host&&setDoc(rd,{jukebox:j.i+1<j.q.length?{...j,i:j.i+1}:{...j,on:false}},{mergeFields:["jukebox"]});
 if(!t)return null;
 return <>
  <div className="fixed left-1/2 top-1 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-xs backdrop-blur"><Eq on={j.on}/><span className="max-w-48 truncate">{t.title}</span></div>
  {j.on&&t.k==="yt"&&<iframe title="yt" className="fixed bottom-0 left-0 h-px w-px opacity-0" allow="autoplay" src={`https://www.youtube.com/embed/${t.ref}?autoplay=1&playsinline=1`}/>}
  {j.on&&t.k==="audio"&&<audio key={t.ref+j.i} autoPlay src={t.ref} onEnded={next}/>}</>}
export function Jukebox({r,rd,name}){
 const j=r.jukebox||J0,t=j.q[j.i],[url,setUrl]=useState(""),[err,setErr]=useState("");
 const setJ=o=>setDoc(rd,{jukebox:{...j,...o}},{mergeFields:["jukebox"]});
 const push=tr=>setJ({q:[...j.q,{...tr,by:name}],on:j.q.length?j.on:true});
 const add=async()=>{const u=url.trim();if(!u)return;const id=yt(u);let tr;
  if(id){let title="YouTube "+id;try{const x=await fetch("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent(u));title=(await x.json()).title||title}catch{}tr={k:"yt",ref:id,title:"▶ "+title}}
  else if(/\.(mp3|ogg|wav|m4a|aac|flac)(\?|$)/i.test(u))tr={k:"audio",ref:u,title:"🔊 "+decodeURIComponent(u.split("/").pop().split("?")[0])};
  else return setErr("Paste a YouTube link or a direct audio link (.mp3, .ogg, .wav…)");
  setErr("");push(tr);setUrl("")};
 const remove=n=>{const q=j.q.filter((_,x)=>x!==n);let i=n<j.i?j.i-1:j.i;i=Math.min(i,Math.max(0,q.length-1));setJ({q,i,on:q.length?j.on:false})};
 return <div className="space-y-3"><h3 className="font-semibold">Shared jukebox</h3>
 <div className="rounded-xl bg-black/30 p-3"><div className="mb-2 truncate text-sm">{t?t.title:"Queue is empty"}</div>
  <div className="flex items-center justify-between"><Eq on={j.on}/>
  <div className="flex gap-2"><button className={BTN} disabled={!t} onClick={()=>setJ({on:!j.on})}>{j.on?"⏸":"▶"}</button>
  <button className={BTN} disabled={j.i+1>=j.q.length} onClick={()=>setJ({i:j.i+1})}>⏭</button></div></div></div>
 <div className="text-xs text-slate-300">Built-in lo-fi</div>
 <div className="flex flex-wrap gap-1">{LOFI.map(l=><button key={l.ref} onClick={()=>push(l)} className="rounded-lg bg-black/30 px-2 py-1 text-xs hover:bg-black/50">+ {l.title}</button>)}</div>
 <div className="flex gap-2"><input className={IN} value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} placeholder="YouTube or .mp3 link"/><button className={BTN} onClick={add}>Add</button></div>
 {err&&<div className="text-xs text-rose-300">{err}</div>}
 <div className="space-y-1">{j.q.map((x,n)=><div key={n} className={"flex items-center justify-between rounded-lg px-2 py-1 text-xs "+(n===j.i?"bg-amber-400/20":"bg-black/20")}>
  <button className="truncate text-left" onClick={()=>setJ({i:n})}>{n+1}. {x.title} <span className="text-slate-400">· {x.by}</span></button><button onClick={()=>remove(n)}>×</button></div>)}</div>
 <p className="text-xs text-slate-400">Play, pause, skip and queue are synced for everyone. YouTube restarts the video when resumed.</p></div>}
