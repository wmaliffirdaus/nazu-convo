/* Lily garden — hand-built SVG lilies.
   Any element with  data-spray="corner|sprig|bouquet|divider"  is filled
   with an illustrated lily arrangement. Adding the class .is-blooming to
   that element plays the bloom (stems draw, leaves unfurl, petals open). */

(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  /* Shared gradients, injected once */
  const defs = `
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <defs>
        <linearGradient id="lilyPetal" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#d6dfb8"/>
          <stop offset=".28" stop-color="#f6f2e6"/>
          <stop offset="1" stop-color="#fffefa"/>
        </linearGradient>
        <linearGradient id="lilyPetalInner" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#cdd8a8"/>
          <stop offset=".3" stop-color="#f1ecdd"/>
          <stop offset="1" stop-color="#fbf8f0"/>
        </linearGradient>
        <linearGradient id="lilyBud" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#aebc8b"/>
          <stop offset=".55" stop-color="#dfe3c9"/>
          <stop offset="1" stop-color="#f7f4ea"/>
        </linearGradient>
        <linearGradient id="lilyLeaf" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#8c9c73"/>
          <stop offset="1" stop-color="#b5c19b"/>
        </linearGradient>
      </defs>
    </svg>`;
  document.body.insertAdjacentHTML("afterbegin", defs);

  /* ---------- Parts ---------- */

  const OUTER = "M0 -3 C -15 -14 -19 -38 -5 -55 Q 0 -60 5 -55 C 19 -38 15 -14 0 -3Z";
  const INNER = "M0 -3 C -11 -14 -13 -36 -3 -50 Q 0 -54 3 -50 C 13 -36 11 -14 0 -3Z";

  // An open, front-facing lily. size ≈ diameter in viewBox units.
  function bloom(x, y, size, rot = 0, delay = 0) {
    const s = size / 112;
    let tepals = "";
    // inner three first (behind), then outer three
    [60, 180, 300].forEach((a, i) => {
      tepals += `<g transform="rotate(${a})"><g class="tepal" style="--td:${0.12 + i * 0.08}s">
        <path d="${INNER}" fill="url(#lilyPetalInner)" stroke="#cbbf9f" stroke-width=".6"/>
        <path d="M0 -6 Q 1.2 -26 0 -44" stroke="#e0d5bb" stroke-width=".7" fill="none"/>
      </g></g>`;
    });
    [0, 120, 240].forEach((a, i) => {
      tepals += `<g transform="rotate(${a})"><g class="tepal" style="--td:${i * 0.08}s">
        <path d="${OUTER}" fill="url(#lilyPetal)" stroke="#c9bd9c" stroke-width=".65"/>
        <path d="M0 -6 Q 1.5 -28 0 -49" stroke="#e3d9c1" stroke-width=".75" fill="none"/>
        <circle cx="-3" cy="-14" r=".9" fill="#c9a96a" opacity=".55"/>
        <circle cx="2.5" cy="-18" r=".8" fill="#c9a96a" opacity=".5"/>
      </g></g>`;
    });

    let stamens = "";
    for (let k = 0; k < 6; k++) {
      const a = 30 + k * 60 + (k % 2 ? 6 : -4);
      stamens += `<g transform="rotate(${a})">
        <path d="M0 0 Q 4 -15 0 -29" stroke="#c2cba2" stroke-width=".9" fill="none"/>
        <ellipse cx="0" cy="-30" rx="4.6" ry="1.7" fill="#a9843f"/>
      </g>`;
    }

    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <g class="bloom" style="--bd:${delay}s">
        ${tepals}
        <circle r="8" fill="#dfe6c3" opacity=".75"/>
        <g class="stamens">${stamens}
          <path d="M0 0 Q -3 -18 2 -35" stroke="#a7b688" stroke-width="1.5" fill="none"/>
          <circle cx="2" cy="-36" r="2.8" fill="#9caf7b"/>
        </g>
      </g>
    </g>`;
  }

  function bud(x, y, size, rot = 0, delay = 0) {
    const s = size / 60;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <g class="bud" style="--bd:${delay}s">
        <path d="M0 0 C -9 -10 -10 -34 0 -60 C 10 -34 9 -10 0 0Z" fill="url(#lilyBud)" stroke="#b3bd95" stroke-width=".7"/>
        <path d="M0 -3 Q 2.4 -30 0 -57" stroke="#c4cca9" stroke-width=".7" fill="none"/>
      </g>
    </g>`;
  }

  function leaf(x, y, size, rot = 0, delay = 0) {
    const s = size / 62;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <g class="leaf" style="--bd:${delay}s">
        <path d="M0 0 C -7 -18 -6 -40 0 -62 C 6 -40 7 -18 0 0Z" fill="url(#lilyLeaf)" opacity=".88"/>
        <path d="M0 -2 Q .8 -30 0 -58" stroke="#7e8e67" stroke-width=".6" fill="none" opacity=".7"/>
      </g>
    </g>`;
  }

  function stem(d, delay = 0, w = 1.6) {
    return `<path class="stem" pathLength="1" d="${d}" style="--bd:${delay}s"
      stroke="#8e9d76" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  }

  /* ---------- Arrangements ---------- */

  const PRESETS = {
    // grows from the bottom-left corner up and to the right
    corner: {
      viewBox: "0 0 200 200",
      draw: () =>
        stem("M0 200 C 40 170 72 130 95 82", 0) +
        stem("M0 200 C 60 186 112 166 150 140", 0.1) +
        stem("M18 192 C 36 152 44 112 50 68", 0.2, 1.3) +
        stem("M70 160 C 96 132 112 112 128 96", 0.3, 1.2) +
        leaf(28, 180, 60, 52, 0.4) +
        leaf(58, 160, 54, 18, 0.5) +
        leaf(34, 160, 48, -22, 0.55) +
        leaf(108, 164, 50, 76, 0.6) +
        leaf(78, 128, 40, 40, 0.7) +
        bud(50, 70, 52, -8, 0.8) +
        bud(128, 98, 42, 48, 0.95) +
        bloom(150, 140, 76, -24, 1.15) +
        bloom(95, 80, 98, 12, 0.95),
    },

    // a single horizontal stem
    sprig: {
      viewBox: "0 0 200 90",
      draw: () =>
        stem("M4 70 C 60 66 110 58 152 44", 0) +
        stem("M84 62 C 98 50 106 38 112 26", 0.2, 1.2) +
        leaf(30, 69, 44, 70, 0.3) +
        leaf(58, 66, 38, 108, 0.4) +
        leaf(124, 54, 36, 62, 0.45) +
        bud(112, 28, 36, 20, 0.6) +
        bloom(160, 42, 68, 8, 0.75),
    },

    // three lilies tied with a gold ribbon
    bouquet: {
      viewBox: "0 0 240 210",
      draw: () =>
        stem("M120 200 C 120 160 120 120 120 76", 0) +
        stem("M120 200 C 110 168 90 130 66 104", 0.05) +
        stem("M120 200 C 130 168 150 130 176 104", 0.05) +
        stem("M120 196 C 112 150 100 90 92 46", 0.15, 1.2) +
        stem("M120 196 C 128 150 140 90 150 42", 0.15, 1.2) +
        leaf(112, 176, 58, -40, 0.3) +
        leaf(128, 176, 58, 40, 0.3) +
        leaf(104, 150, 46, -62, 0.4) +
        leaf(136, 150, 46, 62, 0.4) +
        leaf(120, 160, 40, 0, 0.45) +
        bud(92, 48, 44, -12, 0.6) +
        bud(150, 44, 44, 14, 0.65) +
        bloom(66, 104, 78, -28, 0.8) +
        bloom(176, 104, 78, 26, 0.9) +
        bloom(120, 76, 100, 4, 1.0) +
        // ribbon
        `<g class="ribbon">
          <path d="M120 184 C 104 172 92 178 96 188 C 100 196 112 190 120 184Z" fill="none" stroke="#b08f52" stroke-width="1.1"/>
          <path d="M120 184 C 136 172 148 178 144 188 C 140 196 128 190 120 184Z" fill="none" stroke="#b08f52" stroke-width="1.1"/>
          <path d="M120 184 C 114 194 108 202 102 210 M120 184 C 126 194 132 202 140 209" fill="none" stroke="#b08f52" stroke-width="1"/>
          <circle cx="120" cy="184" r="2.6" fill="#b08f52"/>
        </g>`,
    },

    // thin gold rule with a small lily at its heart
    divider: {
      viewBox: "0 0 240 44",
      draw: () =>
        `<path class="stem" pathLength="1" d="M0 26 H 92" stroke="#b08f52" stroke-width=".8" fill="none" style="--bd:0s"/>
         <path class="stem" pathLength="1" d="M240 26 H 148" stroke="#b08f52" stroke-width=".8" fill="none" style="--bd:0s"/>` +
        leaf(108, 30, 20, -70, 0.3) +
        leaf(132, 30, 20, 70, 0.3) +
        bloom(120, 22, 40, 0, 0.45),
    },
  };

  document.querySelectorAll("[data-spray]").forEach((host) => {
    const preset = PRESETS[host.dataset.spray];
    if (!preset) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", preset.viewBox);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = preset.draw();
    host.appendChild(svg);
  });
})();
