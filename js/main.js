/* LA Dentist concept — shared behaviour. Plain JS, no dependencies. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* Header shadow on scroll + mobile booking bar */
  var header = document.querySelector(".site-header");
  var mobileCta = document.querySelector(".mobile-cta");
  var hero = document.querySelector(".hero");
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (mobileCta) {
      var limit = hero ? hero.offsetHeight * 0.7 : 400;
      mobileCta.classList.toggle("is-visible", y > limit);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  if (toggle && mobileNav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      mobileNav.classList.toggle("is-open", open);
      mobileNav.toggleAttribute("inert", !open);
      document.body.classList.toggle("menu-open", open);
      if (header) document.documentElement.style.setProperty("--header-h", header.getBoundingClientRect().bottom + "px");
    };
    mobileNav.setAttribute("inert", "");
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
  }

  /* Scroll reveal */
  var items = document.querySelectorAll("[data-reveal]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Before / after compare slider (range input drives a CSS variable) */
  document.querySelectorAll(".compare").forEach(function (box) {
    var input = box.querySelector("input[type=range]");
    if (!input) return;
    var set = function () { box.style.setProperty("--pos", input.value + "%"); };
    input.addEventListener("input", set);
    input.addEventListener("pointerdown", function () { box.classList.add("is-dragging"); });
    window.addEventListener("pointerup", function () { box.classList.remove("is-dragging"); });
    set();
  });

  /* Hero video: pause control, and no autoplay for reduced motion */
  var video = document.querySelector(".hero-media video");
  var vToggle = document.querySelector(".video-toggle");
  if (video) {
    if (reduce) { video.removeAttribute("autoplay"); video.pause(); }
    if (vToggle) {
      var sync = function () { vToggle.setAttribute("aria-pressed", String(video.paused)); vToggle.setAttribute("aria-label", video.paused ? "Play background video" : "Pause background video"); };
      vToggle.addEventListener("click", function () { if (video.paused) { video.play(); } else { video.pause(); } });
      video.addEventListener("play", sync);
      video.addEventListener("playing", function () { vToggle.hidden = false; });
      video.addEventListener("pause", sync);
      sync();
    }
  }

  /* Highlight today's opening hours */
  var today = new Date().getDay(); // 0 = Sunday
  document.querySelectorAll(".hours [data-day]").forEach(function (row) {
    var days = row.getAttribute("data-day").split(",").map(Number);
    if (days.indexOf(today) !== -1) row.classList.add("is-today");
  });

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
