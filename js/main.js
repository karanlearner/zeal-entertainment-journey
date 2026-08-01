/* ============================================================
   Zeal Z Entertainment — The Journey
   GSAP + ScrollTrigger 3D scrollytelling
   ============================================================ */

(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
    console.warn("GSAP failed to load — falling back to static presentation.");
    document.documentElement.classList.add("no-gsap");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

  /* ---------------- progress rail ---------------- */
  gsap.to("#progressFill", {
    width: "100%",
    ease: "none",
    scrollTrigger: {
      trigger: "#storyScroller",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
    },
  });

  /* ---------------- hero entrance + exit ---------------- */
  var heroTl = gsap.timeline({ delay: 0.15 });
  heroTl
    .to(".hero-logo", { opacity: 1, y: 0, duration: 1.1, ease: "power3.out" }, 0)
    .fromTo(".hero-logo", { y: 24 }, { y: 0, duration: 1.1, ease: "power3.out" }, 0)
    .to(".hero-kicker", { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0.35)
    .fromTo(".hero-kicker", { y: 16 }, { y: 0, duration: 0.9, ease: "power3.out" }, 0.35)
    .to(".hero-line", { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0.55)
    .fromTo(".hero-line", { y: 16 }, { y: 0, duration: 0.9, ease: "power3.out" }, 0.55)
    .to(".scroll-cue", { opacity: 1, duration: 1, ease: "power2.out" }, 1.1);

  gsap.to(".hero-content", {
    opacity: 0,
    y: -70,
    scale: 1.05,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero-stage",
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });
  gsap.to(".hero-bg, .hero-vignette", {
    opacity: 0.2,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero-stage",
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });

  document.getElementById("scrollCue").addEventListener("click", function () {
    var next = document.querySelector('[data-stage="01"]');
    if (next) next.scrollIntoView({ behavior: "smooth" });
  });

  /* ---------------- story frames: 3D depth choreography ---------------- */
  var imgStages = gsap.utils.toArray(".img-stage, .cta-stage");

  imgStages.forEach(function (stage) {
    var img = stage.querySelector(".stage-img");
    if (!img) return;

    if (reduceMotion) {
      gsap.set(img, { opacity: 1, scale: 1, rotateX: 0, z: 0 });
      return;
    }

    var enterState = {
      scale: 1.22,
      rotateX: isTouch ? 6 : 12,
      z: -260,
      yPercent: 6,
      opacity: 0.18,
      filter: "blur(6px) brightness(0.7)",
      transformOrigin: "50% 85%",
    };
    var midState = {
      scale: 1,
      rotateX: 0,
      z: 0,
      yPercent: 0,
      opacity: 1,
      filter: "blur(0px) brightness(1)",
      duration: 1,
      ease: "power2.out",
    };
    var exitState = {
      scale: 0.88,
      rotateX: isTouch ? -5 : -10,
      z: -180,
      yPercent: -6,
      opacity: 0.22,
      filter: "blur(5px) brightness(0.65)",
      duration: 1,
      ease: "power2.in",
    };

    gsap.set(img, enterState);

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.7,
      },
    });
    tl.to(img, midState, 0).to(img, exitState, 1);

    /* caption + active-frame toggling */
    ScrollTrigger.create({
      trigger: stage,
      start: "top 65%",
      end: "bottom 35%",
      onToggle: function (self) {
        stage.classList.toggle("is-active", self.isActive);
      },
    });
  });

  /* ---------------- CTA button + footer reveal ---------------- */
  gsap.to(".cta-button", {
    opacity: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".cta-stage",
      start: "top 55%",
      end: "top 20%",
      scrub: true,
    },
  });
  gsap.to(".cta-footer", {
    opacity: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".cta-stage",
      start: "top 40%",
      end: "top 10%",
      scrub: true,
    },
  });

  /* ---------------- refresh after fonts + late image decode ---------------- */
  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ScrollTrigger.refresh();
    });
  }
})();
