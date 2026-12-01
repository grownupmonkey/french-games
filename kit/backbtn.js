/* ===== "← Les jeux" button: shared by every game page; takes the student back to the picker screen for their level ===== */
(function () {
  if (window.__gvBack) return; window.__gvBack = 1;
  var m = location.pathname.match(/\/(10|20|30)-3y\/[^\/]*$/); if (!m) return;
  var href = location.pathname.replace(/\/(10|20|30)-3y\/[^\/]*$/, '/') + 'index.html#' + m[1];
  function add() {
    if (document.getElementById('gvBackBtn')) return;
    var a = document.createElement('a'); a.id = 'gvBackBtn'; a.href = href; a.textContent = '← Les jeux';
    a.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99998;padding:4px 12px 5px;border-radius:999px;background:rgba(31,42,68,.82);color:#FBF3E4;' +
      'font:700 14px/1.2 "Baloo 2","Atkinson Hyperlegible",system-ui,sans-serif;text-decoration:none;box-shadow:0 0 0 2px rgba(242,193,78,.9);opacity:.78;transition:opacity .15s,transform .15s';
    a.onmouseenter = function () { a.style.opacity = 1; a.style.transform = 'translateY(1px)'; };
    a.onmouseleave = function () { a.style.opacity = .78; a.style.transform = ''; };
    a.onclick = function (e) { if (!confirm('Quitter ce jeu et retourner à la sélection des jeux ?')) e.preventDefault(); };
    document.body.appendChild(a);
  }
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();
