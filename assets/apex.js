/* Apex Systems: shared by the website and the demo.
   1. Personal links: ?v=Tres+Amigos shows that venue's name (remembered for the visit).
   2. Visit counting with GoatCounter (no cookies, no personal data: only the page, and the venue
      name from the link). Off until GC below is set.
   3. "Book a 15-min call": any element with data-book opens the booking popup. */
(() => {
const GC = 'hudsongrimmer';          // GoatCounter site code, e.g. 'apexsystems' for apexsystems.goatcounter.com
const BOOK_URL = '';    // optional: a Calendly or Google booking page; when set, data-book opens it instead
const PHONE = '+61432973286', PHONE_SHOW = '0432 973 286', TO = 'hudson@apexsystemsweb.com';
const TIMES = ['9:30am', '11:00am', '2:30pm', '4:00pm'];                 // Melbourne time
const HOLIDAYS = ['2026-12-25', '2026-12-28', '2027-01-01', '2027-01-26', '2027-03-08', '2027-03-26', '2027-03-29'];

/* 1. venue from the link */
const clean = s => (s || '').replace(/[^\p{L}\p{N} &'’.,()\-]/gu, '').replace(/\s+/g, ' ')
  .replace(/[\s.,;:!?)'’-]+$/u, '').replace(/^[\s(]+/, '').trim().slice(0, 40);
let venue = '';
try {
  const p = new URLSearchParams(location.search).get('v');
  if (p !== null) { venue = clean(p); sessionStorage.setItem('apexV', venue); }
  else venue = sessionStorage.getItem('apexV') || '';
} catch (e) {}
const slug = venue.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
const isDemo = /\/demo(\/|$|\/index\.html)/.test(location.pathname);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

/* 2. visit counting */
const local = location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname);
const queue = [];
const track = name => {
  const tag = venue ? ' · ' + venue : '';
  const hit = name === 'visit'
    ? {path: (isDemo ? '/demo/' : '/') + (slug ? 'for/' + slug : ''), title: (isDemo ? 'Demo' : 'Website') + tag}
    : {path: name + (slug ? '/' + slug : ''), title: name + tag, event: true};
  if (!GC || local) { console.debug('[apex count]', hit.path); return; }
  const go = () => window.goatcounter.count(hit);
  window.goatcounter && window.goatcounter.count ? go() : queue.push(go);
};
if (GC && !local) {
  window.goatcounter = {no_onload: true};
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${GC}.goatcounter.com/count`;
  s.onload = () => queue.splice(0).forEach(f => f());
  document.head.appendChild(s);
}
track('visit');
const once = new Set();
const trackOnce = n => { if (!once.has(n)) { once.add(n); track(n); } };

/* 3. booking popup */
const css = `
.bk{position:fixed;inset:0;z-index:95;display:grid;place-items:center;padding:16px;background:#000c;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s,visibility .25s;font-family:"Hanken Grotesk",system-ui,sans-serif}
.bk.open{opacity:1;visibility:visible;pointer-events:auto}
.bk-box{width:min(480px,100%);max-height:calc(100svh - 32px);overflow:auto;background:#0b0b0b;border:1px solid #232323;border-radius:14px;padding:26px 22px 20px;position:relative;color:#f3f3ee;text-align:left}
.bk h3{font-size:24px;font-weight:800;margin:0 36px 6px 0;line-height:1.15;color:#f3f3ee}
.bk p{color:#a3a3a3;font-size:15px;margin:0 0 16px;line-height:1.45}
.bk-x{position:absolute;top:8px;right:8px;width:44px;height:44px;background:none;border:0;color:#f3f3ee;font-size:28px;line-height:1;cursor:pointer}
.bk-l{display:block;font-weight:700;font-size:14px;margin:14px 0 8px;color:#f3f3ee}
.bk-ch{display:flex;flex-wrap:wrap;gap:8px}
.bk-ch button{flex:1 1 auto;min-width:96px;min-height:44px;padding:8px 12px;border:1px solid #2e2e2e;border-radius:10px;background:#000;color:#f3f3ee;font:600 14px/1.2 sans-serif;font-family:inherit;cursor:pointer}
.bk-ch button:hover{border-color:#39ff14}
.bk-ch button[aria-pressed=true]{background:#39ff14;border-color:#39ff14;color:#000;font-weight:800}
.bk-ch button small{display:block;font-weight:500;font-size:12px;opacity:.75}
.bk input{width:100%;box-sizing:border-box;min-height:46px;padding:10px 12px;border:1px solid #3a3a3a;border-radius:10px;background:#000;color:#f3f3ee;font:16px sans-serif;font-family:inherit}
.bk input:focus{outline:2px solid #39ff14;outline-offset:1px;border-color:#39ff14}
.bk-err{color:#ff8a80!important;font-size:14px!important;margin:10px 0 0!important;min-height:1px}
.bk-go{display:block;width:100%;margin-top:16px;min-height:50px;border:0;border-radius:10px;background:#39ff14;color:#000;font:800 16px sans-serif;font-family:inherit;cursor:pointer}
.bk-go:hover{background:#fff}
.bk-sum{background:#0d1f09;border:1px solid #1f3d14;border-radius:10px;padding:12px 14px;margin:0 0 14px;color:#f3f3ee;font-size:15px;line-height:1.5}
.bk-sum b{color:#39ff14}
.bk-op{display:grid;gap:10px}
.bk-op a{display:flex;justify-content:space-between;align-items:center;min-height:50px;padding:0 16px;border:1px solid #2e2e2e;border-radius:10px;background:#000;color:#f3f3ee;font-weight:700;font-size:16px;text-decoration:none}
.bk-op a:hover{border-color:#39ff14;color:#39ff14}
.bk-op a span{color:#a3a3a3;font-weight:500;font-size:13px}
.bk-op a.main{background:#39ff14;border-color:#39ff14;color:#000}
.bk-op a.main span{color:#000;opacity:.7}
.bk-back{background:none;border:0;color:#a3a3a3;font:14px sans-serif;font-family:inherit;text-decoration:underline;cursor:pointer;margin-top:12px;padding:6px 0}
.bk-alt{margin:16px 0 0!important;font-size:14px!important}
.bk-alt a{color:#39ff14}
.bk-ok{display:none}
.bk.sent .bk-ok{display:block}
.bk.sent .bk-wait{display:none}
.bk-hi{position:fixed;left:12px;right:12px;bottom:12px;z-index:80;max-width:560px;margin:0 auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 12px 12px 16px;background:#0b0b0b;border:1px solid #39ff14;border-radius:12px;color:#f3f3ee;font:600 15px "Hanken Grotesk",system-ui,sans-serif;box-shadow:0 10px 40px #000}
.bk-hi b{flex:1 1 200px}
.bk-hi a{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:8px;background:#39ff14;color:#000;font-weight:800;font-size:14px;text-decoration:none}
.bk-hi a.l{background:none;color:#39ff14;border:1px solid #39ff14}
.bk-hi button{background:none;border:0;color:#a3a3a3;font-size:24px;width:40px;height:40px;cursor:pointer}
@media (max-width:480px){.bk-box{padding:22px 16px 16px}.bk h3{font-size:22px}.bk-ch button{min-width:0;flex-basis:calc(50% - 4px)}.bk-hi{font-size:14px}}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* next 6 working days in Melbourne, from tomorrow */
const melToday = new Intl.DateTimeFormat('en-CA', {timeZone: 'Australia/Melbourne'}).format(new Date());
const days = [];
for (let d = new Date(melToday + 'T12:00:00Z'), i = 0; days.length < 6 && i < 30; i++) {
  d.setUTCDate(d.getUTCDate() + 1);
  const iso = d.toISOString().slice(0, 10), wd = d.getUTCDay();
  if (wd === 0 || wd === 6 || HOLIDAYS.includes(iso)) continue;
  days.push({iso, label: d.toLocaleDateString('en-AU', {weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'}).replace(',', '')});
}

const bk = document.createElement('div');
bk.className = 'bk'; bk.id = 'bk';
bk.setAttribute('role', 'dialog'); bk.setAttribute('aria-modal', 'true'); bk.setAttribute('aria-labelledby', 'bk-h'); bk.setAttribute('aria-hidden', 'true');
bk.innerHTML = `<div class="bk-box">
<button class="bk-x" type="button" aria-label="Close">&times;</button>
<div class="bk-s1">
<h3 id="bk-h">Book a 15-min call</h3>
<p>Pick a time that suits you. Hudson calls you, walks through ordering for your venue and answers questions. No obligation.</p>
<span class="bk-l" id="bk-dl">Day</span><div class="bk-ch" id="bk-d" role="group" aria-labelledby="bk-dl">${days.map(d => `<button type="button" data-d="${d.label}" aria-pressed="false">${d.label}</button>`).join('')}</div>
<span class="bk-l" id="bk-tl">Time <small style="font-weight:500;color:#a3a3a3">(Melbourne time)</small></span><div class="bk-ch" id="bk-t" role="group" aria-labelledby="bk-tl">${TIMES.map(t => `<button type="button" data-t="${t}" aria-pressed="false">${t}</button>`).join('')}</div>
<label class="bk-l" for="bk-v">Venue name</label><input id="bk-v" autocomplete="organization" maxlength="60">
<label class="bk-l" for="bk-n">Your name</label><input id="bk-n" autocomplete="given-name" maxlength="40">
<label class="bk-l" for="bk-m">Mobile</label><input id="bk-m" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="04xx xxx xxx">
<p class="bk-err" id="bk-e" role="alert"></p>
<button class="bk-go" type="button" id="bk-go">Next: send the request</button>
<p class="bk-alt">Or call or text now: <a href="tel:${PHONE}">${PHONE_SHOW}</a></p>
</div>
<div class="bk-s2" hidden>
<div class="bk-wait"><h3>Send your request</h3>
<p>Pick how to send it. Everything is filled in: just press send.</p></div>
<div class="bk-ok"><h3>Thanks!</h3><p>Once you've sent it, Hudson will text you to confirm the time.</p></div>
<div class="bk-sum" id="bk-sum"></div>
<div class="bk-op" id="bk-op"></div>
<button class="bk-back" type="button" id="bk-back">Change the time or details</button>
</div>
</div>`;
document.body.appendChild(bk);
const q = s => bk.querySelector(s);
let pick = {d: '', t: ''}, lastFocus = null, note = '';
const press = (box, attr, val) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === val));
q('#bk-d').onclick = e => { const b = e.target.closest('button'); if (b) { pick.d = b.dataset.d; press(q('#bk-d'), 'd', pick.d); } };
q('#bk-t').onclick = e => { const b = e.target.closest('button'); if (b) { pick.t = b.dataset.t; press(q('#bk-t'), 't', pick.t); } };

const touch = matchMedia('(pointer: coarse)').matches;
const step = n => { q('.bk-s1').hidden = n !== 1; q('.bk-s2').hidden = n !== 2; bk.classList.remove('sent'); q('.bk-box').scrollTop = 0; };
q('#bk-go').onclick = () => {
  const v = q('#bk-v').value.trim(), n = q('#bk-n').value.trim(), m = q('#bk-m').value.trim();
  const miss = [!pick.d && 'a day', !pick.t && 'a time', !v && 'your venue name', m.replace(/\D/g, '').length < 8 && 'a mobile number Hudson can call'].filter(Boolean);
  if (miss.length) { q('#bk-e').textContent = 'Please add ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.'; return; }
  q('#bk-e').textContent = '';
  const when = `${pick.d}, ${pick.t} (Melbourne time)`;
  const body = `Hi Hudson, I'd like to book a 15-min call about online ordering.\n\nTime: ${when}\nVenue: ${v}\n${n ? 'Name: ' + n + '\n' : ''}Mobile: ${m}\n${note ? '\n' + note + '\n' : ''}\n(Sent from apexsystemsweb.com)`;
  const subj = `15-min call: ${v}, ${pick.d} ${pick.t}`;
  const B = encodeURIComponent(body), S = encodeURIComponent(subj);
  q('#bk-sum').innerHTML = `<b>${esc(when)}</b><br>${esc(v)}${n ? ' · ' + esc(n) : ''} · ${esc(m)}`;
  const opts = [
    touch && [`sms:${PHONE}?&body=${B}`, 'Send as a text message', 'quickest', 'main'],
    [`https://mail.google.com/mail/?view=cm&fs=1&to=${TO}&su=${S}&body=${B}`, 'Send with Gmail', 'gmail.com', touch ? '' : 'main', true],
    [`https://outlook.live.com/mail/0/deeplink/compose?to=${TO}&subject=${S}&body=${B}`, 'Send with Outlook', 'outlook.com', '', true],
    [`mailto:${TO}?subject=${S}&body=${B}`, 'Use my email app', 'Mail, Outlook app', ''],
  ].filter(Boolean);
  q('#bk-op').innerHTML = opts.map(([h, t, s, c, nw]) => `<a class="${c}" href="${esc(h)}"${nw ? ' target="_blank" rel="noopener"' : ''} data-bk-send>${t} <span>${s}</span></a>`).join('');
  step(2); track('book-call-details'); q('#bk-op a').focus();
};
q('#bk-op').addEventListener('click', e => {
  if (!e.target.closest('a')) return;
  e.stopPropagation();                                   // the site's email chooser must not catch these
  track('book-call-sent');
  setTimeout(() => bk.classList.add('sent'), 400);
}, true);
q('#bk-back').onclick = () => step(1);

const openBook = (withNote = '') => {
  note = withNote || '';
  if (BOOK_URL) { track('book-call-open'); window.open(BOOK_URL + (venue ? (BOOK_URL.includes('?') ? '&' : '?') + 'name=' + encodeURIComponent(venue) : ''), '_blank', 'noopener'); return; }
  const mx = document.getElementById('mx');            // the site's email chooser, if it is open
  if (mx) { mx.classList.remove('open'); mx.setAttribute('aria-hidden', 'true'); }
  if (venue && !q('#bk-v').value) q('#bk-v').value = venue;
  lastFocus = document.activeElement; step(1);
  bk.classList.add('open'); bk.setAttribute('aria-hidden', 'false');
  document.documentElement.style.overflow = 'hidden';
  track('book-call-open');
  setTimeout(() => q('#bk-d button').focus(), 50);
};
const closeBook = () => {
  bk.classList.remove('open'); bk.setAttribute('aria-hidden', 'true');
  document.documentElement.style.overflow = '';
  lastFocus && lastFocus.focus && lastFocus.focus();
};
q('.bk-x').onclick = closeBook;
bk.addEventListener('click', e => { if (e.target === bk) closeBook(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && bk.classList.contains('open')) closeBook(); });

/* clicks anywhere: booking buttons, and counting phone/email taps */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-book]');
  if (b) { e.preventDefault(); e.stopPropagation(); openBook(b.dataset.bookNote || ''); return; }
  if (bk.contains(e.target)) return;
  const a = e.target.closest('a[href]');
  if (!a) return;
  const h = a.getAttribute('href');
  if (h.startsWith('tel:')) track('phone-tap');
  else if (h.startsWith('mailto:')) track('email-open');
}, true);

/* demo links keep the venue name */
if (venue) document.querySelectorAll('a[href*="demo/"]').forEach(a => {
  const u = new URL(a.getAttribute('href'), location.href);
  u.searchParams.set('v', venue); a.href = u.pathname + u.search + u.hash;
});

/* a short hello on the website when someone arrives from their personal link */
if (venue && !isDemo) {
  let shut = false; try { shut = sessionStorage.getItem('apexHi') === '1'; } catch (e) {}
  if (!shut) {
    const hi = document.createElement('div');
    hi.className = 'bk-hi'; hi.setAttribute('role', 'note');
    hi.innerHTML = `<b>Hi ${esc(venue)} team. Your ordering demo is ready.</b><a href="demo/index.html?v=${encodeURIComponent(venue)}">See it</a><a class="l" href="#book" data-book>Book a call</a><button type="button" aria-label="Hide">&times;</button>`;
    hi.querySelector('button').onclick = () => { hi.remove(); try { sessionStorage.setItem('apexHi', '1'); } catch (e) {} };
    document.body.appendChild(hi);
  }
}

window.APEX = {venue, track, trackOnce, openBook};
})();
