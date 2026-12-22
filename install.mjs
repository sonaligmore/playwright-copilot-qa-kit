#!/usr/bin/env node
// Installs the Playwright QA kit into a project (new or existing).
//
//   node install.mjs [targetDir] [--install] [--no-install] [--force]
//
// Safe by default: existing files are never overwritten (a `.kit-new` copy is written next to
// them instead). Dependencies: a NEW project (no playwright.config) gets the standard set installed
// automatically (--no-install to skip). An EXISTING project only gets them with --install.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const filesDir = join(here, 'files');
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const target = resolve(args.find((a) => !a.startsWith('--')) ?? process.cwd());

const DEV_DEPENDENCIES = [
  '@playwright/test',
  '@types/node',
  'typescript',
  'dotenv',
  'eslint',
  '@eslint/js',
  'typescript-eslint',
  'eslint-plugin-playwright',
  'allure-playwright',
  'allure',
];

const SCRIPTS = {
  test: 'playwright test',
  'test:smoke': 'playwright test --grep @smoke',
  'test:headed': 'playwright test --headed',
  'test:ui': 'playwright test --ui',
  report: 'playwright show-report',
  'report:allure': 'allure generate allure-results --clean',
  'report:allure:open': 'allure open allure-report',
  lint: 'eslint . && node scripts/check-rules.mjs',
  typecheck: 'tsc --noEmit',
};

const GITIGNORE_ENTRIES = [
  'node_modules/',
  '.env',
  '/test-results/',
  '/playwright-report/',
  '/allure-results/',
  '/allure-report/',
  '/blob-report/',
  '/playwright/.auth/',
  '/playwright/.cache/',
];

const created = [];
const skipped = [];
const conflicts = [];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function write(dest, content) {
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, content);
}

if (!existsSync(target)) mkdirSync(target, { recursive: true });
const isExistingProject = existsSync(join(target, 'playwright.config.ts')) || existsSync(join(target, 'playwright.config.js'));
console.log(`Target: ${target}`);
console.log(isExistingProject ? 'Mode: existing Playwright project (nothing is overwritten)\n' : 'Mode: new project\n');

for (const source of walk(filesDir)) {
  const rel = relative(filesDir, source);
  const dest = join(target, rel);
  const content = readFileSync(source);

  if (!existsSync(dest)) {
    write(dest, content);
    created.push(rel);
  } else if (readFileSync(dest).equals(content)) {
    skipped.push(rel);
  } else if (flags.has('--force')) {
    write(dest, content);
    created.push(`${rel} (overwritten)`);
  } else {
    write(`${dest}.kit-new`, content);
    conflicts.push(rel);
  }
}

const packagePath = join(target, 'package.json');
const pkg = existsSync(packagePath)
  ? JSON.parse(readFileSync(packagePath, 'utf8'))
  : { name: basename(target).toLowerCase().replace(/[^a-z0-9-_]/g, '-'), version: '1.0.0', private: true };
pkg.scripts ??= {};
const addedScripts = [];
const differingScripts = [];
for (const [name, command] of Object.entries(SCRIPTS)) {
  if (!(name in pkg.scripts)) {
    pkg.scripts[name] = command;
    addedScripts.push(name);
  } else if (pkg.scripts[name] !== command) {
    differingScripts.push(`${name}: "${pkg.scripts[name]}"`);
  }
}
write(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);

const gitignorePath = join(target, '.gitignore');
const currentIgnore = existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '';
const ignoreLines = new Set(currentIgnore.split(/\r?\n/).map((l) => l.trim()));
const missingIgnores = GITIGNORE_ENTRIES.filter((e) => !ignoreLines.has(e));
if (missingIgnores.length > 0) {
  const prefix = currentIgnore && !currentIgnore.endsWith('\n') ? '\n' : '';
  write(gitignorePath, `${currentIgnore}${prefix}${missingIgnores.join('\n')}\n`);
}

const declared = { ...pkg.dependencies, ...pkg.devDependencies };
const missingDeps = DEV_DEPENDENCIES.filter((d) => !(d in declared));

const run = (command, commandArgs) =>
  spawnSync(command, commandArgs, { cwd: target, stdio: 'inherit', shell: process.platform === 'win32' });

const agentsInstalled = existsSync(join(target, '.github', 'agents', 'playwright-test-planner.agent.md'));
const agentCommand = 'npx playwright init-agents --loop=vscode';

// New projects: installing the standard dependency set is pre-approved (use --no-install to skip).
// Existing projects: dependencies are installed only when --install is passed explicitly.
const shouldInstall = flags.has('--install') || (!isExistingProject && !flags.has('--no-install'));

if (shouldInstall) {
  if (missingDeps.length > 0) {
    console.log(`Installing: ${missingDeps.join(' ')}`);
    const result = run('npm', ['install', '-D', ...missingDeps]);
    if (result.status !== 0) console.error('npm install failed. Fix the error above and rerun.');
  }
  if (!agentsInstalled) {
    console.log(`\nRunning: ${agentCommand}`);
    run('npx', ['playwright', 'init-agents', '--loop=vscode']);
  }
}

const list = (title, items) => {
  if (items.length > 0) console.log(`${title}\n${items.map((i) => `  ${i}`).join('\n')}\n`);
};
list('Created:', created);
list('Already up to date:', skipped);
list('Already existed and differ. Review the .kit-new copy and merge by hand (or rerun with --force):', conflicts);
list('package.json scripts added:', addedScripts);
list('package.json scripts left as they were (they differ from the standard):', differingScripts);
list('.gitignore entries added:', missingIgnores);

const nextSteps = [];
if (!shouldInstall) {
  if (missingDeps.length > 0) nextSteps.push(`npm install -D ${missingDeps.join(' ')}`);
  if (!agentsInstalled) nextSteps.push(agentCommand);
}
nextSteps.push('npx playwright install chromium', 'copy .env.example to .env and set BASE_URL');
console.log(`Next steps:\n${nextSteps.map((s) => `  ${s}`).join('\n')}`);
