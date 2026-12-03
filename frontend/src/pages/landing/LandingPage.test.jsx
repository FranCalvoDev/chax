import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import LandingPage from './LandingPage.jsx'

function renderLanding () {
  return render(<MemoryRouter><LandingPage /></MemoryRouter>)
}

describe('LandingPage', () => {
  it('tiene un único h1 con el titular', () => {
    renderLanding()
    const headings = screen.getAllByRole('heading', { level: 1 })
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent('Cada conversación, en su lugar')
  })

  it('lleva a crear cuenta o a ingresar desde la cabecera, la portada y el cierre', () => {
    renderLanding()
    const create = screen.getAllByRole('link', { name: /Crear mi espacio/ })
    expect(create).toHaveLength(2) // portada y cierre
    create.forEach(link => expect(link).toHaveAttribute('href', '/register'))

    const login = [
      ...screen.getAllByRole('link', { name: 'Ya tengo cuenta' }),
      ...screen.getAllByRole('link', { name: 'Ingresar' })
    ]
    expect(login.length).toBeGreaterThanOrEqual(3)
    login.forEach(link => expect(link).toHaveAttribute('href', '/login'))
  })

  it('cada sección tiene nombre para los lectores de pantalla', () => {
    renderLanding()
    expect(screen.getByRole('region', { name: 'Tres pasos y tu equipo ya está hablando.' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Lo que importa, sin vueltas.' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Armá tu primer espacio de trabajo.' })).toBeInTheDocument()
  })

  it('los links de ancla (incluido "Saltar al contenido") apuntan a elementos que existen', () => {
    renderLanding()
    const anchors = [...document.querySelectorAll('a[href^="#"]')]
    expect(anchors.length).toBeGreaterThanOrEqual(3)
    anchors.forEach(anchor => expect(document.getElementById(anchor.getAttribute('href').slice(1))).not.toBeNull())
  })

  it('explica el proceso en una lista de tres pasos', () => {
    renderLanding()
    expect(document.querySelectorAll('ol.steps > li')).toHaveLength(3)
  })

  it('el enlace al código abre en otra pestaña sin darle acceso a la ventana original', () => {
    renderLanding()
    const link = screen.getByRole('link', { name: 'Código en GitHub' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
  })
})
