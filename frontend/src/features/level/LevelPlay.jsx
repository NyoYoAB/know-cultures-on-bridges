import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../i18n/index.js'
import { useLevel } from '../../hooks/useLevel.js'
import { useScene } from '../../hooks/useScene.js'
import { useSettings } from '../../hooks/useSettings.js'
import { useAudio } from '../../hooks/useAudio.js'
import { useProgress } from '../../hooks/useProgress.js'
import { hasTutorialReplay, setTutorialReplay } from '../../storage/index.js'
import TutorialCallout from '../tutorial/TutorialCallout.jsx'
import { initialTutorial, shouldRunTutorial, tutorialReducer } from '../tutorial/tutorialMachine.js'
import { allLevels } from '../../services/content/levels.js'
import { hintsLeft } from '../../game/core/index.js'
import { AnchorLayer, ChoiceTray, CrossingMap, Feedback, PuzzleHud, ResultScreen, SentenceBlanks, feedbackText } from '../../components/game/index.js'
import { Button, Dialog } from '../../components/ui/index.js'
import { blankViews, blanksLeft, bridgeSpec, mapView, sentenceOf, trayView } from './viewModel.js'
import './level.css'

/** The level screen (FR-01 to FR-07, FR-16): scene, puzzle layer, HUD, feedback, result. */
export default function LevelPlay({ level }) {
  const navigate = useNavigate()
  const audio = useAudio()
  const { settings, update } = useSettings()
  const { status, state, select, choose, hint, resume, restart } = useLevel(level)
  const { session, selected, feedback, event } = state
  const { progress, markTutorialDone } = useProgress()

  // Tutorial (FR-12): first level only, until it was finished or skipped. "Replay tutorial" in the settings sets a device flag.
  const [replay, setReplay] = useState(null)
  const [tutorial, tutorialDispatch] = useReducer(tutorialReducer, initialTutorial)
  useEffect(() => {
    hasTutorialReplay().then(setReplay)
  }, [])
  const tutorialOn =
    replay !== null &&
    status === 'playing' &&
    !tutorial.finished &&
    shouldRunTutorial({ isFirstLevel: allLevels[0]?.id === level.id, tutorialDone: progress.tutorialDone, replay })
  useEffect(() => {
    if (!tutorial.finished || replay === null) return
    markTutorialDone()
    setTutorialReplay(false)
  }, [tutorial.finished, replay, markTutorialDone])

  const sceneRef = useRef(null)
  const trayRef = useRef(null)
  const { engine, anchors, failed } = useScene(sceneRef, level.world)
  const [resultEventId, setResultEventId] = useState(0)

  // The world palette follows the level.
  useEffect(() => {
    document.documentElement.dataset.world = level.world
    return () => {
      delete document.documentElement.dataset.world
    }
  }, [level.world])

  // The sentence on the bridge: the one that holds the selected blank (the last one when the level is done).
  const sentence = useMemo(() => sentenceOf(level, selected ?? level.blanks[level.blanks.length - 1].id), [level, selected])
  const spec = useMemo(() => bridgeSpec(sentence), [sentence])

  // Music of the world.
  useEffect(() => {
    audio.setWorld(level.world)
    return () => audio.setWorld(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.world])

  // Show the bridge of the current sentence; light the planks of blanks that are already filled.
  useEffect(() => {
    if (!engine || status === 'loading' || status === 'choose') return
    let cancelled = false
    engine.showBridge(spec).then(() => {
      if (cancelled) return
      for (const id of Object.keys(session.filled)) engine.lightPlank(id)
      if (selected) engine.walkTo(selected).catch(() => {})
    })
    return () => {
      cancelled = true
    }
    // The bridge changes with the sentence only; fills and selection are handled by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, spec, status === 'loading' || status === 'choose'])

  // The tutorial follows the answers.
  useEffect(() => {
    if (event?.type === 'correct' || event?.type === 'complete') tutorialDispatch({ type: 'answered', outcome: 'correct' })
    else if (event?.type === 'wrong') tutorialDispatch({ type: 'answered', outcome: 'wrong' })
  }, [event])

  // Scene, sound and haptics follow the events of the state machine (one run per event id).
  const lastEvent = useRef(0)
  useEffect(() => {
    if (!event || event.id === lastEvent.current) return
    lastEvent.current = event.id
    if (event.type === 'restart') {
      engine?.resetPlanks()
    } else if (event.type === 'wrong') {
      audio.playEffect('wrong')
      audio.haptic('warning')
      engine?.stumble()
    } else if (event.type === 'correct' || event.type === 'complete') {
      audio.playEffect(event.type === 'complete' ? 'complete' : 'correct')
      audio.haptic('success')
      engine?.lightPlank(event.blankId)
      if (event.type === 'correct' && selected && sentenceOf(level, selected).id === sentence.id) engine?.walkTo(selected).catch(() => {})
      if (event.type === 'complete') {
        const done = engine ? engine.runTo(event.blankId).catch(() => {}).then(() => engine.celebrate()) : Promise.resolve()
        // The result shows after the celebration, or after a short time at most.
        Promise.race([done, new Promise((r) => setTimeout(r, 1600))]).then(() => setResultEventId(event.id))
      }
      // The choice tray gets new words after a correct answer: focus goes back to it.
      requestAnimationFrame(() => trayRef.current?.querySelector('[role="radio"][tabindex="0"]')?.focus())
    }
  }, [event, engine, audio, level, selected, sentence.id])

  const blanks = useMemo(() => blankViews(level, session), [level, session])
  const map = useMemo(() => mapView(level, session), [level, session])
  const lastWrong = event?.type === 'wrong' && event.blankId === selected ? event.word : null
  const tray = selected ? trayView(level, session, selected, lastWrong, lastWrong ? 'wrong' : null) : null
  const left = blanksLeft(level, session)
  const hints = hintsLeft(level, session)

  const feedbackProps = useMemo(() => {
    if (!feedback) return { kind: null, text: '' }
    if (feedback.kind === 'correct') return { kind: 'correct', text: feedbackText({ kind: 'correct', blanksLeft: left }) }
    if (feedback.kind === 'wrong') return { kind: 'wrong', text: feedbackText({ kind: 'wrong', explanation: feedback.text, word: lastWrong }) }
    if (feedback.kind === 'hint') return { kind: 'hint', text: t('feedback.hint', { n: hints }) }
    return { kind: 'hint', text: t(feedback.kind === 'no-hints' ? 'feedback.noHints' : 'feedback.noneToGive') }
  }, [feedback, left, hints, lastWrong])

  // Keys on the page: H for a hint, 1 to 4 for a word when focus is not inside the tray (the tray handles its own keys).
  const onKey = useCallback(
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || status !== 'playing' || session.complete) return
      if (e.target.closest?.('[role="radiogroup"], input, textarea, select, dialog')) return
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault()
        hint()
      } else if (/^[1-9]$/.test(e.key) && tray && Number(e.key) <= tray.options.length) {
        e.preventDefault()
        choose(tray.options[Number(e.key) - 1])
      }
    },
    [status, session.complete, hint, choose, tray],
  )
  useEffect(() => {
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onKey])

  const index = allLevels.findIndex((l) => l.id === level.id)
  const nextLevel = allLevels[index + 1] ?? null
  const sentenceNode = (
    <SentenceBlanks sentence={sentence} blanks={blanks} activeId={selected} onSelect={(id) => {
      tutorialDispatch({ type: 'selected' })
      select(id)
    }} disabled={status !== 'playing' || session.complete} />
  )
  const sceneReady = engine && anchors.length > 0

  return (
    <section className="kc-level" data-testid="level-page">
      <div className="kc-level__stage">
        <div ref={sceneRef} className="kc-level__scene" role="group" aria-label={t('level.sceneLabel')}>
          {sceneReady && (
            <AnchorLayer
              anchors={anchors}
              render={(a) => (a.kind === 'sentence' && a.id === sentence.id ? sentenceNode : null)}
            />
          )}
        </div>
        {failed && <p role="note">{t('level.sceneUnavailable')}</p>}
        {/* Without the scene (loading or no WebGL) the sentence sits in the normal page flow. */}
        {!sceneReady && <div className="kc-level__sentence">{sentenceNode}</div>}
      </div>

      <PuzzleHud
        title={level.title}
        hintsLeft={hints}
        onHint={hint}
        onBack={() => navigate('/worlds')}
        audioOn={settings.music}
        onToggleAudio={() => update({ music: !settings.music })}
      >
        <CrossingMap {...map} activeBlankId={selected} glow={session.complete ? map.cells.map((c) => `${c.row},${c.col}`) : []} />
      </PuzzleHud>
      <p>{t('level.hudBlanks', { n: left })}</p>
      {tutorialOn && (
        <TutorialCallout step={tutorial.step} onNext={() => tutorialDispatch({ type: 'next' })} onSkip={() => tutorialDispatch({ type: 'skip' })} />
      )}

      <Feedback {...feedbackProps} />

      <div ref={trayRef}>
        {tray ? (
          <ChoiceTray
            key={selected}
            options={tray.options}
            tried={tray.tried}
            removed={tray.removed}
            conflicts={tray.conflicts}
            value={tray.value}
            result={tray.result}
            label={t('level.tray')}
            disabled={status !== 'playing'}
            onChoose={choose}
          />
        ) : (
          !session.complete && <p>{t('level.chooseBlank')}</p>
        )}
      </div>

      <Dialog
        open={status === 'choose'}
        title={t('level.resumeTitle')}
        dismissible={false}
        footer={
          <>
            <Button variant="primary" onClick={resume} data-testid="resume-button">{t('level.resume')}</Button>
            <Button variant="secondary" onClick={restart} data-testid="restart-button">{t('level.restart')}</Button>
          </>
        }
      >
        <p>{t('level.resumeBody')}</p>
      </Dialog>

      {status === 'complete' && event?.type === 'complete' && resultEventId === event.id && (
        <ResultScreen
          title={level.title}
          stars={state.stars ?? 1}
          fact={level.fact}
          hasNext={Boolean(nextLevel)}
          onNext={() => navigate(`/level/${nextLevel.id}`)}
          onReplay={restart}
          onMap={() => navigate('/worlds')}
        />
      )}
    </section>
  )
}
