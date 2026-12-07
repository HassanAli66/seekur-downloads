// Seekur website languages: English is in the page itself; Arabic, Spanish and French come from assets/t-<lang>.js.
// Each translatable element has data-t="key" (its inner HTML is replaced) or data-t-aria="key" (its aria-label).
// The choice comes from ?lang=, then the last choice made on this site, then the browser's language.
(function () {
  var LANGS = ["en", "ar", "es", "fr"];
  function pick() {
    var q = new URLSearchParams(location.search).get("lang"), s = null;
    try { s = localStorage.getItem("seekur-lang"); } catch (e) {}
    var n = (navigator.language || "en").slice(0, 2).toLowerCase();
    if (LANGS.indexOf(q) >= 0) { try { localStorage.setItem("seekur-lang", q); } catch (e) {} return q; }
    return LANGS.indexOf(s) >= 0 ? s : LANGS.indexOf(n) >= 0 ? n : "en";
  }
  var lang = pick(), dict = {}, root = document.documentElement;
  window.seekurLang = lang;
  window.seekurT = function (k, en) { return dict[k] || en; };

  function apply() {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    if (lang !== "en") {
      document.querySelectorAll("[data-t]").forEach(function (el) { var v = dict[el.getAttribute("data-t")]; if (v) el.innerHTML = v; });
      document.querySelectorAll("[data-t-aria]").forEach(function (el) { var v = dict[el.getAttribute("data-t-aria")]; if (v) el.setAttribute("aria-label", v); });
      if (dict[document.body.getAttribute("data-title")]) document.title = dict[document.body.getAttribute("data-title")];
      var d = document.querySelector('meta[name="description"]');
      if (d && dict["meta.desc"]) d.setAttribute("content", dict["meta.desc"]);
      // Keep the language when moving between the site's pages.
      document.querySelectorAll('a[href$=".html"], a[href="./"]').forEach(function (a) {
        a.setAttribute("href", a.getAttribute("href") + "?lang=" + lang);
      });
    }
    document.querySelectorAll(".langs a").forEach(function (a) {
      a.setAttribute("aria-current", a.getAttribute("data-lang") === lang ? "true" : "false");
      a.addEventListener("click", function (e) {
        e.preventDefault();
        try { localStorage.setItem("seekur-lang", a.getAttribute("data-lang")); } catch (x) {}
        var u = new URL(location.href);
        u.searchParams.set("lang", a.getAttribute("data-lang"));
        location.href = u.toString();
      });
    });
    if (typeof window.seekurRelease === "function") window.seekurRelease();
    root.classList.remove("i18n-wait");
  }

  if (lang === "en") { apply(); return; }
  var s = document.createElement("script");
  s.src = "assets/t-" + lang + ".js";
  s.onload = function () { dict = window.SEEKUR_DICT || {}; apply(); };
  s.onerror = apply;
  document.head.appendChild(s);
})();
