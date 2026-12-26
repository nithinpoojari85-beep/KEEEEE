import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Volume2, VolumeX } from 'lucide-react'
export const Stars = () => <>{Array.from({length:40},(_,i)=><i key={i} className="star" style={{left:`${(i*37)%100}%`,top:`${(i*61)%100}%`,animationDelay:`${i%7/2}s`}}/>)}</>
export const Photos = ({me='/me.jpg',her='/her.jpg',meLabel='Me',herLabel='You'}:{me?:string;her?:string;meLabel?:string;herLabel?:string}) => <div className="flex justify-center gap-4 my-6">{[[me,meLabel],[her,herLabel]].map(([src,c],i)=>
 <motion.figure key={`${src}-${i}`} initial={{opacity:0,y:14,rotate:-2}} animate={{opacity:1,y:0,rotate:0}} transition={{duration:.7,delay:i? .12:0}} className="photo-frame text-center">{src?<img src={src} alt={c} loading="lazy"/>:<div className="photo-placeholder" aria-label={c}>{i?'💗':'🌙'}</div>}<figcaption>{c}</figcaption></motion.figure>)}</div>
export function Music({src='/music.mp3'}:{src?:string}){
 const a=useRef<HTMLAudioElement>(null); const [on,set]=useState(false); const [m,mute]=useState(false); const [err,fail]=useState(false)
 if(!src)return null
 return <div className="card fixed bottom-2 inset-x-2 mx-auto max-w-sm !p-2 flex items-center gap-3 z-10">
 <audio ref={a} src={src} loop muted={m} onPlay={()=>set(true)} onPause={()=>set(false)} onError={()=>fail(true)}/>
  <button className="ghost !p-2" aria-label={on?'Pause':'Play'} onClick={()=>on?a.current?.pause():a.current?.play().catch(()=>fail(true))}>{on?<Pause/>:<Play/>}</button>
  <span className="flex-1 truncate text-sm">{err?'Add public/music.mp3':'Our little song'}</span>
  <button aria-label="Mute" onClick={()=>mute(!m)}>{m?<VolumeX/>:<Volume2/>}</button>
  <input type="range" aria-label="Volume" min="0" max="1" step="0.05" defaultValue="1" className="w-20" onChange={e=>{if(a.current)a.current.volume=+e.target.value}}/>
 </div>
}
