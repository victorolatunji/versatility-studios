import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring, useMotionValueEvent, useDragControls, useInView, animate, LayoutGroup, useReducedMotion, useVelocity, useAnimationFrame } from 'framer-motion'
import { HERO, BOOK, book, PHONE, PHONE_LABEL, EMAIL, IG, MAPS, MAP_EMBED, OPEN, CLOSE, STAFF, ROLE, NEEDS, MENU, CAT_NEED, SHOTS, REVIEWS, REVIEW_LINK, DEALS, FAQ } from './data.js'

const ease = [0.22, 1, 0.36, 1]
const spring = { type: 'spring', stiffness: 380, damping: 32 }
const fmt = (h) => (h % 12 || 12) + (h < 12 ? 'am' : 'pm')
const CAN_EMBED = typeof window !== 'undefined' && /^https?:/.test(location.protocol) && !/claude|anthropic|usercontent/.test(location.hostname)
const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches

/* ---------- shared state: one overlay at a time, dock hides under overlays ---------- */
const UI = createContext(null)
const useUI = () => useContext(UI)

function useScrollLock(on) {
  useEffect(() => {
    if (!on) return
    const y = window.scrollY, b = document.body.style
    const prev = { position: b.position, top: b.top, width: b.width }
    b.position = 'fixed'; b.top = `-${y}px`; b.width = '100%'
    return () => {
      b.position = prev.position; b.top = prev.top; b.width = prev.width
      // jump straight back to where the visitor was (no smooth-scroll from the top)
      const h = document.documentElement.style, sb = h.scrollBehavior
      h.scrollBehavior = 'auto'; window.scrollTo(0, y); h.scrollBehavior = sb
    }
  }, [on])
}

function useToronto() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t) }, [])
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(now)
  const g = (t) => p.find((x) => x.type === t)?.value || ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday').replace('.', ''))
  const hr = (+g('hour') % 24) + +g('minute') / 60
  const open = hr >= OPEN && hr < CLOSE
  const dur = (h) => { const m = Math.max(1, Math.round(h * 60)); return m < 60 ? `${m}m` : `${Math.round(h)}h` }
  let label, tone
  if (open && CLOSE - hr > 2) { label = `Open til ${fmt(CLOSE)}`; tone = 'open' }
  else if (open) { label = `Closes in ${dur(CLOSE - hr)}`; tone = 'closing' }
  else if (hr < OPEN && OPEN - hr <= 2) { label = `Opens in ${dur(OPEN - hr)}`; tone = 'soon' }
  else { label = `Opens ${fmt(OPEN)}`; tone = 'closed' }
  return { day, open, label, tone }
}

/* ---------- small pieces ---------- */
function BookLink({ url = BOOK, children, className, onDone }) {
  const { openBooking } = useUI()
  return (
    <a href={url} target="_blank" rel="noopener" className={className}
      onClick={(e) => { window.gtag?.('event', 'book_click', { link_url: url }); if (CAN_EMBED) { e.preventDefault(); openBooking(url) } onDone?.() }}>{children}</a>
  )
}

function Avatar({ s, size = 56 }) {
  const [ok, setOk] = useState(!!s.photo)
  const ab = s.name.replace(/[^A-Za-z ]/g, '').split(' ').map((w) => w[0]).join('').slice(0, 2) || s.name.slice(0, 2)
  const init = s.name.includes(' ') ? ab : s.name.slice(0, 2)
  return (
    <span className="av" style={{ width: size, height: size }}>
      {ok ? <img src={s.photo} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setOk(false)} />
        : <span className="ab" style={{ fontSize: size * 0.32 }}>{init.toUpperCase()}</span>}
    </span>
  )
}

function Reveal({ children, className, as = 'div', delay = 0 }) {
  const C = motion[as]
  return (
    <C className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.7, ease, delay }}>{children}</C>
  )
}

function Title({ kick, children }) {
  return (
    <div className="title">
      {kick && <Reveal as="p" className="kick">{kick}</Reveal>}
      <motion.h2 className="mask" initial="h" whileInView="s" viewport={{ once: true, amount: 0.5 }}>
        <motion.span variants={{ h: { y: '105%' }, s: { y: 0, transition: { duration: 0.8, ease } } }}>{children}</motion.span>
      </motion.h2>
    </div>
  )
}

