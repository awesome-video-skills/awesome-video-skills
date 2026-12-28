#!/usr/bin/env node
// Bring the real product into the film: node capture.mjs [project] --url http://localhost:3000 [--name site]
//   [--pick ".card, #editor"] [--hide ".cookie"] [--width 1440] [--height 900] [--phone] [--dark] [--wait 1]
// Writes img/<name>.png (the first screen, at twice its size), img/<name>-full.jpg (the whole page),
// img/<name>-1.png... (one for each --pick element), the logo when it can find one, and <name>.json:
// colours by the area they cover, typefaces and sizes, headings and buttons, word for word.
// It opens the page once, signed out. It never fills in a form or follows a link.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { args, browser, die, playwright } from './lib.mjs';

const a = args(), dir = resolve(a._[0] || '.'), name = a.name || 'site';
if (!/^[\w-]+$/.test(name)) die('--name must be letters, digits, _ or -.');
if (typeof a.url !== 'string') die('--url must be a web address, or the path of an HTML file.');
const url = /^https?:\/\//.test(a.url) ? a.url : existsSync(a.url) ? pathToFileURL(resolve(a.url)).href : /^(localhost|127\.0\.0\.1)(:|\/|$)/.test(a.url) ? 'http://' + a.url : 'https://' + a.url;
const pw = playwright(dir), img = join(dir, 'img'); mkdirSync(img, { recursive: true });
const b = await browser(pw), w = +(a.width || (a.phone ? 390 : 1440)), h = +(a.height || (a.phone ? 844 : 900));
const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: a.phone ? 3 : 2, isMobile: !!a.phone, hasTouch: !!a.phone, colorScheme: a.dark ? 'dark' : 'light', reducedMotion: 'reduce' });
const res = await page.goto(url, { waitUntil: 'load', timeout: 45000 }).catch(e => die(`${url} did not open: ${e.message.split('\n')[0]}`));
if (res && res.status() >= 400) die(`${url} answered ${res.status()}. If it needs a sign-in, ask the user for screenshots.`);
await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {}); // some pages never go quiet
if (a.hide) await page.addStyleTag({ content: `${a.hide}{display:none!important}` });
// Scroll through once, so that pictures which load late are there, then go back up.
await page.evaluate(async () => { const end = Math.min(document.documentElement.scrollHeight, 12000); for (let y = 0; y < end; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); await document.fonts.ready; });
await page.waitForTimeout(1000 * (a.wait || .6));

const made = [], save = async (file, o) => { await page.screenshot({ path: join(img, file), animations: 'disabled', ...o }); made.push('img/' + file); };
await save(`${name}.png`);
const tall = await page.evaluate(() => document.documentElement.scrollHeight);
if (tall > h * 1.1) await save(`${name}-full.jpg`, { type: 'jpeg', quality: 88, fullPage: true, scale: 'css', clip: { x: 0, y: 0, width: w, height: Math.min(tall, 12000) } });

const missed = [];
if (a.pick) {
  let n = 0;
  for (const e of (await page.locator(a.pick).all()).slice(0, 12)) {
    const file = `${name}-${n + 1}.png`;
    try { await e.scrollIntoViewIfNeeded({ timeout: 1500 }); await e.screenshot({ path: join(img, file), animations: 'disabled', timeout: 4000 }); made.push('img/' + file); n++; } catch { missed.push('one element is hidden'); }
  }
  if (!n) missed.push(`nothing visible matches ${a.pick}`);
  await page.evaluate(() => scrollTo(0, 0));
}

