import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Composer } from './Composer.jsx'

function setup (onSend = vi.fn().mockResolvedValue()) {
  render(<Composer channelName="general" onSend={onSend} />)
  return { onSend, input: screen.getByLabelText('Mensaje para #general'), user: userEvent.setup() }
}

describe('Composer', () => {
  it('Enter envía el texto sin espacios de más y vacía la caja', async () => {
    const { onSend, input, user } = setup()
    await user.type(input, '  hola equipo  {Enter}')
    expect(onSend).toHaveBeenCalledWith('hola equipo')
    expect(input).toHaveValue('')
  })

  it('Shift+Enter hace un salto de línea en vez de enviar', async () => {
    const { onSend, input, user } = setup()
    await user.type(input, 'línea 1{Shift>}{Enter}{/Shift}línea 2')
    expect(onSend).not.toHaveBeenCalled()
    expect(input).toHaveValue('línea 1\nlínea 2')
  })

  it('no envía mensajes vacíos y deshabilita el botón', async () => {
    const { onSend, input, user } = setup()
    await user.type(input, '   {Enter}')
    expect(onSend).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled()
  })

  it('si el envío falla, muestra el error y conserva el texto', async () => {
    const { input, user } = setup(vi.fn().mockRejectedValue(new Error('No hay conexión')))
    await user.type(input, 'importante{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay conexión')
    expect(input).toHaveValue('importante')
  })
})
