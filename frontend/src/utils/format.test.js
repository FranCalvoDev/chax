import { afterEach, describe, expect, it, vi } from 'vitest'
import { colorFor, formatDay, formatTime, initials, plural } from './format.js'

describe('initials', () => {
  it('usa la primera letra del nombre y del apellido', () => {
    expect(initials('Lucía Fernández')).toBe('LF')
    expect(initials('  martín  ')).toBe('M')
    expect(initials('Ana María Gómez')).toBe('AG')
  })

  it('devuelve "?" sin nombre', () => {
    expect(initials('')).toBe('?')
    expect(initials()).toBe('?')
  })
})

describe('colorFor', () => {
  it('es estable: el mismo nombre siempre da el mismo color', () => {
    expect(colorFor('Sofía')).toBe(colorFor('Sofía'))
    expect(colorFor('Sofía')).toMatch(/^#[0-9a-f]{6}$/)
  })
})

describe('formatTime', () => {
  it('usa formato de 24 horas', () => {
    expect(formatTime(new Date(2026, 0, 5, 15, 7))).toBe('15:07')
    expect(formatTime(new Date(2026, 0, 5, 0, 30))).toBe('00:30')
  })
})

describe('formatDay', () => {
  afterEach(() => vi.useRealTimers())

  it('dice Hoy, Ayer o la fecha con mayúscula inicial', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 3, 12, 0))
    expect(formatDay(new Date(2026, 11, 3, 8, 0))).toBe('Hoy')
    expect(formatDay(new Date(2026, 11, 2, 23, 59))).toBe('Ayer')
    expect(formatDay(new Date(2026, 10, 28, 10, 0))).toBe('Sábado, 28 de noviembre')
  })
})

describe('plural', () => {
  it('elige singular o plural según la cantidad', () => {
    expect(plural(1, 'canal', 'canales')).toBe('1 canal')
    expect(plural(3, 'canal', 'canales')).toBe('3 canales')
  })
})
