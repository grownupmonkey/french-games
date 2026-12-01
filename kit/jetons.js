/* ===== Jetons: shared reward hook for "Le grand voyage" (index.html) =====
   Every game page calls GVJetons.award(gameId, ratio) when a student finishes.
   ratio is 0–1 (score). Reward: 2–5 jetons by score, +5 the first time a game is finished.
   After 2 finishes of the same game in one day, each further finish gives 1 jeton.
   Saved in localStorage key 'gv.v1', which the picker page reads (same site = same storage). */
window.GVJetons = (function () {
  var KEY = 'gv.v1', BASE = 2, RANGE = 3, FIRST = 5, DAILY_FULL = 2, last = 0;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function home() { return location.pathname.replace(/\/(10|20|30)-3y\/[^\/]*$/, '/') || '../'; }
  function badge(n, first) {
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:22px;z-index:99999;transform:translate(-50%,140%);transition:transform .6s cubic-bezier(.2,1.4,.4,1);' +
      'display:flex;align-items:center;gap:12px;padding:10px 12px 10px 14px;border-radius:999px;background:#1F2A44;color:#FBF3E4;' +
      'box-shadow:0 10px 30px rgba(20,28,48,.35),0 0 0 3px #F2C14E;font:700 16px/1.2 "Baloo 2","Atkinson Hyperlegible",system-ui,sans-serif;';
    d.innerHTML = '<span style="display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#F2C14E;color:#1F2A44;font-size:18px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)">★</span>' +
      '<span>+' + n + ' jetons' + (first ? ' <small style="opacity:.8;font-weight:600">(dont +' + FIRST + ' première fois)</small>' : '') + '</span>' +
      '<a href="' + home() + '" style="margin-left:4px;padding:7px 14px;border-radius:999px;background:#E88B9C;color:#1F2A44;text-decoration:none;font-weight:800">Boîte mystère →</a>' +
      '<button aria-label="Fermer" style="border:0;background:none;color:#FBF3E4;font-size:20px;cursor:pointer;padding:0 4px">×</button>';
    d.querySelector('button').onclick = function () { d.style.transform = 'translate(-50%,160%)'; setTimeout(function () { d.remove(); }, 600); };
    document.body.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.style.transform = 'translate(-50%,0)'; }); });
  }
  function award(gameId, ratio) {
    var now = Date.now();
    if (now - last < 8000) return 0;          // ignore a double call from the same finish
    last = now;
    ratio = Math.max(0, Math.min(1, +ratio || 0));
    var s = load(), played = s.played || {}, g = played[gameId] || { n: 0, best: 0, day: '', today: 0 };
    var day = new Date().toLocaleDateString('en-CA');
    if (g.day !== day) { g.day = day; g.today = 0; }   // the daily count resets each day
    var first = g.n === 0;
    var n = g.today >= DAILY_FULL ? 1 : BASE + Math.round(RANGE * ratio) + (first ? FIRST : 0);
    g.today += 1; g.n += 1; g.best = Math.max(g.best, ratio); played[gameId] = g;
    s.played = played; s.tokens = (s.tokens || 0) + n;
    s.gain = { n: n, game: gameId, at: now };   // the picker shows this when the student returns
    save(s);
    try { badge(n, first); } catch (e) {}
    return n;
  }
  return { award: award };
})();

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
