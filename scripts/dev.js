#!/usr/bin/env node
/**
 * Cross-platform dev runner: uvicorn from backend/venv, and Vite.
 * Usage: node scripts/dev.js [both|backend|frontend]
 */
const { spawn } = require('child_process');
const path = require('path');

const isWindows = process.platform === 'win32';
const rootDir = path.join(__dirname, '..');

function log(prefix, message) {
    console.log(`[${prefix}] ${message}`);
}

function run(prefix, command, args, cwd) {
    log(prefix, `${command} ${args.join(' ')}`);
    const proc = spawn(command, args, { cwd, stdio: 'inherit', shell: true });
    proc.on('error', (err) => log(prefix, `Error: ${err.message}`));
    return proc;
}

function runFrontend() {
    // On Windows, npm is npm.cmd.
    return run('FRONTEND', isWindows ? 'npm.cmd' : 'npm', ['run', 'dev'], path.join(rootDir, 'frontend'));
}

function runBackend() {
    const backendDir = path.join(rootDir, 'backend');
    const python = isWindows
        ? path.join(backendDir, 'venv', 'Scripts', 'python.exe')
        : path.join(backendDir, 'venv', 'bin', 'python');
    // Quotes keep a path with spaces in one piece, because shell: true is on.
    return run('BACKEND', `"${python}"`, ['-m', 'uvicorn', 'app.main:app', '--reload', '--port', '8000'], backendDir);
}

const command = process.argv[2] || 'both';
const processes = [];
if (command === 'frontend' || command === 'both') processes.push(runFrontend());
if (command === 'backend' || command === 'both') processes.push(runBackend());

const stop = () => {
    processes.forEach((p) => p.kill());
    process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
