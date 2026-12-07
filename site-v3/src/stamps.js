// Passport stamps: one SVG per certification. The emblem inside is drawn in
// code (not the issuer's logo) and animated by sections/passport.js via the
// .em-* classes. Final (static) state is the default, so no-JS shows it complete.
// viewBox 0 0 200 200, emblem centred near (100, 104).
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const up = (s) => esc(String(s).toUpperCase());

// ring text is spread evenly round the whole circle, so it never overlaps or leaves a gap
const ringText = (id, r, text) =>
  `<path id="${id}" d="M100,100 m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0" fill="none" stroke="none"/>
   <text class="st-txt st-ring"><textPath href="#${id}" startOffset="0" textLength="${(2 * Math.PI * r * 0.985).toFixed(1)}" lengthAdjust="spacing">${text}</textPath></text>`;

const EMBLEMS = {
  // SPJIMR: a campus portico. Columns rise, the pediment draws, a sun comes up, a cap lands.
  spjimr: (i) => `<g class="em em--spjimr">
      <clipPath id="sky${i}"><rect x="56" y="40" width="88" height="56"/></clipPath>
      <circle class="em-sun" cx="100" cy="80" r="16" clip-path="url(#sky${i})"/>
      <path class="em-ped" d="M58 96 L100 70 L142 96 Z" pathLength="1"/>
      <rect class="em-col" x="66" y="99" width="8" height="32" rx="1"/>
      <rect class="em-col" x="82" y="99" width="8" height="32" rx="1"/>
      <rect class="em-col" x="110" y="99" width="8" height="32" rx="1"/>
      <rect class="em-col" x="126" y="99" width="8" height="32" rx="1"/>
      <rect class="em-base" x="58" y="132" width="84" height="5"/>
      <rect class="em-base" x="52" y="139" width="96" height="5"/>
      <g class="em-cap"><path d="M86 62 L100 55 L114 62 L100 69 Z"/><path d="M92 65 v5 q8 4 16 0 v-5" fill="none"/><path d="M114 62 v8" fill="none"/></g>
    </g>`,
  // Google: four coloured dots that drop in, bounce, then ripple.
  google: () => `<g class="em em--google">
      <circle class="em-dot" cx="64" cy="104" r="10" fill="#4285F4"/>
      <circle class="em-dot" cx="88" cy="104" r="10" fill="#EA4335"/>
      <circle class="em-dot" cx="112" cy="104" r="10" fill="#FBBC05"/>
      <circle class="em-dot" cx="136" cy="104" r="10" fill="#34A853"/>
    </g>`,
  // HubSpot Academy: a sprocket. Hub pops, spokes extend, nodes snap on, the whole thing spins.
  hubspot: () => {
    const spokes = [-90, 30, 150].map((a) => {
      const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
      return `<line class="em-spoke" x1="${(100 + c * 13).toFixed(1)}" y1="${(104 + s * 13).toFixed(1)}" x2="${(100 + c * 30).toFixed(1)}" y2="${(104 + s * 30).toFixed(1)}" pathLength="1"/>
              <circle class="em-node" cx="${(100 + c * 36).toFixed(1)}" cy="${(104 + s * 36).toFixed(1)}" r="6.5"/>`;
    }).join("");
    return `<g class="em em--hubspot"><g class="em-sprocket"><circle class="em-hub" cx="100" cy="104" r="12"/>${spokes}</g></g>`;
  },
  // Coursera: an open book whose page flips, then a ring draws round it.
  coursera: () => `<g class="em em--coursera">
      <path class="em-arc" d="M127 82 A36 36 0 1 0 127 126" pathLength="1"/>
      <path class="em-leaf" d="M100 94 C88 87 74 87 64 91 V124 C74 120 88 120 100 127 Z"/>
      <path class="em-leaf" d="M100 94 C112 87 126 87 136 91 V124 C126 120 112 120 100 127 Z"/>
      <path class="em-page" d="M100 94 C112 87 126 87 136 91 V124 C126 120 112 120 100 127 Z"/>
      <line class="em-spine" x1="100" y1="94" x2="100" y2="127"/>
    </g>`,
  // Forage: a seedling grows out of the soil and sways.
  forage: () => `<g class="em em--forage">
      <path class="em-soil" d="M70 134 Q100 128 130 134" pathLength="1"/>
      <g class="em-plant">
        <path class="em-stem" d="M100 133 C100 120 97 108 100 90" pathLength="1"/>
        <path class="em-lf em-lf--l" d="M99 114 C87 113 79 104 77 95 C89 95 97 103 99 114 Z"/>
        <path class="em-lf em-lf--r" d="M100 103 C112 101 120 92 122 83 C110 83 102 91 100 103 Z"/>
        <circle class="em-bud" cx="100" cy="88" r="4.5"/>
      </g>
    </g>`,
  generic: () => `<g class="em em--generic"><path class="em-star" d="M100 78 L107 97 L127 97 L111 109 L117 129 L100 117 L83 129 L89 109 L73 97 L93 97 Z"/></g>`,
};

