import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import Journey from './pages/Journey'
import Admin from './pages/Admin'
import { Stars, Music } from './components/Extras'
import { loadLocalSite } from './config/site'
import './styles/index.css'
const admin=location.pathname==='/admin'
const site=loadLocalSite()
createRoot(document.getElementById('root')!).render(<MotionConfig reducedMotion="user"><Stars/>{admin?<Admin/>:<><Journey/><Music src={site.musicUrl}/></>}</MotionConfig>)
