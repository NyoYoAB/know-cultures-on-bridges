import { useState } from 'react'
import { t } from '../../i18n/index.js'
import { useConsent } from '../../hooks/useConsent.js'
import { Button } from '../../components/ui/index.js'

/**
 * Opt-in for diagnostics (ADR-0008). Off until the player chooses. "Allow" and "No thanks" are the same
 * button, the same size and the same weight, and nothing is pre-selected (no dark pattern).
 */
export default function DiagnosticsChoice({ heading = 'h2', onChosen }) {
  const { consent, setDiagnostics } = useConsent()
  const [saved, setSaved] = useState(false)
  const Heading = heading

  async function choose(choice) {
    await setDiagnostics(choice)
    setSaved(true)
    onChosen?.(choice)
  }

  return (
    <section aria-labelledby="diag-title" data-testid="diagnostics-choice">
      <Heading id="diag-title">{t('diag.title')}</Heading>
      <p>{t('diag.body')}</p>
      <p data-testid="diagnostics-status">
        {consent.diagnostics === 'allow' ? t('diag.statusOn') : consent.diagnostics === 'no' ? t('diag.statusOff') : ''}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <Button variant="secondary" aria-pressed={consent.diagnostics === 'allow'} onClick={() => choose('allow')} data-testid="diagnostics-allow">
          {t('diag.allow')}
        </Button>
        <Button variant="secondary" aria-pressed={consent.diagnostics === 'no'} onClick={() => choose('no')} data-testid="diagnostics-no">
          {t('diag.no')}
        </Button>
      </div>
      <p role="status">{saved ? t('diag.saved') : ''}</p>
    </section>
  )
}
