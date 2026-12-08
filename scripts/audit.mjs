import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3020';
const allRoutes = ['/', '/work/', '/about/', '/resume/', '/contact/', '/playground/', '/work/consent-is-golden/', '/work/german-autotech/', '/work/laurier-students-union/'];
const routes = process.env.AUDIT_ROUTE ? allRoutes.filter(route => route === process.env.AUDIT_ROUTE) : allRoutes;
const browser = await chromium.launch({channel:'chrome',headless:true});
const runs = process.env.AUDIT_ROUTE
  ? JSON.parse(await readFile(resolve(root,'checks/axe-results.json'),'utf8')).runs.filter(run => !routes.includes(run.route))
  : [];
await mkdir(resolve(root, 'checks'), {recursive:true});

try {
  for (const theme of ['light', 'dark']) {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({viewport:{width,height:1000},colorScheme:theme,reducedMotion:'reduce'});
      const page = await context.newPage();
      for (const route of routes) {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(base + route, {waitUntil:'networkidle'});
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(async () => {
          for (const image of document.images) image.loading = 'eager';
          await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
        });
        const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']).analyze();
        const layout = await page.evaluate(() => ({
          overflow:document.documentElement.scrollWidth > innerWidth + 1,
          brokenImages:[...document.images].filter(img => img.complete && !img.naturalWidth).map(img => img.getAttribute('src')),
          background:getComputedStyle(document.body).backgroundColor
        }));
        runs.push({route,theme,width,engine:result.testEngine.version,passes:result.passes.length,violations:result.violations,incomplete:result.incomplete,errors,layout});
        const failed = Boolean(result.violations.length || errors.length || layout.overflow || layout.brokenImages.length);
        const status = failed ? 'FAIL' : result.incomplete.length ? 'REVIEW' : 'PASS';
        console.log(`${status} ${theme} ${width} ${route}: ${result.violations.length} AXE violations, ${result.incomplete.length} incomplete checks${layout.overflow ? ', horizontal overflow' : ''}${layout.brokenImages.length ? ', broken images' : ''}${errors.length ? ', runtime errors' : ''}`);
        page.removeAllListeners('pageerror');
        if (route === '/' || route === '/about/') {
          const name = route === '/' ? 'home' : 'info';
          await page.evaluate(() => window.scrollTo(0,0));
          await page.screenshot({path:resolve(root, `checks/${name}-${theme}-${width}.jpg`),type:'jpeg',quality:90});
          await page.screenshot({path:resolve(root, `checks/${name}-${theme}-${width}-full.jpg`),type:'jpeg',quality:85,fullPage:true});
          // Keep the original screenshot names useful for existing preview links.
          if (route === '/' && theme === 'light') {
            await page.screenshot({path:resolve(root, `checks/home-${width}.jpg`),type:'jpeg',quality:90});
            if (width === 1440) await page.screenshot({path:resolve(root,'checks/home-full.jpg'),type:'jpeg',quality:85,fullPage:true});
          }
        }
        if (route === '/work/' && theme === 'dark' && width === 1440) {
          await page.screenshot({path:resolve(root,'checks/work-dark.jpg'),type:'jpeg',quality:85});
        }
      }
      await context.close();
    }
  }
  const report = {date:new Date().toISOString(),base,runs};
  await writeFile(resolve(root,'checks/axe-results.json'),JSON.stringify(report,null,2));
  const violations = runs.reduce((sum,run) => sum + run.violations.length,0);
  const confirmedFailures = runs.filter(run => run.violations.length || run.errors.length || run.layout.overflow || run.layout.brokenImages.length);
  const manualReviewStates = runs.filter(run => run.incomplete.length);
  const incompleteChecks = runs.reduce((sum,run) => sum + run.incomplete.length,0);
  const reviewSummary = `${confirmedFailures.length} page states have confirmed accessibility, layout, image, or runtime failures. ${incompleteChecks} incomplete checks across ${manualReviewStates.length} page states require manual review.`;
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const rows = runs.map(run => `<tr><td>${escape(run.route)}</td><td>${run.theme}</td><td>${run.width}px</td><td>${run.passes}</td><td>${run.violations.length}</td><td>${run.incomplete.length}</td><td>${run.layout.overflow || run.layout.brokenImages.length || run.errors.length ? 'Fail' : 'Pass'}</td></tr>`).join('');
  const details = confirmedFailures.map(run => `<h3>${escape(run.route)} · ${run.theme} · ${run.width}px</h3>${run.violations.map(issue => `<p>${escape(issue.id)}: ${escape(issue.help)}</p><ul>${issue.nodes.map(node => `<li>${escape(node.target.join(' '))}: ${escape(node.failureSummary)}</li>`).join('')}</ul>`).join('')}`).join('');
  const reviews = manualReviewStates.map(run => `<li>${escape(run.route)} · ${run.theme} · ${run.width}px: ${run.incomplete.map(issue => escape(issue.id)).join(', ')}</li>`).join('');
  await writeFile(resolve(root,'checks/axe-report.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>AXE results — Sachin portfolio</title><style>body{font:16px/1.6 Arial,sans-serif;background:#f2f2f2;color:#101010;margin:0;padding:42px 55px}h1{font-size:36px;margin:8px 0}p{max-width:1000px}table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;padding:8px 12px;border-bottom:1px solid #c8c8c8}th{background:#101010;color:#f2f2f2}.result{font-size:24px;font-weight:bold;color:${violations ? '#9b2424' : '#285633'}}small{color:#505050}a{color:#285633}code{font-size:14px}li{margin-bottom:12px}</style><p>UX220 · Assignment 3 · Actual automated check results</p><h1>Portfolio accessibility audit</h1><p class="result">${violations} AXE violations across ${runs.length} page states</p><p>9 pages × 2 themes × 2 viewport widths. axe-core ${runs[0].engine}, Chrome. WCAG 2 A/AA, 2.1 A/AA, 2.2 AA and best-practice tags. Reduced motion enabled. Run: ${escape(report.date)}.</p><p>${escape(reviewSummary)}</p><p>These are the recorded engine results, not a certification. “Review” counts are checks AXE could not decide automatically, such as text over imagery. Keyboard, focus, image meaning and visual layout also require manual review. <a href="axe-results.json">Open raw JSON</a>.</p><table><thead><tr><th>Page</th><th>Theme</th><th>Width</th><th>Rules passed</th><th>Violations</th><th>Review</th><th>Layout / runtime</th></tr></thead><tbody>${rows}</tbody></table>${details}${reviews ? `<h2>Checks needing manual review</h2><ul>${reviews}</ul>` : ''}</html>`);
  const page = await browser.newPage({viewport:{width:1440,height:1200}});
  await page.goto(base+'/checks/axe-report.html');
  await page.screenshot({path:resolve(root,'checks/axe-results.jpg'),type:'jpeg',quality:90,fullPage:true});
  for (const run of confirmedFailures) {
    console.log(JSON.stringify({route:run.route,theme:run.theme,width:run.width,issues:run.violations.map(issue => ({id:issue.id,nodes:issue.nodes.map(node => ({target:node.target,summary:node.failureSummary}))})),layout:run.layout,errors:run.errors}));
  }
  console.log(`Saved raw JSON, HTML report and actual screenshot. ${violations} confirmed AXE violations. ${reviewSummary}`);
  process.exitCode = confirmedFailures.length ? 1 : 0;
} finally {
  await browser.close();
}
