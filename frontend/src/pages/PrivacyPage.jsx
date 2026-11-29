import RelatedLinks from '../components/RelatedLinks.jsx'
import { PrivacyText } from '../features/legal/texts.jsx'

/** The privacy policy: the text of docs/legal/privacy-policy.md. */
export default function PrivacyPage() {
  return (
    <section data-testid="privacy-page">
      <PrivacyText />
      <RelatedLinks />
    </section>
  )
}