// Outer stamp shapes, varied like a real passport page.
function frame(c, i) {
  const year = c.y ? c.y : "";
  switch (c.issuer) {
    case "spjimr":
      return `<circle cx="100" cy="100" r="94" class="st-thick"/><circle cx="100" cy="100" r="86"/><circle cx="100" cy="100" r="62" class="st-dash"/>
        ${ringText(`r${i}`, 73, `${up(c.by)} · ${up(c.where)} ·`)}`;
    case "google":
      return `<rect x="10" y="36" width="180" height="128" rx="20" class="st-thick"/><rect x="18" y="44" width="164" height="112" rx="14"/>
        <text class="st-txt st-mid" x="100" y="66">GOOGLE · CERTIFICATE</text>
        <text class="st-txt st-mid" x="100" y="148">${year ? year + " · " : ""}ONLINE</text>`;
    case "hubspot": {
      const hex = (r) => Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k; return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
      return `<polygon points="${hex(96)}" class="st-thick"/><polygon points="${hex(87)}"/>
        <text class="st-txt st-mid" x="100" y="58">HUBSPOT</text><text class="st-txt st-mid" x="100" y="154">ACADEMY${year ? " · " + year : ""}</text>`;
    }
    case "coursera":
      return `<ellipse cx="100" cy="100" rx="95" ry="72" class="st-thick"/><ellipse cx="100" cy="100" rx="87" ry="64"/>
        <text class="st-txt st-mid" x="100" y="56">COURSERA</text><text class="st-txt st-mid" x="100" y="152">${year ? year + " · " : ""}ONLINE</text>`;
    case "forage":
      return `<circle cx="100" cy="100" r="95" class="st-perf"/><circle cx="100" cy="100" r="88" class="st-thick"/>
        ${ringText(`r${i}`, 74, `FORAGE · JOB SIMULATION${year ? " · " + year : ""} ·`)}`;
    default:
      return `<circle cx="100" cy="100" r="94" class="st-thick"/>${ringText(`r${i}`, 76, `${up(c.by)} ·`)}`;
  }
}

export function stampSVG(c, i) {
  const em = (EMBLEMS[c.issuer] || EMBLEMS.generic)(i);
  // the worn-ink filter goes on the rings only; the lettering stays crisp and readable
  const f = frame(c, i);
  const type = (f.match(/<text[\s\S]*?<\/text>/g) || []).join("");
  const shapes = f.replace(/<text[\s\S]*?<\/text>/g, "");
  return `<svg class="stamp__svg" viewBox="0 0 200 200" aria-hidden="true">
    <g class="stamp__frame" filter="url(#ink)">${shapes}</g>
    <g class="stamp__frame stamp__type">${type}</g>
    ${em}
    <circle class="stamp__burst" cx="100" cy="100" r="96"/>
  </svg>`;
}
