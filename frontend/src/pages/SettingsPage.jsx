import { Link, useNavigate } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { useSettings } from '../hooks/useSettings.js'
import { Button } from '../components/ui/index.js'
import { allLevels } from '../services/content/levels.js'
import { setTutorialReplay } from '../storage/index.js'
import AccountSection from '../features/account/AccountSection.jsx'
import { TEXT_SIZES, QUALITIES } from '../storage/settings.js'

const TOGGLES = [
  ['reducedMotion', 'settings.reducedMotion'],
  ['music', 'settings.music'],
  ['effects', 'settings.effects'],
  ['voice', 'settings.voice'],
  ['haptics', 'settings.haptics'],
]

export default function SettingsPage() {
  const { settings, update, saveFailed } = useSettings()
  const navigate = useNavigate()
  async function replayTutorial() {
    await setTutorialReplay(true)
    if (allLevels[0]) navigate('/level/' + allLevels[0].id)
  }
  return (
    <section data-testid="settings-page">
      <h1>{t('settings.title')}</h1>
      {saveFailed && <p role="alert">{t('settings.saveError')}</p>}
      <form onSubmit={(e) => e.preventDefault()}>
        <label>
          {t('settings.textSize')}
          <select value={settings.textSize} onChange={(e) => update({ textSize: e.target.value })} data-testid="setting-textSize">
            {TEXT_SIZES.map((v) => <option key={v} value={v}>{t('settings.textSize.' + v)}</option>)}
          </select>
        </label>
        <label>
          {t('settings.quality')}
          <select value={settings.quality} onChange={(e) => update({ quality: e.target.value })} data-testid="setting-quality">
            {QUALITIES.map((v) => <option key={v} value={v}>{t('settings.quality.' + v)}</option>)}
          </select>
        </label>
        {TOGGLES.map(([key, label]) => (
          <label key={key}>
            <input type="checkbox" checked={settings[key]} onChange={(e) => update({ [key]: e.target.checked })} data-testid={'setting-' + key} />
            {t(label)}
          </label>
        ))}
      </form>
      <AccountSection />
      <section aria-labelledby="tutorial-title">
        <h2 id="tutorial-title">{t('tutorial.label')}</h2>
        <p>{t('tutorial.replayNote')}</p>
        <Button variant="secondary" onClick={replayTutorial} data-testid="replay-tutorial">
          {t('tutorial.replay')}
        </Button>
      </section>
      <p>
        <Link to="/settings/privacy">{t('privset.link')}</Link>
      </p>
      <p>
        <Link to="/accessibility">{t('a11y.link')}</Link>
      </p>
    </section>
  )
}
