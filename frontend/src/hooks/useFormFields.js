import { useCallback, useState } from 'react'

/**
 * Estado de un formulario controlado.
 *   const { values, bind, setValues, reset } = useFormFields({ email: '' })
 *   <input {...bind('email')} />
 */
export function useFormFields (initialValues) {
  const [values, setValues] = useState(initialValues)

  const handleChange = useCallback(event => {
    const { name, value } = event.target
    setValues(previous => ({ ...previous, [name]: value }))
  }, [])

  const bind = name => ({ name, value: values[name] ?? '', onChange: handleChange })
  const reset = useCallback(() => setValues(initialValues), [initialValues])

  return { values, setValues, bind, reset }
}
