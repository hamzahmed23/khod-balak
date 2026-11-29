/* خد بالك — the video ball (cropped from the reference clip), scroll-driven placement */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var el = document.getElementById("ballvid");
  if (!el) return;
  if (reduced) { el.style.display = "none"; return; }
  var isMobile = window.matchMedia("(max-width: 900px)").matches;

  /* center via GSAP (xPercent/yPercent), then animate y + scale + alpha */
  gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.8, y: 0 });

  function scrub(trigger, start, end, vars) {
    gsap.to(el, Object.assign({
      ease: "none",
      scrollTrigger: { trigger: trigger, start: start, end: end, scrub: 0.6 }
    }, vars));
  }

  /* hero: hidden behind the opaque hero (kept at 0) */
  scrub("#hero", "top top", "bottom top", { autoAlpha: 0 });
  /* scenes: ball emerges behind the scam examples */
  scrub("#scenes", "top bottom", "top top", { autoAlpha: 1, scale: isMobile ? 0.85 : 1, y: 0 });
  /* features: steps aside */
  scrub("#features", "top bottom", "top 35%", { autoAlpha: 0, scale: 0.6, y: -120 });
  /* golden rule: returns below the headline */
  scrub("#rule", "top 85%", "top 35%", { autoAlpha: 0.9, scale: isMobile ? 0.9 : 1.05, y: isMobile ? 90 : 130 });
  /* honesty: steps aside */
  scrub("#honesty", "top 45%", "top 15%", { autoAlpha: 0, scale: 0.6, y: -100 });
  /* CTA: rises big from the bottom edge, like the video hero */
  scrub("#cta", "top 80%", "top 15%", {
    autoAlpha: 1,
    scale: isMobile ? 1.3 : 1.75,
    y: isMobile ? 250 : 330
  });
})();
