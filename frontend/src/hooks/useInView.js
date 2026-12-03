import { useEffect, useRef, useState } from 'react'

/**
 * Dice si un elemento está a la vista:
 *   const [ref, inView] = useInView({ once: true })
 *   <div ref={ref} className={inView ? 'is-in' : ''} />
 *
 * Con `once` se queda en true después de la primera vez (para revelar contenido).
 * Sin IntersectionObserver (navegadores muy viejos, tests) devuelve siempre true,
 * así nada queda escondido.
 */
export function useInView ({ once = false, rootMargin = '0px', threshold = 0 } = {}) {
  const ref = useRef(null)
  const supported = typeof IntersectionObserver !== 'undefined'
  const [inView, setInView] = useState(!supported)

  useEffect(() => {
    const node = ref.current
    if (!node || !supported) return
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting)
      if (entry.isIntersecting && once) observer.disconnect()
    }, { rootMargin, threshold })
    observer.observe(node)
    return () => observer.disconnect()
  }, [once, rootMargin, threshold, supported])

  return [ref, inView]
}
