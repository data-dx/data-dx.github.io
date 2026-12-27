// 全站語言（首頁、/InfoRec/、/en/、/en/InfoRec/、/irvault/、about.html 共用）
// 規則：使用者自己選過的語言優先（存在 localStorage "ir-lang"，各頁共用）；
//       沒選過就看瀏覽器語系：繁體中文（zh 開頭，且不是簡體 Hans／中國 CN／新加坡 SG）→ 繁中，其他一律英文。
// 路由：英文版位於 /en/（與根目錄鏡像），繁中版位於根目錄。
//       /irvault/、/about.html、/404.html 為原地雙語頁，不跳轉路徑，改由頁內切換顯示。
var IR_LANG_KEY = "ir-lang";

function irLang() {
  try {
    var saved = localStorage.getItem(IR_LANG_KEY);
    if (saved === "en" || saved === "zh-TW") return saved;
  } catch (e) {}
  var raw = (navigator.language || navigator.userLanguage || "").toLowerCase();
  return raw.indexOf("zh") === 0 && !/hans|-cn|-sg/.test(raw) ? "zh-TW" : "en";
}

function irLangTargetUrl(lang) {
  var path = location.pathname || "/";
  // 原地雙語頁與特殊頁不做 /en/ 路徑切換
  if (/^\/(irvault(\/|$)|about\.html$|404\.html$)/i.test(path)) return null;

  var inEn = /^\/en(\/|$)/.test(path);
  var newPath = null;

  if (lang === "en" && !inEn) {
    newPath = "/en" + (path.charAt(0) === "/" ? path : "/" + path);
  } else if (lang === "zh-TW" && inEn) {
    newPath = path.replace(/^\/en(?=\/|$)/, "") || "/";
  } else {
    return null;
  }

  // 調整 ?page= 中少數中英文檔名不同的頁面
  var search = location.search || "";
  if (search) {
    try {
      var params = new URLSearchParams(search);
      var p = params.get("page");
      if (p) {
        if (lang === "en" && /^license-activation-tw\.html$/i.test(p)) {
          params.set("page", "license-activation.html");
          search = "?" + params.toString();
        } else if (lang === "zh-TW" && /^license-activation(-en)?\.html$/i.test(p)) {
          params.set("page", "license-activation-tw.html");
          search = "?" + params.toString();
        }
      }
    } catch (e) {}
  }

  return newPath + search + (location.hash || "");
}

function irSetLang(lang) {
  try {
    localStorage.setItem(IR_LANG_KEY, lang);
  } catch (e) {}
  var dest = irLangTargetUrl(lang);
  if (dest) {
    location.href = dest;
  } else {
    location.reload();
  }
}

(function () {
  // 頂層視窗載入時，依語言自動導向 /en/（英文）或根目錄（繁中）
  if (window.top === window.self) {
    var autoDest = irLangTargetUrl(irLang());
    if (autoDest) {
      location.replace(autoDest);
      return;
    }
  }

  // 語言選項的共用樣式：目前語言粗體、右邊打勾；按鈕上的地球圖示
  var css =
    "[data-set-lang]{display:flex!important;align-items:center;justify-content:space-between;gap:1.25rem}" +
    "[data-set-lang].ir-lang-current{font-weight:700}" +
    "[data-set-lang].ir-lang-current::after{content:'✓';font-weight:700}" +
    ".ir-lang-btn svg{width:1.05em;height:1.05em;flex:0 0 auto}" +
    ".ir-lang-btn{display:inline-flex!important;align-items:center;gap:.35rem;white-space:nowrap}";
  var style = document.createElement("style");
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  function markCurrent() {
    var cur = irLang();
    document.querySelectorAll("[data-lang-label]").forEach(function (el) {
      el.textContent = cur === "en" ? "EN" : "繁中";
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (el) {
      var on = el.getAttribute("data-set-lang") === cur;
      el.classList.toggle("ir-lang-current", on);
      if (on) el.setAttribute("aria-current", "true");
    });
    // IRVault 使用條款、隱私權政策（另一個網站，讀不到本站語言）：網址加 #en／#zh-TW，開啟後顯示同一種語言
    document.querySelectorAll('a[href^="https://inforec-auth.web.app/"]').forEach(function (a) {
      var href = a.getAttribute("href");
      if (!/\/(terms|privacy)\.html/.test(href)) return;
      a.setAttribute("href", href.split("#")[0] + "#" + cur);
    });
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-set-lang]");
    if (!el) return;
    e.preventDefault();
    var lang = el.getAttribute("data-set-lang");
    if (lang !== irLang()) irSetLang(lang);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", markCurrent);
  else markCurrent();
})();
