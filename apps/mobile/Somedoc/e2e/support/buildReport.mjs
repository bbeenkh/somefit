#!/usr/bin/env node
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ARTIFACTS_ROOT = path.resolve(process.cwd(), 'artifacts');

/**
 * - 간단설명: 아티팩트 폴더에서 가장 최근 실행 폴더를 고른다
 * - 제약사항 및 특이사항: Detox가 만드는 `<설정명>.<타임스탬프>` 폴더만 대상으로 한다. 없으면 null
 * ---
 * @param root 아티팩트 루트 경로
 */
export function findLatestRun(root) {
  if (!fs.existsSync(root)) return null;
  const dirs = fs
    .readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => path.join(root, entry.name))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return dirs[0] ?? null;
}

/**
 * - 간단설명: 실행 폴더를 훑어 테스트별 스크린샷 목록을 순서대로 모은다
 * - 제약사항 및 특이사항:
 *   - 파일명 앞 순번(`001-`)으로 정렬한다. 캡션에서는 순번을 떼어낸다
 *   - 스크린샷이 없는 테스트 폴더는 제외한다 (로그만 남은 경우)
 * ---
 * @param runDir 실행 폴더 경로
 * ---
 * @example collectShots(dir) // [{ test: '✓ 폼 입력…', shots: [{ file, label }] }]
 */
export function collectShots(runDir) {
  return fs
    .readdirSync(runDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => {
      const shots = fs
        .readdirSync(path.join(runDir, entry.name))
        .filter(name => name.endsWith('.png'))
        .sort()
        .map(name => ({
          file: `${entry.name}/${name}`,
          label: name.replace(/^\d+-/, '').replace(/\.png$/, ''),
        }));
      return { test: entry.name, shots };
    })
    .filter(group => group.shots.length > 0);
}

const escape = text =>
  text.replace(
    /[&<>"]/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char],
  );

/**
 * - 간단설명: 수집한 스크린샷 목록을 자기완결 HTML 한 장으로 만든다
 * - 제약사항 및 특이사항: 이미지는 실행 폴더 기준 상대경로로 참조하므로 HTML은 실행 폴더 안에 둬야 한다
 * ---
 * @param groups collectShots의 결과
 * @param runName 실행 폴더 이름. 제목에 쓰인다
 */
export function renderHtml(groups, runName) {
  const total = groups.reduce((sum, group) => sum + group.shots.length, 0);
  const sections = groups
    .map(
      group => `<section>
  <h2>${escape(group.test)}</h2>
  ${group.shots
    .map(
      (shot, index) => `<figure class="shot" tabindex="-1">
    <img src="${encodeURI(shot.file)}" alt="${escape(shot.label)}" loading="lazy">
    <figcaption><b>${index + 1}</b> ${escape(shot.label)}</figcaption>
  </figure>`,
    )
    .join('\n  ')}
</section>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>E2E 스크린샷</title>
<style>
  :root { --bg:#fff; --fg:#111; --muted:#666; --line:#e5e5e5; color-scheme: light dark; }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { --bg:#111; --fg:#eee; --muted:#999; --line:#333; }
  }
  * { box-sizing: border-box; }
  body { margin:0; padding:0 16px 64px; background:var(--bg); color:var(--fg);
         font:15px/1.5 -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif; }
  header { position:sticky; top:0; background:var(--bg); border-bottom:1px solid var(--line);
           padding:16px 0; margin-bottom:24px; }
  h1 { font-size:16px; margin:0; }
  header p { margin:4px 0 0; color:var(--muted); font-size:13px; }
  h2 { font-size:14px; color:var(--muted); font-weight:600; margin:32px 0 12px; }
  .shot { margin:0 0 32px; max-width:420px; }
  .shot:focus { outline:none; }
  .shot img { width:100%; display:block; border:1px solid var(--line); border-radius:8px; }
  .shot:focus img { border-color:#3b82f6; }
  figcaption { margin-top:8px; font-size:13px; }
  figcaption b { color:var(--muted); margin-right:6px; font-weight:600; }
</style>
</head>
<body>
<header>
  <h1>E2E 스크린샷 — ${escape(runName)}</h1>
  <p>${total}단계 · ↑↓ 또는 J/K 로 이동</p>
</header>
${sections || '<p>스크린샷이 없습니다.</p>'}
<script>
  const shots = [...document.querySelectorAll('.shot')];
  let current = -1;
  const go = delta => {
    current = Math.max(0, Math.min(shots.length - 1, current + delta));
    shots[current]?.focus();
    shots[current]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  addEventListener('keydown', event => {
    const next = { ArrowDown: 1, ArrowRight: 1, j: 1, ArrowUp: -1, ArrowLeft: -1, k: -1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  });
</script>
</body>
</html>
`;
}

/**
 * - 간단설명: 최근 실행 폴더에서 리포트를 만들고 경로를 돌려준다
 * - 제약사항 및 특이사항: 실행 폴더나 스크린샷이 없으면 null을 돌려준다 (테스트 실패를 덮지 않기 위해 예외를 던지지 않는다)
 */
export function buildReport(root = ARTIFACTS_ROOT) {
  const runDir = findLatestRun(root);
  if (!runDir) return null;
  const groups = collectShots(runDir);
  if (groups.length === 0) return null;
  const out = path.join(runDir, 'report.html');
  fs.writeFileSync(out, renderHtml(groups, path.basename(runDir)));
  return out;
}

/** 임시 폴더에 가짜 아티팩트를 만들어 수집·정렬·캡션을 검증한다 */
function selfTest() {
  const assert = (cond, message) => {
    if (!cond) throw new Error(`실패: ${message}`);
  };
  const tmp = fs.mkdtempSync(path.join(process.cwd(), '.report-selftest-'));
  try {
    const run = path.join(tmp, 'android.emu.debug.2026-12-31 00-00-00Z');
    const pass = path.join(run, '✓ 폼 입력 후 제출된다');
    fs.mkdirSync(pass, { recursive: true });
    // 생성 순서를 정렬 순서와 일부러 어긋나게 둔다
    for (const name of ['010-제출.png', '002-이메일 입력.png', '001-진입.png'])
      fs.writeFileSync(path.join(pass, name), '');
    fs.writeFileSync(path.join(pass, 'test.log'), '');
    fs.mkdirSync(path.join(run, '로그만 있는 폴더'), { recursive: true });

    assert(findLatestRun(tmp) === run, '최근 실행 폴더를 찾는다');

    const groups = collectShots(run);
    assert(groups.length === 1, '스크린샷 없는 폴더는 제외한다');
    assert(
      groups[0].shots.map(s => s.label).join() === '진입,이메일 입력,제출',
      '순번대로 정렬하고 캡션에서 순번을 뗀다',
    );

    const html = renderHtml(groups, 'run');
    assert(html.includes('3단계'), '총 단계 수를 센다');
    assert(!html.includes('test.log'), 'png 외 파일은 넣지 않는다');

    assert(buildReport(tmp) === path.join(run, 'report.html'), '리포트를 쓴다');
    assert(fs.existsSync(path.join(run, 'report.html')), 'HTML 파일이 생긴다');
    assert(buildReport(path.join(tmp, '없음')) === null, '폴더가 없으면 null');

    console.log('selftest 통과');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--selftest')) {
    selfTest();
  } else {
    const out = buildReport();
    if (!out) {
      console.log('스크린샷이 없습니다. step()을 쓴 테스트를 먼저 실행하세요.');
      process.exit(0);
    }
    console.log(out);
    execFile('open', [out]);
  }
}
