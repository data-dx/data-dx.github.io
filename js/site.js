// ==========================================
// 🛡️ 資安：內容區 iframe 只允許載入站內相對路徑
// 網址的 ?page= 與 #hash 是外部可控的輸入，不檢查會被塞入 javascript:（XSS）
// 或 //外部網站（假冒頁面）。只接受英數、_ - . / 組成的站內路徑，不可含 ..、冒號、開頭不可為 /。
// 回傳整理後的路徑；不合格回傳 null。index.html 與 InfoRec/index.html 也呼叫本函式。
// ==========================================
function irSafePage(p){
  if (typeof p !== 'string') return null;
  p = p.trim();
  if (p.charAt(0) === '/') p = p.substring(1);
  if (p.indexOf('..') >= 0) return null;
  if (!/^[A-Za-z0-9_][A-Za-z0-9_.\/-]*(\?[A-Za-z0-9_.=&%-]*)?(#[A-Za-z0-9_.-]*)?$/.test(p)) return null;
  return p;
}

(function () {
  'use strict';

  // ==========================================
  // 核心基礎工具與核心區域控制
  // ==========================================
  function $all(sel){ return Array.from(document.querySelectorAll(sel)); }

  function setYear(){
    var el = document.getElementById('siteYear');
    if(el) el.textContent = new Date().getFullYear();
  }

  function setIframeSrc(src){
    var iframe = document.getElementById('contentFrame');
    src = irSafePage(src);
    if(!iframe || !src) return;
    iframe.src = src;
  }

  function closeOffcanvasIfOpen(){
    try{
      var offEl = document.getElementById('navOffcanvas');
      if(offEl && window.bootstrap && bootstrap.Offcanvas){
        var inst = bootstrap.Offcanvas.getInstance(offEl);
        if(inst) inst.hide();
      }
    }catch(e){}
  }

  function setFocus(on){
    var btn = document.getElementById('btnFocus');

    if (on)
      document.body.classList.add('ir-focus');
    else
      document.body.classList.remove('ir-focus');

    if (btn) {
      if (document.body.classList.contains('ir-focus')) {
        btn.textContent = '離開專注閱讀（顯示介紹）';
      } else {
        btn.textContent = '專注閱讀（放大內容）';
      }
    }
  }

  function bindFocusButton(){
    var btn = document.getElementById('btnFocus');
    if(!btn) return;
    btn.addEventListener('click', function(){
      setFocus(!document.body.classList.contains('ir-focus'));
    });
  }

  function shouldAutoFocus(src){
    // 你提到 Download/基本操作/範例特別需要大一點，就自動進入專注模式
    if(!src) return false;
    return (
      src.indexOf('download.html') >= 0 ||
      src.indexOf('use/') === 0 ||
      src.indexOf('sample/') === 0
    );
  }

  function bindNav(){
    $all('[data-iframe-src]').forEach(function(a){
      a.addEventListener('click', function(ev){
        var src = a.getAttribute('data-iframe-src');
        if(!src) return;

        ev.preventDefault();
        setIframeSrc(src);

        // 網址記錄由 index.html／InfoRec/index.html 以 ?page= 處理；此處不再寫 #hash（避免出現 ?page=x#x）。舊的 /#xxx.html 連結仍由 initFromHash 支援
        closeOffcanvasIfOpen();

        // ✅ 自動專注閱讀：Download / use / sample
        setFocus(false);

        // ✅ 滾到內容區（避免覺得沒反應）
        try{
          var area = document.getElementById('contentArea');
          if(area) area.scrollIntoView({ behavior:'smooth', block:'start' });
        }catch(e){}
      });
    });
  }

  function initFromHash(){
    try{
      if(location.hash && location.hash.length > 1){
        var src = decodeURIComponent(location.hash.substring(1));
        if(src){
          setIframeSrc(src);
          setFocus(false); // ✅ 這裡也固定 false
        }
      }
    }catch(e){}
  }

  // 頂部列下拉選單（Bootstrap）：點到下方內容區（iframe）時，外框收不到點擊，選單不會自己收起來。
  // 點進 iframe 會讓外框視窗失去焦點（blur），這時把開著的下拉選單收起來。首頁、/InfoRec/ 共用。
  function bindCloseMenusOnFrameClick(){
    window.addEventListener('blur', function(){
      if(!window.bootstrap || !bootstrap.Dropdown) return;
      $all('[data-bs-toggle="dropdown"][aria-expanded="true"]').forEach(function(t){
        var inst = bootstrap.Dropdown.getInstance(t);
        if(inst) inst.hide();
      });
    });
  }

  // ==========================================
  // 主程式初始化觸發
  // ==========================================
  document.addEventListener('DOMContentLoaded', function(){
    setFocus(false);   // ✅ 強制預設不專注（先關掉再說）
    setYear();
    initFromHash();
    bindNav();
    bindFocusButton();
    bindCloseMenusOnFrameClick();
  });

})();

// ==========================================
// 說明文件外部單獨開啟時的防呆提示
// ==========================================
(function(){
  document.addEventListener('DOMContentLoaded', function () {
    // 在 iframe 裡就不要顯示
    if (window.top !== window.self) return;

    var body = document.body;
    if (!body || !body.classList.contains('ir-page')) return;

    // 找第一個 h1，插在它後面
    var h1 = body.querySelector('h1');
    if (!h1) return;

    var isEn =
      (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0 ||
      /^\/en(\/|$)/.test(location.pathname);

    var note = document.createElement('div');
    note.className = 'ir-outside-note';
    note.innerHTML = isEn
      ? 'This page is part of the InfoRec documentation. <a href="/en/InfoRec/">Back to InfoRec Home</a>'
      : '本頁為 InfoRec 說明文件的一部分。<a href="/InfoRec/">回 InfoRec 首頁</a>';

    h1.insertAdjacentElement('afterend', note);
  });
})();