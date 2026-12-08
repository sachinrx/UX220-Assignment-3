import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const browser = await chromium.launch({channel:'chrome',headless:true});
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3020';
const results = [];
const pass = text => { results.push(text); console.log('PASS '+text); };

try {
  const context = await browser.newContext({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce',hasTouch:true,isMobile:true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent().then(text => text.trim()),'Skip to content');
  assert.notEqual(await page.locator(':focus').evaluate(element => getComputedStyle(element).outlineStyle),'none');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id),'main');
  pass('Keyboard skip link reaches main content; focus is visible.');

  const header = page.locator('.direction-header');
  assert.equal(await header.count(),1);
  assert.equal(await header.getByRole('button',{name:'Menu',exact:true}).count(),0);
  const workLink = header.getByRole('link',{name:'Work',exact:true});
  const infoLink = header.getByRole('link',{name:'Info',exact:true});
  for (const link of [workLink,infoLink,header.getByRole('link',{name:/^r[ée]sum[ée]$/i}),header.getByRole('link',{name:'LinkedIn',exact:true})]) {
    assert.equal(await link.isVisible(),true);
    await link.focus();
    assert.equal(await link.evaluate(element => element === document.activeElement),true);
    assert.notEqual(await link.evaluate(element => getComputedStyle(element).outlineStyle),'none');
  }
  await workLink.focus();
  await page.keyboard.press('Tab');
  assert.equal(await infoLink.evaluate(element => element === document.activeElement),true);
  pass('Work and Info remain visible on mobile, in keyboard order, with visible focus; résumé and LinkedIn are easy to reach.');

  const projects = [
    {slug:'consent-is-golden',name:'Consent Is Golden'},
    {slug:'german-autotech',name:'German AutoTech'},
    {slug:'laurier-students-union',name:'Laurier Students’ Union'}
  ];
  assert.equal(await page.locator('.featured-project').count(),3);
  for (const project of projects) {
    const panel = page.locator('.featured-project').filter({has:page.locator(`a[href*="work/${project.slug}/"]`)});
    assert.equal(await panel.count(),1,project.name);
    assert.ok((await panel.locator('.project-copy').textContent()).includes(project.name),project.name);
    assert.equal(await panel.locator('.project-colour').count(),1,project.name+' colour layer');
    const image = await panel.locator('.project-image-link').boundingBox();
    const copy = await panel.locator('.project-copy').boundingBox();
    assert.ok(copy.y + copy.height <= image.y + 1,project.name+' copy precedes image');
    assert.ok(await panel.locator('.project-colour').evaluate(element => Number(getComputedStyle(element).opacity)>0),project.name+' touch colour fallback');
  }
  pass('The three real projects have linked case studies, readable copy above full-width imagery, and visible touch colour layers.');

  const desktop = await browser.newContext({viewport:{width:1440,height:1000},colorScheme:'dark',reducedMotion:'no-preference'});
  const desktopPage = await desktop.newPage();
  desktopPage.on('pageerror',error => errors.push(error.message));
  await desktopPage.goto(base);
  const firstPanel = desktopPage.locator('.featured-project').first();
  const colour = firstPanel.locator('.project-colour');
  const initialOpacity = await colour.evaluate(element => Number(getComputedStyle(element).opacity));
  await firstPanel.locator('.project-image-link').hover();
  await desktopPage.waitForTimeout(650);
  const hoverOpacity = await colour.evaluate(element => Number(getComputedStyle(element).opacity));
  assert.ok(hoverOpacity>initialOpacity,'Desktop project hover reveals its colour layer.');
  await desktopPage.mouse.move(0,0);
  await desktopPage.waitForTimeout(650);
  await firstPanel.locator('.project-copy a[href]').first().focus();
  await desktopPage.waitForTimeout(650);
  assert.ok(await colour.evaluate(element => Number(getComputedStyle(element).opacity))>initialOpacity,'Keyboard focus reveals the same project colour.');
  const desktopImage = await firstPanel.locator('.project-image-link').boundingBox();
  const desktopCopy = await firstPanel.locator('.project-copy').boundingBox();
  assert.ok(desktopCopy.y + desktopCopy.height <= desktopImage.y + 1);
  pass('Desktop project copy stays above its image; hover and keyboard focus reveal the same colour treatment.');
  await desktop.close();

  await page.goto(base+'/contact/');
  await page.getByLabel('A general message',{exact:false}).check();
  assert.equal(await page.locator('#contact-budget').isVisible(),false);
  await page.locator('#contact-name').fill('Portfolio test');
  await page.locator('#contact-email').fill('test@example.com');
  await page.locator('#contact-message').fill('Testing the local email draft.');
  await page.getByRole('button',{name:'Prepare my email'}).click();
  assert.equal(await page.locator('#email-draft').isVisible(),true);
  const href = await page.locator('#open-draft').getAttribute('href');
  assert.ok(href.startsWith('mailto:hello@sachinuxd.com?subject='));
  assert.ok(decodeURIComponent(href).includes('Testing the local email draft.'));
  assert.equal(await page.evaluate(() => document.activeElement.id),'email-draft');
  pass('General inquiries hide budget fields and create an explicit, reviewable email draft without sending.');
  await page.getByLabel('A project inquiry',{exact:false}).check();
  assert.equal(await page.locator('#contact-budget').isVisible(),true);
  assert.equal(await page.locator('#email-draft').isVisible(),false);
  await page.locator('#contact-message').fill('   ');
  await page.getByRole('button',{name:'Prepare my email'}).click();
  assert.equal(await page.locator('#contact-message').evaluate(element => element.validity.valid),false);
  pass('Project fields return correctly; a message containing only spaces is rejected.');

  await page.goto(base+'/playground/');
  await page.getByRole('switch',{name:'Focus mode'}).click();
  assert.equal(await page.getByRole('switch').getAttribute('aria-checked'),'true');
  await page.locator('.type-study').getByRole('button',{name:'Compact'}).click();
  assert.equal(await page.locator('.type-compact').count(),1);
  await page.locator('.contrast-study').getByRole('button',{name:'Ochre'}).click();
  assert.ok(await page.locator('.contrast-ratio').textContent().then(text=>/\d/.test(text)));
  await page.locator('.mobile-demo-nav').getByRole('button',{name:'Saved'}).click();
  assert.ok(await page.locator('.mobile-demo>p').textContent().then(text=>text.includes('Keep what matters')));
  await page.locator('.playground-filters').getByRole('button',{name:'Code',exact:true}).click();
  assert.equal(await page.locator('.exploration:visible').count(),1);
  pass('Playground filters, switch, type scale, contrast calculation and mobile navigation work.');

  const routes = ['/', '/work/', '/about/', '/resume/', '/contact/', '/playground/', '/work/consent-is-golden/', '/work/german-autotech/', '/work/laurier-students-union/'];
  for (const width of [320,768]) {
    await page.setViewportSize({width,height:900});
    for (const route of routes) {
      await page.goto(base+route);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth>innerWidth+1),false,route+' at '+width);
    }
  }
  pass('All nine pages fit at 320px and 768px without horizontal scrolling.');

  await page.setViewportSize({width:320,height:568});
  for (const theme of ['light','dark']) {
    await page.emulateMedia({colorScheme:theme});
    for (const route of routes) {
      await page.goto(base+route);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth>innerWidth+1),false,route+' enlarged text in '+theme);
      if (route === '/about/') {
        const headerBox = await page.locator('.direction-header').boundingBox();
        const introBox = await page.locator('.info-hero .eyebrow').boundingBox();
        assert.ok(headerBox.y+headerBox.height<introBox.y,'Info text clears its navigation with enlarged text.');
      }
    }
  }
  pass('All nine pages fit at 320px with 200% text in both themes; the Info header stays clear of its introduction.');

  await page.goto(base+'/');
  assert.equal(await page.evaluate(() => document.getAnimations().filter(animation=>animation.playState==='running').length),0);
  await page.emulateMedia({colorScheme:'dark'});
  assert.equal(await page.locator('body').evaluate(element=>getComputedStyle(element).backgroundColor),'rgb(16, 16, 16)');
  await page.emulateMedia({colorScheme:'light'});
  assert.equal(await page.locator('body').evaluate(element=>getComputedStyle(element).backgroundColor),'rgb(242, 242, 242)');
  pass('System theme changes apply immediately; reduced motion stops entrance animations and touch effects stay usable.');

  const missing = [];
  page.on('response', response=>{if(response.status()>=400)missing.push(response.url());});
  for (const route of routes) {
    await page.goto(base+'/portfolio-assignment-3'+route);
    await page.evaluate(async()=>{
      for(const img of document.images) img.loading='eager';
      await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));
    });
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.evaluate(()=>[...document.images].some(img=>!img.naturalWidth)),false,route+' images');
  }
  assert.deepEqual(missing,[]);
  const pdf = await context.request.get(base+'/portfolio-assignment-3/Sachin-Ramroop-Resume.pdf');
  assert.equal(pdf.status(),200);
  assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
  pass('All routes and responsive images load under a repository prefix; resume PDF returns correctly.');
  assert.deepEqual(errors,[]);
  pass('No JavaScript runtime errors during the interaction checks.');
  await writeFile(resolve(import.meta.dirname,'../checks/interaction-results.txt'),results.map(text=>'PASS '+text).join('\n')+'\n');
} finally {
  await browser.close();
}
