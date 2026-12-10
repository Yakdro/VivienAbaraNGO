// Amb. Vivien E. Abara — Personal Portfolio
// Mobile menu toggle + scroll-based active nav link + gentle scroll-reveal,
// with keyboard support and respect for prefers-reduced-motion.

window.addEventListener("beforeunload", () => {
  sessionStorage.setItem("scrollY", String(window.scrollY));
});
window.addEventListener("load", () => {
  const savedY = sessionStorage.getItem("scrollY");
  if (savedY !== null) {
    window.scrollTo(0, parseInt(savedY, 10));
    sessionStorage.removeItem("scrollY");
  }
  window.setTimeout(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 1800);
});

// Flag that JS is active, so reveal animations (which are opt-in via CSS,
// see html.js-ready .reveal) only apply when they can actually run.
document.documentElement.classList.add("js-ready");

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navLinkItems = navLinks ? navLinks.querySelectorAll("a") : [];
// :not([hidden]) matters here — a hidden section (Publications) has a
// bounding-box top of 0, which always satisfies the "am I current" check
// below and was silently hijacking the active-link state on every scroll.
const sections = document.querySelectorAll("main section[id]:not([hidden])");

function closeMenu() {
  if (!menuToggle || !navLinks) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
  navLinks.classList.remove("is-open");
}

function openMenu() {
  if (!menuToggle || !navLinks) return;
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.setAttribute("aria-label", "Close menu");
  navLinks.classList.add("is-open");
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    isOpen ? closeMenu() : openMenu();
  });

  // Close the menu after choosing a link, mark it active immediately
  // (rather than waiting for the smooth-scroll to finish), and support Escape.
  navLinkItems.forEach((link) => {
    link.addEventListener("click", () => {
      navLinkItems.forEach((l) => l.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "true");
      closeMenu();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
}

// Highlight the current section's nav link while scrolling
if (sections.length && navLinkItems.length) {
  const highlightActiveLink = () => {
    let currentId = "";
    sections.forEach((section) => {
      const top = section.getBoundingClientRect().top;
      if (top - 140 <= 0) currentId = section.id;
    });
    navLinkItems.forEach((link) => {
      const targetId = link.getAttribute("href")?.replace("#", "");
      if (targetId === currentId) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  window.addEventListener("scroll", highlightActiveLink, { passive: true });
  highlightActiveLink();
}

// ---- Gentle scroll-reveal -------------------------------------------------
// Adds "is-visible" to elements marked .reveal as they enter the viewport.
// Skipped entirely for visitors who prefer reduced motion, and for browsers
// without IntersectionObserver — in both cases content is just visible
// already (see the CSS: .reveal only hides content once html.js-ready is
// present, and this block is what adds is-visible back).
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(".reveal");

if (revealTargets.length && !prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  // Reduced motion, or no IntersectionObserver support: show everything now.
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

// ---- Lightbox: click any real photo to see it full-size, uncropped -------
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

if (lightbox && lightboxImg && lightboxClose && lightboxPrev && lightboxNext) {
  let galleryImages = [];
  let galleryIndex = 0;

  function updateLightboxImage() {
    lightboxImg.src = galleryImages[galleryIndex];
    const multiple = galleryImages.length > 1;
    lightboxPrev.hidden = !multiple;
    lightboxNext.hidden = !multiple;
  }

  function openLightbox(images, startIndex) {
    galleryImages = images;
    galleryIndex = startIndex;
    updateLightboxImage();
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(() => { lightbox.hidden = true; }, 250);
  }

  document.querySelectorAll(".lightbox-trigger").forEach((img) => {
    img.addEventListener("click", () => {
      let images;
      try {
        images = JSON.parse(img.dataset.gallery || "[]");
      } catch (e) {
        images = [];
      }
      if (!images.length) images = [img.getAttribute("src")];
      const startIndex = images.indexOf(img.getAttribute("src"));
      openLightbox(images, startIndex >= 0 ? startIndex : 0);
    });
  });

  
  // ---- Work-item slideshows: small auto-crossfading preview; clicking
  // opens the same lightbox, starting at whichever photo is showing.
   document.querySelectorAll(".work-slideshow").forEach((el) => {
    let slideImages;
    try {
      slideImages = JSON.parse(el.dataset.gallery || "[]");
    } catch (e) {
      slideImages = [];
    }
    if (!slideImages.length) return;

        slideImages.forEach((src, i) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = el.getAttribute("aria-label") || "";
      img.loading = "lazy";
      if (i === 0) img.classList.add("is-active");
      el.appendChild(img);
    });

    const slides = el.querySelectorAll("img");
    let active = 0;

    function fitFrameTo(index) {
      const img = slides[index];
      const apply = () => {
        if (img.naturalWidth && img.naturalHeight && el.clientWidth) {
          el.style.height = (el.clientWidth * (img.naturalHeight / img.naturalWidth)) + "px";
        }
      };
      if (img.complete) apply();
      else img.addEventListener("load", apply, { once: true });
    }

    fitFrameTo(0);
    window.addEventListener("resize", () => fitFrameTo(active));

    if (slides.length > 1) {
      window.setInterval(() => {
        slides[active].classList.remove("is-active");
        active = (active + 1) % slides.length;
        slides[active].classList.add("is-active");
        fitFrameTo(active);
      }, 6000);
    }

    el.addEventListener("click", () => openLightbox(slideImages, active));
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxPrev.addEventListener("click", () => {
    galleryIndex = (galleryIndex - 1 + galleryImages.length) % galleryImages.length;
    updateLightboxImage();
  });
  lightboxNext.addEventListener("click", () => {
    galleryIndex = (galleryIndex + 1) % galleryImages.length;
    updateLightboxImage();
  });
    document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") lightboxPrev.click();
    if (e.key === "ArrowRight") lightboxNext.click();
  });

  let touchStartX = null;
  lightbox.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) lightboxNext.click();
      else lightboxPrev.click();
    }
    touchStartX = null;
  }, { passive: true });
}


const backToTop = document.getElementById("backToTop");
if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 500);
  }, { passive: true });
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}


const toast = document.getElementById("toast");
let toastTimer;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}
document.querySelectorAll(".pending-link").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showToast(link.dataset.message || "This is coming soon.");
  });
});