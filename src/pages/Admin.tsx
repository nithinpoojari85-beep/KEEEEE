import { useEffect, useState, type FormEvent } from 'react'
import { db } from '../lib/supabase'
import { mcq as defaultMcq, open as defaultOpen } from '../config/questions'
import { loadLocalSite, mergeSiteConfig, SITE_KEY, type SiteConfig } from '../config/site'

type Row = { id:string; created_at:string; mcq:string[]; written:string[]; answered:number }
type Tab = 'responses'|'general'|'questions'|'letters'|'media'|'account'

const cell=(v:string)=>`"${(/^[=+\-@]/.test(v)?"'"+v:v).replace(/"/g,'""')}"`
function download(name:string,text:string){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text])); a.download=name; a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),100)
}

export default function Admin(){
 const dbClient=db
 const [authed,setAuthed]=useState(false)
 const [email,setEmail]=useState('')
 const [pw,setPw]=useState('')
 const [rows,setRows]=useState<Row[]>([])
 const [msg,setMsg]=useState('')
 const [tab,setTab]=useState<Tab>('responses')
 const [config,setConfig]=useState<SiteConfig>(loadLocalSite)
 const [saving,setSaving]=useState(false)
 const [uploading,setUploading]=useState('')
 const [accountBusy,setAccountBusy]=useState<'email'|'password'|''>('')
 const [newEmail,setNewEmail]=useState('')
 const [newPassword,setNewPassword]=useState('')
 const [confirmPassword,setConfirmPassword]=useState('')

 async function fetchRows(){
  if(!dbClient)return
  const {data,error}=await dbClient.from('submissions').select('*').order('created_at',{ascending:false})
  setRows(data??[])
  setMsg(error?'Could not load online responses.':data?.length?'':'No online responses yet.')
 }

 useEffect(()=>{
  if(!dbClient)return
  dbClient.auth.getSession().then(({data})=>{
   if(data.session){setAuthed(true);fetchRows()}
  })
  dbClient.from('site_settings').select('value').eq('id','main').maybeSingle().then(({data})=>{
   if(data?.value){
    const next=mergeSiteConfig(data.value); setConfig(next)
    localStorage.setItem(SITE_KEY,JSON.stringify(next))
   }
  })
 },[])

 async function saveConfig(){
  setSaving(true); setMsg('')
  localStorage.setItem(SITE_KEY,JSON.stringify(config))
  if(dbClient){
   const {error}=await dbClient.from('site_settings').upsert({id:'main',value:config,updated_at:new Date().toISOString()})
   setMsg(error?'Saved on this device, but cloud save failed.':'All changes saved.')
  }else setMsg('Changes saved on this device.')
  setSaving(false)
 }

 async function changeEmail(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(!dbClient)return
  setAccountBusy('email');setMsg('')
  const {error}=await dbClient.auth.updateUser({email:newEmail})
  if(error)setMsg(`Email update failed: ${error.message}`)
  else{setNewEmail('');setMsg('Email update requested. Check your inbox and follow Supabase confirmation instructions.')}
  setAccountBusy('')
 }

 async function changePassword(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(!dbClient)return
  if(newPassword.length<8){setMsg('Choose a password with at least 8 characters.');return}
  if(newPassword!==confirmPassword){setMsg('The passwords do not match.');return}
  setAccountBusy('password');setMsg('')
  const {error}=await dbClient.auth.updateUser({password:newPassword})
  if(error)setMsg(`Password update failed: ${error.message}`)
  else{setNewPassword('');setConfirmPassword('');setMsg('Password changed successfully.')}
  setAccountBusy('')
 }

 function resetConfig(){
  if(!confirm('Reset the whole site to the original questions and text?'))return
  const next={...loadLocalSite(),mcq:defaultMcq.map(q=>[...q]),open:[...defaultOpen]}
  setConfig(next); localStorage.setItem(SITE_KEY,JSON.stringify(next)); setMsg('Original content restored. Save to publish.')
 }

 async function upload(kind:'meImage'|'herImage'|'musicUrl', file:File){
  setUploading(kind); setMsg('')
  if(dbClient){
   const ext=file.name.split('.').pop()?.replace(/[^a-z0-Z0-9]/g,'')||'bin'
   const path=`${kind}-${Date.now()}.${ext}`
   const {error}=await dbClient.storage.from('site-assets').upload(path,file,{upsert:true,cacheControl:'3600'})
   if(error){setMsg('Upload failed: '+error.message);setUploading('');return}
   const {data}=dbClient.storage.from('site-assets').getPublicUrl(path)
   setConfig(v=>({...v,[kind]:data.publicUrl}))
   setMsg('Uploaded. Press “Save changes” to publish.')
  }else{
   const reader=new FileReader()
   reader.onload=()=>{setConfig(v=>({...v,[kind]:String(reader.result)}));setMsg('Media stored on this device. Save changes to apply.')}
   reader.readAsDataURL(file)
  }
  setUploading('')
 }

 const csv=()=>{
  return [['date','answered',...config.mcq.map(q=>q[0]),...config.open],...rows.map(r=>[
   r.created_at,String(r.answered),...r.mcq,...r.written
  ])].map(r=>r.map(cell).join(',')).join('\n')
 }

 if(!dbClient)return <main className="admin-shell"><div className="admin-login card"><h2>Supabase is not configured</h2><p>Add the Supabase URL and anon key, then reload.</p></div></main>
 if(!authed)return <main className="admin-shell"><form className="admin-login card grid gap-3" onSubmit={async e=>{
  e.preventDefault()
  const {error}=await dbClient.auth.signInWithPassword({email,password:pw})
  if(error)setMsg('Wrong email or password.')
  else{setAuthed(true);fetchRows()}
 }}><h2>Nithii's Owner Login 🌙</h2><input className="field" type="email" required aria-label="Email" placeholder="Owner email" value={email} onChange={e=>setEmail(e.target.value)}/><input className="field" type="password" required aria-label="Password" placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)}/><button className="btn">Log in</button><p role="alert">{msg}</p></form></main>

 const tabs:{id:Tab;label:string}[]=[
  {id:'responses',label:'Responses'},
  {id:'general',label:'General'},
  {id:'questions',label:'Questions'},
  {id:'letters',label:'Letters'},
  {id:'media',label:'Photos & Music'},
  {id:'account',label:'Account'}
 ]

 return <main className="admin-shell"><div className="max-w-5xl mx-auto grid gap-4">
  <header className="card !rounded-[22px] flex flex-wrap items-center justify-between gap-3">
   <div><p className="text-xs uppercase tracking-[.22em] opacity-70">Owner dashboard</p><h1 className="!text-3xl !mb-0">Make it yours ✨</h1></div>
   <button className="ghost" onClick={async()=>{await dbClient.auth.signOut();setAuthed(false);setRows([])}}>Log out</button>
  </header>

  <nav className="card !p-2 flex gap-2 overflow-x-auto">{tabs.map(t=><button key={t.id} className={`ghost shrink-0 ${tab===t.id?'!border-pink-300 !bg-pink-300/10':''}`} onClick={()=>setTab(t.id)}>{t.label}</button>)}</nav>
  {msg&&<p className="card !py-2" role="status">{msg}</p>}

  {tab==='responses'&&<section className="grid gap-3">
   <div className="card flex flex-wrap gap-2"><button className="ghost" onClick={fetchRows}>Refresh</button><button className="ghost" onClick={()=>download('responses.csv',csv())}>Export CSV</button><button className="ghost" onClick={()=>download('responses.json',JSON.stringify(rows,null,2))}>Export JSON</button></div>
   {rows.map(r=><details key={r.id} className="card"><summary>{new Date(r.created_at).toLocaleString()} · {r.answered}/40 answered</summary>{[...config.mcq.map((q,i)=>[q[0],r.mcq[i]]),...config.open.map((q,i)=>[q,r.written[i]])].map(([q,a])=><p key={q} className="mt-3"><b>{q}</b><br/><span className="whitespace-pre-wrap break-words">{a||'Skipped'}</span></p>)}<button className="ghost mt-3" onClick={async()=>{if(!confirm('Delete this response?'))return;const {error}=await dbClient.from('submissions').delete().eq('id',r.id);if(error)setMsg('Delete failed.');else fetchRows()}}>Delete</button></details>)}
   {!rows.length&&<div className="card text-center opacity-70">No online responses yet.</div>}
  </section>}

  {tab==='general'&&<section className="card grid gap-4">
   <h2>Welcome screen</h2>
   <label className="grid gap-1">Recipient name<input className="field" value={config.recipientName} onChange={e=>setConfig(v=>({...v,recipientName:e.target.value}))}/></label>
   <label className="grid gap-1">Your name<input className="field" value={config.ownerName} onChange={e=>setConfig(v=>({...v,ownerName:e.target.value}))}/></label>
   <label className="grid gap-1">Page title<input className="field" value={config.title} onChange={e=>setConfig(v=>({...v,title:e.target.value}))}/></label>
   <label className="grid gap-1">Introduction<textarea className="field" rows={4} value={config.intro} onChange={e=>setConfig(v=>({...v,intro:e.target.value}))}/></label>
   <label className="grid gap-1">Start button text<input className="field" value={config.startText} onChange={e=>setConfig(v=>({...v,startText:e.target.value}))}/></label>
   <label className="grid gap-1">Thank-you text<textarea className="field" rows={3} value={config.thankYou} onChange={e=>setConfig(v=>({...v,thankYou:e.target.value}))}/></label>
  </section>}

  {tab==='questions'&&<section className="grid gap-4">
   <div className="card"><div className="flex justify-between items-center gap-3"><h2 className="!mb-0">Multiple choice · 30</h2><button className="ghost" onClick={()=>{
    setConfig(v=>({...v,mcq:v.mcq.map(q=>[...q])}))
   }}>Add paragraph spacing</button></div></div>
   {config.mcq.map((q,qi)=><div className="card grid gap-2" key={qi}>
    <b>Question {qi+1}</b>
    {q.map((value,oi)=><input key={oi} className="field" aria-label={`Question ${qi+1}, ${oi===0?'question':'option '+oi}`} value={value} onChange={e=>setConfig(v=>({...v,mcq:v.mcq.map((row,i)=>i===qi?row.map((x,j)=>j===oi?e.target.value:x):row)}))}/>)}
   </div>)}
   <div className="card grid gap-3"><h2>Open questions · 10</h2>{config.open.map((q,i)=><label key={i} className="grid gap-1">Question {i+1}<textarea className="field" rows={2} value={q} onChange={e=>setConfig(v=>({...v,open:v.open.map((x,j)=>j===i?e.target.value:x)}))}/></label>)}</div>
  </section>}

  {tab==='letters'&&<section className="grid gap-4">
   <div className="card grid gap-3"><h2>Letter one</h2><label>Title<input className="field" value={config.letterTitle1} onChange={e=>setConfig(v=>({...v,letterTitle1:e.target.value}))}/></label>{config.letter1.map((p,i)=><label key={i}>Paragraph {i+1}<textarea className="field" rows={4} value={p} onChange={e=>setConfig(v=>({...v,letter1:v.letter1.map((x,j)=>j===i?e.target.value:x)}))}/></label>)}</div>
   <div className="card grid gap-3"><h2>Letter two</h2><label>Title<input className="field" value={config.letterTitle2} onChange={e=>setConfig(v=>({...v,letterTitle2:e.target.value}))}/></label>{config.letter2.map((p,i)=><label key={i}>Paragraph {i+1}<textarea className="field" rows={4} value={p} onChange={e=>setConfig(v=>({...v,letter2:v.letter2.map((x,j)=>j===i?e.target.value:x)}))}/></label>)}</div>
   <div className="card grid gap-3"><h2>Final apology & question</h2><label>Heading<input className="field" value={config.apologyTitle} onChange={e=>setConfig(v=>({...v,apologyTitle:e.target.value}))}/></label>{config.apology.map((p,i)=><label key={i}>Paragraph {i+1}<textarea className="field" rows={3} value={p} onChange={e=>setConfig(v=>({...v,apology:v.apology.map((x,j)=>j===i?e.target.value:x)}))}/></label>)}<label>Final question<textarea className="field" rows={3} value={config.proposal} onChange={e=>setConfig(v=>({...v,proposal:e.target.value}))}/></label></div>
  </section>}

  {tab==='media'&&<section className="grid md:grid-cols-2 gap-4">
   {(['meImage','herImage'] as const).map(kind=><div className="card grid gap-3" key={kind}><h2>{kind==='meImage'?'Your photo':'Her photo'}</h2>{config[kind]&&<img className="max-h-72 w-full object-cover rounded-2xl" src={config[kind]} alt="Preview"/>}<label className="ghost text-center cursor-pointer"><input className="hidden" type="file" accept="image/*" onChange={e=>e.target.files?.[0]&&upload(kind,e.target.files[0])}/>{uploading===kind?'Uploading…':'Choose photo'}</label></div>)}
   <div className="card grid gap-3 md:col-span-2"><h2>Background music</h2><audio controls className="w-full" src={config.musicUrl}/><label className="ghost text-center cursor-pointer"><input className="hidden" type="file" accept="audio/*" onChange={e=>e.target.files?.[0]&&upload('musicUrl',e.target.files[0])}/>{uploading==='musicUrl'?'Uploading…':'Choose music file'}</label></div>
  </section>}

  {tab==='account'&&<section className="grid gap-4">
   <div className="card grid gap-3">
    <h2>Change email address</h2>
    <p>Supabase may email you a confirmation link before the new address takes effect.</p>
    <form className="grid gap-3" onSubmit={changeEmail}>
     <label className="grid gap-1">New email<input className="field" type="email" autoComplete="email" required value={newEmail} onChange={e=>setNewEmail(e.target.value)}/></label>
     <button className="btn justify-self-start" disabled={accountBusy!==''}>{accountBusy==='email'?'Updating…':'Update email'}</button>
    </form>
   </div>
   <div className="card grid gap-3">
    <h2>Change password</h2>
    <form className="grid gap-3" onSubmit={changePassword}>
     <label className="grid gap-1">New password<input className="field" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={e=>setNewPassword(e.target.value)}/></label>
     <label className="grid gap-1">Confirm new password<input className="field" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>
     <button className="btn justify-self-start" disabled={accountBusy!==''}>{accountBusy==='password'?'Updating…':'Update password'}</button>
    </form>
   </div>
  </section>}

  <div className="card sticky bottom-3 z-20 flex flex-wrap justify-between gap-3 !py-3"><button className="ghost" onClick={resetConfig}>Reset content</button><button className="btn" disabled={saving} onClick={saveConfig}>{saving?'Saving…':'Save changes'}</button></div>
 </div></main>
}
