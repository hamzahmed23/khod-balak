/* خد بالك — motion: Lenis smooth scroll + GSAP ScrollTrigger scenes */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---- Lenis smooth scroll ---- */
  var lenis = null;
  if (!reduced && typeof Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---- nav state (removed in merged page) ---- */

  /* ---- hero scroll-out (scrub) ---- */
  if (!reduced) {
    /* ---- pinned scam scenes: cross-fading chapters ---- */
    var scenes = gsap.utils.toArray(".scene");
    var dots = gsap.utils.toArray(".scenes-progress .dot");
    var current = 0;

    function showScene(i) {
      if (i === current) return;
      var prev = scenes[current], next = scenes[i];
      gsap.to(prev, {
        autoAlpha: 0, y: -34, duration: 0.45, ease: "power2.in",
        onComplete: function () { gsap.set(prev, { y: 34 }); }
      });
      gsap.fromTo(next, { autoAlpha: 0, y: 34 }, {
        autoAlpha: 1, y: 0, duration: 0.65, ease: "power3.out", delay: 0.18
      });
      dots[current].classList.remove("active");
      dots[i].classList.add("active");
      current = i;
    }

    ScrollTrigger.create({
      trigger: "#scenes",
      start: "top top",
      end: "+=260%",
      pin: ".scenes-stage",
      pinSpacing: true,
      onUpdate: function (self) {
        var i = Math.min(scenes.length - 1, Math.floor(self.progress * scenes.length));
        showScene(i);
      }
    });

    /* subtle drift on the visible bubble while pinned */
    gsap.to(".bubble", {
      y: -10, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1
    });

    /* ---- section reveals ---- */
    gsap.utils.toArray(".section-kicker, .section-title").forEach(function (el) {
      gsap.from(el, {
        y: 46, opacity: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%" }
      });
    });

    gsap.from(".feature-card", {
      y: 70, opacity: 0, duration: 1.05, stagger: 0.14, ease: "power3.out",
      scrollTrigger: { trigger: ".feature-grid", start: "top 82%" }
    });

    gsap.from(".honesty-col", {
      y: 60, opacity: 0, duration: 1, stagger: 0.16, ease: "power3.out",
      scrollTrigger: { trigger: ".honesty-grid", start: "top 84%" }
    });
    gsap.from(".honesty-note", {
      y: 50, opacity: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: ".honesty-note", start: "top 88%" }
    });

    /* ---- golden rule: scrubbed emphasis ---- */
    gsap.timeline({
      scrollTrigger: { trigger: "#rule", start: "top 62%", end: "center center", scrub: 0.6 }
    })
    .from(".rule .section-kicker", { opacity: 0, y: 30, ease: "none" }, 0)
    .from(".rule-title", { opacity: 0, scale: 0.88, y: 50, ease: "none" }, 0.08)
    .from(".rule-text", { opacity: 0, y: 36, ease: "none" }, 0.3);

    /* ---- cta ---- */
    gsap.from(".cta-inner > *", {
      y: 56, opacity: 0, duration: 1.1, stagger: 0.12, ease: "power3.out",
      scrollTrigger: { trigger: "#cta", start: "top 70%" }
    });
    gsap.from(".cta-glow", {
      opacity: 0, scale: 0.75, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: "#cta", start: "top 70%" }
    });
  } else {
    /* reduced motion: show everything statically */
    document.querySelectorAll(".scene").forEach(function (s, i) {
      s.style.position = "relative";
      s.style.opacity = 1;
      s.style.visibility = "visible";
    });
    document.querySelector(".scenes-stage").style.height = "auto";
  }
})();

/* ---- curved-text ring (per-char, cross-browser; SVG textPath fails to paint in some Chromium builds) ---- */
(function () {
  var host = document.getElementById("ctaRing");
  if (!host) return;
  var TEXT = "KHOD BALAK \u2022 THINK BEFORE YOU CLICK \u2022 ";
  var R = 205; /* px radius inside the 460px ring box */
  var chars = (TEXT + TEXT).split("");
  var step = 360 / chars.length;
  var frag = document.createDocumentFragment();
  chars.forEach(function (ch, i) {
    var s = document.createElement("span");
    s.textContent = ch;
    s.style.transform = "rotate(" + (i * step) + "deg) translateY(" + (-R) + "px)";
    frag.appendChild(s);
  });
  host.appendChild(frag);
})();
