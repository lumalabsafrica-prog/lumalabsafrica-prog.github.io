// Luma = light. Scrolling zooms into the "o" in "questions" until it floods
// the screen with light, then the next screen emerges from the glow.
(function () {
  var hero = document.getElementById("home");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var wrap = hero.querySelector(".wrap"), h1 = hero.querySelector("h1");
  if (!wrap || !h1) return;

  var spacer = document.createElement("div");
  hero.after(spacer);
  hero.style.position = "sticky";
  hero.style.top = "0";
  hero.style.zIndex = "0";
  hero.style.overflow = "clip";

  var bloom = document.createElement("div");
  bloom.style.cssText = "position:absolute;inset:0;pointer-events:none;opacity:0";
  hero.appendChild(bloom);

  // Later screens slide over the pinned hero
  for (var e = spacer.nextElementSibling; e; e = e.nextElementSibling) {
    if (/^(SCRIPT|STYLE)$/.test(e.tagName)) continue;
    var cs = getComputedStyle(e);
    if (cs.position === "static") e.style.position = "relative";
    if (cs.zIndex === "auto") e.style.zIndex = "1";
    if (cs.backgroundColor === "rgba(0, 0, 0, 0)") e.style.background = "#111318";
  }

  var vh, ox = 0, oy = 0;
  function measure() {
    vh = innerHeight;
    spacer.style.height = vh * 1.5 + "px";
    wrap.style.transform = "";
    var hb = hero.getBoundingClientRect();
    ox = hb.width / 2;
    oy = vh / 2;
    var w = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT), nd, i;
    while ((nd = w.nextNode())) {
      i = nd.data.lastIndexOf("questions");
      if (i > -1) {
        var r = document.createRange();
        r.setStart(nd, i + 6);
        r.setEnd(nd, i + 7);
        var b = r.getBoundingClientRect();
        ox = b.left + b.width / 2 - hb.left;
        oy = b.top + b.height / 2 - hb.top;
        break;
      }
    }
    update();
  }

  function sm(a, b, x) {
    var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function update() {
    var p = Math.max(0, Math.min(1, scrollY / (vh * 1.35)));
    wrap.style.transformOrigin = ox + "px " + oy + "px";
    wrap.style.transform = p ? "scale(" + Math.exp(p * Math.log(60)) + ")" : "";
    wrap.style.opacity = 1 - sm(0.5, 0.88, p);
    wrap.style.pointerEvents = p > 0.2 ? "none" : "";
    var orb = document.getElementById("orb");
    if (orb) orb.style.opacity = p ? 0.8 * (1 - sm(0, 0.4, p)) : "";
    bloom.style.background =
      "radial-gradient(circle at " + ox + "px " + oy + "px,#fff3d6 0,#F28C00 " +
      (4 + p * 30) + "%,rgba(242,140,0,0) " + (20 + p * 80) + "%)";
    bloom.style.opacity = sm(0.35, 0.75, p) * (1 - sm(0.85, 1, p));
  }

  var q = false;
  addEventListener("scroll", function () {
    if (q) return;
    q = true;
    requestAnimationFrame(function () { q = false; update(); });
  }, { passive: true });
  addEventListener("resize", measure);
  addEventListener("load", function () { measure(); setTimeout(measure, 1200); });
  measure();
})();
