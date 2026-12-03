import { useEffect, useRef, useState } from 'react'

/* Click any <img data-zoom> or silent looping <video data-zoom> to open it in a floating panel.
   Inside a .gallery or a Switcher (.switch-stack), ← → (keys or on-screen buttons) step through its items.
   Esc, the backdrop or × closes it. */

// 9×7 pixel arrow pointing right; mirrored for "previous"
const Arrow = ({ flip }) => (
  <svg viewBox="0 0 9 7" width="18" height="14" shape-rendering="crispEdges" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path fill="currentColor" d="M5 0h1v1h1v1h1v1h1v1H8v1H7v1H6v1H5V5H0V2h5z" />
  </svg>
)

const describe = (el) => ({
  src: el.currentSrc || el.src,
  alt: el.alt || el.getAttribute('aria-label') || '',
  // Switcher images carry their tab name (data-label), e.g. "Golden hour · Same street, one switch."
  cap: [el.dataset.label, el.closest('figure')?.querySelector(':scope > figcaption')?.textContent].filter(Boolean).join(' · '),
  video: el.tagName === 'VIDEO',
  poster: el.poster,
})

export default function Lightbox() {
  const [set, setSet] = useState(null) // { items: Element[], i }
  const panelRef = useRef(null)
  const lastRef = useRef(null)

  useEffect(() => {
    const open = (el) => {
      const group = el.closest('.gallery, .switch-stack')
      const items = group ? [...group.querySelectorAll('[data-zoom]')] : [el]
      setSet({ items, i: Math.max(0, items.indexOf(el)) })
    }
    const onClick = (e) => { const el = e.target.closest?.('[data-zoom]'); if (el) open(el) }
    const onKey = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-zoom]')) { e.preventDefault(); open(e.target) }
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey) }
  }, [])

  const isOpen = !!set
  const count = set?.items.length || 0
  const step = (d) => setSet((s) => (s && s.items.length > 1 ? { ...s, i: (s.i + d + s.items.length) % s.items.length } : s))
  const close = () => setSet(null)

  if (set) lastRef.current = set.items[set.i]

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    }
    document.addEventListener('keydown', onKey)
    document.documentElement.classList.add('lb-open')
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('lb-open')
      // back to the item you were last looking at (or a Switcher's visible image, since hidden ones can't take focus)
      const last = lastRef.current
      const target = last?.getAttribute('aria-hidden') === 'true' ? last.closest('.switch-stack')?.querySelector('.on') : last
      target?.focus({ preventScroll: true })
    }
  }, [isOpen])

  // preload neighbours so arrowing feels instant
  useEffect(() => {
    if (!set || count < 2) return
    ;[1, -1].forEach((d) => {
      const el = set.items[(set.i + d + count) % count]
      if (el.tagName === 'IMG') new Image().src = el.currentSrc || el.src
    })
  }, [set, count])

  if (!set) return null
  const shot = describe(set.items[set.i])
  const multi = count > 1
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label={shot.alt || 'Expanded image'} onClick={close} data-cursor="close">
      <figure ref={panelRef} tabIndex={-1} className="lb-panel" onClick={(e) => e.stopPropagation()}>
        <button className="lb-x" onClick={close} aria-label="Close">
          <svg viewBox="0 0 7 7" width="14" height="14" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z" /></svg>
        </button>
        {shot.video
          ? <video key={shot.src} src={shot.src} poster={shot.poster} autoPlay loop muted playsInline aria-label={shot.alt} />
          : <img key={shot.src} src={shot.src} alt={shot.alt} />}
        {(shot.cap || multi) && (
          <figcaption>
            {multi && <span className="lb-count">{set.i + 1} / {count}</span>}
            {shot.cap}
          </figcaption>
        )}
        {multi && <>
          <button className="lb-nav lb-prev" onClick={() => step(-1)} aria-label="Previous image"><Arrow flip /></button>
          <button className="lb-nav lb-next" onClick={() => step(1)} aria-label="Next image"><Arrow /></button>
        </>}
      </figure>
    </div>
  )
}
