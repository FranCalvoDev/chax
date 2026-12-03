import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App.jsx'
import { useAuth } from './context/AuthContext.jsx'

vi.mock('./context/AuthContext.jsx', () => ({ useAuth: vi.fn() }))
// "Mis espacios" pide datos a la API: acá sólo importa que se elija esta pantalla
vi.mock('./pages/HomePage.jsx', async () => {
  const { createElement } = await import('react')
  return { default: () => createElement('p', null, 'Mis espacios (stub)') }
})

function renderAt (path, status) {
  vi.mocked(useAuth).mockReturnValue({ status, user: null, sessionNotice: null })
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

describe('ruta "/"', () => {
  beforeEach(() => vi.clearAllMocks())

  it('sin sesión muestra la portada', async () => {
    renderAt('/', 'guest')
    expect(await screen.findByRole('heading', { level: 1, name: /Cada conversación/ })).toBeInTheDocument()
    expect(screen.queryByText('Mis espacios (stub)')).not.toBeInTheDocument()
  })

  it('con sesión muestra "Mis espacios" y no la portada', async () => {
    renderAt('/', 'authenticated')
    expect(await screen.findByText('Mis espacios (stub)')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: /Cada conversación/ })).not.toBeInTheDocument()
  })

  it('mientras valida la sesión guardada no muestra ninguna de las dos', () => {
    renderAt('/', 'checking')
    expect(screen.getByText('Verificando tu sesión…')).toBeInTheDocument()
    expect(screen.queryByText('Mis espacios (stub)')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })
})

describe('rutas privadas', () => {
  it('sin sesión mandan al login (la portada es sólo "/")', async () => {
    renderAt('/profile', 'guest')
    expect(await screen.findByRole('heading', { name: 'Iniciá sesión' })).toBeInTheDocument()
  })
})
