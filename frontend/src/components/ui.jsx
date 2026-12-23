import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import happy from '../assets/mascot/happy.png'
import wink from '../assets/mascot/wink.png'
import smile from '../assets/mascot/smile.png'
import sleepy from '../assets/mascot/sleepy.png'
import { GRADE_BANDS, gradeTier } from '../lib/academic'

/* ---------- icons (24px grid, 1.75 stroke) ---------- */
const PATHS = {
  home: <><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.8V20h13V9.8" /><path d="M10 20v-5.5h4V20" /></>,
  layers: <><path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5Z" /><path d="m3.5 12 8.5 4.5 8.5-4.5" /><path d="m3.5 16 8.5 4.5 8.5-4.5" /></>,
  route: <><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8.2 18h6.3a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7H15.8" /></>,
  sliders: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  user: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c.8-3.8 3.7-5.8 7.5-5.8s6.7 2 7.5 5.8" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  chevR: <path d="m9.5 6 6 6-6 6" />,
  chevD: <path d="m6 9.5 6 6 6-6" />,
  trend: <><path d="m3.5 16.5 5.5-5.5 3.5 3.5 7-8" /><path d="M15 6.5h5v5" /></>,
  flag: <><path d="M6 20.5V4" /><path d="M6 5h11l-2.2 3.5L17 12H6" /></>,
  edit: <><path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>,
  trash: <><path d="M4.5 7h15M10 7V4.5h4V7" /><path d="M6.5 7l.8 12.5h9.4L17.5 7" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 8v.01" /></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="m4 8 8 5.5L20 8" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>,
  download: <><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M5 19.5h14" /></>,
  logout: <><path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10" /><path d="M14.5 8 19 12l-4.5 4M19 12H9.5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
  spark: <path d="M12 3.5c.7 4.6 2.4 6.3 7 7-4.6.7-6.3 2.4-7 7-.7-4.6-2.4-6.3-7-7 4.6-.7 6.3-2.4 7-7Z" />,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" /></>,
  trophy: <><path d="M8 4.5h8v5a4 4 0 0 1-8 0v-5Z" /><path d="M8 6.5H5.2c0 3 1.2 4.6 3.2 4.9M16 6.5h2.8c0 3-1.2 4.6-3.2 4.9" /><path d="M12 13.5V17M8.5 19.5h7M10 17h4" /></>,
  lock2: <><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>,
  alert: <><path d="M12 4 3.5 19h17L12 4Z" /><path d="M12 10v4M12 16.8v.01" /></>,
  table: <><rect x="4" y="5" width="16" height="14" rx="2.5" /><path d="M4 10h16M10 10v9" /></>,
  history: <><path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5" /><path d="M4 4v4.5h4.5" /><path d="M12 8v4.2l2.8 1.8" /></>,
  book: <><path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.5Z" /><path d="M5 17a3 3 0 0 1 3-3h10.5" /></>,
}
export function Icon({ name, size = 20, className = '' }) {
  return <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name]}</svg>
}

/* ---------- mascot ---------- */
const IMG = { happy, wink, smile, sleepy }
const SPARKS = Array.from({ length: 7 }, (_, i) => ({ a: (i / 7) * Math.PI * 2 - 1.2, d: 38 + (i % 3) * 10 }))
export function Mascot({ kind = 'wink', size = 96, hop = true, className = '', alt = '' }) {
  const [burst, setBurst] = useState(0)
  return (
    <span className={`mascot${hop ? ' mascot-hop' : ''} ${className}`} style={{ width: size }} onClick={() => hop && setBurst((n) => n + 1)}>
      <img src={IMG[kind]} alt={alt} draggable="false" />
      {burst > 0 && (
        <span className="sparks" key={burst} aria-hidden="true">
          {SPARKS.map((s, i) => (
            <i key={i} style={{ '--dx': `${Math.cos(s.a) * s.d}px`, '--dy': `${Math.sin(s.a) * s.d}px`, '--c': i % 2 ? 'var(--pink-400)' : 'var(--purple-500)' }} />
          ))}
        </span>
      )}
    </span>
  )
}

