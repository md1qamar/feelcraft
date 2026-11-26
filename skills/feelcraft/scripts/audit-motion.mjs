#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'dist-test',
  'build',
  '.next',
  '.nuxt',
  '.svelte-kit',
  'coverage',
  'test',
  'tests',
  '__tests__',
]);

const UI_EXTS = new Set(['.css', '.scss', '.tsx', '.jsx', '.vue', '.svelte', '.html']);

const SEVERITY_WEIGHT = { high: 15, medium: 6, low: 2 };

/**
 * Scan a workspace directory for CSS/Tailwind/Motion anti-patterns that degrade UI feel.
 * Uses only Node.js built-ins so coding agents can execute it with zero install overhead.
 */
export function auditMotionWorkspace(targetDir, options = {}) {
  const root = path.resolve(targetDir);
  if (!fs.existsSync(root)) {
    throw new Error(`Target directory does not exist: ${root}`);
  }

  const files = collectUiFiles(root);
  const findings = [];
  let hasAnyMotion = false;
  let hasReducedMotionSupport = false;
  let willChangeCount = 0;

  for (const filePath of files) {
    const rel = path.relative(root, filePath).replace(/\\/g, '/');
    let content;
    try {
      const stat = fs.statSync(filePath);
      if (stat.size > 400_000) continue;
      content = fs.readFileSync(filePath, 'utf8');
    } catch {
      continue;
    }

    if (/prefers-reduced-motion|reducedMotion\s*=\s*["']user["']|useReducedMotion/i.test(content)) {
      hasReducedMotionSupport = true;
    }

    if (/(?:transition|animate|@keyframes|framer-motion|motion\/react|whileHover|whileTap)/i.test(content)) {
      hasAnyMotion = true;
    }

    const lines = content.split(/\r?\n/);

    // Track @keyframes brace depth in CSS/SCSS so we catch layout-thrashing keyframes accurately
    let inKeyframes = false;
    let keyframeDepth = 0;
    let deadButtonReportedInFile = 0;

    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const lineNum = idx + 1;

      if (/@keyframes\b/i.test(line)) {
        inKeyframes = true;
        keyframeDepth = countChar(line, '{') - countChar(line, '}');
      } else if (inKeyframes) {
        keyframeDepth += countChar(line, '{') - countChar(line, '}');
        if (keyframeDepth <= 0) {
          inKeyframes = false;
          keyframeDepth = 0;
        }
      }

      // 1. transition-all / transition: all
      if (/\btransition-all\b/.test(line) || /\btransition\s*:\s*all\b/i.test(line)) {
        findings.push({
          rule: 'motion/transition-all',
          severity: 'high',
          file: rel,
          line: lineNum,
          message: `Broad "transition-all" animates unintended layout properties.`,
          suggestion: 'Use explicit GPU properties: transition-[transform,opacity,background-color].',
        });
      }

      // 2. Layout-thrashing property animations (CSS transition, CSS @keyframes, or Motion animate prop)
      const isCssTransitionThrash =
        /\btransition(?:-property)?\s*:[^;]*\b(width|height|top|left|right|bottom|margin(?:-(?:top|left|right|bottom))?|padding(?:-(?:top|left|right|bottom))?)\b/i.test(
          line,
        );
      const isKeyframeThrash =
        inKeyframes &&
        /(?:^|[;{\s])(width|height|top|left|right|bottom|margin(?:-(?:top|left|right|bottom))?|padding(?:-(?:top|left|right|bottom))?)\s*:/i.test(
          line,
        );
      const isMotionPropThrash =
        /animate\s*=\s*\{\{[^}]*\b(width|height|top|left|right|bottom)\s*:/i.test(line);

      if (isCssTransitionThrash || isKeyframeThrash || isMotionPropThrash) {
        findings.push({
          rule: 'motion/layout-thrash',
          severity: 'high',
          file: rel,
          line: lineNum,
          message: 'Animating layout geometry (width/height/top/left/margin/padding) triggers main-thread reflow.',
          suggestion: 'Animate transform: translate3d()/scale() or use grid-template-rows: 0fr -> 1fr for accordions.',
        });
      }

      // 3. Sluggish UI durations (> 450ms) excluding continuous spinners/pulses
      const isContinuousLoader = /\b(?:animate-spin|animate-pulse|infinite)\b/i.test(line);
      if (!isContinuousLoader) {
        const twSlow = /\bduration-(?:500|700|1000)\b/.test(line);
        const cssMsMatch = line.match(/\btransition(?:-duration)?\s*:[^;]*\b(\d{3,4})ms\b/i);
        const cssSecMatch = line.match(/\btransition(?:-duration)?\s*:[^;]*\b(\d+(?:\.\d+)?)s\b/i);
        const msVal = cssMsMatch ? Number(cssMsMatch[1]) : cssSecMatch ? Number(cssSecMatch[1]) * 1000 : 0;

        if (twSlow || msVal > 450) {
          findings.push({
            rule: 'motion/sluggish-duration',
            severity: 'medium',
            file: rel,
            line: lineNum,
            message: `Sluggish UI transition duration${msVal ? ` (${msVal}ms)` : ''} makes controls feel laggy.`,
            suggestion: 'Keep micro-interactions at 120-200ms and drawers/modals at 200-320ms.',
          });
        }
      }

      // 4. Linear easing on UI transitions (outside continuous loaders)
      if (!isContinuousLoader && (/\bease-linear\b/.test(line) || /\btransition(?:-timing-function)?\s*:[^;]*\blinear\b/i.test(line))) {
        findings.push({
          rule: 'motion/linear-ui-easing',
          severity: 'low',
          file: rel,
          line: lineNum,
          message: 'Linear easing on UI transitions feels mechanical and abrupt.',
          suggestion: 'Use cubic-bezier(0.22, 1, 0.36, 1) or cubic-bezier(0.2, 0, 0, 1) instead.',
        });
      }

      // 5. Will-change abuse tracking
      if (/\bwill-change\s*:\s*(?:all|transform|opacity)/i.test(line) || /\bwill-change-(?:transform|auto|contents)\b/.test(line)) {
        willChangeCount++;
        if (willChangeCount > 2) {
          findings.push({
            rule: 'motion/will-change-abuse',
            severity: 'low',
            file: rel,
            line: lineNum,
            message: 'Excessive static will-change hints waste GPU memory layers.',
            suggestion: 'Remove permanent will-change; browsers promote active transform/opacity automatically.',
          });
        }
      }

      // 6. Dead styled buttons without tactile press feedback
      if (/\.(tsx|jsx|vue|svelte)$/.test(filePath) && deadButtonReportedInFile < 2) {
        if (/<(?:button|Button)\b/.test(line)) {
          const snippet = lines.slice(idx, Math.min(lines.length, idx + 4)).join(' ');
          const hasButtonStyles = /\b(?:px-|py-|bg-|rounded|btn)\b/.test(snippet);
          const hasTactileFeedback = /(?:active:|whileTap|:active)/.test(snippet);
          if (hasButtonStyles && !hasTactileFeedback) {
            deadButtonReportedInFile++;
            findings.push({
              rule: 'motion/dead-interactive',
              severity: 'medium',
              file: rel,
              line: lineNum,
              message: 'Styled button lacks tactile press feedback (:active scale or whileTap).',
              suggestion: 'Add active:scale-[0.97] transition-[transform,background-color] duration-150 (or whileTap={{ scale: 0.97 }}).',
            });
          }
        }
      }
    }
  }

  // 7. Global prefers-reduced-motion check whenever motion exists
  if (hasAnyMotion && !hasReducedMotionSupport) {
    findings.push({
      rule: 'motion/missing-reduced-motion',
      severity: 'high',
      file: '(workspace)',
      line: 1,
      message: 'Animations/transitions detected without @media (prefers-reduced-motion: reduce) or <MotionConfig reducedMotion="user">.',
      suggestion: 'Add global @media (prefers-reduced-motion: reduce) in your stylesheet or MotionConfig at app root.',
    });
  }

  const penalty = findings.reduce((sum, f) => sum + (SEVERITY_WEIGHT[f.severity] || 2), 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const bySeverity = {
    high: findings.filter((f) => f.severity === 'high').length,
    medium: findings.filter((f) => f.severity === 'medium').length,
    low: findings.filter((f) => f.severity === 'low').length,
  };
  const strict = Boolean(options.strict);
  const passed = bySeverity.high === 0 && (!strict || bySeverity.medium === 0) && score >= 70;

  return {
    tool: 'feelcraft',
    targetDir: root,
    filesScanned: files.length,
    score,
    passed,
    bySeverity,
    totalFindings: findings.length,
    findings,
  };
}

function collectUiFiles(dir, acc = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectUiFiles(full, acc);
    } else if (entry.isFile() && UI_EXTS.has(path.extname(entry.name).toLowerCase())) {
      acc.push(full);
    }
  }
  return acc;
}

function countChar(str, ch) {
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === ch) count++;
  }
  return count;
}

