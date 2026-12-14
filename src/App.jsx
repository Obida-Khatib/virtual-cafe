import {useEffect,useMemo,useRef,useState} from "react";
import {motion,AnimatePresence} from "framer-motion";
import {doc,collection,onSnapshot,setDoc,addDoc,deleteDoc,query,orderBy,limit} from "firebase/firestore";
import {db} from "./firebase";
import {setChannel,ping} from "./sound";
import {t as tx,getLang,setLang} from "./i18n";
import Admin from "./Admin";
import {RPS,Deck,Jukebox,JukePlayer} from "./Extras";

const THEMES={
 midnight:{n:"Rainy Midnight",bg:"from-slate-950 via-indigo-950 to-slate-900",glow:"#ffb35c",bk:["#6ea8ff","#ff7ab6","#ffd166"]},
 sunset:{n:"Cozy Sunset",bg:"from-orange-900 via-rose-900 to-purple-950",glow:"#ffa24c",bk:["#ffb347","#ff6b6b","#ffd1a1"]},
 neon:{n:"Cyberpunk Neon",bg:"from-fuchsia-950 via-violet-950 to-cyan-950",glow:"#22d3ee",bk:["#22d3ee","#f0abfc","#a3e635"]},
 cabin:{n:"Fireplace Cabin",bg:"from-stone-950 via-amber-950 to-stone-900",glow:"#ff8a3d",bk:["#ff8a3d","#ffcf70","#c2410c"]}};
const DRINKS=[{id:"espresso",n:"Espresso",i:"☕"},{id:"spanish",n:"Iced Spanish Latte",i:"🧋"},{id:"matcha",n:"Matcha",i:"🍵"},{id:"mint",n:"Mint Tea",i:"🫖"},{id:"choco",n:"Hot Chocolate",i:"🍫"}];
const HAIR=["#3b2a20","#e8c26b","#d94f70","#4b6bff","#eeeeee"],SKIN=["#f2c9a0","#c98f63","#8d5a3b","#ffe0d0"],SHIRT=["#e76f51","#2a9d8f","#9b5de5","#f4a261","#4895ef"];
const EMOJIS=["❤️","😂","🔥","✨","🎉","☕"];
const G="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl";
const BTN="px-4 py-2 rounded-xl bg-amber-400/90 text-slate-900 font-semibold hover:bg-amber-300 transition";
const uid0=()=>localStorage.vcuid||(localStorage.vcuid=Math.random().toString(36).slice(2,10));
const SPR=["..hhhh..",".hhhhhh.",".hsssss.",".sesses.",".ssssss.","..cccc..",".cccccc.","cc.cc.cc"];

function Pixel({a,size=64}){const col={h:a.hair,s:a.skin,e:"#1b1b2f",c:a.shirt};
 return <svg width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges">{SPR.flatMap((r,y)=>[...r].map((ch,x)=>ch!=="."&&<rect key={x+"-"+y} x={x} y={y} width="1" height="1" fill={col[ch]}/>))}</svg>}
function Swatches({list,val,set}){return <div className="flex gap-2">{list.map(c=><button key={c} onClick={()=>set(c)} style={{background:c}} className={"w-7 h-7 rounded-full border-2 "+(val===c?"border-white scale-110":"border-transparent")}/>)}</div>}

function useW(){const [w,setW]=useState(innerWidth);useEffect(()=>{const f=()=>setW(innerWidth);addEventListener("resize",f);return()=>removeEventListener("resize",f)},[]);return w}
function Sheet({title,onClose,children}){const w=useW(),rtl=getLang()==="ar",mode=w>=1024?"pop":w>=640?"drawer":"full",off=rtl?-460:460;
 const anim=mode==="pop"?{initial:{opacity:0,scale:.92,y:20},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.95}}:mode==="drawer"?{initial:{x:off},animate:{x:0},exit:{x:off}}:{initial:{y:"100%"},animate:{y:0},exit:{y:"100%"}};
 return <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose} className={"fixed inset-0 z-30 flex bg-black/50 backdrop-blur-sm "+(mode==="pop"?"items-center justify-center p-4":mode==="drawer"?"justify-end":"")}>
  <motion.div {...anim} transition={{type:"spring",damping:26,stiffness:260}} onClick={e=>e.stopPropagation()} className={"flex flex-col border border-white/15 bg-slate-900/90 shadow-2xl backdrop-blur-xl "+(mode==="pop"?"max-h-[85vh] w-[30rem] rounded-2xl":mode==="drawer"?"h-full w-[26rem]":"h-full w-full")}>
   <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><b>{title}</b><button onClick={onClose} className="rounded-lg px-2 hover:bg-white/10">✕</button></div>
   <div className="flex-1 space-y-3 overflow-auto p-4">{children}</div></motion.div></motion.div>}
