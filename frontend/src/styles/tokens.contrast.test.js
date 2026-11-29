import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contrastRatio, parseTokenBlocks } from './contrast.js'

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const blocks = parseTokenBlocks(css)
const base = blocks[':root']
const worlds = ['w1', 'w2', 'w3', 'w4', 'w5']

const hex = (props, name) => {
  const v = props[name]
  if (!v || !v.startsWith('#')) throw new Error(`Token ${name} is missing or not a hex colour`)
  return v
}

// [foreground, background, minimum ratio, why]
const TEXT = 4.5
const LARGE = 3
const UI = 3
const basePairs = [
  ['--c-ink', '--c-paper', TEXT, 'body text on page'],
  ['--c-ink', '--c-panel', TEXT, 'body text on panel'],
  ['--c-ink', '--c-paper-2', TEXT, 'body text on sunken surface'],
  ['--c-ink-soft', '--c-paper', TEXT, 'secondary text on page'],
  ['--c-ink-soft', '--c-panel', TEXT, 'secondary text on panel'],
  ['--c-ink-soft', '--c-paper-2', TEXT, 'secondary text on sunken surface'],
  ['--c-on-primary', '--c-primary', TEXT, 'primary button label'],
  ['--c-on-primary', '--c-primary-hover', TEXT, 'primary button label (hover)'],
  ['--c-on-lantern', '--c-lantern', TEXT, 'lantern button label'],
  ['--c-success', '--c-panel', TEXT, 'success text on panel'],
  ['--c-danger', '--c-panel', TEXT, 'danger text on panel'],
  ['--c-warn', '--c-panel', TEXT, 'warning text on panel'],
  ['--c-primary', '--c-panel', TEXT, 'link and outline button text on panel'],
  ['--c-primary', '--c-paper', TEXT, 'link and outline button text on page'],
  ['--c-line', '--c-paper', UI, 'control borders on page'],
  ['--c-line', '--c-panel', UI, 'control borders on panel'],
  ['--c-focus', '--c-paper', UI, 'focus ring on page'],
  ['--c-focus', '--c-panel', UI, 'focus ring on panel'],
  ['--c-focus', '--c-focus-halo', UI, 'focus ring against its own light halo'],
  ['--c-focus-halo', '--c-primary', UI, 'light halo against a primary button'],
  ['--c-star-edge', '--c-panel', UI, 'star outline on panel'],
  ['--c-star-edge', '--c-star-fill', UI, 'star outline against its fill'],
]

describe('base colour tokens', () => {
  for (const [fg, bg, min, why] of basePairs) {
    it(`${fg} on ${bg} is at least ${min}:1 (${why})`, () => {
      expect(contrastRatio(hex(base, fg), hex(base, bg))).toBeGreaterThanOrEqual(min)
    })
  }
})

describe('world palettes', () => {
  for (const w of worlds) {
    const props = blocks[`:root[data-world='${w}']`]
    it(`${w} defines every world token`, () => {
      expect(props).toBeDefined()
      for (const t of ['--w-plank', '--w-plank-ink', '--w-panel', '--w-panel-ink', '--w-accent']) {
        expect(props[t]).toMatch(/^#[0-9a-f]{6}$/i)
      }
    })
    it(`${w}: sentence text on a plank is at least 4.5:1`, () => {
      expect(contrastRatio(hex(props, '--w-plank-ink'), hex(props, '--w-plank'))).toBeGreaterThanOrEqual(TEXT)
    })
    it(`${w}: text on a world panel is at least 4.5:1`, () => {
      expect(contrastRatio(hex(props, '--w-panel-ink'), hex(props, '--w-panel'))).toBeGreaterThanOrEqual(TEXT)
    })
    it(`${w}: accent marks on a panel are at least 3:1`, () => {
      expect(contrastRatio(hex(props, '--w-accent'), hex(props, '--w-panel'))).toBeGreaterThanOrEqual(UI)
    })
  }
})

describe('large text pairs', () => {
  it('display headings in lantern on paper pass the 3:1 large text rule', () => {
    expect(contrastRatio(hex(base, '--c-lantern'), hex(base, '--c-paper'))).toBeGreaterThanOrEqual(LARGE)
  })
})

describe('type scale', () => {
  it('uses rem for every size', () => {
    for (const [k, v] of Object.entries(base)) {
      if (k.startsWith('--text-') && k !== '--text-scale') expect(v).toMatch(/rem$/)
    }
  })
})
