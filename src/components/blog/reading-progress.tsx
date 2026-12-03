'use client'

import { useEffect, useRef } from 'react'

/**
 * Línea fija arriba de la pantalla que avanza con la lectura de `target`:
 * 0 cuando su inicio llega al borde superior, 1 cuando su final llega al inferior.
 */
export function ReadingProgress({ target }: { target: string }) {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0

    function update() {
      frame = 0
      const element = document.querySelector(target)
      const bar = barRef.current
      if (!element || !bar) return
      const { top, height } = element.getBoundingClientRect()
      const distance = height - window.innerHeight
      const progress = distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : top <= 0 ? 1 : 0
      bar.style.transform = `scaleX(${progress})`
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [target])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-70 h-1">
      <div ref={barRef} className="h-full origin-left bg-orange-500" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}