function LangBtn({bump}){const ar=getLang()==="ar";return <button dir="ltr" onClick={()=>{setLang(ar?"en":"ar");bump()}} className="relative flex w-24 rounded-full border border-white/20 bg-black/40 p-0.5 text-xs">
 <motion.i layout transition={{type:"spring",stiffness:400,damping:30}} className={"absolute bottom-0.5 top-0.5 w-1/2 rounded-full bg-amber-400 "+(ar?"right-0.5":"left-0.5")}/>
 <span className={"z-10 w-1/2 py-1 "+(!ar?"text-slate-900":"")}>EN</span><span className={"z-10 w-1/2 py-1 "+(ar?"text-slate-900":"")}>عربي</span></button>}

function Shell({children,bump}){return <div className="min-h-screen grid place-items-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-4"><motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className={G+" p-8 w-full max-w-md text-center space-y-4"}><div className="flex justify-end"><LangBtn bump={bump}/></div>{children}</motion.div></div>}

function Landing({bump}){return <Shell bump={bump}><h1 className="px text-xl text-amber-200">Virtual Café</h1><p className="text-slate-300">{tx("A cozy midnight café to share with friends.")}</p>
 <button className={BTN} onClick={()=>location.search="?room=cafe-"+Math.floor(1000+Math.random()*9000)}>{tx("Open a new café")}</button></Shell>}

function Join({onDone,bump}){const [n,setN]=useState("");const [a,setA]=useState({hair:HAIR[0],skin:SKIN[0],shirt:SHIRT[0]});
 return <Shell bump={bump}><h1 className="px text-lg text-amber-200">{tx("Pull up a chair")}</h1>
 <div className="grid place-items-center"><Pixel a={a} size={96}/></div>
 <input value={n} maxLength={16} onChange={e=>setN(e.target.value)} placeholder={tx("Nickname")} className="w-full px-3 py-2 rounded-xl bg-black/30 outline-none text-center"/>
 <div className="space-y-2 grid place-items-center"><Swatches list={HAIR} val={a.hair} set={hair=>setA({...a,hair})}/><Swatches list={SKIN} val={a.skin} set={skin=>setA({...a,skin})}/><Swatches list={SHIRT} val={a.shirt} set={shirt=>setA({...a,shirt})}/></div>
 <button disabled={!n.trim()} className={BTN+" disabled:opacity-40"} onClick={()=>onDone({uid:uid0(),name:n.trim(),avatar:a})}>{tx("Enter café")}</button></Shell>}

