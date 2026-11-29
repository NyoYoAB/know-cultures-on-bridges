// Browser checks: the real frontend in Chrome, with every backend call answered by a mock.
// Run from frontend/:  npm run test:e2e
// The script starts the Vite dev server itself. Each failed check is listed, and the exit code is 1.
// E2E_BROWSER_CHANNEL picks the browser (default: chrome, which must be installed).
// The test does not use the backend: no server, no keys, no network.
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { journeys } from './journeys.mjs';

const FRONTEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Fixed ports, with --strictPort for Vite: if a port is in use, the run fails at once
// and does not test another server by chance. No real backend listens on the API port:
// the route handler below answers all requests to it.
const API = Number(process.env.E2E_API_PORT || 8765), WEB = Number(process.env.E2E_WEB_PORT || 5199);  // override when another run holds the port
const API_ORIGIN = `http://localhost:${API}`;
// Must be the same as AUTH_STORAGE_KEY in src/utils/api.js.
const AUTH_KEY = 'kcb-auth';

// What the mock backend does. A check changes it, and `reset()` restores it.
const defaults = () => ({ calls: [], headers: [], healthStatus: 200, external: [], progressPuts: [], offline: false, progressStatus: 200, serverProgress: { levels: [], tutorialDone: false } });
const state = defaults();
const reset = (over = {}) => Object.assign(state, defaults(), over);

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
const json = (route, status, body) => route.fulfill({
    status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

// All requests to the API origin end here. Add one `if` for each endpoint the app calls.
// An endpoint with no `if` gets `{}`: the test does not fail, but the app may not look right.
const mockApi = async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const url = new URL(request.url());
    if (state.offline) return route.abort('internetdisconnected');  // the browser is offline: nothing reaches the server
    state.calls.push(`${request.method()} ${url.pathname}`);
    state.headers.push(request.headers());
    if (url.pathname === '/health') return json(route, state.healthStatus, { status: 'healthy' });
    if (url.pathname === '/api/progress') {
        if (state.progressStatus !== 200) return json(route, state.progressStatus, { detail: 'mock' });
        // Like the real server: merge with max stars, then answer with the merged state.
        const mine = request.method() === 'PUT' ? JSON.parse(request.postData() || '{}') : { levels: [], tutorialDone: false };
        if (request.method() === 'PUT') state.progressPuts.push(mine);
        const byId = new Map(state.serverProgress.levels.map((l) => [l.levelId, { ...l }]));
        for (const l of mine.levels ?? []) {
            const old = byId.get(l.levelId);
            byId.set(l.levelId, old ? { ...old, bestStars: Math.max(old.bestStars, l.bestStars) } : { ...l });
        }
        state.serverProgress = { levels: [...byId.values()], tutorialDone: state.serverProgress.tutorialDone || Boolean(mine.tutorialDone) };
        return json(route, 200, state.serverProgress);
    }
    // Server-sent events: the whole body arrives at once. To test a line that is split
    // across two reads, use a node:http server instead (see the skill, "Traps").
    // if (url.pathname === '/api/chat') return route.fulfill({
    //     status: 200, headers: { ...cors, 'Content-Type': 'text/event-stream' },
    //     body: 'event: message\r\ndata: {"chunk": "Hello", "done": false}\r\n\r\n'
    //         + 'event: message\r\ndata: {"chunk": "", "done": true}\r\n\r\n',
    // });
    return json(route, 200, {});
};

// Spawn node with the path of vite.js. Do not spawn `npm run dev`: on Windows, vite.kill()
// would stop only the npm wrapper, and Vite would keep the port after the test.
const vite = spawn(process.execPath, [path.join(FRONTEND, 'node_modules/vite/bin/vite.js'), '--port', String(WEB), '--strictPort'], {
    cwd: FRONTEND, env: { ...process.env, VITE_API_URL: API_ORIGIN },
});
let viteLog = '';
vite.stderr.on('data', (d) => { viteLog += d; });
await new Promise((resolve, reject) => {
    vite.stdout.on('data', (d) => { viteLog += d; if (String(d).includes('Local')) resolve(); });
    vite.on('exit', (code) => reject(new Error(`vite stopped with code ${code}\n${viteLog}`)));
    setTimeout(() => reject(new Error(`vite did not start\n${viteLog}`)), 30000);
});

const browser = await chromium.launch({
    channel: process.env.E2E_BROWSER_CHANNEL || 'chrome', headless: true,
    // A fake microphone and no permission dialog. Needed only for an app that records audio.
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
});

const results = [];
const check = (name, ok, detail = '') => { results.push(Boolean(ok)); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + detail}`); };

// A token that looks like a JWT. The frontend only reads it, so it needs no real signature.
const signedInUser = () => {
    const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const token = `${part({ alg: 'HS256' })}.${part({ sub: 'u1', exp: Math.floor(Date.now() / 1000) + 86400 })}.signature`;
    return { token, stored: JSON.stringify({ user: { id: 'u1', name: 'Sam Lee' }, token }) };
};

const open = async ({ storage = {}, path: startPath = '/', reducedMotion = 'reduce', setup } = {}) => {
    const context = await browser.newContext({ reducedMotion });
    context.setDefaultTimeout(5000);
    context.setDefaultNavigationTimeout(45000);  // the first page load compiles the app
    await context.route(`${API_ORIGIN}/**`, mockApi);  // before the first page load
    // Any other request to a host that is not the app is blocked and recorded (NFR-05: no AI host,
    // and no real service in tests). Added first, so it has the lowest priority.
    await context.route((url) => !['localhost', '127.0.0.1'].includes(url.hostname), (route) => {
        state.external.push(route.request().url());
        return route.abort('blockedbyclient');
    });
    if (setup) await setup(context);  // a check can add its own routes before the first page load
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    await page.addInitScript((seed) => {
        // Seed the storage once. A reload must keep what the app changed, so a second run is skipped.
        if (sessionStorage.getItem('seeded')) return;
        sessionStorage.setItem('seeded', '1');
        for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, storage);
    await page.goto(`http://localhost:${WEB}${startPath}`);
    // Wait for the first screen. Without this wait, the next step can act on an empty page.
    await page.locator('#root > *').first().waitFor().catch((e) => {
        throw new Error(`${e.message.split('\n')[0]} (page errors: ${pageErrors.join('; ') || 'none'}, url ${page.url()})`);
    });
    return { page, context, pageErrors };
};

// Call the app's own fetch wrapper in the page, so the check covers the real code.
const callApi = (page, pathname) => page.evaluate(async (url) => {
    const { apiFetch } = await import('/src/utils/api.js');
    try {
        return { status: (await apiFetch(url)).status };
    } catch (err) {
        return { error: err.message };
    }
}, `${API_ORIGIN}${pathname}`);

try {
    // Warm up: on a cold start Vite finds more dependencies and reloads the page.
    // That must not happen during a check. Wait until the network is quiet.
    {
        const { page, context } = await open();
        await page.waitForLoadState('networkidle');
        await context.close();
    }

    reset();
    {
        const { page, context, pageErrors } = await open();
        check('the first screen renders', await page.locator('#root > *').count() > 0);
        check('the app shows a main heading', await page.getByRole('heading', { level: 1 }).count() > 0);
        check('no page errors on load', pageErrors.length === 0, pageErrors.join('; '));
        check('no request leaves for an external host', state.external.length === 0, state.external.join(', '));
        await context.close();
    }

    reset();
    {
        const { token, stored } = signedInUser();
        const { page, context } = await open({ storage: { [AUTH_KEY]: stored } });
        const result = await callApi(page, '/health');
        check('an API call works', result.status === 200, JSON.stringify(result));
        check('the token goes out as a Bearer header', state.headers.at(-1)?.authorization === `Bearer ${token}`, JSON.stringify(state.headers.at(-1)));
        await context.close();
    }

    reset();
    {
        const { page, context } = await open();
        const result = await callApi(page, '/health');
        check('no token, no Authorization header', result.status === 200 && state.headers.at(-1)?.authorization === undefined);
        await context.close();
    }

    reset({ healthStatus: 401 });
    {
        const { page, context } = await open();
        // Listen first, then call: the event comes before the call returns.
        const sent = await page.evaluate(async (url) => {
            const { apiFetch, AUTH_EXPIRED_EVENT } = await import('/src/utils/api.js');
            const heard = new Promise((resolve) => window.addEventListener(AUTH_EXPIRED_EVENT, () => resolve(true), { once: true }));
            await apiFetch(url);
            return Promise.race([heard, new Promise((resolve) => setTimeout(() => resolve(false), 2000))]);
        }, `${API_ORIGIN}/health`);
        check('401 sends the auth-expired event', sent === true);
        await context.close();
    }

    reset();
    {
        const { page, context } = await open();
        // A network failure: the request never gets an answer.
        await context.route(`${API_ORIGIN}/health`, (route) => route.abort('failed'));
        const result = await callApi(page, '/health');
        check('a network failure has a useful message', /Could not reach the server/.test(result.error ?? ''), JSON.stringify(result));
        check('the browser text is not shown', !/Failed to fetch/.test(result.error ?? ''));
        await context.close();
    }

    await journeys({ open, check, reset, state, API_ORIGIN, WEB, signedInUser, AUTH_KEY });
} catch (e) {
    console.log('ABORTED', e.message.split('\n').slice(0, 12).join('\n'), '\n', e.stack.split('\n').find((line) => line.includes('e2e.mjs')));
    results.push(false);
} finally {
    await browser.close();
    vite.kill();
}
console.log(`\n${results.filter(Boolean).length}/${results.length} passed`);
// A short delay lets the output flush. The exit code shows the result to CI.
setTimeout(() => process.exit(results.every(Boolean) ? 0 : 1), 500);
