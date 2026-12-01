(function () {
  "use strict";
  var C = window.CONTENT;
  var LANGS = ["sq", "en", "de"];
  var NAV = ["profile", "quals", "assessment", "services", "conditions", "visit", "contact"];

  // Illustrationen je Gruppe (Reihenfolge wie conditions.groups)
  var GROUP_IMG = [
    ["il-koka", "il-ekuilibri"],
    ["il-mesi"],
    ["il-shpatulla", "il-berryli"],
    ["il-kerdhokulla", "il-gjuri", "il-kemba"],
    ["il-gjuri", "il-kerdhokulla"],
    ["il-kemba"],
    ["il-qafa", "il-mesi"]
  ];
  // Leistung -> passende Gruppen der Beschwerdebilder
  var SERVICE_LINKS = [[0, 1, 6], [1, 2, 3], [4], [5], [6, 1], [0], [0]];

  var CERTS = [
    "01-licenca-oftk", "02-igalo", "03-simpozium-reumatologji", "04-quality-concepts",
    "05-uc-irvine", "06-mirenjohje", "07-trauma-life-management", "08-infection-control",
    "09-pneumonia", "10-mrsa", "11-safety-modules"
  ];

  var lang = "sq", activeGroup = 0, lbIndex = 0;

  function get(obj, path) {
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) > -1) return q;
    try { var s = localStorage.getItem("lang"); if (LANGS.indexOf(s) > -1) return s; } catch (e) {}
    return "sq";
  }

  function render() {
    var T = C[lang];
    document.documentElement.lang = lang;
    document.title = T.meta.title;
    document.querySelector('meta[name="description"]').setAttribute("content", T.meta.desc);

    document.querySelectorAll("[data-t]").forEach(function (n) { n.textContent = get(T, n.dataset.t) || ""; });
    document.querySelectorAll("[data-t-aria]").forEach(function (n) { n.setAttribute("aria-label", get(T, n.dataset.tAria) || ""); });
    document.querySelectorAll("[data-alt]").forEach(function (n) { n.alt = get(T, n.dataset.alt) || ""; });
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
    });

    // Sprung-Navigation
    var nav = document.getElementById("jumpnav"); nav.innerHTML = "";
    NAV.forEach(function (id) {
      var a = el("a", "jump", T.nav[id]); a.href = "#" + id; a.dataset.sec = id; nav.appendChild(a);
    });

    // Profil
    var pb = document.getElementById("profile-blocks"); pb.innerHTML = "";
    T.profile.blocks.forEach(function (b, i) {
      var c = el("article", "card");
      c.appendChild(el("span", "card-num", "0" + (i + 1)));
      c.appendChild(el("h3", null, b.h)); c.appendChild(el("p", null, b.p)); pb.appendChild(c);
    });

    // Qualifikationen
    var ql = document.getElementById("quals-list"); ql.innerHTML = "";
    T.quals.groups.forEach(function (g) {
      var d = el("div", "qgroup"); d.appendChild(el("h3", null, g.h));
      var ul = el("ul"); g.items.forEach(function (it) { ul.appendChild(el("li", null, it)); });
      d.appendChild(ul); ql.appendChild(d);
    });

    // Untersuchung
    var ab = document.getElementById("assess-blocks"); ab.innerHTML = "";
    T.assessment.blocks.forEach(function (b) {
      var c = el("article", "ablock"); c.appendChild(el("h3", null, b.h)); c.appendChild(el("p", null, b.p)); ab.appendChild(c);
    });

    // Leistungen
    var sl = document.getElementById("services-list"); sl.innerHTML = "";
    T.services.items.forEach(function (s, i) {
      var c = el("article", "service");
      c.appendChild(el("span", "service-num", (i < 9 ? "0" : "") + (i + 1)));
      c.appendChild(el("h3", null, s));
      var links = el("div", "chips");
      links.appendChild(el("span", "chips-label", T.services.seeConditions));
      SERVICE_LINKS[i].forEach(function (g) {
        var a = el("a", "chip", T.conditions.groups[g].h); a.href = "#conditions";
        a.addEventListener("click", function () { activeGroup = g; renderConditions(); });
        links.appendChild(a);
      });
      c.appendChild(links); sl.appendChild(c);
    });

    renderConditions();

    // Erster Besuch
    var vs = document.getElementById("visit-steps"); vs.innerHTML = "";
    T.visit.steps.forEach(function (s, i) {
      var li = el("li", "step");
      li.appendChild(el("span", "step-num", "0" + (i + 1)));
      var d = el("div"); d.appendChild(el("h3", null, s[0])); d.appendChild(el("p", null, s[1]));
      li.appendChild(d); vs.appendChild(li);
    });
  }

  function renderConditions() {
    var T = C[lang];
    var tabs = document.getElementById("cond-tabs"); tabs.innerHTML = "";
    T.conditions.groups.forEach(function (g, i) {
      var b = el("button", "tab", g.h); b.type = "button"; b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === activeGroup ? "true" : "false");
      b.addEventListener("click", function () { activeGroup = i; renderConditions(); });
      tabs.appendChild(b);
    });
    var g = T.conditions.groups[activeGroup];
    var p = document.getElementById("cond-panel"); p.innerHTML = "";
    var fig = el("figure", "cond-illus");
    var imgs = el("div", "illus-stack n" + GROUP_IMG[activeGroup].length);
    GROUP_IMG[activeGroup].forEach(function (n) {
      var im = el("img"); im.src = "assets/img/" + n + ".jpg"; im.alt = ""; im.loading = "lazy"; imgs.appendChild(im);
    });
    fig.appendChild(imgs);
    fig.appendChild(el("figcaption", null, T.conditions.illusNote));
    var list = el("div", "cond-list");
    list.appendChild(el("h3", "cond-title", g.h));
    g.items.forEach(function (it) {
      var c = el("article", "cond"); c.appendChild(el("h4", null, it[0])); c.appendChild(el("p", null, it[1])); list.appendChild(c);
    });
    p.appendChild(fig); p.appendChild(list);
  }

  function buildGallery() {
    var g = document.getElementById("gallery");
    CERTS.forEach(function (n, i) {
      var b = el("button", "thumb"); b.type = "button";
      var im = el("img"); im.src = "assets/cert/t-" + n + ".jpg"; im.alt = ""; im.loading = "lazy";
      b.appendChild(im);
      b.addEventListener("click", function () { openLb(i); });
      g.appendChild(b);
    });
  }

  var lb = document.getElementById("lightbox"), lbImg = lb.querySelector("img");
  function openLb(i) { lbIndex = (i + CERTS.length) % CERTS.length; lbImg.src = "assets/cert/" + CERTS[lbIndex] + ".jpg"; lb.hidden = false; document.body.classList.add("noscroll"); lb.querySelector(".lb-close").focus(); }
  function closeLb() { lb.hidden = true; document.body.classList.remove("noscroll"); }
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.querySelector(".lb-prev").addEventListener("click", function () { openLb(lbIndex - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { openLb(lbIndex + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(lbIndex - 1);
    if (e.key === "ArrowRight") openLb(lbIndex + 1);
  });

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.dataset.lang;
      try { localStorage.setItem("lang", lang); } catch (e) {}
      render(); markActive();
    });
  });

  // Aktiven Abschnitt in der Sprung-Navigation markieren
  function markActive() {
    var y = window.scrollY + 160, cur = null;
    NAV.forEach(function (id) { var s = document.getElementById(id); if (s && s.offsetTop <= y) cur = id; });
    document.querySelectorAll(".jump").forEach(function (a) {
      var on = a.dataset.sec === cur; a.classList.toggle("on", on);
      if (on && a.scrollIntoView && window.innerWidth < 900) {
        var nav = a.parentElement; nav.scrollLeft = a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2;
      }
    });
  }
  window.addEventListener("scroll", markActive, { passive: true });

  lang = pickLang();
  buildGallery();
  render();
  markActive();
})();
