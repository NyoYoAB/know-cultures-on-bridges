// A small markdown reader for the legal texts in docs/legal. It reads only what those texts use:
// headings, paragraphs, bullet and numbered lists, tables, links, bold, italic and inline code.
// It returns plain data (no HTML), and the React part builds elements from it. HTML comments are removed.
// Raw HTML is never passed on: a "<" in the text stays text.

/** Remove HTML comments (source notes for the authors). */
export function stripComments(md) {
  return md.replace(/<!--[\s\S]*?-->/g, '')
}

// Links go only to places the app knows: its own pages (the policy files map to routes), https and mailto.
const INTERNAL = { 'privacy-policy.md': '/privacy', 'terms.md': '/legal' }

/** @returns {{ href: string, external: boolean } | null} null when the target is not allowed (the text shows without a link) */
export function safeHref(target) {
  const url = target.trim()
  if (INTERNAL[url]) return { href: INTERNAL[url], external: false }
  if (/^\/(?!\/)[A-Za-z0-9/_-]*$/.test(url)) return { href: url, external: false }
  if (/^https:\/\/[^\s]+$/i.test(url) || /^mailto:[^\s]+$/i.test(url)) return { href: url, external: true }
  return null
}

const INLINE = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])|(?<![\w_])_([^_\s][^_]*)_(?![\w_]))/g

/**
 * @typedef {{ type: 'text', text: string } | { type: 'strong' | 'em', children: Inline[] } | { type: 'code', text: string } | { type: 'link', href: string, external: boolean, children: Inline[] }} Inline
 * @returns {Inline[]}
 */
export function parseInline(text) {
  const out = []
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push({ type: 'text', text: text.slice(last, m.index) })
    if (m[2] !== undefined) out.push({ type: 'strong', children: parseInline(m[2]) })
    else if (m[3] !== undefined) out.push({ type: 'code', text: m[3] })
    else if (m[4] !== undefined) {
      const link = safeHref(m[5])
      if (link) out.push({ type: 'link', ...link, children: parseInline(m[4]) })
      else out.push(...parseInline(m[4]))
    } else out.push({ type: 'em', children: parseInline(m[6] ?? m[7]) })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) })
  return out
}

const splitRow = (line) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())

const isTableLine = (l) => /^\s*\|/.test(l)
const isSeparator = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l)
const BULLET = /^\s*[-*]\s+(.*)$/
const NUMBER = /^\s*\d+[.)]\s+(.*)$/

/**
 * @typedef {{ type: 'heading', level: number, children: Inline[] }
 *   | { type: 'paragraph', children: Inline[] }
 *   | { type: 'list', ordered: boolean, items: Inline[][] }
 *   | { type: 'table', head: Inline[][], rows: Inline[][][] }} Block
 * @returns {Block[]}
 */
export function parseMarkdown(source) {
  const lines = stripComments(source).replace(/\r\n?/g, '\n').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    const h = /^(#{1,4})\s+(.*?)\s*#*\s*$/.exec(line)
    if (h) {
      blocks.push({ type: 'heading', level: h[1].length, children: parseInline(h[2]) })
      i++
      continue
    }
    if (isTableLine(line) && i + 1 < lines.length && isSeparator(lines[i + 1])) {
      const head = splitRow(line).map(parseInline)
      i += 2
      const rows = []
      while (i < lines.length && isTableLine(lines[i])) rows.push(splitRow(lines[i++]).map(parseInline))
      blocks.push({ type: 'table', head, rows })
      continue
    }
    const kind = BULLET.test(line) ? BULLET : NUMBER.test(line) ? NUMBER : null
    if (kind) {
      const items = []
      while (i < lines.length && kind.test(lines[i])) {
        let text = kind.exec(lines[i++])[1]
        // A line that continues the item (indented, not a new item) joins it.
        while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !BULLET.test(lines[i]) && !NUMBER.test(lines[i])) text += ' ' + lines[i++].trim()
        items.push(parseInline(text))
      }
      blocks.push({ type: 'list', ordered: kind === NUMBER, items })
      continue
    }
    const text = []
    while (i < lines.length && lines[i].trim() && !/^#{1,4}\s/.test(lines[i]) && !isTableLine(lines[i]) && !BULLET.test(lines[i]) && !NUMBER.test(lines[i])) text.push(lines[i++].trim())
    blocks.push({ type: 'paragraph', children: parseInline(text.join(' ')) })
  }
  return blocks
}
