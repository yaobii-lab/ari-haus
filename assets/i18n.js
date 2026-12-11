/* 语言判断与切换。Creator: Yaobii <github.com/yaobii-lab> */
(function () {
  var KEY = 'ari-haus-lang';
  var ZH_ZONES = ['Asia/Shanghai', 'Asia/Chongqing', 'Asia/Harbin', 'Asia/Urumqi', 'Asia/Hong_Kong', 'Asia/Macau', 'Asia/Taipei'];
  function detect() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) { /* 存储不可用时按时区判断 */ }
    var zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* 默认英文 */ }
    return ZH_ZONES.indexOf(zone) >= 0 ? 'zh' : 'en';
  }
  var listeners = [];
  var i18n = {
    lang: detect(),
    /* 文案写成 [中文, English] */
    t: function (pair) { return pair == null ? '' : typeof pair === 'string' ? pair : pair[i18n.lang === 'zh' ? 0 : 1]; },
    set: function (lang) {
      i18n.lang = lang;
      try { localStorage.setItem(KEY, lang); } catch (e) { /* 本次访问内仍然生效 */ }
      apply();
    },
    onChange: function (fn) { listeners.push(fn); fn(); }
  };
  function apply() {
    var zh = i18n.lang === 'zh';
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-zh]').forEach(function (el) { el.textContent = el.getAttribute(zh ? 'data-zh' : 'data-en'); });
    document.querySelectorAll('[data-set-lang]').forEach(function (el) { el.setAttribute('aria-pressed', String(el.dataset.setLang === i18n.lang)); });
    listeners.forEach(function (fn) { fn(); });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-set-lang]');
    if (btn) i18n.set(btn.dataset.setLang);
  });
  window.i18n = i18n;
  apply();
})();
