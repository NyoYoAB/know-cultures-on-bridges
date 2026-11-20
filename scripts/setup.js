#!/usr/bin/env node
/**
 * Setup: npm install in frontend/, make backend/venv, pip install in it.
 * Usage: node scripts/setup.js        (asks before each step)
 *        node scripts/setup.js --yes  (no questions, for scripts and CI)
 */
const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');

const isWindows = process.platform === 'win32';
const rootDir = path.join(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const venvDir = path.join(backendDir, 'venv');
const assumeYes = process.argv.includes('--yes');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const confirm = (prompt) =>
    assumeYes
        ? Promise.resolve(true)
        : new Promise((resolve) => rl.question(`${prompt} (y/n): `, (a) => resolve(/^y(es)?$/i.test(a.trim()))));

async function main() {
    if (await confirm('Install frontend dependencies (npm install)?')) {
        execSync('npm install', { cwd: path.join(rootDir, 'frontend'), stdio: 'inherit' });
    }

    if (!fs.existsSync(venvDir) && (await confirm('Create Python virtual environment (backend/venv)?'))) {
        // On Windows, "python" can be the Microsoft Store stub: try the py launcher first.
        const candidates = isWindows ? ['py -3', 'python'] : ['python3', 'python'];
        const python = candidates.find((cmd) => {
            try { execSync(`${cmd} --version`, { stdio: 'ignore' }); return true; } catch { return false; }
        });
        if (!python) throw new Error('Python 3 not found. Install Python 3.12 or later.');
        execSync(`${python} -m venv venv`, { cwd: backendDir, stdio: 'inherit' });
    }

    if (await confirm('Install backend dependencies (pip install -r requirements-dev.txt)?')) {
        const pip = isWindows ? path.join(venvDir, 'Scripts', 'pip.exe') : path.join(venvDir, 'bin', 'pip');
        const result = spawnSync(pip, ['install', '-r', 'requirements-dev.txt'], { cwd: backendDir, stdio: 'inherit' });
        if (result.status !== 0) throw new Error(`pip install failed (exit code ${result.status})`);
    }

    console.log('\nNext: copy backend/.env.example to backend/.env, then run: npm run dev');
    console.log('Frontend: http://localhost:5173   Backend: http://localhost:8000   Docs: /docs (DEBUG=true)');
    rl.close();
}

main().catch((error) => {
    console.error(`Setup failed: ${error.message}`);
    rl.close();
    process.exit(1);
});
