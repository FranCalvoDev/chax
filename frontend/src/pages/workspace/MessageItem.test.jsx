import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MessageItem } from './MessageItem.jsx'

const base = {
  id: 'm1',
  author: { id: 'u1', name: 'Lucía Fernández' },
  createdAt: new Date(2026, 0, 1, 9, 5).toISOString(),
  edited: false
}

function renderMessage ({ message, ...props } = {}) {
  return render(
    <MessageItem
      message={{ ...base, content: 'hola', ...message }}
      grouped={false}
      isOwn={false}
      canModerate={false}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      {...props}
    />
  )
}

describe('MessageItem', () => {
  it('muestra autor, hora y contenido', () => {
    renderMessage()
    expect(screen.getByRole('article', { name: 'Lucía Fernández, 09:05' })).toBeInTheDocument()
    expect(screen.getByText('hola')).toBeInTheDocument()
  })

  it('convierte los links en enlaces que abren en otra pestaña', () => {
    renderMessage({ message: { content: 'el doc: https://chax.app/plan.' } })
    const link = screen.getByRole('link', { name: 'https://chax.app/plan' })
    expect(link).toHaveAttribute('href', 'https://chax.app/plan')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
  })

  it('no interpreta HTML ni linkea javascript:', () => {
    renderMessage({ message: { content: '<img src=x onerror=alert(1)> javascript:alert(1)' } })
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText(/<img src=x/)).toBeInTheDocument()
  })

  it('sólo ofrece editar los mensajes propios', () => {
    renderMessage({ isOwn: true })
    expect(screen.getByRole('button', { name: 'Editar mensaje' })).toBeInTheDocument()
  })

  it('a un moderador le ofrece borrar pero no editar mensajes ajenos', () => {
    renderMessage({ canModerate: true })
    expect(screen.queryByRole('button', { name: 'Editar mensaje' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Eliminar mensaje' })).toBeInTheDocument()
  })
})
