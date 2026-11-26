import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Carga datos al montar (y cuando cambian las dependencias).
 * Ignora respuestas viejas si las dependencias cambiaron mientras tanto.
 *
 *   const { data, error, loading, reload, setData } = useAsync(() => api.list(), [id])
 */
export function useAsync (asyncFn, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const requestId = useRef(0)
  const fnRef = useRef(asyncFn)
  fnRef.current = asyncFn

  const run = useCallback(async ({ silent = false } = {}) => {
    const id = ++requestId.current
    if (!silent) setState(previous => ({ ...previous, loading: true, error: null }))
    try {
      const data = await fnRef.current()
      if (id === requestId.current) setState({ data, error: null, loading: false })
      return data
    } catch (error) {
      if (id === requestId.current) setState(previous => ({ ...previous, error, loading: false }))
      return undefined
    }
  }, [])

  useEffect(() => {
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const setData = useCallback(updater => {
    // Un cambio local invalida cualquier recarga en curso (evita que una respuesta vieja lo pise)
    requestId.current++
    setState(previous => ({
      ...previous,
      data: typeof updater === 'function' ? updater(previous.data) : updater
    }))
  }, [])

  return { ...state, reload: run, setData }
}

/**
 * Ejecuta una acción (submit de formulario, borrar, etc) manejando loading y error.
 *
 *   const { run, loading, error } = useAction(values => api.create(values))
 */
export function useAction (actionFn) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const fnRef = useRef(actionFn)
  fnRef.current = actionFn

  const run = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      return await fnRef.current(...args)
    } catch (caught) {
      setError(caught)
      throw caught
    } finally {
      setLoading(false)
    }
  }, [])

  return { run, loading, error, setError }
}
