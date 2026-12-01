/* For Nazu — convocation keepsake
   Small, dependency-free interactions:
   1. open the envelope   2. scroll reveals   3. word-by-word note
   4. falling lily petals + gold dust   5. cap-toss confetti
   (the lily illustrations themselves live in lilies.js)             */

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
      burst(window.innerWidth / 2, window.innerHeight * 0.38, 80);
    }, reduceMotion ? 0 : 900);

    setTimeout(() => {
      document.getElementById("envelope").setAttribute("hidden", "");
    }, reduceMotion ? 0 : 2000);
  }

  seal.addEventListener("click", openCard);

  // The envelope's lilies open shortly after the page loads
  setTimeout(() => {
    document.querySelectorAll(".envelope .lilies").forEach((el) => el.classList.add("is-blooming"));
  }, reduceMotion ? 0 : 700);

  /* ---------- 2 · Scroll reveals ---------- */

  function startReveals() {
    const items = document.querySelectorAll(".reveal");
    const lilies = document.querySelectorAll(".card .lilies");

    // Stagger the hero items so the first screen plays as one sequence
    document.querySelectorAll(".hero .reveal").forEach((el, i) => {
      el.style.setProperty("--d", `${0.15 + i * 0.22}s`);
    });

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      lilies.forEach((el) => el.classList.add("is-blooming"));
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

    // Lilies bloom as they scroll into view
    const bloomIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-blooming");
          bloomIO.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );
    lilies.forEach((el) => bloomIO.observe(el));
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

  /* ---------- 4 · Falling lily petals + gold dust (ambient) ---------- */

  // One soft lily petal, drawn around (0,0). `flip` (-1..1) fakes a 3D turn.
  function drawPetal(ctx, len, wid, flip, alpha) {
    ctx.save();
    ctx.scale(flip, 1);
    ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(0, len, 0, -len);
    g.addColorStop(0, "#dde4c2");
    g.addColorStop(0.35, "#faf7ee");
    g.addColorStop(1, "#ffffff");
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(176, 160, 120, .55)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, len);
    ctx.bezierCurveTo(-wid, len * 0.4, -wid * 0.9, -len * 0.55, 0, -len);
    ctx.bezierCurveTo(wid * 0.9, -len * 0.55, wid, len * 0.4, 0, len);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.strokeStyle = "rgba(200, 188, 155, .5)";
    ctx.moveTo(0, len * 0.85);
    ctx.quadraticCurveTo(wid * 0.12, 0, 0, -len * 0.8);
    ctx.stroke();
    ctx.restore();
  }

  const dust = document.getElementById("dust");
  let dctx = fitCanvas(dust);
  const small = window.innerWidth < 600;
  const motes = [];
  const petals = [];

  for (let i = 0; i < (small ? 16 : 28); i++) {
    motes.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.5 + 0.4,
      vy: -(Math.random() * 0.18 + 0.05),
      vx: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.45 + 0.15,
      t: Math.random() * Math.PI * 2,
    });
  }

  function newPetal(top) {
    return {
      x: Math.random() * window.innerWidth,
      y: top ? -30 - Math.random() * window.innerHeight * 0.6 : Math.random() * window.innerHeight,
      len: Math.random() * 6 + 9,
      wid: Math.random() * 3 + 5,
      vy: Math.random() * 0.35 + 0.35,
      sway: Math.random() * 0.9 + 0.4,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.012,
      t: Math.random() * Math.PI * 2,
      a: Math.random() * 0.25 + 0.65,
    };
  }
  for (let i = 0; i < (small ? 10 : 16); i++) petals.push(newPetal(false));

  function drawAmbient() {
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

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.t += 0.014;
      p.y += p.vy;
      p.x += Math.sin(p.t) * p.sway;
      p.rot += p.vr + Math.cos(p.t) * 0.004;
      if (p.y > h + 30) petals[i] = newPetal(true);
      dctx.save();
      dctx.translate(p.x, p.y);
      dctx.rotate(p.rot);
      const turn = Math.cos(p.t * 1.3);
      drawPetal(dctx, p.len, p.wid, Math.sign(turn || 1) * Math.max(0.15, Math.abs(turn)), p.a);
      dctx.restore();
    }
    requestAnimationFrame(drawAmbient);
  }
  if (!reduceMotion) requestAnimationFrame(drawAmbient);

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
        kind: Math.random() < 0.38 ? "petal" : Math.random() < 0.1 ? "cap" : "fleck",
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
      const fade = Math.max(0, 1 - p.life / 220);
      if (p.kind === "petal") {
        drawPetal(cctx, p.w + 6, p.w * 0.7 + 2, Math.cos(p.life * 0.09), fade);
      } else {
        cctx.fillStyle = p.kind === "cap" ? "#1b1915" : p.color;
        if (p.kind === "cap") drawCap(cctx, 9);
        else cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life * 0.1)) + 0.5);
      }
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
