import { describe, expect, it } from 'vitest'
import { splitLinks } from './linkify.js'

const links = content => splitLinks(content).filter(part => part.type === 'link')

describe('splitLinks', () => {
  it('deja el texto sin links como un solo segmento', () => {
    expect(splitLinks('hola equipo')).toEqual([{ type: 'text', text: 'hola equipo' }])
    expect(splitLinks('')).toEqual([])
  })

  it('separa texto y link, conservando todo el texto original', () => {
    const content = 'mirá https://chax.app/docs y avisá'
    const parts = splitLinks(content)
    expect(parts.map(part => part.text).join('')).toBe(content)
    expect(links(content)).toEqual([{ type: 'link', text: 'https://chax.app/docs', href: 'https://chax.app/docs' }])
  })

  it('no se lleva la puntuación final de la oración', () => {
    expect(links('andá a https://a.com/x.')[0].text).toBe('https://a.com/x')
    expect(links('¿viste https://a.com?')[0].text).toBe('https://a.com')
    expect(links('(ver https://a.com/b)')[0].text).toBe('https://a.com/b')
  })

  it('respeta paréntesis que son parte del link', () => {
    expect(links('https://es.wikipedia.org/wiki/Mate_(bebida)')[0].text).toBe('https://es.wikipedia.org/wiki/Mate_(bebida)')
  })

  it('completa https:// en los links que empiezan con www.', () => {
    expect(links('www.chax.app')[0]).toMatchObject({ text: 'www.chax.app', href: 'https://www.chax.app/' })
  })

  it('nunca linkea esquemas peligrosos ni cosas que no son URLs', () => {
    expect(links('javascript:alert(1)')).toEqual([])
    expect(links('data:text/html,<b>x</b>')).toEqual([])
    expect(links('archivo.js y config.json')).toEqual([])
  })

  it('encuentra varios links en el mismo mensaje', () => {
    expect(links('http://a.com y https://b.com').map(link => link.text)).toEqual(['http://a.com', 'https://b.com'])
  })
})
