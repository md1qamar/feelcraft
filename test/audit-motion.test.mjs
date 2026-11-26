import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { auditMotionWorkspace } from '../skills/feelcraft/scripts/audit-motion.mjs';

test('auditMotionWorkspace detects motion slop anti-patterns', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-slop-'));
  try {
    fs.writeFileSync(
      path.join(tmpDir, 'styles.css'),
      `
.card { transition: all 600ms linear; }
@keyframes expand {
  from { height: 0px; width: 100px; }
  to { height: 240px; width: 300px; }
}
`,
    );
    fs.writeFileSync(
      path.join(tmpDir, 'Button.tsx'),
      `export function Btn() {
  return <button className="px-4 py-2 bg-indigo-600 rounded-lg transition-all duration-500 ease-linear">Save</button>;
}
`,
    );

    const report = auditMotionWorkspace(tmpDir);
    const rules = new Set(report.findings.map((f) => f.rule));
    assert.equal(report.passed, false);
    assert.ok(rules.has('motion/transition-all'), 'Should flag transition-all');
    assert.ok(rules.has('motion/layout-thrash'), 'Should flag height/width keyframe thrash');
    assert.ok(rules.has('motion/sluggish-duration'), 'Should flag >450ms duration');
    assert.ok(rules.has('motion/linear-ui-easing'), 'Should flag linear UI easing');
    assert.ok(rules.has('motion/dead-interactive'), 'Should flag dead button without active scale');
    assert.ok(rules.has('motion/missing-reduced-motion'), 'Should flag missing prefers-reduced-motion');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('auditMotionWorkspace passes clean FeelCraft UI code with 100 score', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-clean-'));
  try {
    fs.writeFileSync(
      path.join(tmpDir, 'globals.css'),
      `
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
.drawer {
  transition: transform 280ms cubic-bezier(0.32, 0.72, 0, 1), opacity 200ms ease-out;
}
`,
    );
    fs.writeFileSync(
      path.join(tmpDir, 'ActionBtn.tsx'),
      `export function ActionBtn() {
  return (
    <button className="px-4 py-2 bg-indigo-600 rounded-lg transition-[transform,background-color] duration-150 active:scale-[0.97]">
      Deploy
    </button>
  );
}
`,
    );

    const report = auditMotionWorkspace(tmpDir);
    assert.equal(report.passed, true);
    assert.equal(report.score, 100);
    assert.equal(report.totalFindings, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI runs standalone with --json output and exits cleanly', () => {
  const scriptPath = path.resolve('skills/feelcraft/scripts/audit-motion.mjs');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-cli-'));
  try {
    fs.writeFileSync(
      path.join(tmpDir, 'app.css'),
      `@media (prefers-reduced-motion: reduce) { * { transition-duration: 0.01ms !important; } }
.btn { transition: transform 150ms cubic-bezier(0.2, 0, 0, 1); }`,
    );
    const res = spawnSync(process.execPath, [scriptPath, tmpDir, '--json'], { encoding: 'utf8' });
    assert.equal(res.status, 0);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.passed, true);
    assert.equal(parsed.score, 100);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
