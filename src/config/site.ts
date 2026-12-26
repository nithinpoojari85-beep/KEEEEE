import { mcq as defaultMcq, open as defaultOpen } from './questions'

export type SiteConfig = {
  recipientName: string
  ownerName: string
  title: string
  intro: string
  startText: string
  thankYou: string
  letterTitle1: string
  letter1: string[]
  letterTitle2: string
  letter2: string[]
  apologyTitle: string
  apology: string[]
  proposal: string
  mcq: string[][] 
  open: string[]
  meImage: string
  herImage: string
  musicUrl: string
}

export const defaultSite: SiteConfig = {
  recipientName: 'Keeeee',
  ownerName: 'Nithii',
  title: 'Hey Keeeee! 💗',
  intro: 'Some people make ordinary moments feel like little pieces of magic. This tiny universe is for you.',
  startText: 'Start our little journey',
  thankYou: 'Thank you for sharing whatever you felt comfortable sharing. Your honesty matters more to me than any particular answer.',
  letterTitle1: 'For you, under this little moon 💗',
  letter1: [
    'Hey Keeeee,',
    "I don't always find the right words when I want to explain what you mean to me. Sometimes I joke when I should speak honestly, stay quiet when I should listen, or let my thoughts get tangled. So I wanted to put these feelings somewhere you could read them slowly, without interruption.",
    'You became someone whose presence matters to me. The little conversations, the silly moments, the memories that might look ordinary to anyone else — I carry them with a kind of warmth I cannot easily describe.',
    'Whatever our story becomes, I am grateful for the moments we have shared. You deserve kindness, honesty, peace, and the freedom to be completely yourself.'
  ],
  letterTitle2: 'What I wish for us ✨',
  letter2: [
    'I hope we keep making memories — laughing at silly things, sharing the truth even when it is difficult, celebrating each other’s wins, and being gentle with each other’s difficult days.',
    'I cannot promise that I will never make a mistake. I can promise that I want to take responsibility when I do, listen instead of becoming defensive, and keep working to become someone whose words and actions match.',
    'If life gives us many more chapters together, I hope they are filled with respect, trust, laughter, and room for both of us to grow.',
    'Thank you for being you. Thank you for the memories, the smiles, and even the honest moments that teach me something.'
  ],
  apologyTitle: "I'm sorry, Keeeee. 💗",
  apology: [
    'I am truly sorry for the times my words or actions made you cry, feel sad, unheard, or hurt.',
    'I am sorry for the moments I should have listened more carefully, been more thoughtful, or handled things with greater care.',
    'I want to keep choosing kindness and never treat your feelings lightly.'
  ],
  proposal: 'Keeeee, would you give me a chance to love you — sincerely, patiently, and with all the respect you deserve? 💍',
  mcq: defaultMcq,
  open: defaultOpen,
  meImage: '',
  herImage: '',
  musicUrl: ''
}

export const SITE_KEY = 'keeeee-site-config'

export function mergeSiteConfig(raw: unknown): SiteConfig {
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!value || typeof value !== 'object') return defaultSite
    return {
      ...defaultSite,
      ...(value as Partial<SiteConfig>),
      mcq: Array.isArray((value as Partial<SiteConfig>).mcq) ? (value as SiteConfig).mcq : defaultMcq,
      open: Array.isArray((value as Partial<SiteConfig>).open) ? (value as SiteConfig).open : defaultOpen
    }
  } catch {
    return defaultSite
  }
}

export function loadLocalSite(): SiteConfig {
  try { return mergeSiteConfig(JSON.parse(localStorage.getItem(SITE_KEY) || 'null')) }
  catch { return defaultSite }
}
