(function () {
  var hero = document.getElementById("home");
  if (!hero) return;

  // Layout and readability fixes
  var css = document.createElement("style");
  css.textContent =
    ".hero::before,.hero::after{display:none}" +
    ".hero .hero-foot{grid-template-columns:1fr;gap:1.6rem}" +
    ".hero .hero-foot p{max-width:38rem;font-size:1.2rem}" +
    ".hero h1{font-size:clamp(3rem,10vw,7.2rem)}" +
    ".hero .tag{color:#F28C00}" +
    "header nav a{font-size:1rem}" +
    "@media(min-width:60rem){header nav a:not(.cta){color:#d5d8de}}" +
    "#orb{position:absolute;top:4%;right:-12%;width:70vw;height:70vw;opacity:.35;pointer-events:none}" +
    "@media(min-width:60rem){#orb{top:50%;right:2%;width:38vw;height:38vw;max-width:640px;max-height:640px;transform:translateY(-50%);opacity:.9}}" +
    ".proj,.three div{transition:transform .2s ease-out;will-change:transform}" +
    "#opportunity{overflow:clip}" +
    "#opportunity .w{display:inline-block;transform-origin:50% 100%}" +
    "#opportunity .three div{position:relative;transform-origin:50% 0}" +
    "#opportunity .three div::after{content:'';position:absolute;left:0;right:0;top:-2px;height:3px;background:#F28C00;transform-origin:0 50%;transform:scaleX(var(--line,0))}";
  document.head.appendChild(css);

  var lead = document.querySelector("#investigations .lead");
  if (lead) lead.textContent = lead.textContent.replace("tools to solve.", "tools to solve them.");

  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Screen 2: entrance that follows the scroll
  var items = [];
  function add(el, delay, apply) { if (el) items.push({ el: el, delay: delay, apply: apply }); }

  var h2 = document.querySelector("#opportunity h2");
  if (h2) {
    var words = h2.textContent.trim().split(/\s+/);
    h2.setAttribute("aria-label", words.join(" "));
    h2.textContent = "";
    words.forEach(function (word, i) {
      var s = document.createElement("span");
      s.className = "w";
      s.setAttribute("aria-hidden", "true");
      s.textContent = word;
      h2.appendChild(s);
      h2.appendChild(document.createTextNode(" "));
      var d = (i / words.length) * 0.5;
      items.push({ el: s, anchor: h2, delay: d, apply: function (el, p) {
        el.style.opacity = p;
        if (!still) {
          el.style.translate = "0 " + (1 - p) * 40 + "px";
          el.style.rotate = "x " + (1 - p) * -90 + "deg";
        }
      } });
    });
  }
  add(document.querySelector("#opportunity .lead"), 0.1, function (el, p) {
    el.style.opacity = p;
    if (!still) el.style.filter = p < 1 ? "blur(" + (1 - p) * 10 + "px)" : "";
  });
  document.querySelectorAll("#opportunity .three div").forEach(function (el, i) {
    add(el, i * 0.15, function (el, p) {
      el.style.opacity = p;
      el.style.setProperty("--line", p);
      if (!still) {
        el.style.translate = (1 - p) * 90 + "px 0";
        el.style.rotate = "x " + (1 - p) * -55 + "deg";
        el.style.scale = 0.9 + p * 0.1;
      }
    });
  });

  function reveal() {
    var vh = window.innerHeight;
    items.forEach(function (it) {
      var top = (it.anchor || it.el).getBoundingClientRect().top;
      var p = ((vh - top) / (vh * 0.4) - it.delay) / (1 - it.delay);
      p = Math.max(0, Math.min(1, p));
      it.apply(it.el, 1 - Math.pow(1 - p, 3));
    });
  }
  var queued = false;
  window.addEventListener("scroll", function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; reveal(); });
  }, { passive: true });
  window.addEventListener("resize", reveal);
  reveal();

  // 3D sphere of light points spinning on a tilted axis
  var cv = document.createElement("canvas");
  cv.id = "orb";
  cv.setAttribute("aria-hidden", "true");
  hero.insertBefore(cv, hero.querySelector(".wrap"));
  var g = cv.getContext("2d");

  var pts = [], N = 420;
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  // Meridian lines make the rotation easy to see
  var lines = [];
  for (var m = 0; m < 6; m++) {
    for (var j = 0; j < 60; j++) {
      var u = (j / 60) * 6.2832, v = (m / 6) * 3.1416;
      lines.push([Math.sin(u) * Math.cos(v), Math.cos(u), Math.sin(u) * Math.sin(v)]);
    }
  }

  var size = 0;
  function resize() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    size = cv.clientWidth;
    cv.width = cv.height = size * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }

  var tx = 0, ty = 0, px = 0, py = 0, spin = 0, visible = true, running = false;

  function project(p, ay, ax) {
    var x = p[0] * Math.cos(ay) + p[2] * Math.sin(ay);
    var z = -p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
    var y = p[1] * Math.cos(ax) - z * Math.sin(ax);
    z = p[1] * Math.sin(ax) + z * Math.cos(ax);
    // lean the axis sideways, like a globe
    var lx = x * 0.92 - y * 0.39, ly = x * 0.39 + y * 0.92;
    var s = 3 / (3 - z), R = size * 0.32;
    return [size / 2 + lx * R * s, size / 2 + ly * R * s, z, s];
  }

  function dot(q, rad, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(q[0], q[1], rad, 0, 6.2832);
    g.fill();
  }

  function draw() {
    px += (tx - px) * 0.05;
    py += (ty - py) * 0.05;
    var ay = spin + px, ax = 0.35 + py;
    g.clearRect(0, 0, size, size);
    for (var i = 0; i < lines.length; i++) {
      var l = project(lines[i], ay, ax);
      dot(l, 0.9, "rgba(242,140,0," + (0.08 + (l[2] + 1) * 0.22) + ")");
    }
    for (var n = 0; n < N; n++) {
      var q = project(pts[n], ay, ax), depth = (q[2] + 1) / 2;
      var color = n % 9 === 0
        ? "rgba(242,140,0," + (0.25 + depth * 0.75) + ")"
        : "rgba(255,255,255," + (0.07 + depth * 0.45) + ")";
      dot(q, (0.6 + depth * 1.5) * q[3], color);
    }
  }

  function loop() {
    if (!visible) { running = false; return; }
    spin += still ? 0.003 : 0.007;
    draw();
    requestAnimationFrame(loop);
  }
  function start() {
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  resize();
  draw();
  window.addEventListener("resize", function () { resize(); draw(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible) start();
    }).observe(hero);
  }
  start();

  if (still) return;

  hero.addEventListener("pointermove", function (e) {
    var b = hero.getBoundingClientRect();
    tx = ((e.clientX - b.left) / b.width - 0.5) * 1.2;
    ty = ((e.clientY - b.top) / b.height - 0.5) * 0.7;
  });

  // Cards tilt towards the mouse
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".proj,.three div").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var b = el.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5;
        var y = (e.clientY - b.top) / b.height - 0.5;
        el.style.transform = "perspective(900px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 6) + "deg)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }
})();
