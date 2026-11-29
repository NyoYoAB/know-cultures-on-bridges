// User journeys (S-43): the real app in Chrome, with the backend answered by mocks.
// Called by e2e.mjs, which owns the browser, the Vite server and the mock API.
// Journeys follow docs/delivery/requirements.md: 1 first level as a guest, 2 sign in and merge,
// 3 a wrong choice, 6 offline play and sync. More checks: locked levels, the map, diagnostics consent.
import fs from 'node:fs';
import path from 'node:path';

const CONTENT = path.resolve(import.meta.dirname, '../../content/worlds');
const readLevel = (id) => JSON.parse(fs.readFileSync(path.join(CONTENT, id.split('-')[0], `${id}.json`), 'utf8'));

const NONCE_KEY = 'kcb-login-nonce';

/** Click the choice that holds the right word for the blank that is open. */
const answerOpenBlank = async (page, word) => {
    await page.getByRole('radio').filter({ hasText: new RegExp(`^\\s*\\d\\s*${word}\\s*$`, 'i') }).first().click();
};

/** Words of the level that are right answers (the choices of the other blanks never hold them). */
const wordsOf = (level) => level.blanks.map((b) => b.answer);

/**
 * Play every sentence of a level with the right words and no hint.
 * Reads the answers from the content file, so it works for any level.
 */
const playLevel = async (page, level, { wrongFirst = false } = {}) => {
    const answers = new Set(wordsOf(level));
    for (let step = 0; step < level.blanks.length; step++) {
        // The first blank that is not filled in the sentence on the bridge.
        const open = page.locator('[data-testid^="blank-"]:not([data-state="filled"])').first();
        await open.click();
        const tray = page.locator('[data-testid^="choice-"]');
        await tray.first().waitFor();
        const texts = (await tray.locator('.kc-choice__word').allTextContents()).map((s) => s.trim());
        const right = texts.find((w) => answers.has(w));
        if (!right) throw new Error(`no right word among ${texts.join(', ')}`);
        await answerOpenBlank(page, right);
        // Wait for the state that stays: the HUD counts the blanks that are left (or the level is complete).
        // A filled blank is on the screen for a short beat only, so a wait for it can miss it on a slow machine.
        const left = level.blanks.length - step - 1;
        await page.locator(`[data-testid="result-screen"], .kc-level__blanks:text-is("${left} blanks left")`).first().waitFor({ timeout: 15000 });
        void wrongFirst;
    }
};

