// Server-side renderer for published websites: turns a published snapshot into a complete HTML page.
// Every piece of user text is HTML-escaped and every URL is re-validated here (defence in depth).

const FONTS = ['Playfair Display', 'Plus Jakarta Sans', 'Inter', 'Dancing Script', 'Lora'];
const SECTION_ORDER_FALLBACK = [];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hex = (v, fallback) => (/^#[0-9a-fA-F]{6}$/.test(v ?? '') ? v : fallback);
function cloudinaryUrl(u, kind) {
  try {
    const x = new URL(String(u ?? ''));
    if (x.protocol !== 'https:' || x.hostname !== 'res.cloudinary.com') return '';
    if (/["'()<>\s]/.test(String(u))) return '';
    if (kind === 'video' && !x.pathname.includes('/video/upload/')) return '';
    if (kind === 'image' && x.pathname.includes('/video/upload/')) return '';
    return x.toString();
  } catch { return ''; }
}
const httpsUrl = (u) => {
  try { const x = new URL(String(u ?? '')); return x.protocol === 'https:' && !/["'()<>\s]/.test(String(u)) ? x.toString() : ''; } catch { return ''; }
};
const optImage = (u, w) => u.replace('/upload/', `/upload/f_auto,q_auto,w_${w},c_limit/`);
const optVideo = (u) => u.replace('/video/upload/', '/video/upload/f_auto:video,q_auto/');
const poster = (u) => u.replace('/video/upload/', '/video/upload/so_0,f_jpg,q_auto,w_900/').replace(/\.[a-z0-9]+(\?.*)?$/i, '.jpg');

const h2 = (t) => (t ? `<h2>${esc(t)}</h2>` : '');

const renderers = {
 HERO: (d) => {
  const img = cloudinaryUrl(d.image, 'image');
  const vid = cloudinaryUrl(d.video, 'video');
  let media = '';
  if (vid) {
    media = `<video class="hero-img" controls playsinline preload="metadata" poster="${esc(poster(vid))}" src="${esc(optVideo(vid))}"></video>`;
  } else if (img) {
    media = `<img class="hero-img" src="${esc(optImage(img, 900))}" alt="" width="900" height="675" fetchpriority="high">`;
  }
  return `<header class="hero rise">${media}
<h1>${esc(d.title)}</h1>${d.subtitle ? `<p class="sub">${esc(d.subtitle)}</p>` : ''}</header>`;
},
  MESSAGE: (d) => (d.title || d.description) ? `<section class="card"><div class="msg">${h2(d.title)}${d.description ? `<p class="body">${esc(d.description)}</p>` : ''}${d.sender ? `<p class="sign">${esc(d.sender)}</p>` : ''}</div></section>` : '',
GALLERY: (d) => {
  // New: media[]  |  Legacy: images[]
  const fromMedia = (Array.isArray(d.media) ? d.media : [])
    .map((m) => {
      if (!m || !m.url) return null;
      const type = m.type === 'video' ? 'video' : 'image';
      const url = cloudinaryUrl(m.url, type);
      if (!url) return null;
      return { type, url, thumb: m.thumbnail ? cloudinaryUrl(m.thumbnail, 'image') : '' };
    })
    .filter(Boolean);

  const fromImages = (Array.isArray(d.images) ? d.images : [])
    .map((u) => cloudinaryUrl(u, 'image'))
    .filter(Boolean)
    .map((url) => ({ type: 'image', url, thumb: '' }));

  const items = fromMedia.length ? fromMedia : fromImages;
  if (!items.length) return '';

  return `<section class="wide">${h2(d.title)}<ul class="grid">${items.map((item, i) => {
    if (item.type === 'video') {
      return `<li><video controls playsinline preload="metadata" poster="${esc(item.thumb || poster(item.url))}" src="${esc(optVideo(item.url))}" aria-label="Video ${i + 1}"></video></li>`;
    }
    return `<li><img src="${esc(optImage(item.url, 600))}" alt="Photo ${i + 1}" loading="lazy" decoding="async" width="600" height="600"></li>`;
  }).join('')}</ul></section>`;
},

VIDEO: (d) => {
  // New: videos[]  |  Legacy: single url
  const list = Array.isArray(d.videos) && d.videos.length
    ? d.videos
    : (d.url ? [{ url: d.url, title: d.title, thumbnail: d.thumbnail }] : []);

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

  return `<section class="card">${h2(d.title)}${items.map((v) =>
    `<video controls playsinline preload="metadata" poster="${esc(v.thumb)}" src="${esc(optVideo(v.url))}" aria-label="${esc(v.title || d.title || 'Video')}"></video>${v.title ? `<p class="cap">${esc(v.title)}</p>` : ''}`
  ).join('')}</section>`;
},
  COUNTDOWN: (d) => {
    const t = new Date(d.date);
    if (!d.date || Number.isNaN(t.getTime())) return '';
    const nice = t.toLocaleDateString('en-US', { dateStyle: 'full', timeZone: 'UTC' });
    return `<section class="cd">${h2(d.title)}<div class="cells" data-countdown="${esc(t.toISOString())}" role="timer">
${['Days', 'Hours', 'Minutes', 'Seconds'].map((l) => `<div class="cell"><b data-u="${l}">--</b><span>${l}</span></div>`).join('')}</div>
<p class="when">${esc(nice)}${d.location ? ` · ${esc(d.location)}` : ''}</p></section>`;
  },
  MUSIC: (d, ctx) => {
    if (!ctx.music.enabled || !ctx.musicUrl) return '';
    return `<section class="music"><audio id="bgm" src="${esc(ctx.musicUrl)}" loop preload="none"></audio>
<div class="pill"><button id="bgm-btn" type="button" aria-label="Play music" aria-pressed="false">&#9654;</button><span>${esc(d.title || ctx.music.title || 'Background music')}</span></div></section>`;
  },
  FOOTER: (d, ctx) => `<footer>${d.text ? `<p class="ft">${esc(d.text)}</p>` : ''}${ctx.showBranding ? '<p class="brand">Made with WishCraft</p>' : ''}</footer>`,
};

const SCRIPT = `
(function(){
  var cd=document.querySelector('[data-countdown]');
  if(cd){var target=new Date(cd.getAttribute('data-countdown')).getTime();
    var u={};cd.querySelectorAll('[data-u]').forEach(function(e){u[e.getAttribute('data-u')]=e;});
    function tick(){var s=Math.floor((target-Date.now())/1000);
      if(s<=0){cd.outerHTML='<p class="done" role="status">The celebration is here! \\uD83C\\uDF89</p>';clearInterval(t);return;}
      var p=function(n){return String(n).padStart(2,'0');};
      u.Days.textContent=p(Math.floor(s/86400));u.Hours.textContent=p(Math.floor(s%86400/3600));
      u.Minutes.textContent=p(Math.floor(s%3600/60));u.Seconds.textContent=p(s%60);}
    var t=setInterval(tick,1000);tick();}
  var a=document.getElementById('bgm'),b=document.getElementById('bgm-btn');
  if(a&&b){b.addEventListener('click',function(){
    if(a.paused){a.play().then(function(){b.innerHTML='&#10074;&#10074;';b.setAttribute('aria-pressed','true');}).catch(function(){});}
    else{a.pause();b.innerHTML='&#9654;';b.setAttribute('aria-pressed','false');}});}
})();`;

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
  const ctx = { music, musicUrl: httpsUrl(music.url), showBranding: !!site.showBranding };

  const sections = (doc.sections ?? SECTION_ORDER_FALLBACK)
    .filter((s) => s && s.visible && renderers[s.type])
    .map((s) => renderers[s.type](s.data ?? {}, ctx))
    .join('\n');

  const hero = (doc.sections ?? []).find((s) => s.type === 'HERO' && s.visible);
  const description = String(hero?.data?.subtitle || 'Made with WishCraft');
  const ogImg = cloudinaryUrl(hero?.data?.image, 'image');
  const fontQuery = `family=${encodeURIComponent(font).replace(/%20/g, '+')}:wght@400;600;700`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(site.title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(site.title)}"><meta property="og:description" content="${esc(description)}">
${url ? `<meta property="og:url" content="${esc(url)}">` : ''}${ogImg ? `<meta property="og:image" content="${esc(ogImg)}"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fontQuery}&display=swap" rel="stylesheet">
<style>
:root{--p:${primary};--bg:${bg};--tx:${text};--r:${radius}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);${bgImg ? `background-image:url('${esc(optImage(bgImg, 1600))}');background-size:cover;background-attachment:fixed;` : ''}color:var(--tx);font-family:'${font}',system-ui,sans-serif;line-height:1.6}
main{min-height:100vh}h1,h2{color:var(--p);margin:0;line-height:1.15}h1{font-size:clamp(2.2rem,8vw,3.8rem)}h2{font-size:clamp(1.5rem,5vw,2rem);margin-bottom:1rem}
section,header,footer{padding:2.5rem 1.5rem;text-align:center}.hero{padding-top:4rem}.hero-img{display:block;width:100%;max-width:420px;height:auto;aspect-ratio:4/3;object-fit:cover;margin:0 auto 2rem;border-radius:24px;box-shadow:0 10px 30px rgba(0,0,0,.15)}
.sub{font-size:1.2rem;opacity:.85;margin:1rem 0 0}.card>.msg,.card{max-width:640px;margin:0 auto}.msg{background:rgba(255,255,255,.7);border-radius:24px;padding:2rem}
.body{white-space:pre-line;font-size:1.1rem}.sign{font-style:italic;opacity:.7}.wide{max-width:860px;margin:0 auto}
.grid{list-style:none;margin:0;padding:0;display:grid;gap:10px;grid-template-columns:repeat(2,1fr)}@media(min-width:700px){.grid{grid-template-columns:repeat(3,1fr)}}
.grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:16px;display:block}
video{width:100%;max-width:640px;border-radius:24px;background:#000;box-shadow:0 10px 30px rgba(0,0,0,.15)}.cap{opacity:.85}
.cells{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:420px;margin:0 auto}.cell{background:rgba(255,255,255,.7);border-radius:16px;padding:1rem .25rem}
.cell b{display:block;font-size:1.8rem;color:var(--p);font-variant-numeric:tabular-nums}.cell span{font-size:.7rem;text-transform:uppercase;letter-spacing:.05em;opacity:.7}
.when{opacity:.85}.done{font-size:1.4rem;font-weight:700}.pill{display:inline-flex;align-items:center;gap:1rem;background:rgba(255,255,255,.85);border-radius:999px;padding:.6rem 1.2rem}
.pill button{width:44px;height:44px;border:0;border-radius:var(--r);background:var(--p);color:#fff;font-size:1rem;cursor:pointer}.pill button:focus-visible{outline:3px solid var(--tx);outline-offset:2px}
.ft{font-size:1.1rem;opacity:.85}.brand{font-size:.85rem;opacity:.6}
.rise{animation:rise .7s ease-out both}@keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style></head>
<body><main>
${sections}
</main>
<script nonce="${esc(nonce)}">${SCRIPT}</script>
</body></html>`;
}

export function renderNotFound() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found · WishCraft</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F8F7FA;color:#252238;font-family:system-ui,sans-serif;text-align:center;padding:1.5rem}h1{margin:.5rem 0}p{opacity:.7}</style></head>
<body><div><div style="font-size:3.5rem">🎈</div><h1>We couldn't find that page</h1><p>The link may be mistyped, or the owner has unpublished it.</p></div></body></html>`;
}
