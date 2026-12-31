/* Satr language toggle: one button, one behaviour, on every page of the site.
   Both languages live in the markup from the start (spans with class "en" and
   class "ar"), so a tap is one attribute change on <html> plus a CSS rule that
   shows one and hides the other. No text nodes are rewritten and nothing is
   rebuilt, so the swap costs the same on a 50-question exam as on a short page.

   The button always shows the language you get when you tap it: on an Arabic
   page it reads "EN", on an English page it reads "عربي".

   It floats at the bottom right of the screen, pinned there with physical
   right/bottom (never inset-inline-end), so it sits in exactly the same place
   in Arabic and in English and never jumps when it is tapped. The page gets
   bottom padding so nothing ever ends up underneath it, and on a page with a
   fixed bottom bar (the exam pages) it lifts to sit just above that bar. */
(function () {
  var cfg = window.SATR_LANG || {};
  /* cfg.force pins the language a page opens in; the button still switches it. */
  var DEF = cfg.force || (cfg.page === 'en' ? 'en' : 'ar');
  var KEY = 'satr:lang';
  var cur = DEF;
  if (!cfg.force) {
    try { var s = localStorage.getItem(KEY); if (s === 'ar' || s === 'en') cur = s; } catch (e) {}
  }

  var GAP = 16;          /* distance from the bottom-right corner */
  var SIZE = 46;

  var CSS = '.langbtn{position:fixed;inset-inline-end:auto;inset-inline-start:auto;left:auto;top:auto;right:' + GAP + 'px;bottom:calc(' + GAP + 'px + env(safe-area-inset-bottom));z-index:70;width:' + SIZE + 'px;height:' + SIZE + 'px;border-radius:50%;border:1px solid rgba(143,178,247,.5);background:rgba(22,35,58,.95);color:#8fb2f7;font-family:inherit;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;line-height:1;box-shadow:0 10px 24px -12px rgba(0,0,0,.95);backdrop-filter:blur(10px)}'
    + 'body{padding-bottom:calc(' + (SIZE + 30) + 'px + env(safe-area-inset-bottom))}'
    + 'html[data-lang="ar"] .en{display:none}'
    + 'html[data-lang="en"] .ar{display:none}';

  /* The label names the language a tap gives you, not the one you are in. */
  /* The button lives in the top bar when the page has one, so it never floats
     over a card; pages without a bar keep the floating button. */
  function inBar() {
    var b = document.getElementById('langBtn'), bar = document.querySelector('.bar');
    if (!b || !bar) return;
    bar.appendChild(b);
    var t = b.style;
    t.position = 'static'; t.right = 'auto'; t.bottom = 'auto'; t.left = 'auto'; t.top = 'auto';
    t.width = '30px'; t.height = '30px'; t.borderRadius = '999px'; t.boxShadow = 'none';
    t.flex = 'none'; t.fontSize = '10px'; t.background = 'var(--chip)';
    t.color = 'var(--accent-ink)'; t.border = '1px solid var(--line)';
    document.body.style.paddingBottom = '';
  }

  function label() { return cur === 'ar' ? 'EN' : 'عربي'; }
  function hint() { return cur === 'ar' ? 'Switch the page to English' : 'حوّل الصفحة للعربي'; }

  /* Keep the button clear of a fixed bottom bar (the exam pages have one). */
  function lift() {
    var b = document.getElementById('langBtn');
    if (!b) return;
    if (b.parentNode && b.parentNode.classList && b.parentNode.classList.contains('bar')) return;
    var extra = 0, els = document.querySelectorAll('.finish'), i, r;
    for (i = 0; i < els.length; i++) {
      r = els[i].getBoundingClientRect();
      if (r.height > 20 && r.bottom > window.innerHeight - 6) extra = Math.max(extra, r.height);
    }
    b.style.bottom = 'calc(' + (GAP + extra) + 'px + env(safe-area-inset-bottom))';
  }

  /* The tab title follows the page language too. */
  function title() {
    var t = window.SATR_TITLE;
    if (t && t[cur]) { document.title = t[cur]; return; }
    var h = document.documentElement;
    var ar = h.getAttribute('data-title-ar'), en = h.getAttribute('data-title-en');
    if (ar && en) document.title = cur === 'ar' ? ar : en;
  }

  /* Elements that carry their own label in both languages (back arrow, theme
     button and so on) get their aria-label swapped here. */
  function labels() {
    var els = document.querySelectorAll('[data-al-ar][data-al-en]'), i, v;
    for (i = 0; i < els.length; i++) {
      v = els[i].getAttribute(cur === 'ar' ? 'data-al-ar' : 'data-al-en');
      els[i].setAttribute('aria-label', v);
      if (els[i].hasAttribute('title')) els[i].setAttribute('title', v);
    }
  }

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
    }
    title();
    labels();
    if (window.SATR_ON_LANG) window.SATR_ON_LANG(cur);
    document.dispatchEvent(new CustomEvent('satr:lang', { detail: cur }));
  }

  /* Pages that build their own title (the exam pages) call this. */
  window.SATR_SET_TITLE = function (ar, en) {
    window.SATR_TITLE = { ar: ar, en: en };
    document.title = cur === 'ar' ? ar : en;
  };

  function style() {
    if (document.getElementById('langStyle')) return;
    var st = document.createElement('style');
    st.id = 'langStyle';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function inject() {
    if (!document.body) return;
    var b = document.getElementById('langBtn');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.id = 'langBtn';
      b.className = 'langbtn';
      document.body.appendChild(b);
    }
    /* A page that ships the button in its markup may still carry the old
       in-bar class; the button now always floats. */
    b.classList.remove('inbar');
    inBar();
    b.addEventListener('click', function () {
      cur = cur === 'ar' ? 'en' : 'ar';
      apply();                                   /* label + direction in the same frame */
      lift();
      try { localStorage.setItem(KEY, cur); } catch (e) {}
    });
    lift();
    window.addEventListener('resize', lift);
    window.addEventListener('orientationchange', lift);
    window.addEventListener('scroll', lift, { passive: true });
    document.addEventListener('click', function () { setTimeout(lift, 60); }, true);
    [60, 300, 900, 1800, 3000].forEach(function (d) { setTimeout(lift, d); });
  }

  function run() { style(); inject(); apply(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
