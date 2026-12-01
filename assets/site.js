(function () {
  "use strict";

  /* Region öffnen, wenn ein Link auf sie zeigt */
  function openRegion(id) {
    var d = document.getElementById(id);
    if (d && d.tagName === "DETAILS") d.open = true;
  }
  document.querySelectorAll('a[href^="#region-"]').forEach(function (a) {
    a.addEventListener("click", function () { openRegion(a.getAttribute("href").slice(1)); });
  });
  if (location.hash.indexOf("#region-") === 0) openRegion(location.hash.slice(1));

  /* Aktiven Abschnitt in der Navigation markieren */
  var links = Array.prototype.slice.call(document.querySelectorAll(".mainnav a"));
  function markActive() {
    var y = window.scrollY + 140, cur = null;
    links.forEach(function (a) { var s = document.getElementById(a.dataset.sec); if (s && s.offsetTop <= y) cur = a.dataset.sec; });
    links.forEach(function (a) { a.classList.toggle("on", a.dataset.sec === cur); });
  }
  window.addEventListener("scroll", markActive, { passive: true });
  markActive();

  /* Zertifikate: Karussell + Liste */
  var track = document.getElementById("car-track");
  if (!track) return;
  var slides = track.querySelectorAll(".car-slide");
  var items = document.querySelectorAll(".qitem");
  var title = document.getElementById("car-title"), count = document.getElementById("car-count");
  var n = slides.length, cur = 0;

  function update() {
    title.textContent = slides[cur].getAttribute("aria-label");
    count.textContent = (cur + 1) + " / " + n;
    items.forEach(function (it, k) { it.classList.toggle("on", k === cur); });
  }
  function go(i, reveal) {
    cur = (i + n) % n;
    track.scrollTo({ left: cur * track.clientWidth, behavior: "smooth" });
    update();
    if (reveal && window.innerWidth < 960) document.getElementById("carousel").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  document.querySelector(".car-prev").addEventListener("click", function () { go(cur - 1); });
  document.querySelector(".car-next").addEventListener("click", function () { go(cur + 1); });
  items.forEach(function (it) { it.addEventListener("click", function () { go(+it.dataset.i, true); }); });
  var t;
  track.addEventListener("scroll", function () {
    clearTimeout(t);
    t = setTimeout(function () { var i = Math.round(track.scrollLeft / track.clientWidth); if (i !== cur) { cur = i; update(); } }, 80);
  }, { passive: true });
  window.addEventListener("resize", function () { track.scrollLeft = cur * track.clientWidth; });

  /* Vergrößerung */
  var lb = document.getElementById("lightbox"), lbImg = lb.querySelector("img"), lbI = 0, lastFocus = null;
  function openLb(i) {
    lbI = (i + n) % n; lbImg.src = slides[lbI].dataset.full; lbImg.alt = slides[lbI].getAttribute("aria-label");
    if (lb.hidden) lastFocus = document.activeElement;
    lb.hidden = false; document.body.classList.add("noscroll"); lb.querySelector(".lb-close").focus();
  }
  function closeLb() { lb.hidden = true; document.body.classList.remove("noscroll"); if (lastFocus) lastFocus.focus(); }
  slides.forEach(function (s) { s.addEventListener("click", function () { openLb(+s.dataset.i); }); });
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.querySelector(".lb-prev").addEventListener("click", function () { openLb(lbI - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { openLb(lbI + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(lbI - 1);
    if (e.key === "ArrowRight") openLb(lbI + 1);
  });
})();
