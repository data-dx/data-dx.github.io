(function(){
  document.addEventListener('DOMContentLoaded', function () {
    // iframe 內不插提示
    if (window.top !== window.self) return;

    var body = document.body;
    if (!body || !body.classList.contains('ir-page')) return;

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
