import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { db } from '../lib/supabase'
import { Photos } from '../components/Extras'
import { loadLocalSite, mergeSiteConfig, SITE_KEY, type SiteConfig } from '../config/site'

const KEY='keeeee-v1'
const blank={step:-1,a:Array<string>(30).fill(''),t:Array<string>(10).fill(''),sent:false}
const load=()=>{try{return {...blank,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return blank}}
export default function Journey(){
 const [s,set]=useState<typeof blank>(load); const [busy,setBusy]=useState(false); const [err,setErr]=useState('')
 const [config,setConfig]=useState<SiteConfig>(loadLocalSite)
 useEffect(()=>{
  if(!db)return
  db.from('site_settings').select('value').eq('id','main').maybeSingle().then(({data})=>{
   if(data?.value){const next=mergeSiteConfig(data.value);setConfig(next);localStorage.setItem(SITE_KEY,JSON.stringify(next))}
  })
 },[])
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}},[s])
 const go=(step:number)=>{set({...s,step});setErr('');scrollTo(0,0)}
 const put=(k:'a'|'t',i:number,v:string)=>set({...s,[k]:s[k].map((x:string,j:number)=>j===i?v:x)})
 async function send(){
  if(![...s.a,...s.t].some(x=>x.trim()))return setErr('Answer at least one question before continuing.')
  setBusy(true);setErr('')
  if(db){
   const {error}=await db.from('submissions').insert({mcq:s.a,written:s.t,answered:[...s.a,...s.t].filter(x=>x.trim()).length})
   if(error){setBusy(false);return setErr('We could not send your answers. Please try again, or save them on this device.')}
  }
  setBusy(false);set({...s,sent:true,step:41})
 }
 const {step}=s; const i=step, j=step-30
 const mcq=config.mcq
 const open=config.open
 const nav=<div className="journey-nav"><button className="ghost" onClick={()=>go(step-1)}>Previous</button><button className="btn" onClick={()=>go(step+1)}>Next</button></div>
 return <motion.main key={step} initial={{opacity:0,y:16,filter:'blur(5px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} transition={{duration:.55,ease:[.22,1,.36,1]}} className="max-w-xl mx-auto px-4 pt-8 pb-28">
  {step<0&&<div className="text-center"><motion.div className="text-8xl" animate={{y:[0,-12,0]}} transition={{repeat:Infinity,duration:5}}>🌙</motion.div>
   <h1>{config.title}</h1><p>{config.intro}</p><Photos me={config.meImage} her={config.herImage} meLabel="Me" herLabel={config.recipientName}/>
   <p className="text-sm opacity-80 mb-4">Every question is optional. If you choose to send your answers, Nithii will be able to read them. You can skip anything.</p>
   <button className="btn" onClick={()=>go(s.sent?41:0)}>{config.startText}</button></div>}
  {step>=0&&step<40&&<><progress className="w-full accent-pink-300" max={40} value={step+1} aria-label="Progress"/><p className="text-sm">{step+1} of 40</p></>}
  {step>=0&&step<30&&<div className="card"><h2>{mcq[i][0]}</h2>{mcq[i].slice(1).map(o=><button key={o} aria-pressed={s.a[i]===o} onClick={()=>put('a',i,o)} className={`field text-left mt-3 cursor-pointer ${s.a[i]===o?'!bg-pink-300 text-indigo-950 font-bold':''}`}>{o}</button>)}{nav}</div>}
  {step>=30&&step<40&&<div className="card"><h2><label htmlFor="t">{open[j]}</label></h2><textarea id="t" className="field" rows={6} maxLength={1000} value={s.t[j]} onChange={e=>put('t',j,e.target.value)} placeholder="Write as much or as little as you like"/><p className="text-sm text-right">{s.t[j].length}/1000</p>{nav}</div>}
  {step===40&&<div className="card text-center"><div className="text-6xl">✨</div><h2>You reached the end</h2><p>Send your answers to Nithii only if you want to. You can leave any question blank.</p>{!db&&<p className="text-sm opacity-80 mt-3">Online sending isn't connected yet. Your answers will remain saved in this browser only.</p>}{err&&<p role="alert" className="text-pink-200">{err}</p>}<div className="flex justify-center gap-3 mt-4"><button className="ghost" onClick={()=>go(39)}>Previous</button><button className="btn" disabled={busy} onClick={send}>{busy?'Sending…':db?'Send to Nithii':'Continue'}</button></div></div>}
  {step===41&&<div className="text-center"><div className="text-7xl">🌙✨</div><h1>Thank you, {config.recipientName}. 💗</h1><Photos me={config.meImage} her={config.herImage} meLabel="Me" herLabel={config.recipientName}/><p className="mb-5">{config.thankYou}</p><p className="italic mb-6">There are a few things I wanted to tell you, from my heart. Take your time reading them.</p><button className="btn" onClick={()=>go(42)}>Read my letter 💌</button></div>}
  {step===42&&<article className="card"><p className="text-sm tracking-widest uppercase opacity-75">A letter from {config.ownerName} · 1 of 2</p><h1>{config.letterTitle1}</h1>{config.letter1.map((p,n)=><p key={n}>{p}</p>)}<div className="flex justify-between mt-6"><button className="ghost" onClick={()=>go(41)}>Back</button><button className="btn" onClick={()=>go(43)}>Continue · 2 of 2</button></div></article>}
  {step===43&&<article className="card"><p className="text-sm tracking-widest uppercase opacity-75">A letter from {config.ownerName} · 2 of 2</p><h1>{config.letterTitle2}</h1>{config.letter2.map((p,n)=><p key={n}>{p}</p>)}<p className="text-right italic">With all the care in my heart,<br/><b>{config.ownerName} 💗</b></p><div className="flex justify-between mt-6"><button className="ghost" onClick={()=>go(42)}>Back</button><button className="btn" onClick={()=>go(44)}>One last thing…</button></div></article>}
  {step===44&&<article className="card"><div className="text-center text-6xl">🌙</div><p className="text-sm tracking-widest uppercase opacity-75 text-center">A sincere apology · and a question</p><h1 className="text-center">{config.apologyTitle}</h1>{config.apology.map((p,n)=><p key={n}>{p}</p>)}<h2 className="text-center mt-6">And there's one question I have been carrying…</h2><p className="text-center text-xl">{config.proposal}</p><p className="text-center">You don't owe me a yes. Take all the time you need, and whatever your answer is, I will respect it. Your happiness and peace matter.</p><p className="text-right italic">Always wishing you happiness,<br/><b>{config.ownerName} ❤️</b></p><div className="flex justify-center mt-6"><button className="btn" onClick={()=>go(41)}>Read again 🌙</button></div></article>}
 </motion.main>
}
