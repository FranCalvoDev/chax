import { describe, expect, it } from 'vitest'
import { groupByDay } from './groupMessages.js'

const ana = { id: 'u1', name: 'Ana' }
const leo = { id: 'u2', name: 'Leo' }
const msg = (id, author, date) => ({ id, author, content: id, createdAt: date.toISOString() })

describe('groupByDay', () => {
  it('devuelve una lista vacía sin mensajes', () => {
    expect(groupByDay([])).toEqual([])
  })

  it('separa por día y agrupa al mismo autor dentro de 5 minutos', () => {
    const days = groupByDay([
      msg('a', ana, new Date(2026, 0, 1, 10, 0)),
      msg('b', ana, new Date(2026, 0, 1, 10, 3)), // mismo autor, 3 min → agrupado
      msg('c', ana, new Date(2026, 0, 1, 10, 9)), // 6 min después → nuevo bloque
      msg('d', leo, new Date(2026, 0, 1, 10, 10)), // otro autor → nuevo bloque
      msg('e', leo, new Date(2026, 0, 2, 9, 0)) // otro día
    ])

    expect(days).toHaveLength(2)
    expect(days[0].items.map(item => [item.message.id, item.grouped])).toEqual([
      ['a', false], ['b', true], ['c', false], ['d', false]
    ])
    expect(days[1].items).toEqual([expect.objectContaining({ grouped: false })])
  })

  it('no agrupa al cruzar la medianoche aunque pasen pocos minutos', () => {
    const days = groupByDay([
      msg('a', ana, new Date(2026, 0, 1, 23, 58)),
      msg('b', ana, new Date(2026, 0, 2, 0, 1))
    ])
    expect(days).toHaveLength(2)
    expect(days[1].items[0].grouped).toBe(false)
  })

  it('no agrupa mensajes de usuarios eliminados entre sí', () => {
    const days = groupByDay([
      msg('a', null, new Date(2026, 0, 1, 10, 0)),
      msg('b', null, new Date(2026, 0, 1, 10, 1))
    ])
    expect(days[0].items[1].grouped).toBe(false)
  })
})
