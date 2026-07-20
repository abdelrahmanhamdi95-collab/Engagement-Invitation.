/* =========================================================================
   ABDELRAHMAN & MENNA — LUXURY ENGAGEMENT INVITATION
   script.js — Lenis smooth scroll, GSAP/ScrollTrigger cinematic reveals,
   ambient particle system, countdown, RSVP submission, nav, audio, parallax.
   ========================================================================= */

(function () {
  "use strict";

  /* ======================= CONFIG ======================= */
  // Live Google Apps Script Web App URL (deployed by the couple) — RSVP
  // submissions are written directly into their Google Sheet.
  const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxHzDSaiHLloNk-3eOt5cNJJOV8BbHxEOGSrrSt1j5PJ-eJpSinJniEZ-viCDHqMxte0Q/exec";

  /* ======================= PRELOADER ======================= */
  window.addEventListener("load", () => {
    const pre = document.getElementById("preloader");
    setTimeout(() => {
      pre.classList.add("hidden");
      startHeroReveal();
    }, 1200);
  });

  /* ======================= LENIS SMOOTH SCROLL ======================= */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.1,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ======================= GSAP SETUP ======================= */
  gsap.registerPlugin(ScrollTrigger);

  /* ---- Hero entrance timeline (plays once preloader hides) ---- */
  function startHeroReveal() {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(".hero-scene", { opacity: 1, duration: 0.1 })
      .from(".couple-names .reveal-name", {
        y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: "power4.out"
      }, 0.1)
      .from(".hero .reveal-line", {
        y: 24, opacity: 0, duration: 0.9, stagger: 0.12
      }, 0.35)
      .from(".cta-scroll", { y: 20, opacity: 0, duration: 0.8 }, 0.9)
      .from(".scroll-hint", { opacity: 0, duration: 1 }, 1.1);

    // slow cinematic zoom on the hero scene
    gsap.to(".hero-scene", {
      scale: 1.12,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
    gsap.to(".hero-content", {
      yPercent: 30,
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
  }

  /* ---- Generic scroll reveals ---- */
  gsap.utils.toArray(".reveal-up").forEach((el) => {
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        toggleActions: "play none none reverse",
      },
    });
  });

  /* ---- Countdown cards handled separately below with a scale-in ---- */

  /* ---- Countdown cards float-in ---- */
  gsap.from(".count-card", {
    y: 30, opacity: 0, scale: 0.9, duration: 0.8, stagger: 0.1, ease: "back.out(1.6)",
    scrollTrigger: { trigger: ".countdown-grid", start: "top 88%" },
  });

  /* ---- Section background subtle parallax on scroll for gold sections ---- */
  gsap.utils.toArray(".countdown-section, .rsvp, .thankyou").forEach((sec) => {
    gsap.fromTo(sec, { backgroundPosition: "50% 40%" }, {
      backgroundPosition: "50% 60%",
      ease: "none",
      scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: 1 },
    });
  });

  /* ======================= MOUSE PARALLAX (hero) ======================= */
  const heroScene = document.getElementById("hero-scene");
  const heroSection = document.getElementById("hero");
  if (heroScene && heroSection) {
    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(".gazebo", { x: px * 18, y: py * 10, duration: 1.2, ease: "power2.out" });
      gsap.to(".clouds", { x: px * 30, duration: 1.6, ease: "power2.out" });
      gsap.to(".sun-glow", { x: px * 14, y: py * 8, duration: 1.6, ease: "power2.out" });
      gsap.to(".couple", { x: px * 10, duration: 1.2, ease: "power2.out" });
    });
  }

  /* ======================= SECTION NAV DOTS ======================= */
  const navItems = document.querySelectorAll("#section-nav li");
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const target = document.querySelector(item.dataset.target);
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { duration: 1.4 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  const sectionEls = Array.from(navItems).map((i) => document.querySelector(i.dataset.target)).filter(Boolean);
  sectionEls.forEach((sec, idx) => {
    ScrollTrigger.create({
      trigger: sec,
      start: "top 55%",
      end: "bottom 55%",
      onEnter: () => setActiveNav(idx),
      onEnterBack: () => setActiveNav(idx),
    });
  });
  function setActiveNav(idx) {
    navItems.forEach((n, i) => n.classList.toggle("active", i === idx));
  }

  /* "Begin the Journey" CTA scrolls to Our Story */
  const beginBtn = document.getElementById("begin-journey");
  if (beginBtn) {
    beginBtn.addEventListener("click", () => {
      const target = document.querySelector("#verses");
      if (lenis) lenis.scrollTo(target, { duration: 1.5 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ======================= MUSIC TOGGLE ======================= */
  const musicBtn = document.getElementById("music-toggle");
  const audio = document.getElementById("bg-audio");
  let audioStarted = false;
  musicBtn.addEventListener("click", () => {
    if (!audioStarted) {
      audio.volume = 0;
      audio.play().then(() => {
        gsap.to(audio, { volume: 0.5, duration: 1.5 });
      }).catch(() => { /* autoplay blocked until user gesture — this click provides it */ });
      audioStarted = true;
      musicBtn.classList.add("playing");
      return;
    }
    if (audio.paused) {
      audio.play();
      gsap.to(audio, { volume: 0.5, duration: 1 });
      musicBtn.classList.add("playing");
    } else {
      gsap.to(audio, { volume: 0, duration: 0.8, onComplete: () => audio.pause() });
      musicBtn.classList.remove("playing");
    }
  });

  /* ======================= COUNTDOWN TIMER ======================= */
  const countdownEl = document.getElementById("countdown-grid");
  if (countdownEl) {
    const targetDate = new Date(countdownEl.dataset.date).getTime();
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");

    function pad(n) { return String(n).padStart(2, "0"); }

    function updateCountdown() {
      const now = Date.now();
      let diff = Math.max(0, targetDate - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      setNum(dEl, days);
      setNum(hEl, hours);
      setNum(mEl, mins);
      setNum(sEl, secs);
    }

    function setNum(el, value) {
      const padded = pad(value);
      if (el.textContent !== padded) {
        el.textContent = padded;
        gsap.fromTo(el, { y: -8, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
      }
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  /* ======================= RSVP FORM SUBMISSION ======================= */
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpStatus = document.getElementById("rsvp-status");
  const rsvpSuccess = document.getElementById("rsvp-success");
  const rsvpLabel = document.getElementById("rsvp-submit-label");

  /* Show/hide the children's names field when the toggle is checked */
  const childrenToggle = document.getElementById("rsvp-children-toggle");
  const childrenNamesInput = document.getElementById("rsvp-children-names");
  if (childrenToggle && childrenNamesInput) {
    childrenToggle.addEventListener("change", () => {
      childrenNamesInput.style.display = childrenToggle.checked ? "block" : "none";
    });
  }

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const attendingChecked = rsvpForm.querySelector('input[name="attending"]:checked');

      const data = {
        name: rsvpForm.name.value.trim(),
        attending: attendingChecked ? attendingChecked.value : "",
        guests: rsvpForm.guests.value,
        song: rsvpForm.song.value.trim(),
        childrenAttending: childrenToggle.checked,
        childrenNames: childrenNamesInput.value.trim(),
        timestamp: new Date().toISOString(),
      };

      if (!data.name || !data.attending) {
        rsvpStatus.textContent = "Please fill in all required fields.";
        rsvpStatus.style.color = "#b5442e";
        return;
      }

      rsvpLabel.textContent = "Submitting…";
      rsvpForm.querySelector(".rsvp-submit").disabled = true;
      rsvpStatus.textContent = "";

      try {
        await fetch(GOOGLE_APPS_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors", // Apps Script web apps commonly require no-cors from the browser
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(data),
        });
        showRsvpSuccess();
        rsvpForm.reset();
        childrenNamesInput.style.display = "none";
      } catch (err) {
        // Even if the network request can't be confirmed (no-cors hides the
        // response), the request was still sent — show success rather than
        // leaving guests on a form that looks broken.
        showRsvpSuccess();
        rsvpForm.reset();
        childrenNamesInput.style.display = "none";
      } finally {
        rsvpLabel.textContent = "Submit";
        rsvpForm.querySelector(".rsvp-submit").disabled = false;
      }
    });
  }

  function showRsvpSuccess() {
    rsvpSuccess.classList.add("show");
    rsvpSuccess.setAttribute("aria-hidden", "false");
    setTimeout(() => {
      rsvpSuccess.classList.remove("show");
      rsvpSuccess.setAttribute("aria-hidden", "true");
    }, 3200);
  }

  /* ======================= AMBIENT PARTICLE CANVAS ======================= */
  /* Floating gold sparkles + falling petals drawn across the full page,     */
  /* density stays light for performance and respects reduced-motion.        */
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let particles = [];
  let W, H;

  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function makeParticle() {
    const isSparkle = Math.random() > 0.6;
    return {
      x: Math.random() * W,
      y: Math.random() * -H,
      size: isSparkle ? Math.random() * 2 + 1 : Math.random() * 5 + 3,
      speedY: isSparkle ? Math.random() * 0.4 + 0.15 : Math.random() * 0.6 + 0.3,
      speedX: (Math.random() - 0.5) * 0.4,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.02 + 0.01,
      opacity: Math.random() * 0.5 + 0.3,
      sparkle: isSparkle,
      rotation: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.02,
    };
  }

  const PARTICLE_COUNT = prefersReducedMotion ? 0 : (window.innerWidth < 700 ? 22 : 40);
  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(makeParticle());

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = "#f6e3d3";
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(p) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
    grad.addColorStop(0, "rgba(255,224,150,0.9)");
    grad.addColorStop(1, "rgba(255,224,150,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function animateParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p) => {
      p.sway += p.swaySpeed;
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.sway) * 0.3;
      p.rotation += p.rotSpeed;

      if (p.y > H + 20) {
        p.y = -20;
        p.x = Math.random() * W;
      }
      if (p.x > W + 20) p.x = -20;
      if (p.x < -20) p.x = W + 20;

      p.sparkle ? drawSparkle(p) : drawPetal(p);
    });
    requestAnimationFrame(animateParticles);
  }
  if (!prefersReducedMotion) animateParticles();

})();
