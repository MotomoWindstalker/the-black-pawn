/* The Captain's Many Forms.
 *
 * To add a form:
 *   1. Add an object to the FORMS list below (slug, name, blurb).
 *   2. Drop a portrait at images/forms/<slug>.jpg.
 *      A tall portrait with the face high in the frame works best.
 * If the picture is missing, a tasteful placeholder is shown instead.
 */
(function () {
  "use strict";

  var FORMS = [
    {
      slug: "signature",
      name: "Signature Collared Form",
      blurb: "A white Arctic wolf with warm amber eyes, a red studded collar and a metal tag, and black leather pants. This is the look he wears on the crew page."
    },
    {
      slug: "tide-cut",
      name: "Tide Cut",
      blurb: "His locked official look: a wingless white Arctic wolf with a dense winter coat, a red leather collar worn high on the throat, a silver tag, and black leather bell-bottom pants with flowing kitsune embroidery in azure and soft gold. Bare-chested, barefoot, and luminous, like moonlight that stayed."
    },
    {
      slug: "bell-cut",
      name: "Bell-Cut",
      blurb: "A later look after the Maw: still a wingless white Arctic wolf with matched amber eyes, now in a black leather collar with silver studs, a cyan sash at the waist, and black leather bell-bottoms with azure paw-print embroidery down the sides."
    },
    {
      slug: "snow-angel",
      name: "Snow Angel",
      blurb: "His ethereal form: a majestic white Arctic wolf with a soft golden-white inner glow, a long flowing white mane like liquid starlight, glowing amber-gold eyes, and loose white pants that shimmer with silver thread. Soft turquoise light traces his fur, and a faint halo of light often hovers at his shoulders."
    },
    {
      slug: "arctic-fox",
      name: "Arctic Fox, His True Form",
      blurb: "An anthropomorphic Arctic fox, softer and leaner than the wolf, with dense cloud-soft snowy fur that glows with a gentle inner gold, large triangular ears, glowing amber eyes, a black bow tie, and a small red ribbon tied on a luxurious plume of a tail."
    },
    {
      slug: "foxie-starwolven",
      name: "Foxie Starwolven",
      blurb: "His fox self, a zen kitsune, the same soul in a quieter body. Rusty red fur fading to muddy brown on the paws and tail tips, a cream chest, lightning-shaped marks along the neck and arms, and mismatched eyes: amber and blue-green. Where the wolf is loud and full of swagger, this form is still water: calm, watchful and deliberate."
    },
    {
      slug: "winged",
      name: "Winged Form",
      blurb: "An earlier look: a white Arctic wolf with long hair braided with feathers, and massive white wings tipped in brilliant azure. A form of refined power and royal presence."
    },
    {
      slug: "stage-showman",
      name: "Stage Showman Look",
      blurb: "A flashy stage look: a crisp white shirt worn open at the chest, a powder-blue vest trimmed in black and covered in radiating gold studs, and the same bluesy swagger he brings to a song."
    }
  ];

  var gallery = document.getElementById("forms-gallery");
  if (!gallery) return;

  FORMS.forEach(function (form) {
    var tile = document.createElement("li");
    tile.className = "form-tile";
    tile.id = "form-" + form.slug;

    var frame = document.createElement("div");
    frame.className = "form-tile__frame";

    var ph = document.createElement("div");
    ph.className = "form-tile__ph";
    var emblem = document.createElement("img");
    emblem.src = "emblem.svg";
    emblem.alt = "";
    var hint = document.createElement("span");
    hint.textContent = "A portrait will live here";
    ph.appendChild(emblem);
    ph.appendChild(hint);
    frame.appendChild(ph);

    var img = document.createElement("img");
    img.alt = "Portrait of Motomo as " + form.name;
    img.src = "images/forms/" + form.slug + ".jpg";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () { img.hidden = true; });
    img.addEventListener("load", function () { tile.classList.add("has-image"); });
    if (img.complete && img.naturalWidth) {
      tile.classList.add("has-image");
    }
    frame.appendChild(img);

    var name = document.createElement("h2");
    name.className = "form-tile__name";
    name.textContent = form.name;

    var blurb = document.createElement("p");
    blurb.className = "form-tile__blurb";
    blurb.textContent = form.blurb;

    tile.appendChild(frame);
    tile.appendChild(name);
    tile.appendChild(blurb);
    gallery.appendChild(tile);
  });
})();
