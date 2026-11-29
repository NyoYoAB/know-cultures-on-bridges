import Markdown from './Markdown.jsx'
import privacyPolicy from '../../../../docs/legal/privacy-policy.md?raw'
import terms from '../../../../docs/legal/terms.md?raw'

// The texts are bundled at build time from docs/legal. A change in those files shows in the next build, with no code change.
export const PrivacyText = () => <Markdown source={privacyPolicy} />
export const TermsText = () => <Markdown source={terms} />
