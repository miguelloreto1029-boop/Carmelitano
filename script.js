(function () {
  "use strict";

  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setNav(open) {
    if (!navToggle || !nav) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.textContent = open ? "Cerrar" : "Menú";
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setNav(false);
    });
  }

  var lightbox = document.getElementById("lightbox");
  var lightboxImage = document.getElementById("lightbox-image");
  var lightboxTitle = document.getElementById("lightbox-title");
  var lightboxDesc = document.getElementById("lightbox-desc");
  var lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;
  var lastFocused = null;

  function openLightbox(button) {
    if (!lightbox || !lightboxImage) return;

    var image = button.querySelector("img");
    lastFocused = button;

    lightboxImage.src = button.getAttribute("data-lightbox") || "";
    lightboxImage.alt =
      (image && image.alt) ||
      button.getAttribute("data-title") ||
      "Imagen institucional ilustrativa";
    lightboxTitle.textContent = button.getAttribute("data-title") || "Galería";
    lightboxDesc.textContent = button.getAttribute("data-desc") || "";

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";

    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImage) lightboxImage.src = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  if (lightbox) {
    document.querySelectorAll("[data-lightbox]").forEach(function (button) {
      button.addEventListener("click", function () {
        openLightbox(button);
      });
    });

    lightbox.querySelectorAll("[data-close-lightbox]").forEach(function (element) {
      element.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }

  var canvas = document.getElementById("snow");
  var snowToggle = document.getElementById("snow-toggle");
  var context = canvas ? canvas.getContext("2d") : null;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var storageKey = "colegio-nieve";
  var flakes = [];
  var running = false;
  var frame = 0;
  var width = 0;
  var height = 0;

  function resizeCanvas() {
    if (!canvas) return;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    if (context) context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function makeFlakes() {
    flakes = [];
    var count = Math.min(44, Math.max(18, Math.floor(width / 28)));
    for (var i = 0; i < count; i += 1) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.8 + 1.2,
        speed: Math.random() * 0.55 + 0.25,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: Math.random() * 0.018 + 0.006,
        opacity: Math.random() * 0.45 + 0.35
      });
    }
  }

  function drawSnow() {
    if (!context) return;

    context.clearRect(0, 0, width, height);

    for (var i = 0; i < flakes.length; i += 1) {
      var flake = flakes[i];
      flake.y += flake.speed;
      flake.drift += flake.driftSpeed;
      flake.x += Math.sin(flake.drift) * 0.25;

      if (flake.y > height + 10) {
        flake.y = -10;
        flake.x = Math.random() * width;
      }

      if (flake.x < -10) flake.x = width + 10;
      if (flake.x > width + 10) flake.x = -10;

      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(255,255,255," + flake.opacity + ")";
      context.fill();
    }

    frame = window.requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (!canvas || !context || reducedMotion.matches || running) return;
    resizeCanvas();
    makeFlakes();
    running = true;
    drawSnow();
  }

  function stopSnow() {
    running = false;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    if (context) context.clearRect(0, 0, width, height);
  }

  function readSnowPref() {
    try {
      return window.localStorage.getItem(storageKey) === "1";
    } catch (error) {
      return false;
    }
  }

  function writeSnowPref(value) {
    try {
      window.localStorage.setItem(storageKey, value ? "1" : "0");
    } catch (error) {
      /* The page still works without storage. */
    }
  }

  function hasSnowPref() {
    try {
      return window.localStorage.getItem(storageKey) !== null;
    } catch (error) {
      return false;
    }
  }

  function setSnow(active) {
    if (!snowToggle) return;
    snowToggle.setAttribute("aria-pressed", active ? "true" : "false");
    snowToggle.textContent = active ? "Nieve: activada" : "Nieve: desactivada";
    if (active) startSnow();
    else stopSnow();
  }

  if (snowToggle && canvas) {
    var initialSnow = hasSnowPref() ? readSnowPref() : !reducedMotion.matches;
    setSnow(initialSnow);

    snowToggle.addEventListener("click", function () {
      var active = snowToggle.getAttribute("aria-pressed") !== "true";
      setSnow(active);
      writeSnowPref(active);
    });

    reducedMotion.addEventListener("change", function () {
      if (reducedMotion.matches) setSnow(false);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopSnow();
      else if (snowToggle.getAttribute("aria-pressed") === "true") startSnow();
    });

    window.addEventListener("resize", function () {
      if (running) resizeCanvas();
    });
  }
})();