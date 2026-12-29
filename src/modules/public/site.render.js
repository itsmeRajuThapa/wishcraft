// Server-side renderer — category-aware motion + richer layouts
const FONTS = ['Playfair Display', 'Plus Jakarta Sans', 'Inter', 'Dancing Script', 'Lora'];

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]),
  );

const hex = (v, fallback) => (/^#[0-9a-fA-F]{6}$/.test(v ?? '') ? v : fallback);

function cloudinaryUrl(u, kind) {
  try {
    const x = new URL(String(u ?? ''));
    if (x.protocol !== 'https:' || x.hostname !== 'res.cloudinary.com') return '';
    if (/["'()<>\s]/.test(String(u))) return '';
    if (kind === 'video' && !x.pathname.includes('/video/upload/')) return '';
    if (kind === 'image' && x.pathname.includes('/video/upload/')) return '';
    return x.toString();
  } catch {
    return '';
  }
}

const httpsUrl = (u) => {
  try {
    const x = new URL(String(u ?? ''));
    return x.protocol === 'https:' && !/["'()<>\s]/.test(String(u)) ? x.toString() : '';
  } catch {
    return '';
  }
};

const optImage = (u, w) => u.replace('/upload/', `/upload/f_auto,q_auto,w_${w},c_limit/`);
const optVideo = (u) => u.replace('/video/upload/', '/video/upload/f_auto:video,q_auto/');
const poster = (u) =>
  u
    .replace('/video/upload/', '/video/upload/so_0,f_jpg,q_auto,w_900/')
    .replace(/\.[a-z0-9]+(\?.*)?$/i, '.jpg');

const h2 = (t) => (t ? `<h2 class="sec-title">${esc(t)}</h2>` : '');

/** Per-category motion + accent helpers */
const TYPE_META = {
  BIRTHDAY: { mood: 'party', particles: 'confetti', heroAnim: 'pop' },
  WEDDING: { mood: 'romance', particles: 'sparkle', heroAnim: 'fade-up' },
  ANNIVERSARY: { mood: 'warm', particles: 'hearts', heroAnim: 'soft-rise' },
  VALENTINE: { mood: 'love', particles: 'hearts', heroAnim: 'heartbeat' },
  GRADUATION: { mood: 'pride', particles: 'stars', heroAnim: 'slide-up' },
  BABY_SHOWER: { mood: 'soft', particles: 'dots', heroAnim: 'float' },
  GENERAL: { mood: 'clean', particles: 'none', heroAnim: 'fade-up' },
};

const renderers = {
  HERO: (d, ctx) => {
    const img = cloudinaryUrl(d.image, 'image');
    const vid = cloudinaryUrl(d.video, 'video');
    const anim = ctx.meta.heroAnim;
    let media = '';
    if (vid) {
      media = `<div class="hero-media anim-${anim}"><video class="hero-media-el" controls playsinline preload="metadata" poster="${esc(poster(vid))}" src="${esc(optVideo(vid))}"></video></div>`;
    } else if (img) {
      media = `<div class="hero-media anim-${anim}"><img class="hero-media-el" src="${esc(optImage(img, 900))}" alt="" width="900" height="675" fetchpriority="high"></div>`;
    }
    return `<header class="hero mood-${ctx.meta.mood}">
      ${ctx.meta.particles !== 'none' ? `<div class="fx fx-${ctx.meta.particles}" aria-hidden="true"></div>` : ''}
      ${media}
      <h1 class="anim-${anim} delay-1">${esc(d.title)}</h1>
      ${d.subtitle ? `<p class="sub anim-${anim} delay-2">${esc(d.subtitle)}</p>` : ''}
      <div class="hero-line anim-${anim} delay-3"></div>
    </header>`;
  },

  MESSAGE: (d) =>
    d.title || d.description
      ? `<section class="section card-wrap">
          <div class="msg glass reveal">
            ${h2(d.title)}
            ${d.description ? `<p class="body">${esc(d.description)}</p>` : ''}
            ${d.sender ? `<p class="sign">${esc(d.sender)}</p>` : ''}
          </div>
        </section>`
      : '',

  GALLERY: (d) => {
    const fromMedia = (Array.isArray(d.media) ? d.media : [])
      .map((m) => {
        if (!m?.url) return null;
        const type = m.type === 'video' ? 'video' : 'image';
        const url = cloudinaryUrl(m.url, type);
        if (!url) return null;
        return {
          type,
          url,
          thumb: m.thumbnail ? cloudinaryUrl(m.thumbnail, 'image') : '',
        };
      })
      .filter(Boolean);

    const fromImages = (Array.isArray(d.images) ? d.images : [])
      .map((u) => cloudinaryUrl(u, 'image'))
      .filter(Boolean)
      .map((url) => ({ type: 'image', url, thumb: '' }));

    const items = fromMedia.length ? fromMedia : fromImages;
    if (!items.length) return '';

    return `<section class="section wide">
      ${h2(d.title)}
      <ul class="grid">
        ${items
          .map((item, i) => {
            const delay = `style="--i:${i}"`;
            if (item.type === 'video') {
              return `<li class="tile reveal" ${delay}>
                <video controls playsinline preload="metadata" poster="${esc(item.thumb || poster(item.url))}" src="${esc(optVideo(item.url))}" aria-label="Video ${i + 1}"></video>
              </li>`;
            }
            return `<li class="tile reveal" ${delay}>
              <img src="${esc(optImage(item.url, 600))}" alt="Photo ${i + 1}" loading="lazy" decoding="async" width="600" height="600">
            </li>`;
          })
          .join('')}
      </ul>
    </section>`;
  },

  VIDEO: (d) => {
    const list =
      Array.isArray(d.videos) && d.videos.length
        ? d.videos
        : d.url
          ? [{ url: d.url, title: d.title, thumbnail: d.thumbnail }]
          : [];

    const items = list
      .map((v) => {
        const url = cloudinaryUrl(v?.url, 'video');
        if (!url) return null;
        return {
          url,
          title: v.title || '',
          thumb: v.thumbnail ? cloudinaryUrl(v.thumbnail, 'image') : poster(url),
        };
      })
      .filter(Boolean);

    if (!items.length) return '';

    return `<section class="section card-wrap">
      ${h2(d.title)}
      ${items
        .map(
          (v) =>
            `<div class="video-block reveal">
              <video controls playsinline preload="metadata" poster="${esc(v.thumb)}" src="${esc(optVideo(v.url))}" aria-label="${esc(v.title || d.title || 'Video')}"></video>
              ${v.title ? `<p class="cap">${esc(v.title)}</p>` : ''}
            </div>`,
        )
        .join('')}
    </section>`;
  },

  COUNTDOWN: (d) => {
    const t = new Date(d.date);
    if (!d.date || Number.isNaN(t.getTime())) return '';
    const nice = t.toLocaleDateString('en-US', { dateStyle: 'full', timeZone: 'UTC' });
    return `<section class="section cd">
      ${h2(d.title)}
      <div class="cells glass reveal" data-countdown="${esc(t.toISOString())}" role="timer">
        ${['Days', 'Hours', 'Minutes', 'Seconds']
          .map(
            (l) =>
              `<div class="cell"><b data-u="${l}">--</b><span>${l}</span></div>`,
          )
          .join('')}
      </div>
      <p class="when">${esc(nice)}${d.location ? ` · ${esc(d.location)}` : ''}</p>
    </section>`;
  },

  MUSIC: (d, ctx) => {
    if (!ctx.music.enabled || !ctx.musicUrl) return '';
    return `<section class="section music">
      <audio id="bgm" src="${esc(ctx.musicUrl)}" loop preload="none"></audio>
      <div class="pill glass reveal">
        <button id="bgm-btn" type="button" aria-label="Play music" aria-pressed="false">&#9654;</button>
        <span>${esc(d.title || ctx.music.title || 'Background music')}</span>
      </div>
    </section>`;
  },

  FOOTER: (d, ctx) =>
    `<footer class="section footer">
      ${d.text ? `<p class="ft">${esc(d.text)}</p>` : ''}
      ${ctx.showBranding ? '<p class="brand">Made with WishCraft</p>' : ''}
    </footer>`,
};

const SCRIPT = `
(function(){
  var cd=document.querySelector('[data-countdown]');
  if(cd){
    var target=new Date(cd.getAttribute('data-countdown')).getTime();
    var u={};cd.querySelectorAll('[data-u]').forEach(function(e){u[e.getAttribute('data-u')]=e;});
    function tick(){
      var s=Math.floor((target-Date.now())/1000);
      if(s<=0){cd.outerHTML='<p class="done" role="status">The celebration is here! \\uD83C\\uDF89</p>';clearInterval(t);return;}
      var p=function(n){return String(n).padStart(2,'0');};
      u.Days.textContent=p(Math.floor(s/86400));
      u.Hours.textContent=p(Math.floor(s%86400/3600));
      u.Minutes.textContent=p(Math.floor(s%3600/60));
      u.Seconds.textContent=p(s%60);
    }
    var t=setInterval(tick,1000);tick();
  }
  var a=document.getElementById('bgm'),b=document.getElementById('bgm-btn');
  if(a&&b){
    b.addEventListener('click',function(){
      if(a.paused){a.play().then(function(){b.innerHTML='&#10074;&#10074;';b.setAttribute('aria-pressed','true');}).catch(function(){});}
      else{a.pause();b.innerHTML='&#9654;';b.setAttribute('aria-pressed','false');}
    });
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
    },{threshold:0.12,rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
  } else {
    document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});
  }
})();`;

const CSS = `
:root{--p:#DB6592;--bg:#FFF7FA;--tx:#252238;--r:16px;--shadow:0 12px 40px rgba(0,0,0,.12)}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--tx);font-family:system-ui,sans-serif;line-height:1.6;overflow-x:hidden}
main{min-height:100vh;position:relative}
h1,h2{color:var(--p);margin:0;line-height:1.15;letter-spacing:-.02em}
h1{font-size:clamp(2.4rem,8vw,3.9rem);font-weight:700}
h2,.sec-title{font-size:clamp(1.45rem,4.5vw,2rem);margin-bottom:1rem;font-weight:700}
.section{padding:2.75rem 1.5rem;text-align:center;position:relative}
.wide{max-width:900px;margin:0 auto}
.card-wrap{max-width:680px;margin:0 auto}
.glass{background:rgba(255,255,255,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.5);border-radius:24px;box-shadow:var(--shadow)}
.msg{padding:2rem 1.75rem}
.body{white-space:pre-line;font-size:1.08rem;opacity:.92}
.sign{font-style:italic;opacity:.7;margin-top:1rem}
.hero{padding:4.5rem 1.5rem 3rem;position:relative}
.hero-media{max-width:440px;margin:0 auto 1.75rem}
.hero-media-el{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:28px;box-shadow:var(--shadow)}
video.hero-media-el{aspect-ratio:16/9;background:#000}
.sub{font-size:clamp(1.05rem,3vw,1.25rem);opacity:.88;margin:1rem auto 0;max-width:32rem}
.hero-line{width:64px;height:4px;border-radius:99px;background:var(--p);margin:1.5rem auto 0;opacity:.85}
.grid{list-style:none;margin:0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}
@media(min-width:720px){.grid{grid-template-columns:repeat(3,1fr);gap:14px}}
.tile{border-radius:18px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.08);transform:translateY(18px) scale(.98);opacity:0;transition:transform .55s cubic-bezier(.22,1,.36,1),opacity .55s ease;transition-delay:calc(var(--i,0)*.06s)}
.tile.in{transform:none;opacity:1}
.tile img,.tile video{width:100%;aspect-ratio:1;object-fit:cover;display:block;background:#000;transition:transform .5s ease}
.tile:hover img,.tile:hover video{transform:scale(1.04)}
.video-block{margin:0 auto 1.25rem;max-width:640px}
.video-block video{width:100%;border-radius:24px;background:#000;box-shadow:var(--shadow)}
.cap{opacity:.85;margin-top:.5rem}
.cells{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:440px;margin:0 auto;padding:1rem}
.cell{padding:1rem .25rem}
.cell b{display:block;font-size:clamp(1.4rem,5vw,1.9rem);color:var(--p);font-variant-numeric:tabular-nums}
.cell span{font-size:.68rem;text-transform:uppercase;letter-spacing:.06em;opacity:.65}
.when{opacity:.85;margin-top:1rem}
.done{font-size:1.45rem;font-weight:700;color:var(--p)}
.pill{display:inline-flex;align-items:center;gap:1rem;padding:.65rem 1.25rem;border-radius:999px}
.pill button{width:46px;height:46px;border:0;border-radius:var(--r);background:var(--p);color:#fff;font-size:1rem;cursor:pointer;box-shadow:0 6px 16px color-mix(in srgb,var(--p) 35%,transparent)}
.pill button:focus-visible{outline:3px solid var(--tx);outline-offset:2px}
.ft{font-size:1.08rem;opacity:.88}
.brand{font-size:.85rem;opacity:.55;margin-top:.75rem}
.reveal{opacity:0;transform:translateY(22px);transition:opacity .7s ease,transform .7s cubic-bezier(.22,1,.36,1)}
.reveal.in{opacity:1;transform:none}

/* Entrance variants */
.anim-pop{animation:pop .8s cubic-bezier(.22,1,.36,1) both}
.anim-fade-up{animation:fadeUp .85s ease both}
.anim-soft-rise{animation:softRise 1s ease both}
.anim-heartbeat{animation:heartbeat 1.2s ease both}
.anim-slide-up{animation:slideUp .75s cubic-bezier(.22,1,.36,1) both}
.anim-float{animation:floatIn .9s ease both}
.delay-1{animation-delay:.12s}.delay-2{animation-delay:.28s}.delay-3{animation-delay:.42s}
@keyframes pop{from{opacity:0;transform:scale(.86) translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes softRise{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
@keyframes heartbeat{0%{opacity:0;transform:scale(.9)}40%{opacity:1;transform:scale(1.04)}70%{transform:scale(.98)}100%{transform:scale(1)}}
@keyframes slideUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes floatIn{from{opacity:0;transform:translateY(20px)}50%{transform:translateY(-4px)}to{opacity:1;transform:none}}

/* Decorative layers (CSS-only, light) */
.fx{pointer-events:none;position:absolute;inset:0;overflow:hidden;z-index:0}
.hero>*{position:relative;z-index:1}
.fx-confetti::before,.fx-confetti::after,
.fx-sparkle::before,.fx-hearts::before,.fx-stars::before,.fx-dots::before{
  content:'';position:absolute;inset:-20% -10%;background-repeat:repeat;opacity:.35;animation:drift 18s linear infinite
}
.fx-confetti::before{background-image:radial-gradient(circle,#ff6b9d 2px,transparent 3px),radial-gradient(circle,#ffd166 2px,transparent 3px),radial-gradient(circle,#6c5ce7 2px,transparent 3px);background-size:48px 64px,72px 48px,56px 80px}
.fx-sparkle::before{background-image:radial-gradient(circle,#fff 1.5px,transparent 2px),radial-gradient(circle,var(--p) 1px,transparent 2px);background-size:40px 40px,70px 70px;opacity:.45}
.fx-hearts::before{background-image:radial-gradient(circle,var(--p) 2px,transparent 3px);background-size:60px 60px;opacity:.25}
.fx-stars::before{background-image:radial-gradient(circle,#f0c75e 1.5px,transparent 2px),radial-gradient(circle,#fff 1px,transparent 2px);background-size:50px 50px,90px 90px}
.fx-dots::before{background-image:radial-gradient(circle,var(--p) 1.5px,transparent 2px);background-size:36px 36px;opacity:.2}
@keyframes drift{from{transform:translateY(0)}to{transform:translateY(40px)}}

.mood-party .hero-line{width:80px}
.mood-romance h1{font-weight:600}
.mood-love .hero-line{background:linear-gradient(90deg,var(--p),#ff8fab)}
.mood-pride .hero-line{width:72px;background:linear-gradient(90deg,var(--p),#f0c75e)}
.mood-soft .glass{background:rgba(255,255,255,.8)}

@media(prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important}
  .reveal,.tile{opacity:1;transform:none}
}

/* Responsive layout and media polish */
:root{color-scheme:light;scroll-padding-top:1.5rem}
img,video{max-width:100%}
button,a{touch-action:manipulation}
:focus-visible{outline:3px solid color-mix(in srgb,var(--p) 72%,#222);outline-offset:3px}
.hero{isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:min(82svh,760px);text-align:center;overflow:hidden}
.hero h1,.hero .sub,.hero-line,.hero-media{width:min(100%,900px)}
.hero h1{overflow-wrap:anywhere;text-wrap:balance}
.sub,.body,.ft,.cap,.when{overflow-wrap:anywhere;text-wrap:pretty}
.section{width:100%;padding:clamp(2.25rem,6vw,4.5rem) clamp(1rem,4vw,2rem)}
.wide{max-width:1100px}
.card-wrap{max-width:760px}
.sec-title{max-width:22ch;margin-inline:auto;text-wrap:balance}
.msg{padding:clamp(1.25rem,4vw,2.5rem);text-align:left}
.msg .sec-title{text-align:center}
.body{font-size:clamp(1rem,2.2vw,1.15rem);line-height:1.85}
.sign{overflow-wrap:anywhere}
.hero-media{max-width:min(88vw,620px)}
.hero-media-el{max-height:min(58svh,560px);object-fit:cover}
.grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));align-items:stretch;gap:clamp(10px,2vw,18px)}
.tile{min-width:0;background:rgba(255,255,255,.55);border:1px solid rgba(0,0,0,.05)}
.tile img{aspect-ratio:4/3;object-fit:cover}
.tile video{aspect-ratio:16/9;object-fit:contain}
.tile video,.video-block video{display:block;max-height:75svh}
.tile:hover{box-shadow:0 14px 34px rgba(0,0,0,.14)}
.video-block{width:100%;margin:0 auto clamp(1.5rem,4vw,2.5rem)}
.video-block video{aspect-ratio:16/9;object-fit:contain}
.cap{font-size:.95rem;line-height:1.55}
.cells{width:min(100%,520px);gap:clamp(4px,2vw,12px);padding:clamp(.65rem,2.5vw,1.25rem)}
.cell{min-width:0;padding:.8rem .15rem}
.cell b{font-size:clamp(1.15rem,5vw,2.1rem)}
.pill{max-width:100%;flex-wrap:wrap;justify-content:center}
.footer{padding-bottom:calc(2.5rem + env(safe-area-inset-bottom))}
.fx{z-index:-1}
@media(max-width:520px){
  .hero{min-height:70svh;padding:3rem 1rem 2.25rem}
  .hero-media{margin-bottom:1.25rem}
  .hero-media-el{border-radius:20px}
  .msg{border-radius:20px}
  .cells{grid-template-columns:repeat(2,minmax(0,1fr));max-width:300px}
  .cell{padding:.5rem .25rem}
  .video-block video{border-radius:16px}
}
@media(hover:none){.tile:hover img,.tile:hover video{transform:none}}
@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .tile{transition:none}
}
`;
const ENVELOPE_CSS = `
.env-gate{
  position:fixed;inset:0;z-index:100;display:grid;place-items:center;
  background:color-mix(in srgb,var(--bg) 92%,#000 8%);
  cursor:pointer;transition:opacity .55s ease,visibility .55s ease;
  -webkit-tap-highlight-color:transparent;
}
.env-gate.is-open{opacity:0;visibility:hidden;pointer-events:none}
.env{
  width:min(92vw,340px);aspect-ratio:1.4;position:relative;
  filter:drop-shadow(0 18px 40px rgba(0,0,0,.18));
  transform:translateY(8px);animation:envIn .7s ease both;
}
@keyframes envIn{from{opacity:0;transform:translateY(28px) scale(.94)}to{opacity:1;transform:translateY(8px) scale(1)}}
.env-back{
  position:absolute;inset:12% 0 0;border-radius:10px 10px 14px 14px;
  background:color-mix(in srgb,var(--p) 18%,#fff);
  border:1px solid color-mix(in srgb,var(--p) 25%,transparent);
}
.env-letter{
  position:absolute;left:8%;right:8%;top:18%;bottom:22%;
  background:#fff;border-radius:8px;display:flex;flex-direction:column;
  align-items:center;justify-content:center;padding:1rem;text-align:center;
  box-shadow:0 8px 24px rgba(0,0,0,.08);
  transform:translateY(0);transition:transform .7s cubic-bezier(.22,1,.36,1) .15s;
  z-index:2;
}
.env-gate.is-opening .env-letter{transform:translateY(-42%)}
.env-to{margin:0;font-size:1.15rem;font-weight:700;color:var(--p);line-height:1.3}
.env-hint{margin:.55rem 0 0;font-size:.8rem;opacity:.55;letter-spacing:.04em;text-transform:uppercase}
.env-front{position:absolute;inset:12% 0 0;z-index:3;pointer-events:none}
.env-pocket{
  position:absolute;inset:28% 0 0;border-radius:0 0 14px 14px;
  background:color-mix(in srgb,var(--p) 22%,#fff);
  border:1px solid color-mix(in srgb,var(--p) 28%,transparent);
  border-top:none;
  clip-path:polygon(0 0,50% 42%,100% 0,100% 100%,0 100%);
}
.env-flap{
  position:absolute;left:0;right:0;top:0;height:48%;
  background:color-mix(in srgb,var(--p) 32%,#fff);
  border:1px solid color-mix(in srgb,var(--p) 30%,transparent);
  border-bottom:none;border-radius:10px 10px 0 0;
  transform-origin:top center;
  clip-path:polygon(0 0,100% 0,50% 100%);
  transition:transform .65s cubic-bezier(.22,1,.36,1);
  z-index:4;
}
.env-gate.is-opening .env-flap{transform:rotateX(180deg);opacity:.35}
.env-seal{
  position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);
  width:48px;height:48px;border-radius:50%;
  background:var(--p);color:#fff;display:grid;place-items:center;
  font-size:1.15rem;box-shadow:0 6px 16px color-mix(in srgb,var(--p) 40%,transparent);
  z-index:5;transition:opacity .35s ease,transform .35s ease;
}
.env-gate.is-opening .env-seal{opacity:0;transform:translate(-50%,-50%) scale(.6)}
.site-main{transition:opacity .5s ease .25s}
.site-main.is-locked{opacity:0;pointer-events:none}
.site-main.is-open{opacity:1;pointer-events:auto}
@media(prefers-reduced-motion:reduce){
  .env,.env-letter,.env-flap,.env-seal,.env-gate,.site-main{animation:none!important;transition:none!important}
}
`;

const ENVELOPE_SCRIPT = `
(function(){
  var gate=document.getElementById('envelope-gate');
  var main=document.getElementById('site-main');
  if(!gate||!main)return;
  function openEnv(){
    if(gate.classList.contains('is-open')||gate.classList.contains('is-opening'))return;
    gate.classList.add('is-opening');
    setTimeout(function(){
      gate.classList.add('is-open');
      main.classList.remove('is-locked');
      main.classList.add('is-open');
      main.setAttribute('aria-hidden','false');
      gate.setAttribute('aria-hidden','true');
    },700);
  }
  gate.addEventListener('click',openEnv);
  gate.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '){e.preventDefault();openEnv();}
  });
})();
`;
export function renderSite(site, { nonce = '', url = '' } = {}) {
  const doc = site.document ?? {};
  const theme = doc.theme ?? {};
  const primary = hex(theme.primaryColor, '#DB6592');
  const bg = hex(theme.backgroundColor, '#FFF7FA');
  const text = hex(theme.textColor, '#252238');
  const font = FONTS.includes(theme.fontFamily) ? theme.fontFamily : 'Plus Jakarta Sans';
  const bgImg = cloudinaryUrl(theme.backgroundImage, 'image');
  const radius = { pill: '999px', square: '4px' }[theme.buttonStyle] ?? '16px';
  const music = doc.music ?? {};
  const type = doc.type || site.type || 'GENERAL';
  const meta = TYPE_META[type] || TYPE_META.GENERAL;
  const ctx = {
    music,
    musicUrl: httpsUrl(music.url),
    showBranding: !!site.showBranding,
    meta,
  };

  const sections = (doc.sections ?? [])
    .filter((s) => s && s.visible && renderers[s.type])
    .map((s) => renderers[s.type](s.data ?? {}, ctx))
    .join('\n');

  const hero = (doc.sections ?? []).find((s) => s.type === 'HERO' && s.visible);
  const description = String(hero?.data?.subtitle || 'Made with WishCraft');
  const ogImg = cloudinaryUrl(hero?.data?.image, 'image');
  const fontQuery = `family=${encodeURIComponent(font).replace(/%20/g, '+')}:wght@400;600;700`;

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(site.title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(site.title)}">
<meta property="og:description" content="${esc(description)}">
${url ? `<meta property="og:url" content="${esc(url)}">` : ''}
${ogImg ? `<meta property="og:image" content="${esc(ogImg)}"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fontQuery}&display=swap" rel="stylesheet">
<style>
:root{--p:${primary};--bg:${bg};--tx:${text};--r:${radius}}
body{font-family:'${font}',system-ui,sans-serif;background:var(--bg);${
    bgImg
      ? `background-image:url('${esc(optImage(bgImg, 1600))}');background-size:cover;background-attachment:fixed;`
      : ''
  }}
${CSS}
${ENVELOPE_CSS}
</style>
</head>
<body data-type="${esc(type)}">
<div id="envelope-gate" class="env-gate" role="button" tabindex="0" aria-label="Open invitation">
  <div class="env">
    <div class="env-back"></div>
    <div class="env-letter">
      <p class="env-to">${esc(site.title)}</p>
      <p class="env-hint">Tap to open</p>
    </div>
    <div class="env-front">
      <div class="env-flap"></div>
      <div class="env-pocket"></div>
      <div class="env-seal" aria-hidden="true">♥</div>
    </div>
  </div>
</div>
<main id="site-main" class="site-main is-locked" aria-hidden="true">
${sections}
</main>
<script nonce="${esc(nonce)}">${SCRIPT}${ENVELOPE_SCRIPT}</script>
</body></html>`;
}
export function renderNotFound() {
  return `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found · WishCraft</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F8F7FA;color:#252238;font-family:system-ui,sans-serif;text-align:center;padding:1.5rem}h1{margin:.5rem 0}p{opacity:.7}</style>
</head>
<body><div><div style="font-size:3.5rem">🎈</div><h1>We couldn't find that page</h1><p>The link may be mistyped, or the owner has unpublished it.</p></div></body></html>`;
}