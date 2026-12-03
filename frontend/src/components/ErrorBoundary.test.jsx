import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ErrorBoundary } from './ErrorBoundary.jsx'

function Broken () {
  throw new Error('boom')
}

describe('ErrorBoundary', () => {
  it('muestra el contenido cuando no hay errores', () => {
    render(<ErrorBoundary resetKey="/"><p>todo bien</p></ErrorBoundary>)
    expect(screen.getByText('todo bien')).toBeInTheDocument()
  })

  it('reemplaza la pantalla rota por un aviso con Recargar', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<ErrorBoundary resetKey="/"><Broken /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent('Algo se rompió en esta pantalla')
    expect(screen.getByRole('button', { name: 'Recargar' })).toBeInTheDocument()
  })

  it('se recupera al cambiar de ruta', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { rerender } = render(<ErrorBoundary resetKey="/a"><Broken /></ErrorBoundary>)
    rerender(<ErrorBoundary resetKey="/b"><p>otra pantalla</p></ErrorBoundary>)
    expect(screen.getByText('otra pantalla')).toBeInTheDocument()
  })
})
