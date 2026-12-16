/* Baroque–Rococo Scroll & Cartouche Controller
 * Updates scroll progress custom properties smoothly without blocking paint
 * and respects prefers-reduced-motion.
 */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const root = document.documentElement;
  root.classList.add("br-revamp-active");

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ticking = false;

  function updateScrollVars() {
    ticking = false;
    if (prefersReducedMotion()) {
      root.style.setProperty("--br-scroll-y", "0px");
      root.style.setProperty("--br-scroll-progress", "0");
      return;
    }
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, (document.documentElement.scrollHeight || 0) - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

    root.style.setProperty("--br-scroll-y", `${Math.round(scrollY)}px`);
    root.style.setProperty("--br-scroll-progress", progress.toFixed(4));
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollVars);
      ticking = true;
    }
  }

  function insertCartoucheDividers() {
    const sections = document.querySelectorAll("section.chapter, article.chapter, .treatise-section");
    sections.forEach((sec) => {
      if (sec.querySelector(".br-ornament-rule")) return;
      const divider = document.createElement("div");
      divider.className = "br-ornament-rule";
      divider.setAttribute("aria-hidden", "true");
      divider.innerHTML =
        '<svg width="28" height="14" viewBox="0 0 28 14" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M2 7C6 2 10 2 14 7C18 12 22 12 26 7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>' +
        '<circle cx="14" cy="7" r="1.6" fill="currentColor"/>' +
        "</svg>";
      sec.prepend(divider);
    });
  }

  function init() {
    updateScrollVars();
    insertCartoucheDividers();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
