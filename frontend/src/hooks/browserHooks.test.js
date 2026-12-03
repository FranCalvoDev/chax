import { afterEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useTheme } from './useTheme.js'
import { APP_TITLE, useDocumentTitle } from './useDocumentTitle.js'

describe('useTheme', () => {
  afterEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('sigue al sistema por defecto', () => {
    const { result } = renderHook(() => useTheme())
    expect(result.current[0]).toBe('system')
    expect(document.documentElement.dataset.theme).toBeUndefined()
  })

  it('fija el tema elegido en <html> y lo recuerda', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current[1]('dark'))
    expect(result.current[0]).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('chax-theme')).toBe('dark')

    act(() => result.current[1]('system'))
    expect(document.documentElement.dataset.theme).toBeUndefined()
    expect(localStorage.getItem('chax-theme')).toBeNull()
  })
})

describe('useDocumentTitle', () => {
  it('pone "<título> · Chax" y vuelve al genérico al desmontar', () => {
    const { rerender, unmount } = renderHook(({ title }) => useDocumentTitle(title), { initialProps: { title: '#general' } })
    expect(document.title).toBe('#general · Chax')
    rerender({ title: '(2) #general' })
    expect(document.title).toBe('(2) #general · Chax')
    unmount()
    expect(document.title).toBe(APP_TITLE)
  })

  it('con null no toca el título', () => {
    document.title = 'otro'
    renderHook(() => useDocumentTitle(null))
    expect(document.title).toBe('otro')
  })
})
