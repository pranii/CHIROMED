(function () {
  "use strict";
  /* Bildstrecke: Pfeile blättern 320px weiter */
  var s = document.querySelector(".strecke");
  if (!s) return;
  document.querySelectorAll(".strecke-btn").forEach(function (b) {
    b.addEventListener("click", function () { s.scrollBy({ left: +b.dataset.dir * 320, behavior: "smooth" }); });
  });
})();
