// @vitest-environment happy-dom
// The brand source and its components (OpenSpec change sidebar-v2, design D2, D3).
import { describe, expect, it } from 'vitest'
import source from './brand.svg?raw'
import { BrandMark, BrandWordmark, brandSymbol } from './Brand'
import { render } from '../test-utils'

describe('brand.svg', () => {
  it('stays under 2 KB with the licence note', () => {
    expect(new TextEncoder().encode(source).length).toBeLessThan(2048)
    expect(source).toContain('AGPL-3.0')
  })

  it('holds the mono and colour symbols and no text', () => {
    const doc = new DOMParser().parseFromString(source, 'image/svg+xml')
    expect([...doc.querySelectorAll('symbol')].map((s) => s.id)).toEqual(['mono', 'colour'])
    expect(doc.querySelector('text')).toBeNull()
    expect(brandSymbol(source, 'mono').viewBox).toBe('0 0 24 24')
    expect(brandSymbol(source, 'colour').viewBox).toBe('0 0 64 64')
  })

  // The Kheyal geometric horizon + awareness ring mark.
  const HORIZON = 'M5 17.5h14M6.5 14a5.5 5.5 0 0 1 11 0'
  const RING = 'M12 5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z'
  const paths = (id: 'mono' | 'colour') => {
    const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${brandSymbol(source, id).body}</svg>`, 'image/svg+xml')
    return [...doc.querySelectorAll('path')]
  }

  it('draws the mono horizon in the text colour and the awareness ring in the accent', () => {
    const { body } = brandSymbol(source, 'mono')
    expect(body).toContain('stroke-width="2"')
    const [horizon, ring] = paths('mono')
    expect(horizon.getAttribute('d')).toBe(HORIZON)
    expect(horizon.getAttribute('stroke')).toBe('currentColor')
    expect(ring.getAttribute('d')).toBe(RING)
    expect(ring.getAttribute('style')).toContain('var(--ot-accent-text')
  })

  it('draws the colour mark as a warm white horizon and sage ring, centred on the deep forest square', () => {
    const { body } = brandSymbol(source, 'colour')
    expect(body).toContain('fill="#191e1c"')
    expect(body).toContain('transform="translate(8 8) scale(2)"')
    const [horizon, ring] = paths('colour')
    expect([horizon.getAttribute('d'), horizon.getAttribute('stroke')]).toEqual([HORIZON, '#f5f4ef'])
    expect([ring.getAttribute('d'), ring.getAttribute('stroke')]).toEqual([RING, '#89a99a'])
  })
})

describe('BrandMark', () => {
  it('inherits the parent colour and is hidden when decorative', async () => {
    const { container } = await render(<span className="text-muted"><BrandMark size={16} /></span>)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(svg.getAttribute('width')).toBe('16')
    expect(svg.querySelector('[stroke="currentColor"]')).not.toBeNull()
  })

  it('is named by its title', async () => {
    const { container } = await render(<BrandMark title="Kheyal" variant="colour" size={32} />)
    const svg = container.querySelector('svg[role="img"]')!
    expect(svg.getAttribute('aria-label')).toBe('Kheyal')
    expect(svg.getAttribute('data-brand-mark')).toBe('colour')
  })
})

describe('BrandWordmark', () => {
  it('is the text Kheyal in the strong tone', async () => {
    const { container } = await render(<BrandWordmark />)
    expect(container.textContent).toBe('Kheyal')
    expect(container.firstElementChild!.className).toContain('text-strong')
  })
})