function XO({r,rd,uid,online}){
 const g=r.ttt||{board:".........",turn:"X",sc:{X:0,O:0,D:0}};
 const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const win=b=>{for(const[p,q,s]of L)if(b[p]!=="."&&b[p]===b[q]&&b[p]===b[s])return b[p];return b.includes(".")?null:"D"};
 const res=win(g.board),nm=id=>online.find(m=>m.id===id)?.name||"—";
 const play=i=>{if(res||g.board[i]!==".")return;let x=g.x,o=g.o;if(!x)x=uid;else if(!o&&x!==uid)o=uid;
  const sym=x===uid?"X":o===uid?"O":null;if(sym!==g.turn)return;
  const board=g.board.slice(0,i)+sym+g.board.slice(i+1),w=win(board),sc={...g.sc};if(w)sc[w]++;
  setDoc(rd,{ttt:{board,turn:sym==="X"?"O":"X",sc,x:x||null,o:o||null}},{merge:true})};
 return <div className="space-y-3"><h3 className="font-semibold">Tic-Tac-Toe</h3>
 <div className="text-xs text-slate-300">X: {nm(g.x)} · O: {nm(g.o)} · Turn: {g.turn}</div>
 <div className="grid grid-cols-3 gap-2">{[...g.board].map((c,i)=><motion.button whileTap={{scale:.9}} key={i} onClick={()=>play(i)} className="h-20 rounded-xl bg-black/30 text-3xl px">
  <AnimatePresence>{c!=="."&&<motion.span initial={{scale:0,rotate:-90}} animate={{scale:1,rotate:0}} className={c==="X"?"text-amber-300":"text-cyan-300"}>{c}</motion.span>}</AnimatePresence></motion.button>)}</div>
 {res&&<div className="text-center text-amber-200">{res==="D"?tx("Draw!"):nm(res==="X"?g.x:g.o)+" "+tx("wins!")}</div>}
 <div className="text-sm">{tx("Score")} — X {g.sc.X} · O {g.sc.O} · {tx("Draws")} {g.sc.D}</div>
 <button className={BTN} onClick={()=>setDoc(rd,{ttt:{...g,board:".........",turn:"X"}},{merge:true})}>{tx("New round")}</button></div>}

function Games(p){const [t,setT]=useState("xo");return <div className="space-y-3 clear-both"><div className="flex gap-1">{[["xo","XO"],["rps","RPS"],["deck","Cards"]].map(([k,l])=><button key={k} onClick={()=>setT(k)} className={"flex-1 rounded-lg py-1 text-sm "+(t===k?"bg-amber-400 text-slate-900":"bg-black/30")}>{l}</button>)}</div>{t==="xo"&&<XO {...p}/>}{t==="rps"&&<RPS {...p}/>}{t==="deck"&&<Deck {...p}/>}</div>}

function Board({room}){const [ns,setNs]=useState([]);const [t,setT]=useState("");const ref=useRef();
 useEffect(()=>onSnapshot(collection(db,"rooms",room,"notes"),s=>setNs(s.docs.map(d=>({id:d.id,...d.data()})))),[room]);
 const add=()=>{if(!t.trim())return;addDoc(collection(db,"rooms",room,"notes"),{text:t.slice(0,80),x:20+Math.random()*100,y:20+Math.random()*80,c:["#fde68a","#fbcfe8","#bbf7d0","#bfdbfe"][Math.random()*4|0]});setT("")};
 return <div className="space-y-2"><div className="flex gap-2"><input value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} placeholder={tx("Sticky note…")} className="flex-1 px-3 py-2 rounded-xl bg-black/30 outline-none"/><button className={BTN} onClick={add}>+</button></div>
 <div ref={ref} className="relative h-80 rounded-xl bg-black/30 overflow-hidden">{ns.map(n=>
  <motion.div key={n.id+n.x+n.y} drag dragConstraints={ref} dragMomentum={false} whileDrag={{scale:1.05}}
   onDragEnd={(e,i)=>setDoc(doc(db,"rooms",room,"notes",n.id),{x:n.x+i.offset.x,y:n.y+i.offset.y},{merge:true})}
   style={{left:n.x,top:n.y,background:n.c}} className="absolute w-28 p-2 pr-5 text-xs text-slate-900 rounded shadow-lg cursor-grab">{n.text}
   <button onClick={()=>deleteDoc(doc(db,"rooms",room,"notes",n.id))} className="absolute top-0 right-1">×</button></motion.div>)}</div></div>}

