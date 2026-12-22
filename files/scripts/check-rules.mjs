#!/usr/bin/env node
// Mechanical checks for the rules in .github/copilot-instructions.md that ESLint cannot express.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = process.cwd();
const SOURCE_DIRS = ['tests', 'pages', 'fixtures', 'test-data', 'utils'];
const TEST_ID = /^[A-Z][A-Z0-9]*-\d+ /;
const TAGS = /@(smoke|regression|api)\b/;

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const files = SOURCE_DIRS.flatMap((d) => walk(join(root, d))).filter((f) => f.endsWith('.ts'));
const errors = [];
const warnings = [];

const inDir = (file, dir) => relative(root, file).split(sep)[0] === dir;
const isSpec = (file) => file.endsWith('.spec.ts');
const isSeed = (file) => file.endsWith(`${sep}seed.spec.ts`);

for (const file of files) {
  const rel = relative(root, file);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  const report = (list, i, message) => list.push(`${rel}:${i + 1}  ${message}`);

  lines.forEach((line, i) => {
    const code = line.trim();
    if (code.startsWith('//') || code.startsWith('*') || code.startsWith('/*')) return;

    if (/waitForTimeout\s*\(/.test(code)) report(errors, i, 'waitForTimeout is forbidden. Wait on a condition instead.');
    if (/\b(test|it|describe)\.(skip|fixme|only)\b/.test(code)) report(errors, i, 'skip, fixme and only are forbidden.');
    if (/(:\s*any\b|\bas any\b|<any>)/.test(code)) report(errors, i, '`any` is forbidden. Use a real type.');
    if (/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(code) || /\.catch\(\s*\(\s*\)\s*=>\s*(\{\s*\}|undefined|null)\s*\)/.test(code)) {
      report(errors, i, 'Silent error swallowing is forbidden.');
    }

    if (inDir(file, 'tests') && isSpec(file)) {
      if (/\.(locator|getBy[A-Za-z]+)\s*\(/.test(code)) report(errors, i, 'Raw locator in a spec. Move it into a page object.');
      if (/\bnew\s+[A-Z]\w*(Page|Component)\s*\(/.test(code)) report(errors, i, 'Create page objects through fixtures, not with `new` in specs.');
    }

    if (inDir(file, 'pages') && /\.locator\s*\(/.test(code)) {
      const previous = (lines[i - 1] ?? '').trim();
      if (!code.includes('//') && !previous.startsWith('//')) {
        report(errors, i, 'CSS or XPath locator needs a comment above it explaining why role, label, text or test id cannot be used.');
      }
    }
  });

  if (inDir(file, 'tests') && isSpec(file) && !isSeed(file)) {
    const text = lines.join('\n');
    const titles = [...text.matchAll(/(?<![.\w])test\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g)];
    for (const match of titles) {
      if (!TEST_ID.test(match[2])) {
        const line = text.slice(0, match.index).split('\n').length - 1;
        report(errors, line, `Test title "${match[2]}" must start with an ID, for example "REG-02 registers with valid data".`);
      }
    }
    if (titles.length > 0 && !TAGS.test(text)) {
      warnings.push(`${rel}  no @smoke, @regression or @api tag found in this file.`);
    }
  }
}

if (existsSync(join(root, '.env')) && existsSync(join(root, '.git'))) {
  const gitignore = existsSync(join(root, '.gitignore')) ? readFileSync(join(root, '.gitignore'), 'utf8') : '';
  if (!/^\/?\.env\s*$/m.test(gitignore)) errors.push('.gitignore  .env exists but is not ignored.');
}

for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);

if (errors.length > 0) {
  console.error(`\ncheck-rules: ${errors.length} error(s) in ${files.length} file(s).`);
  process.exit(1);
}
console.log(`check-rules: ${files.length} file(s) checked, no rule violations.`);
