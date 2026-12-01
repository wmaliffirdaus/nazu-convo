/* For Nazu — convocation keepsake
   Small, dependency-free interactions:
   1. open the envelope   2. scroll reveals   3. word-by-word note
   4. drifting gold dust  5. cap-toss confetti                       */

(() => {
  "use strict";

  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1 · Envelope ---------- */

  const seal = document.getElementById("seal");
  const card = document.getElementById("card");
  let opened = false;

  function openCard() {
    if (opened) return;
    opened = true;

    if (navigator.vibrate) navigator.vibrate(18);
    body.classList.add("is-opening");

    setTimeout(() => {
      body.classList.add("is-open");
      body.classList.remove("is-sealed");
      card.removeAttribute("aria-hidden");
      window.scrollTo(0, 0);
      startReveals();
      burst(window.innerWidth / 2, window.innerHeight * 0.38, 70);
    }, reduceMotion ? 0 : 900);

    setTimeout(() => {
      document.getElementById("envelope").setAttribute("hidden", "");
    }, reduceMotion ? 0 : 2000);
  }

  seal.addEventListener("click", openCard);

  /* ---------- 2 · Scroll reveals ---------- */

  function startReveals() {
    const items = document.querySelectorAll(".reveal");

    // Stagger the hero items so the first screen plays as one sequence
    document.querySelectorAll(".hero .reveal").forEach((el, i) => {
      el.style.setProperty("--d", `${0.15 + i * 0.22}s`);
    });

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      writeMessage();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          if (entry.target.classList.contains("letter__paper")) writeMessage();
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );

    items.forEach((el) => io.observe(el));
  }

  /* ---------- 3 · The note, word by word ----------
     The text in the HTML stays exactly as written; we only wrap words. */

  const message = document.getElementById("message");
  const signature = document.querySelector(".letter__sign");
  let written = false;

  const words = message.textContent.trim().split(/\s+/);
  message.textContent = "";
  words.forEach((word, i) => {
    const span = document.createElement("span");
    span.className = "w";
    span.style.setProperty("--i", i);
    span.textContent = word;
    message.appendChild(span);
    if (i < words.length - 1) message.appendChild(document.createTextNode(" "));
  });

  function writeMessage() {
    if (written) return;
    written = true;
    setTimeout(() => message.classList.add("is-writing"), 350);
    const total = reduceMotion ? 0 : 350 + words.length * 75 + 700;
    setTimeout(() => signature.classList.add("is-in"), total);
  }

  /* ---------- Canvas helper ---------- */

  function fitCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  /* ---------- 4 · Gold dust (ambient) ---------- */

  const dust = document.getElementById("dust");
  let dctx = fitCanvas(dust);
  const motes = [];
  const MOTES = window.innerWidth < 600 ? 26 : 42;

  for (let i = 0; i < MOTES; i++) {
    motes.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.4,
      vy: -(Math.random() * 0.18 + 0.05),
      vx: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.5 + 0.15,
      t: Math.random() * Math.PI * 2,
    });
  }

  function drawDust() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    dctx.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.t += 0.012;
      m.x += m.vx + Math.sin(m.t) * 0.08;
      m.y += m.vy;
      if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
      const alpha = m.a * (0.6 + 0.4 * Math.sin(m.t * 1.7));
      dctx.beginPath();
      dctx.fillStyle = `rgba(176, 143, 82, ${alpha})`;
      dctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      dctx.fill();
    }
    requestAnimationFrame(drawDust);
  }
  if (!reduceMotion) requestAnimationFrame(drawDust);

  /* ---------- 5 · Confetti / cap toss ---------- */

  const confetti = document.getElementById("confetti");
  let cctx = fitCanvas(confetti);
  const pieces = [];
  let running = false;
  const COLORS = ["#b08f52", "#cdb27c", "#e7d6ae", "#1b1915", "#f4ede1"];

  function burst(x, y, count) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
      const speed = Math.random() * 9 + 5;
      pieces.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: Math.random() * 7 + 4,
        h: Math.random() * 4 + 2,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        cap: Math.random() < 0.08, // a few tiny mortarboards
        life: 0,
      });
    }
    if (!running) { running = true; requestAnimationFrame(drawConfetti); }
  }

  function drawCap(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.45);
    ctx.lineTo(size, 0);
    ctx.lineTo(0, size * 0.45);
    ctx.lineTo(-size, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-size * 0.55, size * 0.1, size * 1.1, size * 0.45);
  }

  function drawConfetti() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    cctx.clearRect(0, 0, w, h);

    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.life++;
      p.vy += 0.22;          // gravity
      p.vx *= 0.985;         // air
      p.vy *= 0.985;
      p.x += p.vx + Math.sin(p.life * 0.08) * 0.6;
      p.y += p.vy;
      p.rot += p.vr;

      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.globalAlpha = Math.max(0, 1 - p.life / 220);
      cctx.fillStyle = p.cap ? "#1b1915" : p.color;
      if (p.cap) drawCap(cctx, 9);
      else cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life * 0.1)) + 0.5);
      cctx.restore();

      if (p.y > h + 40 || p.life > 220) pieces.splice(i, 1);
    }

    if (pieces.length) requestAnimationFrame(drawConfetti);
    else { running = false; cctx.clearRect(0, 0, w, h); }
  }

  const capBtn = document.getElementById("capToss");
  capBtn.addEventListener("click", () => {
    const r = capBtn.getBoundingClientRect();
    if (navigator.vibrate) navigator.vibrate([12, 40, 12]);
    burst(r.left + r.width / 2, r.top, 110);
  });

  /* ---------- Resize ---------- */

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      dctx = fitCanvas(dust);
      cctx = fitCanvas(confetti);
    }, 150);
  });
})();