function Cafe({room,me,bump}){
 const rd=doc(db,"rooms",room),mref=doc(db,"rooms",room,"members",me.uid),t0=useRef(Date.now());
 const [r,setR]=useState({}),[members,setM]=useState([]),[msgs,setMsgs]=useState([]),[now,setNow]=useState(Date.now());
 const [panel,setPanel]=useState(null),[floats,setFloats]=useState([]),[clink,setClink]=useState(0),[text,setText]=useState(""),[sv,setSv]=useState({rain:0,murmur:0,fire:0,lofi:0});
 const [avatar,setAvatar]=useState(me.avatar),lastT=useRef(0),chatEnd=useRef(),kRef=useRef(false),[adm,setAdm]=useState(()=>sessionStorage.vcadm===room);
 const spawn=e=>{const id=Math.random();setFloats(f=>[...f,{id,e,x:10+Math.random()*80}]);setTimeout(()=>setFloats(f=>f.filter(z=>z.id!==id)),4200)};
 useEffect(()=>{
  const beat=()=>{if(kRef.current)return;setDoc(mref,{name:me.name,avatar,seen:Date.now()},{merge:true})};beat();
  const h=setInterval(beat,20000),t=setInterval(()=>setNow(Date.now()),1000);
  const u=[onSnapshot(rd,s=>setR(s.data()||{})),
   onSnapshot(collection(db,"rooms",room,"members"),s=>setM(s.docs.map(d=>({id:d.id,...d.data()})))),
   onSnapshot(query(collection(db,"rooms",room,"messages"),orderBy("at","desc"),limit(50)),s=>{setMsgs(s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)));
    s.docChanges().forEach(c=>{const d=c.doc.data();if(c.type==="added"&&d.at>t0.current&&d.uid!==me.uid)ping(660)})}),
   onSnapshot(query(collection(db,"rooms",room,"reactions"),orderBy("at","desc"),limit(5)),s=>s.docChanges().forEach(c=>{const d=c.doc.data();if(c.type==="added"&&d.at>t0.current)spawn(d.emoji)}))];
  return()=>{clearInterval(h);clearInterval(t);u.forEach(f=>f())}},[room]);
 useEffect(()=>{if(r.cheers>t0.current){setClink(r.cheers);ping(1046);setTimeout(()=>ping(1318),180)}},[r.cheers]);
 useEffect(()=>{chatEnd.current?.scrollIntoView({behavior:"smooth"})},[msgs]);
 const T=THEMES[r.theme||"midnight"],rain=r.rain??60,warmth=r.warmth??50;
 const kicked=!!r.kicked?.[me.uid];kRef.current=kicked;const blocked=!adm&&!!(r.chatLocked||r.muted?.[me.uid]);
 const online=members.filter(m=>now-(m.seen||0)<60000).sort((a,b)=>a.id.localeCompare(b.id));
 const drops=useMemo(()=>Array.from({length:90},()=>({l:Math.random()*100,d:.5+Math.random()*.8,w:Math.random()*2})),[]);
 const set=o=>setDoc(rd,o,{merge:true});
 const send=()=>{const t=text.trim();if(!t||blocked)return;addDoc(collection(db,"rooms",room,"messages"),{uid:me.uid,name:me.name,text:t.slice(0,300),at:Date.now()});
  setDoc(mref,{msg:t.slice(0,80),msgAt:Date.now(),typing:0},{merge:true});setText("")};
 const typing=online.filter(m=>m.id!==me.uid&&now-(m.typing||0)<3000).map(m=>m.name);
 const rem=r.timer?.end?Math.max(0,r.timer.end-now):0,mm=String(Math.floor(rem/60000)).padStart(2,"0"),ss=String(Math.floor(rem/1000)%60).padStart(2,"0");
 const copy=()=>{navigator.clipboard.writeText(location.href);ping(990)};
 const Tab=({id,l})=><button onClick={()=>setPanel(panel===id?null:id)} className={G+" px-3 py-2 text-sm hover:bg-white/20 "+(panel===id?"ring-2 ring-amber-300":"")}>{l}</button>;
 if(kicked)return <Shell bump={bump}><h1 className="px text-lg text-rose-300">☕ ✕</h1><p>{tx("You were removed from this café by an admin.")}</p></Shell>;
 return <div className={"relative min-h-screen overflow-hidden bg-gradient-to-br "+T.bg}>
 {/* window */}
 <div className="relative mx-auto mt-4 h-56 w-[min(92vw,900px)] overflow-hidden rounded-3xl border-4 border-slate-700/80 bg-black/40">
  {T.bk.flatMap((c,k)=>[0,1,2,3].map(j=><motion.div key={k+"-"+j} animate={{opacity:[.2,.8,.2]}} transition={{repeat:Infinity,duration:3+j+k,delay:j}} className="absolute rounded-full blur-md" style={{background:c,width:24+j*14,height:24+j*14,left:(k*31+j*17)%92+"%",top:(j*23+k*11)%70+"%"}}/>))}
  {drops.slice(0,Math.round(rain*.9)).map((d,i)=><i key={i} className="drop" style={{left:d.l+"%",animationDuration:d.d+"s",animationDelay:-d.w+"s"}}/>)}
  <div className="absolute inset-0 pointer-events-none" style={{background:`radial-gradient(circle at 80% 0%,${T.glow},transparent 60%)`,opacity:warmth/140}}/>
  <div className="absolute top-3 left-4 px text-[10px] text-amber-100/80">{room}</div>
  <div className="absolute bottom-3 left-4 z-10"><LangBtn bump={bump}/></div>
  <div className="absolute top-3 right-4 px text-[10px] text-amber-100/80">{new Date(now).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</div></div>
 {/* table */}
 <div className="relative mx-auto mt-10 w-[min(92vw,900px)] pr-0 lg:pr-80">
  <div className="flex flex-wrap justify-center gap-6 pt-16 pb-6">{online.map(m=>{const talking=now-(m.msgAt||0)<6000,tp=now-(m.typing||0)<3000,d=DRINKS.find(x=>x.id===m.drink);
   return <div key={m.id} className="relative flex w-24 flex-col items-center">
    <AnimatePresence>{talking&&<motion.div key={m.msgAt} initial={{opacity:0,y:8,scale:.8}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0}} className="absolute -top-12 max-w-40 rounded-xl bg-white/90 px-2 py-1 text-xs text-slate-900 shadow">{m.msg}</motion.div>}</AnimatePresence>
    {tp&&!talking&&<motion.div animate={{opacity:[.3,1,.3]}} transition={{repeat:Infinity,duration:1}} className="absolute -top-8 rounded-xl bg-white/80 px-2 text-slate-900">…</motion.div>}
    <motion.div animate={{y:[0,-3,0]}} transition={{repeat:Infinity,duration:2+Math.random()}}><Pixel a={m.avatar||avatar}/></motion.div>
    <div className="mt-1 text-xs">{m.name}</div>
    <div className="mt-2 h-3 w-24 rounded bg-amber-900/70"/>
    {d&&<motion.div key={clink+d.id} animate={clink?{y:[0,-28,0],rotate:[0,-18,12,0],x:[0,0,0,0]}:{}} className="relative -mt-8 text-3xl">{d.i}
     {[0,1,2].map(k=><motion.span key={k} animate={{y:-22,opacity:[0,.7,0]}} transition={{repeat:Infinity,duration:2,delay:k*.6}} className="absolute -top-2 text-xs" style={{left:8+k*8}}>~</motion.span>)}</motion.div>}
   </div>})}</div>
  <div className="mx-auto h-4 w-full rounded-full bg-amber-950/80 shadow-[0_0_40px_rgba(255,170,80,.25)]"/>
  <AnimatePresence>{clink>t0.current&&now-clink<2500&&<motion.div key={clink} initial={{scale:.3,opacity:0}} animate={{scale:1.2,opacity:1}} exit={{opacity:0}} className="absolute left-1/2 top-0 -translate-x-1/2 text-5xl">🥂✨</motion.div>}</AnimatePresence>
  <div className="mt-6 flex flex-wrap justify-center gap-2">
   <button className={BTN} onClick={()=>set({cheers:Date.now()})}>🥂 {tx("Cheers!")}</button>
   {EMOJIS.map(e=><button key={e} className={G+" px-3 py-2 hover:scale-110 transition"} onClick={()=>addDoc(collection(db,"rooms",room,"reactions"),{emoji:e,at:Date.now(),uid:me.uid})}>{e}</button>)}</div>
  <div className="mt-3 flex flex-wrap justify-center gap-2"><Tab id="menu" l="☕ Order"/><Tab id="games" l="🎮 Games"/><Tab id="jukebox" l="🎵 Jukebox"/><Tab id="board" l="📌 Board"/><Tab id="style" l="🎨 Style"/><Tab id="sound" l="🎧 Sound"/><Tab id="timer" l="⏱ Timer"/><Tab id="admin" l="🛡 Admin"/>
   <button onClick={copy} className={G+" px-3 py-2 text-sm hover:bg-white/20"}>🔗 {tx("Copy invite link")}</button></div></div>
 {/* chat */}
 <aside className={G+" fixed bottom-2 right-2 top-auto z-20 flex h-72 w-[calc(100vw-1rem)] flex-col p-3 lg:top-2 lg:h-auto lg:w-76"} style={{width:undefined}}>
  <div className="mb-2 text-sm text-slate-300">{online.length} {tx("in café")}</div>
  <div className="flex-1 space-y-1 overflow-auto text-sm">{msgs.map(m=><div key={m.id} className="flex gap-1"><span className="shrink-0 pt-0.5 text-[10px] text-slate-500">{new Date(m.at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span><span className="min-w-0 flex-1 break-words"><b style={{color:T.glow}}>{m.name}</b> {m.text}</span>{adm&&<button onClick={()=>deleteDoc(doc(db,"rooms",room,"messages",m.id))} className="text-rose-300">×</button>}</div>)}<div ref={chatEnd}/></div>
  <div className="h-5 text-xs italic text-slate-400">{typing.length?typing.join(", ")+" "+tx("typing…"):""}</div>
  <div className="flex gap-2"><input value={text} onChange={e=>{setText(e.target.value);if(Date.now()-lastT.current>1500){lastT.current=Date.now();setDoc(mref,{typing:Date.now()},{merge:true})}}} onKeyDown={e=>e.key==="Enter"&&send()} disabled={blocked} placeholder={blocked?tx(r.chatLocked?"Chat is locked":"You are muted"):tx("Say something…")} className="min-w-0 flex-1 rounded-xl bg-black/30 px-3 py-2 outline-none"/><button className={BTN} onClick={send}>↵</button></div></aside>
 {/* floating reactions */}
 {floats.map(f=><motion.div key={f.id} initial={{y:0,opacity:1}} animate={{y:-500,opacity:0,x:[0,20,-20,0]}} transition={{duration:4}} className="pointer-events-none fixed bottom-10 z-30 text-4xl" style={{left:f.x+"%"}}>{f.e}</motion.div>)}
 <JukePlayer r={r} rd={rd} host={online[0]?.id===me.uid}/>
 {/* drawer */}
 <AnimatePresence>{panel&&<Sheet key={panel} title={{menu:"Coffee bar",games:"Games",jukebox:"Jukebox",board:"Board",style:tx("Café style"),sound:"Sound",timer:"Timer",admin:tx("Admin dashboard")}[panel]} onClose={()=>setPanel(null)}>
  {panel==="menu"&&<><h3 className="font-semibold">Coffee bar</h3>{DRINKS.map(d=><motion.button whileHover={{scale:1.03}} key={d.id} onClick={()=>setDoc(mref,{drink:d.id},{merge:true})} className={"flex w-full items-center gap-3 rounded-xl bg-black/30 p-3 "+(members.find(m=>m.id===me.uid)?.drink===d.id?"ring-2 ring-amber-300":"")}><span className="text-3xl">{d.i}</span>{d.n}</motion.button>)}</>}
  {panel==="games"&&<Games r={r} rd={rd} uid={me.uid} online={online}/>}
  {panel==="admin"&&<Admin room={room} rd={rd} r={r} msgs={msgs} online={online} uid={me.uid} adm={adm} setAdm={setAdm}/>}
  {panel==="jukebox"&&<Jukebox r={r} rd={rd} name={me.name}/>}
  {panel==="board"&&<Board room={room}/>}
  {panel==="style"&&<><h3 className="font-semibold">{tx("Café style")}</h3>
   {Object.entries(THEMES).map(([k,t])=><button key={k} onClick={()=>set({theme:k})} className={"block w-full rounded-xl bg-black/30 p-2 text-left "+((r.theme||"midnight")===k?"ring-2 ring-amber-300":"")}>{t.n}</button>)}
   <label className="block text-sm">{tx("Lighting warmth")}<input type="range" className="w-full" value={warmth} onChange={e=>set({warmth:+e.target.value})}/></label>
   <label className="block text-sm">{tx("Rain intensity")}<input type="range" className="w-full" value={rain} onChange={e=>set({rain:+e.target.value})}/></label>
   <div className="text-sm">{tx("Your avatar")}</div><Swatches list={HAIR} val={avatar.hair} set={hair=>{const a={...avatar,hair};setAvatar(a);setDoc(mref,{avatar:a},{merge:true})}}/>
   <Swatches list={SHIRT} val={avatar.shirt} set={shirt=>{const a={...avatar,shirt};setAvatar(a);setDoc(mref,{avatar:a},{merge:true})}}/></>}
  {panel==="sound"&&<><h3 className="font-semibold">{tx("Ambient mixer (local)")}</h3>{[["rain","🌧 Rain on glass"],["murmur","💬 Café murmur"],["fire","🔥 Fireplace"],["lofi","🎹 Lo-fi chords"]].map(([k,l])=>
   <label key={k} className="block text-sm">{l}<input type="range" className="w-full" value={sv[k]} onChange={e=>{const v=+e.target.value;setSv({...sv,[k]:v});setChannel(k,v/(k==="rain"?250:k==="fire"?120:200))}}/></label>)}</>}
  {panel==="timer"&&<><h3 className="font-semibold">{tx("Hangout timer (synced)")}</h3><div className="px text-3xl text-center">{mm}:{ss}</div>
   <div className="flex gap-2"><button className={BTN} onClick={()=>set({timer:{end:Date.now()+25*60000}})}>{tx("Focus 25")}</button><button className={BTN} onClick={()=>set({timer:{end:Date.now()+5*60000}})}>{tx("Break 5")}</button><button className={BTN} onClick={()=>set({timer:{end:0}})}>{tx("Stop")}</button></div></>}
 </Sheet>}</AnimatePresence></div>}

export default function App(){
 const room=new URLSearchParams(location.search).get("room");
 const [,f]=useState(0),bump=()=>f(n=>n+1);useEffect(()=>{setLang(getLang())},[]);
 const [me,setMe]=useState(()=>{try{return JSON.parse(localStorage.vcme)}catch{return null}});
 if(!room)return <Landing bump={bump}/>;
 if(!me)return <Join bump={bump} onDone={m=>{localStorage.vcme=JSON.stringify(m);setMe(m)}}/>;
 return <Cafe room={room} me={me} bump={bump}/>}
