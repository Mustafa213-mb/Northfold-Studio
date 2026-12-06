(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.getElementById("loader");
  const countEl = document.getElementById("count");
  const heroLines = document.querySelectorAll(".hero h1 .line > span");
  let lenis = null;

  // Loader: count to 100, then lift the curtain and reveal the headline
  function intro() {
    if (reduce || !window.gsap) { loader.remove(); return; }
    gsap.set(heroLines, { yPercent: 110 });
    const n = { v: 0 };
    gsap.timeline()
      .to(n, { v: 100, duration: 2, ease: "power2.inOut", onUpdate: () => countEl.textContent = Math.round(n.v) })
      .to(loader, { yPercent: -100, duration: 1, ease: "power4.inOut" }, "+=.2")
      .to(heroLines, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: .12 }, "-=.45")
      .add(() => loader.remove());
  }

  function initScroll() {
    if (!window.gsap) return null;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (!reduce && window.Lenis) {
      try {
        lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(time => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } catch (error) {
        console.warn("Lenis could not start; using native scrolling instead.", error);
        lenis = null;
      }
    }

    if (!reduce && window.ScrollTrigger) {
      const hero = document.querySelector(".hero-parallax");
      gsap.to(hero, {
        yPercent: 16,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });

      document.querySelectorAll(".gallery-item img").forEach(image => {
        gsap.to(image, {
          yPercent: -10,
          ease: "none",
          scrollTrigger: { trigger: image.closest(".gallery-item"), start: "top bottom", end: "bottom top", scrub: true }
        });
      });
    }
    return lenis;
  }

  function initReveals() {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    document.querySelectorAll(".reveal-mask").forEach(element => {
      gsap.fromTo(element, { clipPath: "inset(0 0 100% 0)" }, {
        clipPath: "inset(0 0 0% 0)",
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true }
      });
    });
  }

  function initNav(scrollEngine) {
    const header = document.querySelector(".nav");
    const toggle = document.querySelector(".menu-toggle");
    const navigation = document.getElementById("primary-navigation");
    const links = Array.from(navigation.querySelectorAll("a"));
    const curtain = document.getElementById("page-curtain");
    const mobileNav = window.matchMedia("(max-width: 767px)");
    let lastY = window.scrollY;

    navigation.inert = mobileNav.matches;

    function closeMenu(restoreFocus) {
      header.classList.remove("menu-open");
      navigation.inert = mobileNav.matches;
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("menu-lock");
      document.body.style.overflow = "";
      if (scrollEngine) scrollEngine.start();
      if (restoreFocus) toggle.focus();
    }

    function openMenu() {
      header.classList.add("menu-open");
      header.classList.remove("is-hidden");
      navigation.inert = false;
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      document.body.classList.add("menu-lock");
      document.body.style.overflow = "hidden";
      if (scrollEngine) scrollEngine.stop();
      links[0].focus();
    }

    toggle.addEventListener("click", () => {
      if (toggle.getAttribute("aria-expanded") === "true") closeMenu(true);
      else openMenu();
    });

    document.addEventListener("keydown", event => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (event.key === "Escape") {
        closeMenu(true);
        return;
      }
      if (event.key === "Tab") {
        const first = links[0];
        const last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    function scrollToTarget(target, done) {
      const top = target.getBoundingClientRect().top + window.scrollY - (target.id === "top" ? 0 : 72);
      if (scrollEngine) {
        scrollEngine.scrollTo(top, { duration: 0.9, onComplete: done });
      } else {
        window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
        if (reduce) done();
        else window.setTimeout(done, 850);
      }
    }

    function transitionTo(target) {
      if (reduce || !window.gsap) {
        scrollToTarget(target, () => {});
        return;
      }
      gsap.to(curtain, {
        yPercent: 0,
        duration: 0.45,
        ease: "power3.inOut",
        onComplete: () => scrollToTarget(target, () => {
          gsap.to(curtain, { yPercent: -101, duration: 0.55, ease: "power3.inOut" });
        })
      });
    }

    header.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));
        if (!target) return;
        event.preventDefault();
        if (toggle.getAttribute("aria-expanded") === "true") closeMenu(false);
        transitionTo(target);
      });
    });

    window.addEventListener("scroll", () => {
      if (header.classList.contains("menu-open")) return;
      const currentY = window.scrollY;
      if (currentY < 80 || currentY < lastY - 5) header.classList.remove("is-hidden");
      else if (currentY > lastY + 5) header.classList.add("is-hidden");
      lastY = currentY;
    }, { passive: true });

    window.addEventListener("resize", () => {
      if (mobileNav.matches) {
        if (toggle.getAttribute("aria-expanded") !== "true") navigation.inert = true;
      } else {
        if (toggle.getAttribute("aria-expanded") === "true") closeMenu(false);
        navigation.inert = false;
      }
    });

    if (!reduce && window.gsap && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      header.querySelectorAll("a").forEach(link => addMagneticHover(link, 0.16));
      addMagneticHover(document.querySelector(".mail"), 0.12);
    }
  }

  function addMagneticHover(element, strength) {
    if (!element || !window.gsap) return;
    element.addEventListener("mousemove", event => {
      const bounds = element.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) * strength;
      const y = (event.clientY - bounds.top - bounds.height / 2) * strength;
      gsap.to(element, { x, y, duration: 0.35, ease: "power2.out" });
    });
    element.addEventListener("mouseleave", () => {
      gsap.to(element, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, .4)" });
    });
  }

  function initCursor() {
    if (reduce || !window.gsap || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return null;
    const cursor = document.getElementById("cursor");
    const label = document.getElementById("cursor-label");
    const cx = gsap.quickTo(cursor, "x", { duration: .25, ease: "power3" });
    const cy = gsap.quickTo(cursor, "y", { duration: .25, ease: "power3" });

    window.addEventListener("mousemove", event => {
      gsap.to(cursor, { opacity: 1, duration: .3 });
      cx(event.clientX); cy(event.clientY);
    });

    return {
      show(text) {
        label.textContent = text;
        cursor.classList.add("is-view");
        gsap.to(cursor, { width: 84, height: 84, margin: "-42px 0 0 -42px", duration: .4, ease: "power3.out" });
        gsap.to(label, { opacity: 1, duration: .2 });
      },
      hide() {
        cursor.classList.remove("is-view");
        gsap.to(cursor, { width: 14, height: 14, margin: "-7px 0 0 -7px", duration: .4, ease: "power3.out" });
        gsap.to(label, { opacity: 0, duration: .15 });
      }
    };
  }

  function initImages(cursorApi) {
    if (reduce || !window.gsap || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const preview = document.getElementById("preview");
    const imageLayers = Array.from(preview.querySelectorAll(".preview-image"));
    const px = gsap.quickTo(preview, "x", { duration: .55, ease: "power3" });
    const py = gsap.quickTo(preview, "y", { duration: .55, ease: "power3" });
    let activeLayer = 0;
    let selectedProject = null;
    let requestId = 0;
    let previousX = 0;
    let previousY = 0;
    let previousTime = 0;

    window.addEventListener("mousemove", event => {
      const now = performance.now();
      const elapsed = Math.max(now - previousTime, 1);
      const speedX = previousTime ? (event.clientX - previousX) / elapsed : 0;
      const speedY = previousTime ? (event.clientY - previousY) / elapsed : 0;
      previousX = event.clientX;
      previousY = event.clientY;
      previousTime = now;
      px(event.clientX + 28);
      py(event.clientY - 120);
      const rotation = Math.max(-7, Math.min(7, speedX * 18));
      const scale = 1.035 + Math.min(Math.hypot(speedX, speedY) * 0.025, 0.05);
      const activeImage = imageLayers[activeLayer];
      gsap.to(activeImage, { rotation, scale, duration: .5, ease: "power3.out" });
    });

    document.querySelectorAll(".project").forEach(project => {
      project.addEventListener("mouseenter", () => {
        selectedProject = project;
        const thisRequest = ++requestId;
        const source = project.dataset.img;
        const preload = new Image();
        preload.onload = () => {
          if (thisRequest !== requestId || selectedProject !== project) return;
          const nextLayer = 1 - activeLayer;
          imageLayers[nextLayer].src = source;
          gsap.set(imageLayers[nextLayer], { rotation: 0, scale: 1.08 });
          gsap.to(imageLayers[nextLayer], { opacity: 1, scale: 1, duration: .65, ease: "power3.out" });
          gsap.to(imageLayers[activeLayer], { opacity: 0, duration: .65, ease: "power3.out" });
          activeLayer = nextLayer;
        };
        preload.onerror = () => console.warn("Project preview image could not be loaded:", source);
        preload.src = source;
        cursorApi.show(project.dataset.label || "View");
        gsap.to(preview, { opacity: 1, scale: 1, duration: .45, ease: "power3.out" });
      });
      project.addEventListener("mouseleave", () => {
        selectedProject = null;
        requestId += 1;
        cursorApi.hide();
        gsap.to(preview, { opacity: 0, scale: .7, duration: .35, ease: "power3.in" });
      });
    });
  }

  const scrollEngine = initScroll();
  intro();
  initReveals();
  initNav(scrollEngine);
  const cursorApi = initCursor();
  if (cursorApi) initImages(cursorApi);
})();
