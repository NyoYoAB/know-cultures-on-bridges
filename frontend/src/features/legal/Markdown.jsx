import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../../i18n/index.js'
import { parseMarkdown } from './markdown.js'
import './legal.css'

function Inline({ nodes }) {
  return nodes.map((n, i) => {
    if (n.type === 'text') return <Fragment key={i}>{n.text}</Fragment>
    if (n.type === 'strong') return <strong key={i}><Inline nodes={n.children} /></strong>
    if (n.type === 'em') return <em key={i}><Inline nodes={n.children} /></em>
    if (n.type === 'code') return <code key={i}>{n.text}</code>
    if (!n.external) return <Link key={i} to={n.href}><Inline nodes={n.children} /></Link>
    return (
      <a key={i} href={n.href} rel="noopener noreferrer">
        <Inline nodes={n.children} />
      </a>
    )
  })
}

const HEADINGS = ['h1', 'h2', 'h3', 'h4']

/** Show markdown text as React elements. Only the parts that markdown.js knows are built, so no raw HTML gets in. */
export default function Markdown({ source }) {
  const blocks = parseMarkdown(source)
  return (
    <div className="kc-legal">
      {blocks.map((b, i) => {
        if (b.type === 'heading') {
          const H = HEADINGS[b.level - 1]
          return <H key={i}><Inline nodes={b.children} /></H>
        }
        if (b.type === 'paragraph') return <p key={i}><Inline nodes={b.children} /></p>
        if (b.type === 'list') {
          const L = b.ordered ? 'ol' : 'ul'
          return (
            <L key={i}>
              {b.items.map((item, j) => (
                <li key={j}><Inline nodes={item} /></li>
              ))}
            </L>
          )
        }
        // A wide table scrolls inside its own box, and the box can take focus, so a keyboard user can scroll it.
        return (
          <div key={i} className="kc-legal__table" role="region" aria-label={t('legal.tableLabel')} tabIndex={0}>
            <table>
              <thead>
                <tr>
                  {b.head.map((c, j) => (
                    <th key={j} scope="col"><Inline nodes={c} /></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((c, j) => (
                      <td key={j}><Inline nodes={c} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}
