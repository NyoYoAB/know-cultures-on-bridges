import { describe, expect, it } from 'vitest'
import { parseInline, parseMarkdown, safeHref, stripComments } from './markdown.js'

describe('legal markdown reader', () => {
  it('removes HTML comments, also over many lines', () => {
    expect(stripComments('a<!-- x\ny -->b')).toBe('ab')
    expect(JSON.stringify(parseMarkdown('# T\n\n<!-- note\nmore -->\n\ntext'))).not.toContain('note')
  })
  it('reads headings, paragraphs, lists and tables', () => {
    const b = parseMarkdown('## One\n\nline a\nline b\n\n- x\n- **y**\n\n| A | B |\n| :--- | :--- |\n| 1 | 2 |\n')
    expect(b.map((x) => x.type)).toEqual(['heading', 'paragraph', 'list', 'table'])
    expect(b[0].level).toBe(2)
    expect(b[1].children).toEqual(['line a line b'])
    expect(b[2].items).toHaveLength(2)
    expect(b[3].head).toHaveLength(2)
    expect(b[3].rows).toEqual([[['1'], ['2']]])
  })
  it('reads bold, code and links', () => {
    expect(parseInline('a **b** `c`')).toEqual(['a ', { type: 'bold', children: ['b'] }, ' ', { type: 'code', text: 'c' }])
  })
  it('maps doc links to routes and refuses unsafe targets', () => {
    expect(safeHref('privacy-policy.md')).toEqual({ to: '/privacy', internal: true })
    expect(safeHref('https://example.org')).toEqual({ to: 'https://example.org', internal: false })
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('//evil.example')).toBeNull()
    expect(parseInline('[x](javascript:void0)')).toEqual(['x'])
  })
  it('keeps raw HTML as text', () => {
    expect(parseMarkdown('<script>alert(1)</script>')[0]).toEqual({ type: 'paragraph', children: ['<script>alert(1)</script>'] })
  })
})
