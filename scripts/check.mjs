import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const routes = ['', 'work', 'about', 'resume', 'contact', 'playground', 'work/consent-is-golden', 'work/german-autotech', 'work/laurier-students-union'];
let references = 0;
for (const route of routes) {
  const file = resolve(root, route, 'index.html');
  const html = await readFile(file, 'utf8');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${route}: one page heading`);
  assert.ok(html.includes('Skip to content'), `${route}: skip link`);
  assert.ok(!html.includes('/_next/'), `${route}: no framework runtime`);
  for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const url = match[1].replaceAll('&amp;', '&');
    if (/^(?:https?:|mailto:|data:)/.test(url)) continue;
    assert.ok(!url.startsWith('/'), `${route}: relative path required: ${url}`);
    let target = resolve(dirname(file), decodeURIComponent(url.split(/[?#]/)[0]));
    const info = await stat(target).catch(() => null);
    assert.ok(info, `${route}: missing ${url}`);
    if (info.isDirectory()) target = resolve(target, 'index.html');
    assert.ok(await stat(target).catch(() => null), `${route}: missing index ${url}`);
    references++;
  }
  for (const match of html.matchAll(/href="([^"\s]*)#([^"\s]+)"/g)) {
    if (/^(?:https?:|mailto:)/.test(match[1])) continue;
    let target = match[1] ? resolve(dirname(file), match[1]) : file;
    if ((await stat(target)).isDirectory()) target = resolve(target, 'index.html');
    const targetHtml = await readFile(target, 'utf8');
    assert.ok(targetHtml.includes(`id="${decodeURIComponent(match[2])}"`), `${route}: missing anchor ${match[0]}`);
  }
  console.log(`PASS /${route}${route ? '/' : ''}`);
}
const pdf = await readFile(resolve(root, 'Sachin-Ramroop-Resume.pdf'));
assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
console.log(`PASS ${routes.length} pages, ${references} local references, resume PDF, and relative GitHub Pages paths.`);