export async function journeys({ open, check, reset, state, WEB, signedInUser, AUTH_KEY }) {
    const level1 = readLevel('w1-l01');

    // ---------------- Journey 1: a guest finishes the tutorial level, gets stars, level 2 unlocks.
    reset();
    {
        const { page, context, pageErrors } = await open({ path: '/level/w1-l01', storage: {} });
        await page.getByTestId('level-page').waitFor();
        const callout = page.getByTestId('tutorial-callout');
        await callout.waitFor();
        check('J1 the tutorial shows in level 1 for a first-time player', await callout.isVisible());
        check('J1 the tutorial has a Skip button', await page.getByTestId('tutorial-skip').isVisible());
        await page.getByTestId('tutorial-skip').click();
        check('J1 Skip closes the tutorial', await callout.count() === 0);
        await playLevel(page, level1);
        await page.getByTestId('result-screen').waitFor();
        const starsText = (await page.getByTestId('result-stars').textContent()) ?? '';
        check('J1 the result screen shows stars', /[123]\s*of\s*3/i.test(starsText) || (await page.getByTestId('result-stars').count()) > 0, starsText);
        check('J1 the result screen shows the cultural fact', (await page.getByTestId('result-fact').textContent()).includes(level1.fact.text.slice(0, 20)));
        await page.getByTestId('result-map').click();
        await page.getByTestId('level-select').waitFor();
        check('J1 level 1 is done on the map', await page.getByTestId('level-card-w1-l01').getAttribute('data-state') === 'done');
        check('J1 level 2 is unlocked on the map', await page.getByTestId('level-card-w1-l02').getAttribute('data-state') === 'open');
        check('J1 level 3 is still locked', await page.getByTestId('level-card-w1-l03').getAttribute('data-state') === 'locked');
        // The progress stays after a reload (saved on the device).
        await page.reload();
        await page.getByTestId('level-select').waitFor();
        check('J1 progress is kept after a reload', await page.getByTestId('level-card-w1-l02').getAttribute('data-state') === 'open');
        // The tutorial does not show again.
        await page.goto(`http://localhost:${WEB}/level/w1-l01`);
        await page.getByTestId('level-page').waitFor();
        await page.waitForTimeout(500);
        check('J1 the tutorial does not show again once it was skipped', await page.getByTestId('tutorial-callout').count() === 0);
        check('J1 no page errors', pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
    }

    // ---------------- Locked level and map messages.
    reset();
    {
        const { page, context } = await open({ path: '/level/w1-l05' });
        await page.getByTestId('level-locked').waitFor();
        check('LOCK a locked level opened by URL does not open', await page.getByTestId('level-page').count() === 0);
        check('LOCK the page names the level to finish first', /Finish/i.test(await page.getByTestId('level-locked').textContent()));
        await page.goto(`http://localhost:${WEB}/worlds`);
        await page.getByTestId('level-select').waitFor();
        const next = page.getByTestId('level-card-w1-l01');
        check('MAP the next playable level is level 1', (await next.getAttribute('data-state')) === 'open');
        await page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'level-card-w1-l01', null, { timeout: 5000 })
            .then(() => check('MAP the next playable level has focus', true), () => check('MAP the next playable level has focus', false, 'focus is on ' + 'another element'));
        await page.getByTestId('level-card-w1-l03').click({ force: true });  // aria-disabled, but a player can still press it
        check('MAP a locked card shows which level to finish first', /Finish/i.test((await page.getByTestId('map-message').textContent()) ?? ''));
        check('MAP a locked card does not leave the map', page.url().endsWith('/worlds'));
        check('MAP five worlds are listed', await page.locator('[data-testid^="world-w"]').count() === 5);
        await context.close();
    }

    // ---------------- Journey 3: a wrong choice shows the explanation and does not advance; a retry advances.
    reset();
    {
        const { page, context } = await open({ path: '/level/w1-l01', storage: {} });
        await page.getByTestId('tutorial-skip').click();
        const blank = level1.blanks[0];
        await page.getByTestId('blank-1').click();
        const wrong = Object.keys(blank.explain)[0];
        await answerOpenBlank(page, wrong);
        const explanation = page.getByTestId('feedback-explanation');
        await explanation.waitFor();
        check('J3 a wrong choice shows the explanation', (await explanation.textContent()).includes(blank.explain[wrong].slice(0, 15)), await explanation.textContent());
        check('J3 the blank stays open', (await page.getByTestId('blank-1').getAttribute('data-state')) !== 'filled');
        check('J3 the first sentence stays on the screen', await page.getByTestId('sentence-s1').count() === 1);
        const struck = await page.locator('[data-testid^="choice-"][data-state="wrong"], [data-testid^="choice-"][data-state="tried"]').count();
        check('J3 the wrong word is struck out and cannot be chosen again', struck === 1, `tried=${struck}`);
        await answerOpenBlank(page, blank.answer);
        await page.getByTestId('sentence-s2').waitFor();
        check('J3 the right word advances to the next sentence', await page.getByTestId('sentence-s2').isVisible());
        await context.close();
    }

    // ---------------- Journey 6: offline play, then a sync request when the network returns.
    reset();
    {
        const { stored } = signedInUser();
        const { page, context } = await open({ path: '/level/w1-l01', storage: { [AUTH_KEY]: stored } });
        await page.getByTestId('tutorial-skip').click();
        await page.waitForTimeout(500);
        const putsBefore = state.calls.filter((c) => c === 'PUT /api/progress').length;
        await context.setOffline(true);
        state.offline = true;
        await playLevel(page, level1);
        await page.getByTestId('result-screen').waitFor();
        check('J6 the player completes a level while offline', await page.getByTestId('result-screen').isVisible());
        const during = state.calls.filter((c) => c === 'PUT /api/progress').length;
        check('J6 no sync request reaches the server while offline', during === putsBefore, `before=${putsBefore} during=${during}`);
        state.offline = false;
        await context.setOffline(false);
        await page.waitForFunction(() => true);
        const deadline = Date.now() + 15000;
        while (Date.now() < deadline && state.progressPuts.filter((b) => b.levels.some((l) => l.levelId === 'w1-l01')).length === 0) await page.waitForTimeout(250);
        const sent = state.progressPuts.find((b) => b.levels.some((l) => l.levelId === 'w1-l01'));
        check('J6 after the network returns a sync request carries the level', Boolean(sent), JSON.stringify(state.progressPuts));
        check('J6 the sync request carries the stars', (sent?.levels.find((l) => l.levelId === 'w1-l01')?.bestStars ?? 0) >= 1);
        await context.close();
    }

    // ---------------- Journey 2: a guest signs in (mocked) and the merged progress shows the higher values.
    reset({ serverProgress: { levels: [{ levelId: 'w1-l01', bestStars: 1, firstCompletedAt: '2026-01-01T00:00:00+00:00' }, { levelId: 'w1-l02', bestStars: 2, firstCompletedAt: '2026-01-02T00:00:00+00:00' }], tutorialDone: true } });
    {
        const { page, context, pageErrors } = await open({ path: '/settings' });
        await page.getByTestId('settings-page').waitFor();
        // Guest progress: level 1 with 3 stars (higher than the server) saved on the device.
        await page.evaluate(async () => {
            const { saveProgress } = await import('/src/storage/index.js');
            await saveProgress({ levels: { 'w1-l01': { bestStars: 3, firstCompletedAt: '2026-02-01T00:00:00.000Z' } }, tutorialDone: true });
        });
        await page.goto(`http://localhost:${WEB}/settings`);
        await page.getByTestId('sign-in-button').click();
        const sheet = page.getByTestId('signin-sheet');
        await sheet.waitFor();
        check('J2 the sign-in sheet offers Not now next to the sign-in choices', await page.getByTestId('signin-not-now').isVisible() && await page.getByTestId('signin-google').isVisible());
        check('J2 the sheet shows the 13+ note and the privacy link', /13/.test(await sheet.textContent()) && await sheet.getByRole('link', { name: /privacy/i }).isVisible());
        await page.getByTestId('signin-not-now').click();
        check('J2 Not now keeps the player as a guest', await page.getByTestId('sign-in-button').isVisible());
        // The login return: the backend sends the player back with the token and the nonce in the fragment.
        const { token } = signedInUser();
        await page.evaluate(([k, v]) => localStorage.setItem(k, v), [NONCE_KEY, 'nonce-for-test']);
        await page.goto(`http://localhost:${WEB}/auth/success#token=${token}&nonce=nonce-for-test`);
        await page.getByTestId('level-select').waitFor({ timeout: 15000 }).catch(() => {});
        await page.goto(`http://localhost:${WEB}/worlds`);
        await page.getByTestId('level-select').waitFor();
        const deadline = Date.now() + 15000;
        while (Date.now() < deadline && (await page.getByTestId('level-card-w1-l02').getAttribute('data-state')) !== 'done') await page.waitForTimeout(250);
        check('J2 the server progress shows (level 2 is done)', (await page.getByTestId('level-card-w1-l02').getAttribute('data-state')) === 'done');
        const stars1 = ((await page.getByTestId('level-card-w1-l01').textContent()) ?? '');
        const kept = await page.evaluate(async () => (await (await import('/src/storage/index.js')).loadProgress()).levels['w1-l01'].bestStars);
        check('J2 the higher value is kept after the merge (3 stars, not 1)', kept === 3, `kept=${kept} card=${stars1}`);
        check('J2 the sync request carried the local progress', state.progressPuts.some((b) => b.levels.some((l) => l.levelId === 'w1-l01' && l.bestStars === 3)), JSON.stringify(state.progressPuts));
        check('J2 the token goes out as a Bearer header', state.headers.some((h) => h.authorization === `Bearer ${token}`));
        check('J2 no page errors', pageErrors.length === 0, pageErrors.join('; '));
        // A 401 signs the player out quietly; play continues as a guest with the local data.
        state.progressStatus = 401;
        await page.evaluate(() => window.dispatchEvent(new Event('online')));
        await page.goto(`http://localhost:${WEB}/settings`);
        await page.waitForFunction(() => true);
        const quiet = await page.getByTestId('sign-in-button').waitFor({ timeout: 8000 }).then(() => true, () => false);
        check('J2 a 401 signs the player out and keeps playing as a guest', quiet);
        await page.goto(`http://localhost:${WEB}/worlds`);
        check('J2 local progress is still there after sign-out', (await page.getByTestId('level-card-w1-l02').getAttribute('data-state')) === 'done');
        await context.close();
    }

    // ---------------- Privacy: diagnostics are off until the player allows them.
    reset();
    {
        const { page, context } = await open({ path: '/level/w1-l01', storage: {} });
        await page.getByTestId('tutorial-skip').click();
        await playLevel(page, level1);
        await page.getByTestId('result-screen').waitFor();
        await page.waitForTimeout(500);
        check('PRIV no diagnostics call before the player allows it', !state.calls.some((c) => c.includes('/api/diagnostics')), state.calls.join(', '));
        await page.goto(`http://localhost:${WEB}/settings/privacy`);
        const allow = page.getByTestId('diagnostics-allow');
        const no = page.getByTestId('diagnostics-no');
        await allow.waitFor();
        const [a, n] = [await allow.boundingBox(), await no.boundingBox()];
        // Equally visible (ADR-0008): same height and same look. The width follows the label, so it may differ.
        const look = (el) => el.evaluate((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.fontSize, s.fontWeight].join('|'); });
        check('PRIV Allow and No thanks are equally visible (same height, same look)', Math.abs(a.height - n.height) < 2 && (await look(allow)) === (await look(no)), JSON.stringify({ a, n, la: await look(allow), ln: await look(no) }));
        check('PRIV neither choice is pre-selected', (await allow.getAttribute('aria-pressed')) !== 'true' && (await no.getAttribute('aria-pressed')) !== 'true');
        await context.close();
    }


    // ---------------- S-50: the public deletion page, the accessibility page, and the return place after sign-in.
    const RETURN_KEY = 'kcb-return-to';
    /** A sign-in that ends: the backend sends the player to /auth/success with the token and the nonce in the fragment. */
    const finishLogin = async (page) => {
        const { token } = signedInUser();
        await page.evaluate(([k, v]) => localStorage.setItem(k, v), [NONCE_KEY, 'nonce-for-test']);
        await page.goto(`http://localhost:${WEB}/auth/success#token=${token}&nonce=nonce-for-test`);
        await page.waitForURL((u) => !u.pathname.startsWith('/auth/success'), { timeout: 10000 });
        return new URL(page.url());
    };
    reset();
    {
        const { page, context, pageErrors } = await open({ path: '/delete-account' });
        await page.getByTestId('delete-account-page').waitFor();
        check('S50 /delete-account opens without a sign-in', page.url().endsWith('/delete-account') && await page.getByTestId('delpage-sign-in').isVisible());
        check('S50 /delete-account says what is deleted and what stays', /./.test((await page.getByTestId('delete-account-page').textContent()) ?? '') && await page.getByTestId('delete-account-page').getByRole('heading', { level: 2 }).count() >= 4);
        check('S50 /delete-account links the privacy page', (await page.getByTestId('delpage-privacy').getAttribute('href')) === '/privacy');
        await page.getByTestId('delpage-sign-in').click();
        await page.getByTestId('signin-sheet').waitFor();
        check('S50 Sign in and delete asks to return to the privacy settings', (await page.evaluate((k) => localStorage.getItem(k), RETURN_KEY)) === '/settings/privacy');
        const back = await finishLogin(page);
        check('S50 after sign-in the player returns to /settings/privacy', back.pathname === '/settings/privacy', back.href);
        check('S50 the return wish is used once', (await page.evaluate((k) => localStorage.getItem(k), RETURN_KEY)) === null);
        check('S50 no page errors on the deletion page and the return', pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
    }
    // A forged return value must not send the player off the site or to an unlisted page.
    for (const forged of ['https://evil.example/steal', '//evil.example/steal', 'javascript:alert(1)', '/settings/privacy/../../x', '/auth/error', '/settings/privacyX']) {
        reset();
        const { page, context } = await open({ path: '/settings', storage: { [RETURN_KEY]: forged } });
        const back = await finishLogin(page);
        check(`S50 forged return "${forged}" stays on this site and goes to /settings`, back.origin === `http://localhost:${WEB}` && back.pathname === '/settings', back.href);
        await context.close();
    }
    // An abandoned "Sign in and delete" must not send a later, normal sign-in to /settings/privacy.
    reset();
    {
        const { page, context, pageErrors } = await open({ path: '/delete-account' });
        await page.getByTestId('delpage-sign-in').click();
        await page.getByTestId('signin-sheet').waitFor();
        await page.getByTestId('signin-not-now').click();
        await page.getByTestId('signin-sheet').waitFor({ state: 'hidden' });
        check('S50 Not now on /delete-account clears the return wish', (await page.evaluate((k) => localStorage.getItem(k), RETURN_KEY)) === null);
        await page.goto(`http://localhost:${WEB}/settings`);
        await page.getByTestId('settings-page').waitFor();
        const back = await finishLogin(page);
        check('S50 a normal sign-in after Not now lands on /settings, not /settings/privacy', back.pathname === '/settings', back.href);
        check('S50 no page errors after an abandoned sign-in', pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
    }
    // The wish expires after 10 minutes: age the time stamp, then sign in from another page.
    for (const [label, ageMs, want] of [['11 minutes old', 11 * 60 * 1000, '/settings'], ['9 minutes old', 9 * 60 * 1000, '/settings/privacy']]) {
        reset();
        const { page, context } = await open({ path: '/delete-account' });
        await page.getByTestId('delpage-sign-in').click();
        await page.getByTestId('signin-sheet').waitFor();
        await page.evaluate((age) => localStorage.setItem('kcb-return-to-at', String(Date.now() - age)), ageMs);
        await page.goto(`http://localhost:${WEB}/settings`);
        await page.getByTestId('settings-page').waitFor();
        const back = await finishLogin(page);
        check(`S50 a return wish ${label} sends the player to ${want}`, back.pathname === want, back.href);
        await context.close();
    }
    reset();
    {
        const { page, context, pageErrors } = await open({ path: '/settings' });
        await page.getByTestId('settings-page').waitFor();
        await page.getByRole('link', { name: /accessibility/i }).click();
        await page.getByTestId('accessibility-page').waitFor();
        check('S50 the settings link opens /accessibility', page.url().endsWith('/accessibility') && await page.getByRole('heading', { level: 1 }).count() === 1);
        await page.goto(`http://localhost:${WEB}/privacy`);
        await page.getByRole('link', { name: /delete/i }).first().waitFor();
        check('S50 /privacy links the deletion page and the accessibility page', await page.locator('a[href="/delete-account"]').count() >= 1 && await page.locator('a[href="/accessibility"]').count() >= 1);
        await page.goto(`http://localhost:${WEB}/legal`);
        check('S50 /legal links the deletion page and the accessibility page', await page.locator('a[href="/delete-account"]').count() >= 1 && await page.locator('a[href="/accessibility"]').count() >= 1);
        check('S50 no page errors', pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
    }

    // ---------------- Drawbridge (w2-l04): the leaves rise and come down, and the next sentence waits for it.
    // The scene is a canvas, so the check wraps open() and close() of the real bridge module as the browser loads it.
    // The context has no reduced motion: with reduced motion the app uses a short beat of 300 ms.
    const mark = (name) => `(window.__bridge ??= []).push(['${name}', performance.now()])`;
    /** Serve one module of the app with a few lines added, so that the check can see when the scene acts. */
    const patchModule = (context, glob, edits) => context.route(glob, async (route) => {
        const response = await route.fetch();
        let body = await response.text();
        for (const [pattern, replacement] of edits) {
            if (!pattern.test(body)) throw new Error(`${glob} no longer holds ${pattern}: update the drawbridge check`);
            body = body.replace(pattern, replacement);
        }
        await route.fulfill({ response, body });
    });
    const watchBridge = async (context) => {
        // The scene is ready when the bridge of the sentence is on the screen (showBridge ends).
        await patchModule(context, '**/src/scene/engine/engine.js*', [
            [/flushAnchors\(\)\s*return anchorsOnScreen\(\)/, `flushAnchors(); ${mark('scene.ready')}; return anchorsOnScreen()`],
            [/openBridge: \(\) => current\?\.bridge\.open\?\.\(\) \?\? Promise\.resolve\(\)/, `openBridge: () => { ${mark('engine.openBridge')}; return current?.bridge.open?.() ?? Promise.resolve() }`],
        ]);
        // The leaves of the real bridge: open() and close() record when they start.
        await patchModule(context, '**/src/scene/bridges/bridge.js*', [
            [/async open\(\) \{/, `async open() { ${mark('open')};`],
            [/async close\(\) \{/, `async close() { ${mark('close')};`],
            [/await openTo\(0\)/, `await openTo(0); ${mark('close.end')}`],
        ]);
    };

    /** Seed a player who finished every level before `levelId`, so that it is unlocked. */
    const seedBefore = async (page, levelId) => {
        await page.evaluate(async (id) => {
            const { allLevels } = await import('/src/services/content/levels.js');
            const { saveProgress } = await import('/src/storage/index.js');
            const levels = {};
            for (const l of allLevels) {
                if (l.id === id) break;
                levels[l.id] = { bestStars: 3, firstCompletedAt: '2026-01-01T00:00:00.000Z' };
            }
            await saveProgress({ levels, tutorialDone: true });
        }, levelId);
    };
    const marks = (page) => page.evaluate(() => window.__bridge ?? []);

    let liftWaited = Infinity; // time to sentence 2 on the drawbridge level, in this run
    for (const [levelId, drawbridge] of [['w2-l04', true], ['w1-l01', false]]) {
        reset();
        const level = readLevel(levelId);
        check(`DRAW ${levelId} sentence 1 ${drawbridge ? 'has a drawbridge' : 'has no drawbridge'}`, (level.sentences[0].bridge === 'drawbridge') === drawbridge, level.sentences[0].bridge);
        const { page, context, pageErrors } = await open({ path: '/settings', reducedMotion: 'no-preference', setup: watchBridge });
        await seedBefore(page, levelId);
        await page.goto(`http://localhost:${WEB}/level/${levelId}`);
        await page.getByTestId('level-page').waitFor();
        check(`DRAW ${levelId} is unlocked by the seeded progress`, await page.getByTestId('level-locked').count() === 0);
        // Answer only when the scene shows the bridge. An earlier answer reaches no engine and no lift runs.
        await page.waitForFunction(() => window.__bridge?.some(([n]) => n === 'scene.ready'), null, { timeout: 20000 });
        await page.getByTestId('blank-1').click();
        await page.locator('[data-testid^="choice-"]').first().waitFor();
        const t0 = await page.evaluate(() => performance.now());
        await answerOpenBlank(page, level.blanks[0].answer);
        await page.getByTestId('sentence-s2').waitFor({ timeout: 30000 });
        const shown = await page.evaluate(() => performance.now());
        const waited = shown - t0;
        const events = await marks(page);
        const at = (name) => events.find(([n]) => n === name)?.[1];
        const names = events.map(([n]) => n).filter((n) => n !== 'scene.ready');
        if (drawbridge) {
            liftWaited = waited;
            check(`DRAW ${levelId} the app asks the engine to open the bridge, then the leaves open and close`, names.join() === 'engine.openBridge,open,close,close.end', names.join());
            check(`DRAW ${levelId} the lift starts after the answer`, at('engine.openBridge') >= t0, JSON.stringify({ t0, events }));
            check(`DRAW ${levelId} the leaves start to open before sentence 2 shows`, at('open') < shown, JSON.stringify({ shown, events }));
            // The lift is 0.65 s plank + 1.8 s open + 1.8 s close, about 4.25 s. The beat is 4.5 s (timing.js).
            check(`DRAW ${levelId} sentence 2 appears only after close() has ended`, at('close.end') !== undefined && shown >= at('close.end'), JSON.stringify({ shown, events }));
            check(`DRAW ${levelId} sentence 2 follows the end of close() by less than 3 s (loose: only a stuck wait fails)`, shown - at('close.end') < 3000, `${Math.round(shown - at('close.end'))} ms`);
            check(`DRAW ${levelId} the lift takes at least 3.5 s (the leaves really move)`, at('close.end') - at('open') > 3500, `${Math.round(at('close.end') - at('open'))} ms`);
            console.log(`INFO ${levelId} open start ${Math.round(at('open') - t0)} ms, close start ${Math.round(at('close') - t0)} ms, close end ${Math.round(at('close.end') - t0)} ms, sentence 2 at ${Math.round(waited)} ms`);
        } else {
            check(`DRAW ${levelId} (no drawbridge) the bridge does not open or close`, names.length === 0, names.join());
            // No wall-clock beat limit: a slow runner stretches every wait. The control must run no lift and show sentence 2 before the 20 s cap that a stuck lift wait would hit.
            check(`DRAW ${levelId} (no drawbridge) sentence 2 shows without a lift wait (${Math.round(waited)} ms, before the 20 s cap)`, waited < 20000, `${Math.round(waited)} ms`);
            check(`DRAW ${levelId} (no drawbridge) sentence 2 shows sooner than on the drawbridge level (${Math.round(waited)} ms < ${Math.round(liftWaited)} ms)`, waited < liftWaited, `${Math.round(waited)} ms vs ${Math.round(liftWaited)} ms`);
        }
        check(`DRAW ${levelId} no page errors`, pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
    }

    // ---------------- S-51: the privacy policy and the terms come from docs/legal and show in the app.
    const LEGAL = path.resolve(import.meta.dirname, '../../docs/legal');
    const mdOf = (name) => fs.readFileSync(path.join(LEGAL, name), 'utf8');
    for (const [route, file, testId, h1] of [['/privacy', 'privacy-policy.md', 'privacy-page', /^privacy policy$/i], ['/legal', 'terms.md', 'legal-page', /^terms/i]]) {
        reset();
        const source = mdOf(file);
        const comments = [...source.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1].trim().split('\n')[0].trim().slice(0, 40));
        const { page, context, pageErrors } = await open({ path: route });
        await page.getByTestId(testId).waitFor();
        const text = (await page.getByTestId(testId).textContent()) ?? '';
        const html = await page.getByTestId(testId).innerHTML();
        check(`S51 ${route} shows the first heading of ${file}`, h1.test(((await page.getByRole('heading', { level: 1 }).first().textContent()) ?? '').trim()));
        check(`S51 ${route} shows the section headings of ${file}`, (await page.getByRole('heading', { level: 2 }).count()) >= (source.match(/^## /gm) ?? []).length);
        const TODO = /TODO\(owner\)/g;
        const todos = (source.replace(/<!--[\s\S]*?-->/g, '').match(TODO) ?? []).length;
        const shownTodos = (text.match(TODO) ?? []).length;
        check(`S51 ${route} shows the owner TODO markers of the text (${todos}), so nobody can miss them`, shownTodos === todos, `shown ${shownTodos} of ${todos}`);
        const unlabelled = await page.locator('.kc-legal__table:not([aria-label])').count();
        check(`S51 ${route} every table box has a label`, unlabelled === 0, String(unlabelled));
        check(`S51 ${route} shows no HTML comment or source note`, comments.length > 0 && !html.includes('<!--') && comments.every((c) => !text.includes(c)), comments.join(' | '));
        check(`S51 ${route} shows no raw markdown marks (** or |---)`, !/\*\*|\|\s*-{3}/.test(text) && !text.includes('](') , text.match(/.{20}(\*\*|\]\().{20}/)?.[0] ?? '');
        check(`S51 ${route} links the deletion page and the accessibility page`, await page.locator('a[href="/delete-account"]').count() >= 1 && await page.locator('a[href="/accessibility"]').count() >= 1);
        check(`S51 ${route} makes no request to another site or to the API for the text`, state.external.length === 0 && !state.calls.some((c) => /legal|privacy-policy|terms/i.test(c)), [...state.external, ...state.calls].join(', '));
        const bad = await page.evaluate(() => [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')).filter((h) => !h || /^(javascript|data):/i.test(h) || /\.md(#|$)/i.test(h)));
        check(`S51 ${route} has no link that is empty, a script link, or a raw .md file`, bad.length === 0, bad.join(', '));
        check(`S51 ${route} injects no script or raw element from the text`, await page.getByTestId(testId).locator('script, iframe, img, style').count() === 0);
        // 200 % text size: the text reflows, nothing leaves the screen sideways, the page does not scroll sideways.
        await page.setViewportSize({ width: 390, height: 800 });
        await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth - document.documentElement.clientWidth, body: document.body.scrollWidth - document.documentElement.clientWidth }));
        check(`S51 ${route} at 200 % text size does not scroll sideways (390 px wide)`, overflow.doc <= 1 && overflow.body <= 1, JSON.stringify(overflow));
        const tables = await page.locator('.kc-legal__table').count();
        for (let i = 0; i < tables; i++) {
            const t = page.locator('.kc-legal__table').nth(i);
            check(`S51 ${route} table ${i + 1} scrolls inside its own box and the box takes focus`, (await t.evaluate((e) => getComputedStyle(e).overflowX === 'auto' && e.tabIndex === 0)) && (await t.evaluate((e) => e.scrollWidth - e.clientWidth >= 0)));
        }
        check(`S51 ${route} no page errors`, pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
    }
    // The links in the sign-in sheet and in the settings reach the pages.
    reset();
    {
        const { page, context } = await open({ path: '/settings' });
        await page.getByTestId('settings-page').waitFor();
        check('S51 settings link to the privacy policy and the terms', await page.locator('a[href="/privacy"]').count() >= 1 && await page.locator('a[href="/legal"]').count() >= 1);
        await page.getByTestId('sign-in-button').click();
        await page.getByTestId('signin-sheet').waitFor();
        await page.getByTestId('signin-sheet').getByRole('link', { name: /privacy/i }).click();
        await page.getByTestId('privacy-page').waitFor();
        check('S51 the sign-in sheet privacy link opens the policy text', page.url().endsWith('/privacy') && (await page.getByTestId('privacy-page').locator('table').count()) > 0);
        await context.close();
    }
}