const facts = await page.evaluate(() => {
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const hex = c => { const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(c); if (m) return +(m[4] ?? 1) < .8 ? null : '#' + m.slice(1, 4).map(v => (+v).toString(16).padStart(2, '0')).join(''); /* some browsers add noise to canvas reads */ ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return d[3] < 200 ? null : '#' + [...d].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); };
  const seen = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && +c.opacity > .1; };
  const clean = s => s.replace(/\s+/g, ' ').trim(), fills = new Map(), inks = new Map(), type = new Map(), add = (m, k, n) => k && m.set(k, (m.get(k) || 0) + n);
  add(fills, hex(getComputedStyle(document.body).backgroundColor) || hex(getComputedStyle(document.documentElement).backgroundColor) || '#ffffff', innerWidth * document.documentElement.scrollHeight);
  for (const e of document.body.querySelectorAll('*')) {
    if (!seen(e)) continue; const c = getComputedStyle(e), r = e.getBoundingClientRect();
    if (e !== document.body) add(fills, hex(c.backgroundColor), r.width * r.height);
    const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    if (own) { add(inks, hex(c.color), own.length); add(type, `${c.fontFamily.split(',')[0].replace(/["']/g, '')} ${c.fontWeight} ${Math.round(parseFloat(c.fontSize))}px`, own.length); }
  }
  const top = (m, n) => [...m].sort((x, y) => y[1] - x[1]).slice(0, n).map(x => x[0]);
  const list = (q, n) => [...new Set([...document.querySelectorAll(q)].filter(seen).map(e => clean(e.innerText || e.value || '')).filter(s => s && s.length < 160))].slice(0, n);
  // The logo is usually the first picture in the header, or one that says so.
  const says = e => /logo|brand/i.test([e.id, e.getAttribute('class'), e.getAttribute('alt'), e.getAttribute('src'), e.getAttribute('aria-label'), e.parentElement && e.parentElement.getAttribute('class'), e.parentElement && e.parentElement.getAttribute('aria-label')].join(' '));
  const marks = [...document.querySelectorAll('svg, img')].filter(e => seen(e) && e.getBoundingClientRect().top < 200), mark = marks.find(says) || marks.find(e => e.closest('header a, nav a'));
  let logo = null;
  if (mark && mark.tagName === 'IMG') logo = { src: mark.currentSrc || mark.src };
  else if (mark) { const c = mark.cloneNode(true), r = mark.getBoundingClientRect(); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); if (!c.getAttribute('viewBox')) c.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); c.setAttribute('color', getComputedStyle(mark).color); logo = { svg: c.outerHTML }; }
  const meta = n => { const e = document.querySelector(`meta[name="${n}"],meta[property="${n}"]`); return e ? e.content : undefined; };
  return { title: document.title, description: meta('description') || meta('og:description'), fills: top(fills, 8), inks: top(inks, 5), type: top(type, 8), headings: list('h1,h2,h3', 20), buttons: list('button,[role=button],input[type=submit],a[class*=btn],a[class*=button]', 14), logo };
});
if (facts.logo) {
  const { src, svg } = facts.logo; facts.logo = null;
  if (svg && !/<use\b/.test(svg)) { writeFileSync(join(img, `${name}-logo.svg`), svg); facts.logo = `img/${name}-logo.svg`; }
  else if (src) {
    const d = await page.evaluate(async s => { try { const r = await fetch(s), t = r.headers.get('content-type') || ''; if (!r.ok || !t.startsWith('image/')) return null; const u = new Uint8Array(await r.arrayBuffer()); let o = ''; for (const x of u) o += String.fromCharCode(x); return [t, btoa(o)]; } catch { return null; } }, src);
    if (d) { const ext = { 'image/svg+xml': 'svg', 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg' }[d[0].split(';')[0]]; if (ext) { writeFileSync(join(img, `${name}-logo.${ext}`), Buffer.from(d[1], 'base64')); facts.logo = `img/${name}-logo.${ext}`; } }
  }
}
await b.close();
writeFileSync(join(dir, `${name}.json`), JSON.stringify({ url: page.url(), size: [w, h], files: made, ...facts }, null, 1) + '\n');
console.log(`${made.concat(facts.logo || []).join('\n')}\n${name}.json\n\nFills, largest first: ${facts.fills.join(' ')}\nText colours: ${facts.inks.join(' ')}\nType: ${facts.type.slice(0, 5).join(', ')}\nHeadings: ${facts.headings.slice(0, 6).join(' | ') || 'none'}${facts.logo ? '' : '\nNo logo found: ask the user for the file.'}${missed.length ? '\nwarning: ' + [...new Set(missed)].join('; ') : ''}\n\nLook at the pictures before you use them: cookie banners, blank areas, and names or data of real people.`);
