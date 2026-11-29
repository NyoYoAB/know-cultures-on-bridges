import Markdown from './Markdown.jsx'
import RelatedLinks from '../../components/RelatedLinks.jsx'
import './legal.css'

/** A legal text from docs/legal, bundled at build time, with the links to the related public pages. */
export default function LegalDocument({ source, testId }) {
  return (
    <article className="kc-legal" data-testid={testId}>
      <Markdown source={source} />
      <RelatedLinks />
    </article>
  )
}
