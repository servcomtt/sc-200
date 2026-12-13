#!/usr/bin/env node

/**
 * setup-dev.js — First-time developer onboarding script
 *
 * This script guides new developers through setting up the SC-200 Study Buddy
 * project from scratch. It checks prerequisites, installs dependencies,
 * initializes the database, and verifies the setup.
 *
 * Usage:
 *   node scripts/setup-dev.js
 */

'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ── Helpers ──────────────────────────────────────────────────────────────────

const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RED = '\x1b[31m';
const CYAN = '\x1b[36m';
const RESET = '\x1b[0m';

function log(message, color = RESET) {
  console.log(`${color}${message}${RESET}`);
}

function success(message) {
  log(`✓ ${message}`, GREEN);
}

function warn(message) {
  log(`⚠ ${message}`, YELLOW);
}

function error(message) {
  log(`✗ ${message}`, RED);
}

function info(message) {
  log(`  ${message}`, CYAN);
}

function run(command, { stdio = 'inherit', env = {} } = {}) {
  try {
    execSync(command, { stdio, env: { ...process.env, ...env }, shell: true });
    return true;
  } catch (err) {
    return false;
  }
}

function checkCommand(cmd) {
  try {
    execSync(`where ${cmd}`, { stdio: 'ignore', shell: true });
    return true;
  } catch {
    return false;
  }
}

function getVersion(cmd) {
  try {
    return execSync(`${cmd} --version`, { encoding: 'utf-8' }).trim();
  } catch {
    return 'not found';
  }
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  log('\n╔═══════════════════════════════════════════════════════════╗', CYAN);
  log('║     SC-200 Study Buddy — Developer Setup Wizard          ║', CYAN);
  log('╚═══════════════════════════════════════════════════════════╝\n', CYAN);

  const rootDir = path.resolve(__dirname, '..');
  process.chdir(rootDir);

  // ── Step 1: Check prerequisites ──────────────────────────────────────────
  log('Step 1: Checking prerequisites...', CYAN);

  const nodeVersion = getVersion('node');
  if (checkCommand('node')) {
    const major = parseInt(nodeVersion.split('.')[0], 10);
    if (major >= 20) {
      success(`Node.js ${nodeVersion}`);
    } else {
      error(`Node.js ${nodeVersion} — Node.js 20+ is required`);
      process.exit(1);
    }
  } else {
    error('Node.js 20+ is required. Install from https://nodejs.org/');
    process.exit(1);
  }

  if (checkCommand('npm')) {
    success(`npm ${getVersion('npm')}`);
  } else {
    error('npm is required');
    process.exit(1);
  }

  const hasDocker = checkCommand('docker');
  if (hasDocker) {
    success(`Docker ${getVersion('docker')}`);
    info('Docker is required for hands-on labs.');
  } else {
    warn('Docker not found — labs will not work. Install from https://docker.com/');
  }

  // ── Step 2: Install dependencies ─────────────────────────────────────────
  log('\nStep 2: Installing dependencies...', CYAN);

  const packageLockExists = fs.existsSync(path.join(rootDir, 'package-lock.json'));
  if (packageLockExists) {
    info('Using existing lock file for reproducible install...');
  }

  if (!run('npm install')) {
    error('Failed to install dependencies');
    process.exit(1);
  }
  success('Dependencies installed');

  // ── Step 3: Initialize database ──────────────────────────────────────────
  log('\nStep 3: Initializing database...', CYAN);

  const dbPath = path.join(rootDir, 'db', 'sc200.db');
  if (fs.existsSync(dbPath)) {
    warn(`Database already exists at ${dbPath}`);
    info('To reset: npm run db:reset');
  } else {
    if (!run('npm run db:init')) {
      warn('Failed to initialize database — you may need to allow native module scripts');
      info('Run: npm install-scripts approve better-sqlite3');
    } else {
      success('Database initialized');

      if (!run('npm run db:seed')) {
        warn('Failed to seed database');
      } else {
        success('Seed data inserted');
      }
    }
  }

  // ── Step 4: Add database indexes ─────────────────────────────────────────
  log('\nStep 4: Adding database indexes...', CYAN);

  if (run('npm run db:indexes')) {
    success('Database indexes added');
  } else {
    warn('Failed to add indexes — they will be created on first run');
  }

  // ── Step 5: Setup environment ────────────────────────────────────────────
  log('\nStep 5: Setting up environment...', CYAN);

  const envPath = path.join(rootDir, '.env');
  const envExamplePath = path.join(rootDir, '.env.example');

  if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    success('.env file created from .env.example');
    warn('IMPORTANT: Update JWT_SECRET and other secrets in .env for production');
  } else if (fs.existsSync(envPath)) {
    success('.env file already exists');
  } else {
    warn('.env.example not found — create .env manually');
  }

  // ── Step 6: Setup Git hooks ──────────────────────────────────────────────
  log('\nStep 6: Setting up Git hooks...', CYAN);

  const huskyPath = path.join(rootDir, '.husky');
  if (fs.existsSync(huskyPath)) {
    if (checkCommand('git')) {
      // Husky will be set up automatically by the "prepare" script
      success('Husky pre-commit hooks configured');
      info('ESLint and Prettier will run automatically on git commit');
    } else {
      warn('Git not found — Husky hooks will be set up when Git is installed');
    }
  }

  // ── Step 7: Verify setup ─────────────────────────────────────────────────
  log('\nStep 7: Verifying setup...', CYAN);

  try {
    require(path.join(rootDir, 'app.js'));
    success('Application loads successfully');
  } catch (err) {
    error(`Application failed to load: ${err.message}`);
    process.exit(1);
  }

  // ── Summary ──────────────────────────────────────────────────────────────
  log('\n╔═══════════════════════════════════════════════════════════╗', GREEN);
  log('║                Setup Complete! 🎉                         ║', GREEN);
  log('╚═══════════════════════════════════════════════════════════╝\n', GREEN);

  log('Quick start commands:', CYAN);
  info('  npm run dev          — Start LMS server with hot reload');
  info('  npm run dev:all      — Start all services (LMS + labs + importer)');
  info('  npm test             — Run all tests');
  info('  npm run lint         — Check code style');
  info('  npm run lint:fix     — Auto-fix code style issues');
  info('  npm run format       — Format all files with Prettier');
  info('  npm run db:reset     — Reset database to clean state');
  info('  npm run db:seed      — Re-insert seed data');

  log('\nDocumentation:', CYAN);
  info('  README.md            — Project overview and setup');
  info('  CONTRIBUTING.md      — How to contribute');
  info('  docs/ARCHITECTURE.md — Full system architecture');
  info('  .env.example         — Environment variables reference');

  if (!hasDocker) {
    log('\n' + '─'.repeat(55), YELLOW);
    warn('To enable hands-on labs, install Docker Desktop:');
    info('  https://docs.docker.com/desktop/install/windows-install/');
  }

  log('\n');
}

main().catch((err) => {
  error(`Setup failed: ${err.message}`);
  console.error(err);
  process.exit(1);
});
