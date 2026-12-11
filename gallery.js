/* Shared gallery and lightbox for the Healing Order and Ship pages.
 * Each page sets window.PAWN_GALLERY = { dir: "images/order/", items: [ ... ] } before loading this file.
 * To add a picture:
 *   1. Put a large picture at <dir><slug>.webp and a small one at <dir><slug>-thumb.webp.
 *   2. Add one object to items: slug, name, caption, alt, and the pixel sizes
 *      (w, h of the large picture; tw, th of the thumbnail) so the layout does not jump.
 * Keep the words free of numerals.
 */
(function () {
  "use strict";

  var cfg = window.PAWN_GALLERY;
  var gallery = document.getElementById("banner-gallery");
  if (!cfg || !gallery) return;
  var ITEMS = cfg.items;
  var BASE = cfg.dir;

  var box = document.getElementById("lightbox");
  var boxImg = document.getElementById("lightbox-img");
  var boxName = document.getElementById("lightbox-name");
  var boxCaption = document.getElementById("lightbox-caption");
  var btnClose = document.getElementById("lightbox-close");
  var btnPrev = document.getElementById("lightbox-prev");
  var btnNext = document.getElementById("lightbox-next");
  var current = -1;
  var opener = null;
  var startX = null, startY = null;

  ITEMS.forEach(function (item, i) {
    var tile = document.createElement("li");
    tile.className = "captain-card banner-card";
    tile.id = "banner-" + item.slug;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "captain-card__btn";
    btn.setAttribute("aria-label", "View " + item.name + " larger");

    var frame = document.createElement("span");
    frame.className = "captain-card__frame";
    var img = document.createElement("img");
    img.src = BASE + item.slug + "-thumb.webp";
    img.alt = item.alt;
    img.width = item.tw;
    img.height = item.th;
    img.loading = "lazy";
    img.decoding = "async";
    frame.appendChild(img);

    var name = document.createElement("span");
    name.className = "captain-card__name";
    name.textContent = item.name;

    var cap = document.createElement("span");
    cap.className = "captain-card__caption";
    cap.textContent = item.caption;

    btn.appendChild(frame);
    btn.appendChild(name);
    btn.appendChild(cap);
    btn.addEventListener("click", function () { open(i, btn); });
    tile.appendChild(btn);
    gallery.appendChild(tile);
  });

  function show(i) {
    var n = ITEMS.length;
    current = (i + n) % n;
    var f = ITEMS[current];
    box.classList.add("is-loading");
    boxImg.onload = function () { box.classList.remove("is-loading"); };
    boxImg.src = BASE + f.slug + ".webp";
    boxImg.alt = f.alt;
    boxName.textContent = f.name;
    boxCaption.textContent = f.caption;
    if (boxImg.complete && boxImg.naturalWidth) box.classList.remove("is-loading");
    [current + 1, current - 1].forEach(function (k) {
      var p = new Image();
      p.src = BASE + ITEMS[(k + n) % n].slug + ".webp";
    });
    if (history.replaceState) history.replaceState(null, "", "#" + f.slug);
  }

  function open(i, from) {
    opener = from || null;
    show(i);
    box.hidden = false;
    document.body.classList.add("lightbox-open");
    btnClose.focus();
  }

  function close() {
    if (box.hidden) return;
    box.hidden = true;
    document.body.classList.remove("lightbox-open");
    boxImg.removeAttribute("src");
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (opener) opener.focus();
    current = -1;
  }

  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", function () { show(current - 1); });
  btnNext.addEventListener("click", function () { show(current + 1); });

  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.classList.contains("lightbox__stage")) close();
  });

  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") { close(); }
    else if (e.key === "ArrowRight") { show(current + 1); }
    else if (e.key === "ArrowLeft") { show(current - 1); }
    else if (e.key === "Tab") {
      var f = [btnClose, btnPrev, btnNext];
      var idx = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  box.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }
    else { startX = null; }
  }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  var wanted = location.hash.replace("#", "");
  if (wanted) {
    ITEMS.forEach(function (f, i) { if (f.slug === wanted) open(i, null); });
  }
})();
