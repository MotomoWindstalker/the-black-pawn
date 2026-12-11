/* The Captain's gallery.
 *
 * To add a form:
 *   1. Put a large picture at images/captain/<slug>.webp (long edge about fourteen hundred pixels)
 *      and a small one at images/captain/<slug>-thumb.webp (long edge about six hundred forty).
 *   2. Add one object to the FORMS list below (slug, name, caption, alt, and the pixel
 *      sizes of both pictures so the page does not jump while loading).
 *   Forms show in the order listed. Keep the words free of numerals.
 * The same pattern can be reused later for the Healing Order of Foxes and Ship tabs.
 */
(function () {
  "use strict";

  var FORMS = [
    { slug: "rose-jazzman", name: "The Rose Jazzman", w: 788, h: 1400, tw: 360, th: 640,
      caption: "A rose-gold embroidered coat, a saxophone in his paws, and the whole deck for his stage.",
      alt: "Motomo, a white Arctic wolf, playing a saxophone on the deck of the Pawn in a long rose-gold embroidered coat." },
    { slug: "moonlit-watch", name: "Moonlit Watch", w: 720, h: 1280, tw: 360, th: 640,
      caption: "Arms crossed at the rail, standing the night watch beneath a full moon.",
      alt: "Motomo, a white Arctic wolf with a red collar, standing with his arms crossed at the ship's rail under a full moon." },
    { slug: "shadow-and-snow", name: "Shadow and Snow", w: 787, h: 1400, tw: 360, th: 640,
      caption: "Wrapped in pink fur on the rigging, with a great black wolf keeping watch over him.",
      alt: "Motomo in a pink fur coat resting on the ship's rigging while a huge black wolf looms protectively behind him." },
    { slug: "captains-serenade", name: "Captain's Serenade", w: 788, h: 1400, tw: 360, th: 640,
      caption: "Black leather captain's coat, a saxophone, and a song for the sea under the Pawn's flag.",
      alt: "Motomo in a black leather captain's coat holding a saxophone beneath the black flag of the Pawn." },
    { slug: "midnight-in-pink", name: "Midnight in Pink", w: 1019, h: 1400, tw: 466, th: 640,
      caption: "A soft pink fur coat and warm lantern light, a quiet midnight on deck.",
      alt: "Motomo in a fluffy pink fur coat sitting on the deck by lantern light with the moon behind him." },
    { slug: "the-captain", name: "The Captain", w: 788, h: 1400, tw: 360, th: 640,
      caption: "Tricorn hat, long black coat, and both paws ready at the helm.",
      alt: "Motomo as the Captain in a tricorn hat and long black coat, standing at the helm under the Pawn's flag." },
    { slug: "starlight-glow", name: "Starlight Glow", w: 788, h: 1400, tw: 360, th: 640,
      caption: "A shimmering aura wrapped around him as the sun sets through his cabin window.",
      alt: "Motomo, a white wolf with a shimmering glowing aura, sitting in his cabin with a sunset in the windows." },
    { slug: "windstalker-wild", name: "Windstalker Wild", w: 788, h: 1400, tw: 360, th: 640,
      caption: "Feathers and braids in his hair, wild and at home in the misty forest.",
      alt: "Motomo with braids and feathers in his long hair, leaning against a tree in a misty forest." },
    { slug: "aurora-spirit", name: "Aurora Spirit", w: 788, h: 1400, tw: 360, th: 640,
      caption: "A glowing spirit form standing in the light of the northern sky.",
      alt: "Motomo as a softly glowing spirit standing on the deck of a ship beneath green and violet northern lights." },
    { slug: "cliffs-of-the-north", name: "Cliffs of the North", w: 788, h: 1400, tw: 360, th: 640,
      caption: "Standing tall above the sea stacks, with the cold wind in his fur.",
      alt: "Motomo, a tall white wolf in black trousers, standing on a cliff above rocky sea stacks with his big tail behind him." },
    { slug: "sunset-lounge", name: "Sunset Lounge", w: 788, h: 1400, tw: 360, th: 640,
      caption: "Pirate hat tipped low, leaning on the mast and taking his ease in the golden hour.",
      alt: "Motomo in a pirate hat lounging against the ship's mast at sunset, paws and tail on full display." },
    { slug: "runaway-wings", name: "Runaway Wings", w: 790, h: 1400, tw: 361, th: 640,
      caption: "White linen, glasses, and wings of white and azure, ready to fly.",
      alt: "Motomo in white linen and glasses with large white wings tipped in azure blue, standing against a soft pale background." },
    { slug: "sunset-coffee", name: "Sunset Coffee", w: 788, h: 1400, tw: 360, th: 640,
      caption: "A cartoon moment with a warm mug in his paw as the day goes gold.",
      alt: "Cartoon-style Motomo with long white hair holding a coffee mug on a ship's deck at sunset." },
    { slug: "wings-on-deck", name: "Wings on Deck", w: 788, h: 1400, tw: 360, th: 640,
      caption: "Wings spread wide beneath the wolf flag, proud as the wind.",
      alt: "Motomo in white clothes with large white wings tipped in blue, standing on the ship's deck under the wolf flag." },
    { slug: "crimson-wolf-king", name: "The Crimson Wolf King", w: 788, h: 1400, tw: 360, th: 640,
      caption: "Red velvet, great wings, and a full moon crowning the king.",
      alt: "Motomo as the Crimson Wolf King in a deep red velvet coat with white wings, in front of a full moon." },
    { slug: "storm-power", name: "Storm Power", w: 646, h: 1400, tw: 295, th: 640,
      caption: "Lightning in his fur and fire in his heart, a fighter at full strength.",
      alt: "Motomo in a powered-up fighter form with crackling golden lightning around him, wearing an orange and blue outfit." },
    { slug: "new-city-new-start", name: "New City, New Start", w: 933, h: 1400, tw: 427, th: 640,
      caption: "A plaid shirt, worn jeans, and the same soul, ready for a fresh beginning.",
      alt: "Motomo in a plaid shirt and jeans sitting on a ledge, with the words Same Soul written in the image." },
    { slug: "jedi-knight", name: "The Jedi Knight", w: 933, h: 1400, tw: 427, th: 640,
      caption: "An ivory robe and a glowing saber, calm among the old ruins.",
      alt: "Motomo as a Jedi Knight in an ivory robe holding a glowing saber among ancient stone ruins." },
    { slug: "windstalker-monk", name: "Windstalker Monk", w: 933, h: 1400, tw: 427, th: 640,
      caption: "Seated in stillness in the zen garden, all quiet and peace.",
      alt: "Motomo as a monk in a plain orange robe, meditating in a peaceful zen garden." },
    { slug: "riding-the-figurehead", name: "Riding the Figurehead", w: 933, h: 1400, tw: 427, th: 640,
      caption: "Astride the Pawn's black wolf figurehead, laughing with the whole sea ahead.",
      alt: "Motomo sitting astride the black wolf figurehead at the front of the Pawn, with blue sea and a pirate flag behind him." }
  ];

  var gallery = document.getElementById("captain-gallery");
  if (!gallery) return;

  var BASE = "images/captain/";
  var box = document.getElementById("lightbox");
  var boxImg = document.getElementById("lightbox-img");
  var boxName = document.getElementById("lightbox-name");
  var boxCaption = document.getElementById("lightbox-caption");
  var btnClose = document.getElementById("lightbox-close");
  var btnPrev = document.getElementById("lightbox-prev");
  var btnNext = document.getElementById("lightbox-next");
  var current = -1;
  var opener = null;
  var swipeX = null;

  FORMS.forEach(function (form, i) {
    var tile = document.createElement("li");
    tile.className = "captain-card";
    tile.id = "form-" + form.slug;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "captain-card__btn";
    btn.setAttribute("aria-label", "View " + form.name + " larger");

    var frame = document.createElement("span");
    frame.className = "captain-card__frame";
    var img = document.createElement("img");
    img.src = BASE + form.slug + "-thumb.webp";
    img.alt = form.alt;
    img.width = form.tw;
    img.height = form.th;
    img.loading = i < 4 ? "eager" : "lazy";
    img.decoding = "async";
    frame.appendChild(img);

    var name = document.createElement("span");
    name.className = "captain-card__name";
    name.textContent = form.name;

    var cap = document.createElement("span");
    cap.className = "captain-card__caption";
    cap.textContent = form.caption;

    btn.appendChild(frame);
    btn.appendChild(name);
    btn.appendChild(cap);
    btn.addEventListener("click", function () { open(i, btn); });
    tile.appendChild(btn);
    gallery.appendChild(tile);
  });

  function show(i) {
    var n = FORMS.length;
    current = (i + n) % n;
    var f = FORMS[current];
    box.classList.add("is-loading");
    boxImg.onload = function () { box.classList.remove("is-loading"); };
    boxImg.src = BASE + f.slug + ".webp";
    boxImg.alt = f.alt;
    boxName.textContent = f.name;
    boxCaption.textContent = f.caption;
    if (boxImg.complete && boxImg.naturalWidth) box.classList.remove("is-loading");
    // warm the neighbours so paging feels instant
    [current + 1, current - 1].forEach(function (k) {
      var p = new Image();
      p.src = BASE + FORMS[(k + n) % n].slug + ".webp";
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

  // A tap on the dark backdrop closes the viewer.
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

  // Swipe left or right on a phone to move between forms.
  box.addEventListener("touchstart", function (e) {
    swipeX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (swipeX === null) return;
    var dx = e.changedTouches[0].clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // A link like captain.html#the-captain opens that form straight away.
  var wanted = location.hash.replace("#", "");
  if (wanted) {
    FORMS.forEach(function (f, i) { if (f.slug === wanted) open(i, null); });
  }
})();