/* ---------- small controls ---------- */
// The highlight behind the chosen tab. It finds the active item in its parent and glides to it.
export function Glide({ on }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const pill = ref.current
    const box = pill?.parentElement
    if (!box) return undefined
    const place = () => {
      const item = box.querySelector("[aria-current='page'], [aria-pressed='true']")
      if (!item || !item.offsetWidth) { pill.style.opacity = 0; return }
      let x = 0
      let y = 0
      for (let el = item; el && el !== box; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop }
      Object.assign(pill.style, { opacity: 1, width: `${item.offsetWidth}px`, height: `${item.offsetHeight}px`, transform: `translate(${x}px, ${y}px)` })
    }
    place()
    const frame = requestAnimationFrame(() => pill.classList.add('ready')) // no glide on first paint
    const watch = new ResizeObserver(place)
    watch.observe(box)
    return () => { cancelAnimationFrame(frame); watch.disconnect() }
  }, [on])
  return <i className="glide" ref={ref} aria-hidden="true" />
}
export function Seg({ value, onChange, options, label }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      <Glide on={value} />
      {options.map((o) => (
        <button key={o.value} type="button" className={value === o.value ? 'on' : ''} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}
export function Switch({ checked, onChange, label }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch${checked ? ' on' : ''}`} onClick={() => onChange(!checked)}><span /></button>
}
export function Chip({ tone = 'lav', icon, children }) {
  return <span className={`chip chip-${tone}`}>{icon && <Icon name={icon} size={14} />}{children}</span>
}
export function Stepper({ value, onChange, step = 1, min = 0, max = 100, format = (v) => v, label }) {
  const set = (v) => onChange(Math.round(Math.min(max, Math.max(min, v)) * 100) / 100)
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} onClick={() => set(value - step)} disabled={value <= min}><Icon name="minus" size={16} /></button>
      <output>{format(value)}</output>
      <button type="button" aria-label={`Increase ${label}`} onClick={() => set(value + step)} disabled={value >= max}><Icon name="plus" size={16} /></button>
    </div>
  )
}
export function GradeBadge({ grade, size = 'md' }) {
  const band = GRADE_BANDS.find((b) => b.grade === grade) || GRADE_BANDS[GRADE_BANDS.length - 1]
  return <span className={`grade tier-${gradeTier(band)}${grade === 'A+' ? ' top' : ''} grade-${size}`}>{grade}</span>
}
export function Ring({ done, total, size = 44 }) {
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  return (
    <span className="ring" style={{ width: size, height: size }} role="img" aria-label={`${done} of ${total} marks entered`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--lav-200)" strokeWidth="4" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--purple-chart)" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(done / total) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <b>{done}/{total}</b>
    </span>
  )
}

/* ---------- dialog + confetti ---------- */
export function Modal({ onClose, children, label, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    ref.current?.querySelector('button, input, [tabindex]')?.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [onClose])
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`dialog${wide ? ' dialog-wide' : ''}`} role="dialog" aria-modal="true" aria-label={label} ref={ref}>
        <button className="dialog-x" type="button" aria-label="Close" onClick={onClose}><Icon name="close" size={18} /></button>
        {children}
      </div>
    </div>
  )
}
const COLORS = ['var(--pink-400)', 'var(--purple-500)', 'var(--plum-800)', 'var(--gold)', 'var(--lav-300)']
// Fixed spread (no randomness at render time), so it looks the same every time it fires.
const jitter = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
export function Confetti({ count = 34 }) {
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + jitter(i, 1) * 0.4
    const d = 110 + jitter(i, 2) * 120
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d - 60, rot: Math.round(jitter(i, 3) * 540 - 270), c: COLORS[i % COLORS.length], w: 6 + Math.round(jitter(i, 4) * 6), delay: Math.round(jitter(i, 5) * 120) }
  }), [count])
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => <i key={i} style={{ '--dx': `${b.dx}px`, '--dy': `${b.dy}px`, '--rot': `${b.rot}deg`, '--c': b.c, width: b.w, height: b.w * 1.6, animationDelay: `${b.delay}ms` }} />)}
    </div>
  )
}
