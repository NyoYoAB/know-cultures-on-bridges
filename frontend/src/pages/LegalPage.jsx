import RelatedLinks from '../components/RelatedLinks.jsx'
import { TermsText } from '../features/legal/texts.jsx'

/** The terms of use: the text of docs/legal/terms.md. */
export default function LegalPage() {
  return (
    <section data-testid="legal-page">
      <TermsText />
      <RelatedLinks />
    </section>
  )
}