function formatTerminal(report) {
  const badge = report.passed ? 'PASS' : 'FAIL';
  const lines = [
    '',
    `FeelCraft Motion Audit  [${badge}]  Feel Score: ${report.score}/100`,
    `Scanned: ${report.filesScanned} UI file(s) | Findings: ${report.totalFindings} (${report.bySeverity.high} high, ${report.bySeverity.medium} medium, ${report.bySeverity.low} low)`,
    '',
  ];

  if (report.findings.length === 0) {
    lines.push('  All animations & micro-interactions look GPU-composited, crisp, and accessible.');
    lines.push('');
    return lines.join('\n');
  }

  for (const f of report.findings) {
    lines.push(`  [${f.severity.toUpperCase()}] ${f.file}:${f.line} (${f.rule})`);
    lines.push(`         ${f.message}`);
    lines.push(`         Fix: ${f.suggestion}`);
  }
  lines.push('');
  return lines.join('\n');
}

// CLI execution
const isMain = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage: feelcraft [dir] [--json] [--strict]');
    process.exit(0);
  }
  const asJson = args.includes('--json');
  const strict = args.includes('--strict');
  const target = args.find((a) => !a.startsWith('-')) || '.';

  try {
    const report = auditMotionWorkspace(target, { strict });
    if (asJson) console.log(JSON.stringify(report, null, 2));
    else console.log(formatTerminal(report));
    process.exit(report.passed ? 0 : 1);
  } catch (err) {
    console.error(`FeelCraft error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(2);
  }
}