function CountUp({ to, decimals = 0, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.8 })
  const [v, setV] = useState(0)
  useEffect(() => { if (!inView) return; const c = animate(0, to, { duration: 1.4, ease, onUpdate: setV }); return () => c.stop() }, [inView, to])
  return <span ref={ref}>{v.toFixed(decimals)}{suffix}</span>
}

/* hair tools for the scrolling bands, each with its own small motion (.tool-* in styles.css) */
const Tool = ({ k, children }) => (
  <svg className={'tool tool-' + k} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const SCISSORS = <Tool k="scissors"><g className="b1"><circle cx="6" cy="18" r="2.6" /><path d="M8 16 20 4" /></g><g className="b2"><circle cx="6" cy="6" r="2.6" /><path d="M8 8l12 12" /></g></Tool>
const OTHER_TOOLS = [
  <Tool k="clippers"><path d="M7 7h10v14H7z" /><path d="M6 4h12v3H6z" /><path d="M8 4V2M10.7 4V2M13.3 4V2M16 4V2" /><path d="M12 11v4" /></Tool>,
  <Tool k="comb"><path d="M3 7h18v4H3z" /><path d="M5 11v7M8 11v7M11 11v7M14 11v7M17 11v7M20 11v5" /></Tool>,
  <Tool k="razor"><path d="M2 10h12v5H4l-2-2z" /><path d="M14 11l8-4v3l-8 4z" /></Tool>,
  <Tool k="brush"><path d="M6 2h12v11H6z" /><path d="M9.5 5.5v.01M12 5.5v.01M14.5 5.5v.01M9.5 9v.01M12 9v.01M14.5 9v.01" strokeWidth="2.6" /><path d="M10 13h4v9h-4z" /></Tool>,
  <Tool k="spray"><path d="M8 11h8v10H8z" /><path d="M10 11V8h4v3" /><path d="M9 8V4h6l2 2" /><path d="M20 4v.01M22 2.5v.01M22 6v.01" /></Tool>,
]
// scissors between every word, with another tool every second gap
const toolAt = (i) => (i % 2 === 0 ? SCISSORS : OTHER_TOOLS[(i / 2 | 0) % OTHER_TOOLS.length])

const Icon = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const I = {
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6" /></>,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
  list: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />,
  img: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2-2.4 3.7M12 17h.01" /></>,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  ig: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  cal: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
}

/* ---------- overlays ---------- */
// after an overlay closes (and the page is unlocked), glide to a section
const goTo = (hash) => requestAnimationFrame(() => requestAnimationFrame(() => {
  document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  history.replaceState(null, '', hash)
}))

function Sheet({ open, onClose, label, children }) {
  const controls = useDragControls()
  useScrollLock(open)
  useEffect(() => { if (!open) return; const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.div className="sheet" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 34, stiffness: 340 }}
            drag="y" dragListener={false} dragControls={controls} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(e, i) => { if (i.offset.y > 100 || i.velocity.y > 500) onClose() }}>
            <div className="handle" onPointerDown={(e) => controls.start(e)}><div className="grab" /></div>
            <button className="x" onClick={onClose} aria-label="Close">
              <Icon size={20} d={<path d="M6 6l12 12M18 6 6 18" />} />
            </button>
            <div className="sbody">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function BookingModal({ url, onClose }) {
  const [loaded, setLoaded] = useState(false)
  useScrollLock(!!url)
  useEffect(() => { setLoaded(false) }, [url])
  useEffect(() => { if (!url) return; const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [url, onClose])
  return (
    <AnimatePresence>
      {url && (
        <motion.div className="booking" role="dialog" aria-modal="true" aria-label="Book an appointment"
          initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 34, stiffness: 300 }}>
          <div className="bk-top">
            <button className="bk-back" onClick={onClose} aria-label="Close booking"><Icon size={20} d={<path d="M15 6l-6 6 6 6" />} />Back to site</button>
            <a className="bk-ext" href={url} target="_blank" rel="noopener">Open in new tab ↗</a>
          </div>
          <div className="bk-frame">
            {!loaded && (
              <div className="bk-skel" aria-hidden="true">
                <div className="sk w60" /><div className="sk w90" /><div className="sk w80" /><div className="sk w90" /><div className="sk w70" />
                <p>Loading Square booking…</p>
              </div>
            )}
            <iframe title="Square booking" src={url} onLoad={() => setLoaded(true)} allow="payment" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Drawer({ open, onClose, status }) {
  useScrollLock(open)
  useEffect(() => { if (!open) return; const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [open, onClose])
  const cards = [
    ['#match', 'Find my stylist', 'Match by service', I.spark],
    ['#team', 'Team', `${STAFF.length} barbers, braiders and nails`, I.users],
    ['#menu', 'Prices', 'Search the menu', I.list],
    ['#deals', 'Deals', 'Teen Tuesday and more', I.tag],
    ['#work', 'The work', 'Recent cuts', I.img],
    ['#visit', 'Visit', '88 Centre St N', I.pin],
    ['#faq', 'FAQ', 'Walk-ins, deposits, pay', I.help],
    [IG, 'Instagram', '@vrstlystudio', I.ig],
  ]
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="drawer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <div className="drow">
            <img src="img/logo.webp" alt="" className="logo" />
            <span className={'status ' + status.tone}><i />{status.label}</span>
            <button className="ib" onClick={onClose} aria-label="Close menu"><Icon d={<path d="M6 6l12 12M18 6 6 18" />} /></button>
          </div>
          <motion.div className="dgrid2" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.035, delayChildren: 0.05 } } }}>
            <motion.div variants={{ h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }} className="dcard book">
              <BookLink className="dcard-in" onDone={onClose}>
                <span className="dk"><Icon size={16} d={I.cal} />Online booking</span>
                <b>Book an appointment</b>
                <span className="ds">Pick your stylist and time</span>
                <span className="darr" aria-hidden="true"><Icon size={20} d={<path d="M5 12h14M13 6l6 6-6 6" />} /></span>
              </BookLink>
            </motion.div>
            {cards.map(([h, l, s, ic], i) => (
              <motion.a key={l} href={h} className="dcard" onClick={h.startsWith('#') ? (e) => { e.preventDefault(); onClose(); goTo(h) } : undefined}
                target={h.startsWith('#') ? undefined : '_blank'} rel={h.startsWith('#') ? undefined : 'noopener'}
                variants={{ h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }} whileTap={{ scale: 0.98 }}>
                <span className="dtop"><Icon size={20} d={ic} /><span className="dn">{String(i + 1).padStart(2, '0')}</span></span>
                <b>{l}</b><span className="ds">{s}</span>
              </motion.a>
            ))}
          </motion.div>
          <div className="dfoot">
            <a href={'tel:' + PHONE} className="btn outline light-on-dark"><Icon size={18} d={I.phone} />Call</a>
            <a href={MAPS} className="btn outline light-on-dark"><Icon size={18} d={I.pin} />Directions</a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- sections ---------- */
function Header({ status, onMenu }) {
  return (
    <header className="top">
      <a href="#top" aria-label="Versatility Studios home"><img src="img/logo.webp" alt="VRSTLY Studio" className="logo" width="83" height="36" /></a>
      <span className={'status ' + status.tone}><i />{status.label}</span>
      <nav className="deskNav" aria-label="Main">
        {[['Find my stylist', '#match'], ['Team', '#team'], ['Prices', '#menu'], ['Deals', '#deals'], ['The work', '#work'], ['Visit', '#visit'], ['FAQ', '#faq']].map(([l, h]) => <a key={h} href={h}>{l}</a>)}
        <BookLink className="btn deskBook">Book now</BookLink>
      </nav>
      <button className="ib menuBtn" onClick={onMenu} aria-label="Open menu"><Icon size={24} d={<path d="M4 7h16M4 12h16M4 17h10" />} /></button>
    </header>
  )
}

function Hero({ deal }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const ghostY = useTransform(scrollYProgress, [0, 1], ['0%', '-40%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const lines = ['Where versatility', 'meets precision']
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [hidden, setHidden] = useState(false)
  const MS = 5500
  useEffect(() => { const v = () => setHidden(document.hidden); document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v) }, [])
  // only move on once the next photo is fully downloaded and decoded, so a slide never shows half-loaded
  const ready = useRef(new Set([0]))
  useEffect(() => {
    const n = (i + 1) % HERO.length
    if (ready.current.has(n)) return
    const img = new Image(); img.src = HERO[n][0]
    img.decode().then(() => ready.current.add(n)).catch(() => {})
  }, [i])
  useEffect(() => {
    if (reduce || hidden || HERO.length < 2) return
    const t = setInterval(() => { const n = (i + 1) % HERO.length; if (ready.current.has(n)) setI(n) }, MS)
    return () => clearInterval(t)
  }, [i, reduce, hidden])
  return (
    <section className="hero" id="top" ref={ref}>
      {/* photos are never scaled, so they stay pixel-sharp; each new one wipes in over the last */}
      <motion.div className="slides" style={{ y: imgY }}>
        <AnimatePresence initial={false}>
          <motion.img key={HERO[i][0]} src={HERO[i][0]} alt={HERO[i][1]} style={{ objectPosition: HERO[i][2] || 'center' }}
            fetchPriority={i === 0 ? 'high' : undefined} decoding="async" draggable="false"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 0% 100%)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0, transition: { delay: 1.1, duration: 0.01 } }}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }} />
        </AnimatePresence>
      </motion.div>
      <div className="shade" />
      <motion.div className="in" style={{ opacity: fade }}>
        <motion.svg className="ghost" aria-hidden="true" viewBox="0 0 1000 190" preserveAspectRatio="xMinYMid meet" style={{ y: ghostY }} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease }}>
          <text x="2" y="172" textLength="996" lengthAdjust="spacingAndGlyphs">VRSTLY</text>
        </motion.svg>
        {HERO.length > 1 && (
          <div className="dots" role="group" aria-label="Studio photos">
            {HERO.map((h, n) => <button key={h[0]} className={'dot' + (n === i ? ' on' : '')} onClick={() => setI(n)} aria-label={`Photo ${n + 1}: ${h[1]}`} aria-current={n === i} />)}
          </div>
        )}
        <motion.span className="pill" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease }}>
          {deal ? `Today: ${deal[2]} · from $${deal[4]}` : 'Haircuts from $30 · Locs and braids too'}
        </motion.span>
        <h1>
          {lines.map((l, i) => (
            <span className="mask" key={l}><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: 0.35 + i * 0.12, duration: 0.9, ease }}>{l}</motion.span></span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6 }}>
          Downtown Oshawa's home for clean fades, sharp lineups, locs, braids and nails. Barbers, braiders and a nail tech, one studio.
        </motion.p>
        <motion.div className="rate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
          <span className="stars" aria-hidden="true">★★★★★</span><span><b>5.0</b> · 200+ Google reviews</span>
        </motion.div>
        <motion.div className="cta" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.6, ease }}>
          <BookLink className="btn light">Book now</BookLink>
          <a className="btn ghostbtn" href="#match">Find my stylist</a>
        </motion.div>
      </motion.div>
    </section>
  )
}

