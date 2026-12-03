import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => cleanup())

// jsdom no trae matchMedia (lo usan el Composer y el scroll suave)
if (!window.matchMedia) {
  window.matchMedia = vi.fn(query => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  }))
}
