import { useState } from 'react'
import { t } from '../../i18n/index.js'
import { useAuth } from '../../hooks/useAuth.js'
import { Button, Dialog } from '../../components/ui/index.js'
import { deleteMyAccount, eraseLocalData, exportMyData, saveBlobAsFile } from '../../services/privacy/dataRights.js'
import AppleDeleteStep from './AppleDeleteStep.jsx'
import { saveOrShareFile } from '../../utils/native.js'

/** What the game keeps, with download, erase on this device, and account deletion. No dark patterns: every dialog has two plain, equal buttons. */
export default function DataSection() {
  const { signedIn, signOut } = useAuth()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [dialog, setDialog] = useState(null) // 'erase' | 'delete' | 'apple' | null

  async function download() {
    setBusy(true)
    setMessage(t('data.downloading'))
    const r = await exportMyData()
    setBusy(false)
    if (!r.ok) return setMessage(t('data.downloadError'))
    try {
      await saveOrShareFile(r.blob, 'my-game-data.json', saveBlobAsFile)
      setMessage(t('data.downloaded'))
    } catch (err) {
      // Closing the share sheet is not an error.
      setMessage(/cancel/i.test(String(err?.message)) ? '' : t('data.downloadError'))
    }
  }

  async function erase() {
    setDialog(null)
    await eraseLocalData()
    // The app keeps its state in memory. A reload shows the clean state.
    setMessage(t('data.erased'))
    window.setTimeout(() => window.location.assign('/'), 1200)
  }

  async function deleteAccount() {
    setBusy(true)
    const r = await deleteMyAccount()
    setBusy(false)
    if (r.reason === 'apple') return setDialog('apple') // an Apple player signs in with Apple again first
    setDialog(null)
    if (r.ok || r.reason === 'auth') {
      signOut()
      setMessage(t('delete.done'))
    } else setMessage(t('delete.error'))
  }

  return (
    <section aria-labelledby="data-title" data-testid="data-section">
      <h2 id="data-title">{t('data.title')}</h2>
      <p>{signedIn ? t('data.signedIn') : t('data.guest')}</p>
      <p role="status" data-testid="data-message">{message}</p>

      {signedIn && (
        <p>
          <Button variant="secondary" busy={busy} onClick={download} data-testid="download-data">
            {t('data.download')}
          </Button>
        </p>
      )}

      <h3>{t('data.erase')}</h3>
      <p>{t('data.eraseNote')}</p>
      <Button variant="secondary" onClick={() => setDialog('erase')} data-testid="erase-local">
        {t('data.erase')}
      </Button>

      {signedIn && (
        <>
          <h3>{t('delete.title')}</h3>
          <p>{t('delete.note')}</p>
          <Button variant="secondary" onClick={() => setDialog('delete')} data-testid="delete-account">
            {t('delete.open')}
          </Button>
        </>
      )}

      <Dialog
        open={dialog === 'erase'}
        onClose={() => setDialog(null)}
        title={t('data.eraseConfirmTitle')}
        footer={
          <>
            <Button variant="secondary" onClick={erase} data-testid="erase-confirm">{t('data.eraseYes')}</Button>
            <Button variant="secondary" onClick={() => setDialog(null)} data-testid="erase-cancel">{t('data.eraseCancel')}</Button>
          </>
        }
      >
        <p>{t('data.eraseConfirmBody')}</p>
      </Dialog>

      <Dialog
        open={dialog === 'delete'}
        onClose={() => setDialog(null)}
        title={t('delete.confirmTitle')}
        footer={
          <>
            <Button variant="secondary" busy={busy} onClick={deleteAccount} data-testid="delete-confirm">{t('delete.yes')}</Button>
            <Button variant="secondary" onClick={() => setDialog(null)} data-testid="delete-cancel">{t('delete.cancel')}</Button>
          </>
        }
      >
        <p>{t('delete.confirmBody')}</p>
      </Dialog>

      <Dialog
        open={dialog === 'apple'}
        onClose={() => setDialog(null)}
        title={t('delete.confirmTitle')}
        footer={<Button variant="secondary" onClick={() => setDialog(null)} data-testid="apple-cancel">{t('delete.cancel')}</Button>}
      >
        <AppleDeleteStep onDone={() => {
          setDialog(null)
          setMessage(t('delete.done') + ' ' + t('delete.apple.skipNote'))
        }} />
      </Dialog>
    </section>
  )
}
