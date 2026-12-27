/* Satr language toggle: one button, one behaviour, on every page of the site.
   Both languages live in the markup from the start (spans with class "en" and
   class "ar"), so a tap is one attribute change on <html> plus a CSS rule that
   shows one and hides the other. No text nodes are rewritten and nothing is
   rebuilt, so the swap costs the same on a 50-question exam as on a short page.

   The button always shows the language you get when you tap it: on an Arabic
   page it reads "EN", on an English page it reads "عربي". It sits in the top
   bar beside the theme button, so it never covers a line of text, and it stays
   on the same side in both languages. The pick is remembered on every page. */
(function () {
  var cfg = window.SATR_LANG || {};
  var DEF = cfg.page === 'en' ? 'en' : 'ar';
  var KEY = 'satr:lang';
  var cur = DEF;
  try { var s = localStorage.getItem(KEY); if (s === 'ar' || s === 'en') cur = s; } catch (e) {}

  /* Floating position is only a fallback for a page with no top bar. */
  var CSS = '.langbtn{position:fixed;right:14px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:60;width:46px;height:46px;border-radius:50%;border:1px solid rgba(143,178,247,.5);background:rgba(22,35,58,.95);color:#8fb2f7;font-family:inherit;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;line-height:1;box-shadow:0 10px 24px -12px rgba(0,0,0,.95);backdrop-filter:blur(10px)}'
    + '.langbtn.inbar{position:static;right:auto;bottom:auto;width:auto;min-width:42px;height:30px;padding:0 10px;border-radius:999px;font-size:11.5px;font-weight:800;flex:none;letter-spacing:.02em}'
    + '.bar>*{min-width:0}'
    + '.bar .ttl,.bar .today{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '@media(max-width:359px){.bar .today,.bar .ttl{font-size:10.5px}.bar .langbtn{min-width:38px;padding:0 8px;font-size:11px}}'
    + 'html[data-lang="ar"] .en{display:none}'
    + 'html[data-lang="en"] .ar{display:none}';

  /* The label names the language a tap gives you, not the one you are in. */
  function label() { return cur === 'ar' ? 'EN' : 'عربي'; }
  function hint() { return cur === 'ar' ? 'Switch the page to English' : 'حوّل الصفحة للعربي'; }

  /* One attribute on <html>; the stylesheet does the rest. */
  function apply() {
    var root = document.documentElement;
    root.setAttribute('data-lang', cur);
    root.setAttribute('lang', cur);
    root.setAttribute('dir', cur === 'ar' ? 'rtl' : 'ltr');
    if (document.body) document.body.setAttribute('data-lang', cur);
    var b = document.getElementById('langBtn');
    if (b) {
      b.textContent = label();
      b.setAttribute('aria-label', hint());
      b.setAttribute('title', hint());
      b.style.fontSize = '';
    }
  }

  function style() {
    if (document.getElementById('langStyle')) return;
    var st = document.createElement('style');
    st.id = 'langStyle';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function inject() {
    if (!document.body) return;
    /* A page may ship the button in its markup so it is there on first paint. */
    var b = document.getElementById('langBtn');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.id = 'langBtn';
      b.className = 'langbtn';
      var bar = document.querySelector('.bar');
      if (bar) bar.appendChild(b); else document.body.appendChild(b);
    }
    var bar = document.querySelector('.bar');
    if (bar) {
      b.classList.add('inbar');
      if (b.parentNode !== bar) bar.appendChild(b);
    }
    b.addEventListener('click', function () {
      cur = cur === 'ar' ? 'en' : 'ar';
      apply();                                   /* label + direction in the same frame */
      try { localStorage.setItem(KEY, cur); } catch (e) {}
    });
  }

  function run() { style(); inject(); apply(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
