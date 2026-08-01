/* ============================================================
   Zeal Z Entertainment — The Journey
   Scroll-scrubbed film: canvas frame sequence synced to
   GSAP ScrollTrigger pin (Apple-product-page style scrubbing)
   ============================================================ */

(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
    console.warn("GSAP failed to load — falling back to static presentation.");
    document.documentElement.classList.add("no-gsap");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- film sequence config ---------------- */
  var FRAME_COUNT = 1620;
  var DURATION_S = 162.000; // source video duration, for caption timing math only
  var FRAME_DIR = "assets/frames/";

  function framePath(i) {
    var n = String(i + 1).padStart(4, "0");
    return FRAME_DIR + "frame_" + n + ".webp";
  }

  // minimal date/context chips — same copy the prior image-based site used,
  // timed to when each source still is the dominant frame in its transition
  // (transitions are 10.125s each; a still "arrives" at the transition boundary).
  var CAPTION_POINTS = [
    { t: 0.000, text: "2008 — Origin" },
    { t: 10.125, text: "2010–2014 — Early Films" },
    { t: 20.250, text: "2015–2018 — Bigger Films" },
    { t: 30.375, text: "2019–2021 — Streaming Era" },
    { t: 40.500, text: "National Reach" },
    { t: 50.625, text: "2022–2024 — International Acclaim" },
    { t: 60.750, text: "Since 2015 — Film School" },
    { t: 70.875, text: "India · UAE · Azerbaijan — Policy Work" },
    { t: 81.000, text: "Since 2021 — 12 Ventures Backed" },
    { t: 91.125, text: "Filmable + Bhopal Script Lab" },
    { t: 101.250, text: "Going Global — New York" },
    { t: 111.375, text: "Going Global — Paris · London" },
    { t: 121.500, text: "Going Global — Dubai" },
    { t: 131.625, text: "Going Global — India Studio" },
    { t: 141.750, text: "The Founder — Syed Zaid Ali" },
    { t: 151.875, text: "400+ Films & Projects" },
    { t: 162.000, text: "" } // CTA still — original site had no chip here either
  ];

  var images = new Array(FRAME_COUNT);
  var canvas = document.getElementById("scrubCanvas");
  var ctx = canvas.getContext("2d");
  var pinEl = document.getElementById("scrubPin");
  var scrubWrap = document.getElementById("scrubWrap");
  var captionEl = document.getElementById("scrubCaption");
  var loaderEl = document.getElementById("loader");
  var loaderBarFill = document.getElementById("loaderBarFill");
  var loaderPct = document.getElementById("loaderPct");
  var soundToggle = document.getElementById("soundToggle");
  var soundToggleLabel = document.getElementById("soundToggleLabel");
  var bgAudio = document.getElementById("bgAudio");
  var scrollHint = document.getElementById("scrollHint");

  var lastFrameIndex = -1;
  var lastCaptionText = null;
  var cssWidth = 0, cssHeight = 0;
  var canvasReady = false; // true only once resizeCanvas() has actually produced real (non-zero) dimensions

  /* ---------------- canvas sizing ---------------- */
  // CSS 100svh can briefly resolve to 0 (dynamic-toolbar viewport not yet
  // established on some browsers/embeds right after load), which would size
  // the canvas 0x0 forever if we only trusted getBoundingClientRect() once.
  // Drive the pin element's height from JS (window.innerHeight, with the
  // visualViewport height on mobile) so it never depends on that resolving.
  function syncPinHeight() {
    var h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    // never lock in a bogus 0 via inline style — that would permanently
    // override the CSS vh/svh fallback with a broken value. Leave the
    // fallback in control until a real, non-zero measurement is available.
    if (h > 0) pinEl.style.height = h + "px";
  }

  function resizeCanvas() {
    syncPinHeight();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = pinEl.getBoundingClientRect();
    cssWidth = rect.width;
    cssHeight = rect.height;
    if (cssWidth === 0 || cssHeight === 0) return; // not laid out yet — a later resize/RAF retry will catch it
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvasReady = true;
    drawFrame(Math.max(lastFrameIndex, 0), true);
  }

  /* ---------------- draw ---------------- */
  function drawFrame(index, force) {
    index = Math.max(0, Math.min(FRAME_COUNT - 1, index));
    if (!force && index === lastFrameIndex) return;
    lastFrameIndex = index;

    var img = images[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    var iw = img.naturalWidth, ih = img.naturalHeight;
    var canvasAspect = cssWidth / cssHeight;
    var imgAspect = iw / ih;
    // narrow/portrait viewports: letterbox (contain) so the burned-in
    // titles in the frame never get cropped off; wide viewports: fill (cover)
    var mode = window.innerWidth <= 760 ? "contain" : "cover";

    var dw, dh;
    if (mode === "cover") {
      if (canvasAspect > imgAspect) { dw = cssWidth; dh = cssWidth / imgAspect; }
      else { dh = cssHeight; dw = cssHeight * imgAspect; }
    } else {
      if (canvasAspect > imgAspect) { dh = cssHeight; dw = cssHeight * imgAspect; }
      else { dw = cssWidth; dh = cssWidth / imgAspect; }
    }
    var dx = (cssWidth - dw) / 2;
    var dy = (cssHeight - dh) / 2;

    ctx.clearRect(0, 0, cssWidth, cssHeight);
    ctx.drawImage(img, dx, dy, dw, dh);

    updateCaption(index);
    maybeDismissScrollHint(index);
  }

  function updateCaption(index) {
    var t = (index / (FRAME_COUNT - 1)) * DURATION_S;
    var nearest = CAPTION_POINTS[0];
    var bestDiff = Infinity;
    for (var i = 0; i < CAPTION_POINTS.length; i++) {
      var diff = Math.abs(CAPTION_POINTS[i].t - t);
      if (diff < bestDiff) { bestDiff = diff; nearest = CAPTION_POINTS[i]; }
    }
    if (nearest.text === lastCaptionText) return;
    lastCaptionText = nearest.text;
    captionEl.textContent = nearest.text;
    if (nearest.text) captionEl.classList.add("is-active");
    else captionEl.classList.remove("is-active");
  }

  /* ---------------- preload ---------------- */
  // Landing IS frame 0 now (no separate hero) — it must never wait on the
  // full 1600+ frame batch. Paint frame 0 the instant it individually
  // finishes loading/decoding, completely independent of the aggregate
  // preload promise (which still gates enabling scroll/pin, since that
  // needs the rest of the sequence available).
  function paintFirstFrameWhenReady() {
    var first = images[0];
    if (!first) return;
    function paint() {
      resizeCanvas();
      drawFrame(0, true);
      if (scrollHint) scrollHint.classList.add("is-visible");
    }
    if (first.complete && first.naturalWidth > 0) {
      paint();
    } else {
      first.addEventListener("load", paint, { once: true });
    }
  }

  function preloadFrames() {
    return new Promise(function (resolve) {
      var loaded = 0;
      function onOne() {
        loaded++;
        var pct = Math.round((loaded / FRAME_COUNT) * 100);
        if (loaderBarFill) loaderBarFill.style.width = pct + "%";
        if (loaderPct) loaderPct.textContent = pct;
        if (loaded >= FRAME_COUNT) resolve();
      }
      for (var i = 0; i < FRAME_COUNT; i++) {
        var img = new Image();
        img.onload = onOne;
        img.onerror = function () {
          console.warn("Frame failed to load:", this.src);
          onOne();
        };
        img.decoding = "async";
        img.src = framePath(i);
        images[i] = img;
      }
      paintFirstFrameWhenReady();
    });
  }

  /* ---------------- scroll-pin scrub ---------------- */
  // Karan, twice, explicitly: the slow deliberate scroll IS the feature of
  // a scrollytelling site, not incidental. Industry-standard approach
  // (Apple-style product pages): don't predict one "human scroll speed" —
  // make the pinned runway generous enough (~15-25px per frame) that it
  // absorbs slow wheel ticks, fast trackpad swipes, and everything between
  // without ever feeling rushed.
  function getScrollDistance() {
    var pxPerFrame = 20;
    return Math.max(FRAME_COUNT * pxPerFrame, window.innerHeight * 8);
  }

  // the scroll-hint (hand icon + "scroll slowly") only makes sense for the
  // first handful of frames — fade it out for good once the visitor has
  // clearly started scrolling, never show it again after that.
  var SCROLL_HINT_FADE_FRAME = 30; // ~2% into the sequence
  var scrollHintDismissed = false;
  function maybeDismissScrollHint(index) {
    if (scrollHintDismissed || !scrollHint) return;
    if (index > SCROLL_HINT_FADE_FRAME) {
      scrollHintDismissed = true;
      scrollHint.classList.add("is-fading");
    }
  }

  function initScrub() {
    syncPinHeight();
    resizeCanvas();
    drawFrame(0, true);
    if (scrollHint) scrollHint.classList.add("is-visible");

    // Belt-and-suspenders: if the very first layout pass still reported a
    // zero-size box, catch up on the next couple of animation frames rather
    // than leaving the canvas permanently blank. NOTE: must check
    // `canvasReady`, not `canvas.width` — a plain <canvas> defaults to
    // width=300 before anything is ever drawn, so checking canvas.width>0
    // was always true and this retry loop never actually retried. That was
    // the real cause of a blank canvas persisting past the loading screen.
    var retries = 0;
    (function retryIfBlank() {
      if (canvasReady || retries >= 20) return;
      retries++;
      requestAnimationFrame(function () {
        resizeCanvas();
        retryIfBlank();
      });
    })();

    ScrollTrigger.create({
      trigger: pinEl,
      start: "top top",
      end: function () { return "+=" + getScrollDistance(); },
      pin: true,
      pinSpacing: true,
      scrub: true,
      onUpdate: function (self) {
        var idx = Math.round(self.progress * (FRAME_COUNT - 1));
        drawFrame(idx);
      },
    });

    var refreshTimer;
    function onViewportChange() {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function () {
        resizeCanvas();
        ScrollTrigger.refresh();
      }, 200);
    }
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("orientationchange", onViewportChange);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", onViewportChange);
    }
  }

  /* ---------------- audio ---------------- */
  // Known real bug from a near-identical prior build (GIFLIF Fest's
  // scroll-journey site): looping bg audio kept playing forever even after
  // the visitor scrolled past the journey section or hid the tab. Fix:
  // audio only plays while the scrub section is actually in view AND the
  // tab is visible; it auto-pauses outside that window and auto-resumes
  // back into it — but never fights an explicit user mute via the toggle.
  var audioStarted = false; // has ever successfully started (autoplay unlocked)
  var userPaused = false;   // explicit pause via the sound toggle — don't auto-resume over this

  function setPlayingUI(isPlaying) {
    soundToggle.classList.toggle("is-playing", isPlaying);
    soundToggle.setAttribute("aria-pressed", isPlaying ? "true" : "false");
    if (soundToggleLabel) soundToggleLabel.textContent = isPlaying ? "Sound on" : "Sound off";
  }

  function playAudio() {
    if (!bgAudio) return;
    var p = bgAudio.play();
    if (p && p.then) {
      p.then(function () {
        audioStarted = true;
        setPlayingUI(true);
      }).catch(function () {
        /* still blocked by autoplay policy — the visible toggle remains the fallback */
      });
    }
  }

  function pauseAudio() {
    if (!bgAudio || bgAudio.paused) return;
    bgAudio.pause();
    setPlayingUI(false);
  }

  function tryStartAudio() {
    if (audioStarted || !bgAudio) return;
    userPaused = false;
    // Karan: the music must play from the beginning of the track — force
    // frame 0 here too in case a blocked earlier attempt left currentTime
    // advanced (some browsers tick currentTime a hair even on a rejected
    // play() call).
    bgAudio.currentTime = 0;
    playAudio();
  }

  function initAudio() {
    if (!bgAudio || !soundToggle) return;
    setPlayingUI(false);

    // Karan: keep the music on by default, don't gate it behind a click,
    // and it must start from the very beginning of the track.
    // Try autoplay-with-sound immediately; browsers that block it (no prior
    // interaction in this session) reject the play() promise silently here,
    // and the first-interaction listeners below catch it the moment they can.
    bgAudio.currentTime = 0;
    playAudio();
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (evt) {
      window.addEventListener(evt, tryStartAudio, { once: true, passive: true });
    });
    soundToggle.addEventListener("click", function () {
      if (bgAudio.paused) {
        userPaused = false;
        playAudio();
      } else {
        userPaused = true;
        pauseAudio();
      }
    });
    soundToggle.classList.add("is-visible");

    // pause the instant the journey section scrolls out of view; resume if
    // it scrolls back in (and the visitor hasn't explicitly muted)
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(
        function (entries) {
          var inView = entries[0] && entries[0].isIntersecting;
          if (!inView) {
            pauseAudio();
          } else if (audioStarted && !userPaused && !document.hidden) {
            playAudio();
          }
        },
        { threshold: 0 }
      );
      io.observe(scrubWrap);
    }

    // pause when the tab is hidden; resume on return if still in view and not muted
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        pauseAudio();
      } else if (audioStarted && !userPaused) {
        var r = scrubWrap.getBoundingClientRect();
        var inView = r.top < window.innerHeight && r.bottom > 0;
        if (inView) playAudio();
      }
    });
  }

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

  /* ---------------- CTA button + footer reveal ---------------- */
  gsap.to(".cta-button", {
    opacity: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".cta-stage",
      start: "top 70%",
      end: "top 30%",
      scrub: true,
    },
  });
  gsap.to(".cta-footer", {
    opacity: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".cta-stage",
      start: "top 55%",
      end: "top 20%",
      scrub: true,
    },
  });

  /* ---------------- boot ---------------- */
  // audio doesn't need to wait on the (1600+-frame) image preload — start
  // trying immediately so music is already playing by the time the film is ready
  initAudio();

  preloadFrames().then(function () {
    initScrub();
    if (loaderEl) loaderEl.classList.add("is-hidden");
    ScrollTrigger.refresh();
  });

  window.addEventListener("load", function () {
    resizeCanvas();
    ScrollTrigger.refresh();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ScrollTrigger.refresh();
    });
  }
})();
