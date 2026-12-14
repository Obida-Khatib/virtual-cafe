import {useState} from "react";
import {doc,collection,getDocs,deleteDoc,setDoc,updateDoc,deleteField,writeBatch} from "firebase/firestore";
import {db} from "./firebase";
import {t as tx} from "./i18n";
const BTN="px-3 py-1.5 rounded-xl bg-amber-400/90 text-slate-900 text-sm font-semibold hover:bg-amber-300 transition";
const DNG="px-3 py-1.5 rounded-xl bg-rose-500/80 text-white text-sm font-semibold hover:bg-rose-400 transition";
const sha=async(room,s)=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("vc:"+room+":"+s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const H=({c})=><h4 className="mt-2 text-xs font-semibold uppercase tracking-wider text-amber-200">{c}</h4>;
export default function Admin({room,rd,r,msgs,online,uid,adm,setAdm}){
 const [pw,setPw]=useState(""),[err,setErr]=useState(""),[sure,setSure]=useState(false),first=!r.adminHash;
 const login=async()=>{
  if(pw.length<4)return setErr(tx("Password must be at least 4 characters"));
  if(!crypto?.subtle)return setErr("HTTPS required");
  const h=await sha(room,pw);
  if(first)await setDoc(rd,{adminHash:h},{merge:true});else if(r.adminHash!==h)return setErr(tx("Wrong password"));
  sessionStorage.vcadm=room;setAdm(true);setPw("");setErr("")};
 if(!adm)return <div className="space-y-3"><p className="text-sm text-slate-300">{first?tx("No admin yet. Set a password to become this café's admin."):tx("Enter the admin password.")}</p>
  <input type="password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()} placeholder={tx("Admin password")} className="w-full rounded-xl bg-black/30 px-3 py-2 outline-none"/>
  <button className={BTN} onClick={login}>{first?tx("Set password"):tx("Unlock")}</button>{err&&<div className="text-xs text-rose-300">{err}</div>}</div>;
 const kick=m=>{setDoc(rd,{kicked:{[m.id]:{name:m.name,at:Date.now()}}},{merge:true});deleteDoc(doc(db,"rooms",room,"members",m.id))};
 const unban=id=>updateDoc(rd,{["kicked."+id]:deleteField()});
 const mute=(id,v)=>setDoc(rd,{muted:{[id]:v}},{merge:true});
 const clear=async()=>{if(!sure)return setSure(true);const s=await getDocs(collection(db,"rooms",room,"messages"));
  for(let i=0;i<s.docs.length;i+=400){const b=writeBatch(db);s.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}setSure(false)};
 return <div className="space-y-2">
  <H c={tx("Chat")}/><div className="flex flex-wrap gap-2">
   <button className={BTN} onClick={()=>setDoc(rd,{chatLocked:!r.chatLocked},{merge:true})}>{r.chatLocked?tx("Unlock chat"):tx("Lock chat")}</button>
   <button className={DNG} onClick={clear}>{sure?tx("Tap again to confirm"):tx("Clear all messages")}</button></div>
  <H c={tx("Active users")}/>{online.map(m=><div key={m.id} className="flex items-center justify-between gap-2 rounded-lg bg-black/25 px-2 py-1 text-sm">
   <span className="truncate">{m.name}{m.id===uid?" ("+tx("You")+")":""}{r.muted?.[m.id]?" · "+tx("Muted"):""}</span>
   {m.id!==uid&&<span className="flex gap-1"><button className={BTN} onClick={()=>mute(m.id,!r.muted?.[m.id])}>{r.muted?.[m.id]?tx("Unmute"):tx("Mute")}</button><button className={DNG} onClick={()=>kick(m)}>{tx("Kick")}</button></span>}</div>)}
  {Object.keys(r.kicked||{}).length>0&&<><H c={tx("Removed users")}/>{Object.entries(r.kicked).map(([id,k])=><div key={id} className="flex items-center justify-between rounded-lg bg-black/25 px-2 py-1 text-sm"><span>{k.name}</span><button className={BTN} onClick={()=>unban(id)}>{tx("Unban")}</button></div>)}</>}
  <H c={tx("Messages")}/>{msgs.length===0&&<div className="text-xs text-slate-400">{tx("No messages")}</div>}
  {msgs.map(m=><div key={m.id} className="flex items-start gap-2 rounded-lg bg-black/25 px-2 py-1 text-xs"><span className="text-slate-500">{new Date(m.at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span>
   <span className="flex-1 break-words"><b>{m.name}</b> {m.text}</span><button className="text-rose-300" onClick={()=>deleteDoc(doc(db,"rooms",room,"messages",m.id))}>✕</button></div>)}
  <button className="pt-2 text-xs text-slate-400 underline" onClick={()=>{delete sessionStorage.vcadm;setAdm(false)}}>{tx("Log out of admin")}</button></div>}
