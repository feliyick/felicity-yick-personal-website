import { useEffect, useRef, useState } from 'react'

/* Click any <img data-zoom> or silent looping <video data-zoom> to open it in a floating panel. Esc, the backdrop or × closes it. */
export default function Lightbox() {
  const [shot, setShot] = useState(null)
  const closeRef = useRef(null)
  const openerRef = useRef(null)

  useEffect(() => {
    const open = (img) => {
      openerRef.current = img
      const cap = img.closest('figure')?.querySelector('figcaption')?.textContent || ''
      setShot({ src: img.currentSrc || img.src, alt: img.alt || img.getAttribute('aria-label') || '', cap, video: img.tagName === 'VIDEO', poster: img.poster })
    }
    const onClick = (e) => { const img = e.target.closest?.('[data-zoom]'); if (img) open(img) }
    const onKey = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-zoom]')) { e.preventDefault(); open(e.target) }
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey) }
  }, [])

  useEffect(() => {
    if (!shot) return
    const onKey = (e) => { if (e.key === 'Escape') setShot(null) }
    document.addEventListener('keydown', onKey)
    document.documentElement.classList.add('lb-open')
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('lb-open')
      openerRef.current?.focus({ preventScroll: true })
    }
  }, [shot])

  if (!shot) return null
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label={shot.alt || 'Expanded image'} onClick={() => setShot(null)} data-cursor="close">
      <figure className="lb-panel" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="lb-x" onClick={() => setShot(null)} aria-label="Close">×</button>
        {shot.video
          ? <video src={shot.src} poster={shot.poster} autoPlay loop muted playsInline aria-label={shot.alt} />
          : <img src={shot.src} alt={shot.alt} />}
        {shot.cap && <figcaption>{shot.cap}</figcaption>}
      </figure>
    </div>
  )
}
