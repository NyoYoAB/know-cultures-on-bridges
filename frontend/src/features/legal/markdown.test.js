import { describe, expect, it } from 'vitest'
import { parseInline, parseMarkdown, safeHref, stripComments } from './markdown.js'

const text = (s) => ({ type: 'text', text: s })

describe('legal markdown reader', () => {
  it('removes HTML comments, also over many lines', () => {
    expect(stripComments('a<!-- x\ny -->b')).toBe('ab')
    expect(JSON.stringify(parseMarkdown('# T\n\n<!-- note\nmore -->\n\ntext'))).not.toContain('note')
  })
  it('reads headings, paragraphs, lists and tables', () => {
    const b = parseMarkdown('## One\n\nline a\nline b\n\n- x\n- **y**\n\n| A | B |\n| :--- | :--- |\n| 1 | 2 |\n')
    expect(b.map((x) => x.type)).toEqual(['heading', 'paragraph', 'list', 'table'])
    expect(b[0].level).toBe(2)
    expect(b[1].children).toEqual([text('line a line b')])
    expect(b[2].items).toHaveLength(2)
    expect(b[3].head).toHaveLength(2)
    expect(b[3].rows).toEqual([[[text('1')], [text('2')]]])
  })
  it('reads bold, code and links', () => {
    expect(parseInline('a **b** `c`')).toEqual([text('a '), { type: 'strong', children: [text('b')] }, text(' '), { type: 'code', text: 'c' }])
  })
  it('maps doc links to routes and refuses unsafe targets', () => {
    expect(safeHref('privacy-policy.md')).toEqual({ href: '/privacy', external: false })
    expect(safeHref('https://example.org')).toEqual({ href: 'https://example.org', external: true })
    expect(safeHref('javascript:void0')).toBeNull()
    expect(safeHref('//evil.example')).toBeNull()
    expect(parseInline('[x](javascript:void0)')).toEqual([text('x')])
  })
  it('keeps raw HTML as text', () => {
    expect(parseMarkdown('<script>alert(1)</script>')[0]).toEqual({ type: 'paragraph', children: [text('<script>alert(1)</script>')] })
  })
})