const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min }

/* drifts on its own; scrolling the page speeds it up and flips its direction */
function Marquee({ items, soft, dir = 1, speed = 2 }) {
  const reduce = useReducedMotion()
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const boost = useTransform(vel, [-1500, 0, 1500], [-3, 0, 3], { clamp: true })
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`)
  const d = useRef(dir)
  const el = useRef(null)
  const inView = useInView(el, { margin: '100px 0px' })
  useAnimationFrame((t, delta) => {
    if (reduce || !inView) return
    const b = boost.get()
    if (b < 0) d.current = -dir; else if (b > 0) d.current = dir
    const step = d.current * speed * (Math.min(delta, 64) / 1000)
    base.set(base.get() + step + step * Math.abs(b))
  })
  return (
    <div ref={el} className={'marq' + (soft ? ' soft' : '')} aria-hidden="true">
      <motion.div className="track" style={{ x }}>
        {[0, 1].map((k) => <div className="set" key={k}>{items.map((t, i) => <span key={t + k}>{t}{toolAt(i)}</span>)}</div>)}
      </motion.div>
    </div>
  )
}

function Matcher({ onPick, onService }) {
  const [need, setNeed] = useState(null)
  const out = useRef(null)
  const list = useMemo(() => (need && need !== 'consult' ? STAFF.filter((s) => s.good.includes(need)) : []), [need])
  const pick = (k) => {
    const next = need === k ? null : k
    setNeed(next)
    if (next) setTimeout(() => out.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 250)
  }
  return (
    <section className="band" id="match">
      <Title kick="Find your person">What are you coming in for?</Title>
      <LayoutGroup id="needs">
        <div className="needs" role="group" aria-label="Choose a service type">
          {NEEDS.map(([k, l, s], i) => (
            <motion.button key={k} className="need" aria-pressed={need === k} onClick={() => pick(k)}
              initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.5, ease }} whileTap={{ scale: 0.96 }}>
              {need === k && <motion.span layoutId="needbg" className="needbg" transition={spring} />}
              <span className="nl"><b>{l}</b><small>{s}</small></span>
            </motion.button>
          ))}
        </div>
      </LayoutGroup>
      <div ref={out} aria-live="polite">
        <AnimatePresence mode="wait">
          {need === 'consult' ? (
            <motion.div key="c" className="consult" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p>Book a 30 minute consultation and plan the look with a stylist. <b>$20.</b></p>
              <div className="two">
                <BookLink className="btn" url={book('D4DDWF5Z34SUMQBMKWTQIE73')}>In person</BookLink>
                <BookLink className="btn outline" url={book('6SY2FAUVOLOI4QYW5CTRWTUR')}>FaceTime</BookLink>
              </div>
            </motion.div>
          ) : need ? (
            <motion.div key={need} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <div className="countrow"><p className="count"><b>{list.length}</b> {list.length === 1 ? 'person does' : 'people do'} this</p><button className="link" onClick={() => setNeed(null)}>Clear</button></div>
              <motion.div className="mgrid" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.05 } } }}>
                {list.map((s) => (
                  <motion.button key={s.name} className="mcard" onClick={() => onPick(s)} variants={{ h: { opacity: 0, y: 18, scale: 0.95 }, s: { opacity: 1, y: 0, scale: 1, transition: spring } }} whileTap={{ scale: 0.96 }}>
                    <Avatar s={s} size={64} /><b>{s.name}</b><span>{ROLE[s.role]}</span>
                  </motion.button>
                ))}
              </motion.div>
            </motion.div>
          ) : (
            <motion.p key="none" className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Pick one and we'll show who to book.</motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

function Team({ onPick }) {
  const [tab, setTab] = useState('all')
  const tabs = [['all', 'Everyone'], ['barber', 'Barbers'], ['braider', 'Braiders'], ['nails', 'Nails']]
  const list = STAFF.filter((s) => tab === 'all' || s.role === tab)
  return (
    <section className="band" id="team">
      <Title kick={`The team · ${STAFF.length}`}>Meet the team</Title>
      <LayoutGroup id="team">
        <div className="tabs" role="tablist" aria-label="Filter team">
          {tabs.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className="tab" onClick={() => setTab(k)}>
              {tab === k && <motion.span layoutId="tabbg" className="tabbg" transition={spring} />}
              <span className="tl">{l}</span>
            </button>
          ))}
        </div>
        <motion.div className="tgrid" layout transition={{ layout: { duration: 0.45, ease } }}>
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((s) => (
              <motion.button key={s.name} className="tcard" onClick={() => onPick(s)} whileTap={{ scale: 0.97 }}
                layout initial={{ opacity: 0, scale: 0.9, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                transition={{ layout: { duration: 0.45, ease }, opacity: { duration: 0.3, delay: 0.1 }, scale: { duration: 0.35, ease, delay: 0.1 }, y: { duration: 0.35, ease, delay: 0.1 } }}>
                <span className="tphoto">
                  {s.photo ? <img src={s.photo} alt={`${s.name}, ${ROLE[s.role].toLowerCase()} at Versatility Studios, Oshawa`} loading="lazy" decoding="async" width="360" height="360" /> : <span className="tab-ab">{s.name.includes(' ') ? s.name.split(' ').map((w) => w[0]).join('') : s.name.slice(0, 2).toUpperCase()}</span>}
                </span>
                <span className="tt"><b>{s.name}</b><span>{ROLE[s.role]}{s.from ? ` · from ${s.from}` : ''}</span></span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
    </section>
  )
}

function Menu({ onService }) {
  const cats = Object.keys(MENU)
  const [cat, setCat] = useState('Haircuts')
  const [q, setQ] = useState('')
  const input = useRef(null)
  const query = q.trim().toLowerCase()
  const rows = query ? cats.flatMap((c) => MENU[c].map((r) => [c, ...r])).filter((r) => (r[1] + ' ' + r[0]).toLowerCase().includes(query)) : MENU[cat].map((r) => [cat, ...r])
  const clear = () => { setQ(''); input.current?.focus() }
  return (
    <section className="band menu" id="menu">
      <Title kick="The menu">Haircut, braid and loc prices</Title>
      <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); input.current?.blur() }}>
        <Icon size={18} d={<><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>} />
        <label className="sr" htmlFor="q">Search services</label>
        <input id="q" ref={input} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && clear()} placeholder="Search fade, retwist, Fulani" />
        <AnimatePresence>{q && <motion.button type="button" className="clear" onClick={clear} aria-label="Clear search" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>×</motion.button>}</AnimatePresence>
      </form>
      <LayoutGroup id="cats">
        <div className="chips" role="tablist" aria-label="Categories">
          {cats.map((c) => {
            const on = !query && c === cat
            return (
              <button key={c} role="tab" aria-selected={on} className="chip" onClick={() => { setCat(c); setQ('') }}>
                {on && <motion.span layoutId="chipbg" className="chipbg" transition={spring} />}<span className="tl">{c}</span>
              </button>
            )
          })}
        </div>
      </LayoutGroup>
      <p className="sr" aria-live="polite">{rows.length} services</p>
      {query && <p className="resultnote">{rows.length} {rows.length === 1 ? 'result' : 'results'} for "{q.trim()}"</p>}
      <div className="svcbox"><div className="svchead" aria-hidden="true"><span>Service</span><span>Starting at</span></div><ul className="svc">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.length ? rows.map((r, i) => (
            <motion.li key={r[0] + r[1]} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.025 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
              <button onClick={() => onService(r)}>
                <span className="sv"><span className="nm">{r[1]}{r[4] === 'deal' && <span className="tag">Deal</span>}</span><span className="du">{r[2]}{query ? ` · ${r[0]}` : ''}</span></span>
                {r[4] === 'deal' ? <span className="pr" aria-label={`$${r[3]} flat`}>${r[3]}<small className="flat">flat</small></span> : <span className="pr" aria-label={`Starting at $${r[3]}`}>${r[3]}<sup>+</sup></span>}
              </button>
            </motion.li>
          )) : <motion.li key="empty" className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Nothing matches "{q.trim()}". <button className="link" onClick={clear}>Clear search</button></motion.li>}
        </AnimatePresence>
      </ul></div>
      <p className="note">All prices are starting prices. Final price depends on your stylist, length and style.</p>
    </section>
  )
}

function Deals({ day }) {
  return (
    <section className="band-wide deals" id="deals">
      <div className="band">
        <Title kick="Every week">Deals</Title>
        <motion.div className="dgrid" initial="h" whileInView="s" viewport={{ once: true, amount: 0.3 }} variants={{ s: { transition: { staggerChildren: 0.1 } } }}>
          {DEALS.map((d) => (
            <motion.div key={d[2]} variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}>
              <BookLink className={'deal' + (d[0] === day ? ' today' : '')}>
                {d[0] === day && <span className="flag">Today</span>}
                <span className="di"><span className="d">{d[1]}</span><span className="dn">{d[2]}</span><span className="dd">{d[3]}</span></span>
                <span className="big">${d[4]}</span>
              </BookLink>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function Lookbook() {
  const [open, setOpen] = useState(null)
  useScrollLock(open !== null)
  const go = useCallback((dir) => setOpen((o) => (o + dir + SHOTS.length) % SHOTS.length), [])
  useEffect(() => {
    if (open === null) return
    const k = (e) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k)
  }, [open, go])
  return (
    <section className="band" id="work">
      <div className="row"><Title kick="Fresh from the chair">The work</Title><a href={IG} className="iglink">Instagram ↗</a></div>
      {/* the whole row reveals together (photos further right are never left hidden) */}
      <motion.div className="rail" initial="h" whileInView="s" viewport={{ once: true, amount: 0.2 }} variants={{ s: { transition: { staggerChildren: 0.06 } } }}>
        {SHOTS.map(([src, alt], i) => (
          <motion.button key={src} className="shot" onClick={() => setOpen(i)} aria-label={'Open photo: ' + alt}
            variants={{ h: { opacity: 0, y: 18 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }} whileTap={{ scale: 0.98 }}>
            <img src={src} alt={`${alt}, Versatility Studios, Oshawa`} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" width="800" height="1000" />
          </motion.button>
        ))}
      </motion.div>
      <AnimatePresence>
        {open !== null && (
          <motion.div className="lightbox" onClick={() => setOpen(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img key={open} src={SHOTS[open][0]} alt={SHOTS[open][1]} onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3, ease }}
                drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.5} onDragEnd={(e, i) => { if (i.offset.x < -60) go(1); else if (i.offset.x > 60) go(-1) }} />
            </AnimatePresence>
            <div className="lbbar" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => go(-1)} aria-label="Previous photo">←</button>
              <span>{open + 1} / {SHOTS.length} · {SHOTS[open][1]}</span>
              <button onClick={() => go(1)} aria-label="Next photo">→</button>
            </div>
            <button className="lbx" onClick={() => setOpen(null)} aria-label="Close photo">×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function Reviews() {
  return (
    <section className="band reviews" id="reviews">
      <div className="revtop">
        <span className="n"><CountUp to={5} decimals={1} /></span>
        <div><div className="stars" aria-hidden="true">★★★★★</div><div className="muted small"><CountUp to={200} suffix="+" /> reviews on Google</div></div>
      </div>
      <div className="rmarq"><div className="rtrack">
        {[0, 1].map((k) => <div className="rset" key={k}>{REVIEWS.map((r) => <div className="rv" key={r[0] + k}><div className="stars" aria-hidden="true">★★★★★</div><p>{r[1]}</p><b>{r[0]}</b></div>)}</div>)}
      </div></div>
      <p className="note">Summaries of Google reviews featured on the studio's site.</p>
      <a className="btn gold revbtn" href={REVIEW_LINK} target="_blank" rel="noopener">Leave a review on Google</a>
    </section>
  )
}

function Visit({ status }) {
  return (
    <section className="band-wide visit" id="visit">
      <div className="band">
        <Title kick="Visit us in downtown Oshawa">88 Centre St N</Title>
        <div className="vgrid">
          <Reveal className="map">
            {CAN_EMBED ? <iframe title="Map to Versatility Studios" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              : <a className="mapfallback" href={MAPS}><span className="pin" /><span>Live Google Map shows here on the hosted site.<br />Tap to open directions.</span></a>}
          </Reveal>
          <div className="vinfo">
            <div className={'openbig ' + status.tone}><i />{status.label}</div>
            <p className="hours">Open every day · <b>{fmt(OPEN)} to {fmt(CLOSE)}</b></p>
            <p className="addr">88 Centre Street North<br />Oshawa, ON L1G 4B6</p>
            <div className="vbtns">
              <a className="btn" href={MAPS}><Icon size={18} d={I.pin} />Directions</a>
              <a className="btn outline" href={'tel:' + PHONE}><Icon size={18} d={I.phone} />Call</a>
              <a className="btn outline" href={'mailto:' + EMAIL}><Icon size={18} d={I.mail} />Email</a>
              <a className="btn outline" href={IG}><Icon size={18} d={I.ig} />Instagram</a>
            </div>
            <p className="muted small">{PHONE_LABEL} · {EMAIL}<br />Credit, debit, Apple Pay and cash.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="band faq" id="faq">
      <Title kick="Good to know">FAQ</Title>
      <div className="qs">
        {FAQ.map(([q, a], i) => (
          <div className="q" key={q}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{q}</span><motion.span className="plus" animate={{ rotate: open === i ? 45 : 0 }} transition={spring}>+</motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} style={{ overflow: 'hidden' }}><p>{a}</p></motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
      <Reveal className="hire">
        <h3>We're hiring</h3>
        <p>We're growing and looking for barbers who value consistency, professionalism and customer service.</p>
        <a className="btn gold" href={'tel:' + PHONE}>Call to apply</a>
      </Reveal>
    </section>
  )
}

function Dock({ hidden }) {
  const { scrollY } = useScroll()
  const [past, setPast] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => { if (!past && v > 420) setPast(true); else if (past && v < 300) setPast(false) })
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 300, damping: 20 }), sy = useSpring(y, { stiffness: 300, damping: 20 })
  const visible = past && !hidden
  return (
    <motion.nav className="dock" aria-label="Quick actions" aria-hidden={!visible} initial={false}
      animate={{ y: visible ? 0 : 140, opacity: visible ? 1 : 0 }} transition={{ type: 'spring', damping: 30, stiffness: 320 }} style={{ pointerEvents: visible ? 'auto' : 'none' }}>
      <a href={'tel:' + PHONE} tabIndex={visible ? 0 : -1}><Icon d={I.phone} /><span>Call</span></a>
      <a href="#visit" tabIndex={visible ? 0 : -1}><Icon d={I.pin} /><span>Map</span></a>
      <motion.div className="dbookwrap" style={coarse ? undefined : { x: sx, y: sy }}
        onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.15); y.set((e.clientY - r.top - r.height / 2) * 0.25) }}
        onPointerLeave={() => { x.set(0); y.set(0) }} whileTap={{ scale: 0.96 }}>
        <BookLink className="dbook">Book now</BookLink>
      </motion.div>
    </motion.nav>
  )
}

/* ---------- app ---------- */
export default function App() {
  const status = useToronto()
  const [person, setPerson] = useState(null)
  const [service, setService] = useState(null)
  const [menu, setMenu] = useState(false)
  const [booking, setBooking] = useState(null)
  const deal = DEALS.find((d) => d[0] === status.day)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  const openBooking = useCallback((url) => { setPerson(null); setService(null); setMenu(false); setBooking(url) }, [])
  const ui = useMemo(() => ({ openBooking }), [openBooking])
  const doers = service ? STAFF.filter((s) => CAT_NEED[service[0]] && s.good.includes(CAT_NEED[service[0]])) : []

  return (
    <UI.Provider value={ui}>
      <motion.div className="progress" style={{ scaleX: progress }} />
      <Header status={status} onMenu={() => setMenu(true)} />
      <Drawer open={menu} onClose={() => setMenu(false)} status={status} />
      <main>
        <Hero deal={deal} />
        <Marquee items={['Fades', 'Lineups', 'Beards', 'Locs', 'Retwists', 'Braids', 'Fulani', 'Kids cuts']} />
        <Matcher onPick={setPerson} />
        <Team onPick={setPerson} />
        <Menu onService={setService} />
        <Deals day={status.day} />
        <Lookbook />
        <Marquee soft dir={-1} items={['88 Centre St N', 'Oshawa', 'Open daily 10am to 8pm', 'Book online', 'Rated 5.0 stars on Google']} />
        <Reviews />
        <Visit status={status} />
        <Faq />
      </main>
      <footer className="foot">
        <img src="img/logo.webp" alt="VRSTLY Studio" className="logo" />
        <p>88 Centre St N, Oshawa, ON L1G 4B6<br />{PHONE_LABEL} · {EMAIL}<br /><a href={IG}>Instagram</a></p>
        <p className="small">© 2026 Versatility Studios. Site by <a href="mailto:victorolatunji@vaolabs.dev">VAO</a></p>
      </footer>
      <Dock hidden={!!(person || service || menu || booking)} />

      <Sheet open={!!person} onClose={() => setPerson(null)} label={person?.name}>
        {person && (
          <div className="prof">
            <div className="ph"><Avatar s={person} size={84} /><div><h3>{person.name}</h3><span className="muted">{ROLE[person.role]}{person.handle ? ` · ${person.handle}` : ''}{person.from ? ` · from ${person.from}` : ''}</span></div></div>
            {person.note && <p className="pnote">{person.note}</p>}
            <div className="plinks">
              {person.links.length ? person.links.map(([l, id]) => <BookLink key={id} className="btn" url={book(id)}>{l}</BookLink>)
                : <><p className="muted small">Nail services aren't listed on Square yet. Call the shop to book with {person.name}.</p><a className="btn" href={'tel:' + PHONE}>Call {PHONE_LABEL}</a></>}
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={!!service} onClose={() => setService(null)} label={service?.[1]}>
        {service && (
          <div className="prof">
            <p className="kick">{service[0]}</p>
            <h3>{service[1]}</h3>
            <p className="srow"><span>{service[2]}</span><b>From ${service[3]}</b></p>
            {doers.length > 0 && (<>
              <p className="muted small">Book with:</p>
              <div className="whos">{doers.map((s) => (
                <motion.div key={s.name} whileTap={{ scale: 0.94 }}><BookLink className="who" url={book(s.links[0]?.[1])}><Avatar s={s} size={56} /><span className="wn" title={s.name}>{s.name}</span></BookLink></motion.div>
              ))}</div>
            </>)}
            <BookLink className="btn full" url={book(service[5])}>{service[5] ? 'Book this consultation' : 'Book now'}</BookLink>
          </div>
        )}
      </Sheet>

      <BookingModal url={booking} onClose={() => setBooking(null)} />
    </UI.Provider>
  )
}
