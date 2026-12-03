import { useEffect } from 'react'

export const APP_TITLE = 'Chax · Conversaciones de equipo'

/**
 * Título de la pestaña: "<título> · Chax". Con null no toca nada (útil cuando
 * un componente hijo es el que decide el título). Al desmontar vuelve al genérico.
 */
export function useDocumentTitle (title) {
  useEffect(() => {
    if (title == null) return
    document.title = title ? `${title} · Chax` : APP_TITLE
    return () => { document.title = APP_TITLE }
  }, [title])
}
