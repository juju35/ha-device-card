// ---------------------------------------------------------------------------
// Illustrated header
// ---------------------------------------------------------------------------
import { ICONS } from "./icons.js";
import { KINDS } from "./sensors-companion-app.js";

// The header's picture: a desk at the right of a 230 × 80 scene (x 200 to 430), the card's own devices standing on it
// (laptop, computer, tablet, phone, watch, by their kind) with their battery level and their state on their screen: a
// beating green bolt and a cable while charging, a blinking red battery when low, a dark screen with an amber clock when
// not seen for a while. A window at the left shows the garden, the sun and a cloud by day, the moon and stars by night,
// or the car parked in the street, its state on a tag. The left of the banner is open wall: the card's text sits there,
// and the picture fades in after it. A 10 px floor strip runs under the whole banner, edge to edge.

// The Mobile App integration's logo, embedded by the build from images/mobile_app.png (a badge on the header icon).
export const MOBILE_APP_LOGO = "__MOBILE_APP_LOGO__";

// Width of each device on the desk, in scene units (before the row is scaled to the desk, see deviceSceneSvg).
export const DV_WIDTH = { laptop: 58, desktop: 44, car: 30, tablet: 26, other: 24, phone: 12, watch: 12 };
export const DV_AREA = 146;
export const DV_GAP = 7;

// The devices drawn: the low and charging ones first, then the others, as many as fit on the desk (four at
// most), drawn from the largest at the left to the smallest at the right. The car drawn in the street is not among them.
export const sceneDevices = (items) => {
  const rank = (it) => (it.battery.low ? 0 : it.battery.charging ? 1 : 2);
  const picked = [];
  let used = -DV_GAP;
  for (const it of [...items].sort((a, b) => rank(a) - rank(b))) {
    const w = DV_WIDTH[it.dev.kind] || DV_WIDTH.other;
    if (picked.length >= 4 || used + DV_GAP + w > DV_AREA) continue;
    picked.push(it);
    used += DV_GAP + w;
  }
  return picked.sort((a, b) => (DV_WIDTH[b.dev.kind] || DV_WIDTH.other) - (DV_WIDTH[a.dev.kind] || DV_WIDTH.other));
};

// What a device's screen shows, inside the screen box (x, y, w, h).
export const dvScreen = (it, x, y, w, h, rx = 1) => {
  const b = it.battery;
  const on = !it.stale;
  let inner = "";
  const cx = x + w / 2;
  const small = Math.min(w, h) < 9;
  const level = on && b.v !== null;
  if (on) {
    // The level in figures under the sign (beside the text on a computer); a watch and a car show one or the other.
    const pc = it.dev.kind === "laptop" || it.dev.kind === "desktop";
    const fs = Math.min(w * 0.4, 8.5);
    const sign = b.charging || b.low;
    const alone = !level || (small && sign);
    const cy = alone ? y + h / 2 - 1 : y + h * 0.34;
    if (b.charging) {
      const s = Math.min(w, h) * (pc ? 0.42 : 0.55);
      inner += `<g class="dv-bolt"><path transform="translate(${(cx - s / 2).toFixed(2)} ${(cy - s / 2).toFixed(2)}) scale(${(s / 24).toFixed(3)})" d="${ICONS.bolt}"/></g>`;
    } else if (b.low) {
      const bw = Math.min(w * 0.6, 14);
      const bh = Math.min(h * 0.32, 7);
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      inner += `<g class="dv-low"><rect x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" rx=".8"/><rect class="tip" x="${(bx + bw).toFixed(2)}" y="${(cy - 1).toFixed(2)}" width="1.2" height="2" rx=".3"/><rect class="lvl" x="${(bx + 1).toFixed(2)}" y="${(by + 1).toFixed(2)}" width="${Math.max(1, (bw - 2) * Math.min(1, (b.v ?? 0) / 100) + 1).toFixed(2)}" height="${(bh - 2).toFixed(2)}" rx=".4"/></g>`;
    } else if (pc) {
      // A few lines of text and a blinking caret.
      const lx = x + 3;
      inner += `<g class="dv-text"><rect x="${lx}" y="${y + 3}" width="${(w * 0.5).toFixed(1)}" height="1.4" rx=".7"/><rect x="${lx}" y="${y + 6.5}" width="${(w * 0.7).toFixed(1)}" height="1.4" rx=".7"/><rect x="${lx}" y="${y + 10}" width="${(w * 0.35).toFixed(1)}" height="1.4" rx=".7"/></g><rect class="dv-caret" x="${(lx + w * 0.35 + 1.5).toFixed(1)}" y="${y + 9.4}" width="1" height="2.6"/>`;
    }
    if (level && !(small && sign)) {
      const ty = small || (!sign && !pc) ? y + h / 2 + fs * 0.3 : y + h - 5;
      inner += `<text class="dv-pct" x="${cx.toFixed(2)}" y="${ty.toFixed(2)}" text-anchor="middle" font-size="${fs.toFixed(2)}">${Math.round(b.v)}%</text>`;
    }
    // The battery level, as a thin bar at the bottom of the screen.
    if (level && w >= 8 && h >= 9) {
      const bw = w - 4;
      inner += `<rect class="dv-bar" x="${x + 2}" y="${(y + h - 2.6).toFixed(2)}" width="${bw}" height="1.2" rx=".6"/><rect class="dv-bar-v ${b.cls}" x="${x + 2}" y="${(y + h - 2.6).toFixed(2)}" width="${((bw * Math.max(0, Math.min(100, b.v))) / 100).toFixed(2)}" height="1.2" rx=".6"/>`;
    }
  } else {
    // Not seen for a while: a clock on the dark screen.
    const r = Math.min(Math.min(w, h) * 0.3, 7);
    const cy = y + h / 2;
    inner += `<g class="dv-late"><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}"/><path d="M${cx.toFixed(2)} ${(cy - r * 0.55).toFixed(2)}v${(r * 0.55).toFixed(2)}h${(r * 0.45).toFixed(2)}"/></g>`;
  }
  return `<rect class="dv-scr${on ? " on" : ""}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>${inner}`;
};

// One device at x (its left edge), standing on the desk (y 80).
export const dvDevice = (it, x, end) => {
  const k = KINDS.includes(it.dev.kind) ? it.dev.kind : "other";
  let g;
  if (k === "laptop")
    g = `<rect class="dv-body" x="${x + 6}" y="47" width="46" height="30" rx="2"/>${dvScreen(it, x + 8.5, 49.5, 41, 25)}<rect class="dv-base" x="${x}" y="77" width="58" height="3" rx="1"/>`;
  else if (k === "desktop")
    g = `<rect class="dv-body" x="${x}" y="42" width="44" height="28" rx="2"/>${dvScreen(it, x + 2.5, 44.5, 39, 23)}<rect class="dv-base" x="${x + 19.5}" y="70" width="5" height="7.5"/><rect class="dv-base" x="${x + 12}" y="77" width="20" height="3" rx="1"/>`;
  else if (k === "tablet")
    g = `<g transform="rotate(-7 ${x + 13} 80)"><rect class="dv-body" x="${x + 1}" y="48" width="24" height="32" rx="2.5"/>${dvScreen(it, x + 3, 50, 20, 28)}</g>`;
  else if (k === "phone") g = `<rect class="dv-body" x="${x}" y="57" width="12" height="23" rx="2.5"/>${dvScreen(it, x + 1.5, 59, 9, 18.5)}`;
  else if (k === "watch")
    g = `<rect class="dv-band" x="${x + 3.5}" y="60" width="5" height="17"/><rect class="dv-body" x="${x + 1}" y="63" width="10" height="11" rx="3"/>${dvScreen(it, x + 2.3, 64.3, 7.4, 8.4, 2)}<rect class="dv-base" x="${x}" y="77" width="12" height="3" rx="1.5"/>`;
  else if (k === "car")
    g = `<path class="dv-car" d="M${x + 2} 76V70.5Q${x + 2} 68 ${x + 5} 67.6L${x + 8.5} 62.2Q${x + 9.5} 61 ${x + 11} 61H${x + 20}Q${x + 21.6} 61 ${x + 22.6} 62.4L${x + 25.6} 67.4Q${x + 28} 68 ${x + 28} 70.5V76Z"/>${dvScreen(it, x + 10, 62.6, 11, 5, 0.6)}<circle class="dv-wheel" cx="${x + 8}" cy="76.5" r="3.5"/><circle class="dv-wheel" cx="${x + 22}" cy="76.5" r="3.5"/>`;
  else g = `<rect class="dv-body" x="${x}" y="50" width="24" height="27" rx="2"/>${dvScreen(it, x + 2, 52, 20, 23)}<rect class="dv-base" x="${x + 4}" y="77" width="16" height="3" rx="1"/>`;
  // A charging device: its cable runs along the desk to its right end, `end`.
  const cable = it.battery.charging && !it.stale ? `<path class="dv-cable" d="M${x + (DV_WIDTH[k] || 24) - 3} 79.4H${end.toFixed(1)}"/>` : "";
  return `${cable}<g class="dv-dev ${k}${it.battery.low && !it.stale ? " low" : ""}">${g}</g>`;
};

export const STARS = [
  [240, 15, 0.6],
  [252, 25, 0.5],
  [263, 12, 0.45],
  [272, 27, 0.5],
];

// Height of each device, in the same units as its width.
const DV_HEIGHT = { laptop: 33, desktop: 38, tablet: 34, phone: 23, watch: 20, car: 19, other: 30 };

// The car parked in the street, seen through the window, and its tag: the battery level, on red when low, with a bolt while
// charging, a clock when not seen for a while.
const dvStreet = (it) => {
  const b = it.battery;
  const text = it.stale ? "" : b.v !== null ? `${Math.round(b.v)}%` : "";
  const sign = it.stale
    ? '<g class="dv-late"><circle cx="258" cy="8" r="3.6"/><path d="M258 6v2h1.6"/></g>'
    : b.charging
      ? `<g class="dv-bolt"><path transform="translate(${text ? 246 : 253} 3) scale(.42)" d="${ICONS.bolt}"/></g>`
      : text
        ? `<rect class="dv-tag-b" x="246.5" y="5.2" width="9" height="5.6" rx="1.2"/><rect class="dv-tag-v ${b.cls}" x="247.7" y="6.4" width="${((6.6 * Math.max(4, Math.min(100, b.v))) / 100).toFixed(2)}" height="3.2" rx=".5"/>`
        : "";
  return `<rect class="dv-road" x="229" y="38" width="68" height="7"/><g class="dv-dev car" transform="translate(242 42)"><path class="dv-car" d="M0 -3q0 -6 6 -7l6 -6h13l7 6q6 1 6 6v1Z"/><path class="dv-glass" d="M10 -10.5l4 -4h4v4ZM20 -14.5h4l4.5 4h-8.5Z"/><circle class="dv-wheel" cx="9" cy="-2" r="3.6"/><circle class="dv-wheel" cx="29" cy="-2" r="3.6"/></g>
    ${sign || text ? `<g class="dv-tag${b.low && !it.stale ? " low" : ""}"><rect x="243" y="1.5" width="${text ? 36 : 30}" height="13" rx="4"/>${sign}${text ? `<text class="dv-pct" x="267.5" y="10.6" text-anchor="middle" font-size="7">${text}</text>` : ""}</g>` : ""}`;
};

// The whole picture: the wall's window, the desk, and the devices scaled to fill it.
export const deviceSceneSvg = (items) => {
  const car = items.find((it) => it.dev.kind === "car");
  const list = sceneDevices(items.filter((it) => it !== car));
  const width = (it) => DV_WIDTH[it.dev.kind] || DV_WIDTH.other;
  const total = list.reduce((s, it) => s + width(it), 0) + DV_GAP * Math.max(0, list.length - 1);
  // A tall device keeps clear of the mini card's button, in the top right corner.
  const height = (it) => DV_HEIGHT[it.dev.kind] ?? DV_HEIGHT.other;
  // A short row is drawn larger, up to 46 px high.
  const most = list.length ? Math.min(1.9, 46 / Math.max(...list.map(height))) : 1;
  const tall = list.length > 0 && height(list.at(-1)) * most > 34;
  const right = tall ? 398 : 424;
  const k = total ? Math.min(most, (right - (list.length > 1 ? 280 : 300)) / total) : 1;
  let x = 0;
  const end = (428 - (right - total * k)) / k;
  const devs = list
    .map((it) => {
      const svg = dvDevice(it, x, end);
      x += width(it) + DV_GAP;
      return svg;
    })
    .join("");
  const stars = STARS.map(([sx, sy, r], i) => `<circle class="dv-star${i % 2 ? " tw" : ""}" cx="${sx}" cy="${sy}" r="${r}"/>`).join("");
  return `<svg class="dv-scene" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
    <rect class="dv-frame" x="226" y="6" width="74" height="42" rx="1"/>
    <svg x="229" y="9" width="68" height="36" viewBox="229 9 68 36"><rect class="dv-pane" x="229" y="9" width="68" height="36"/><rect class="dv-haze" x="229" y="27" width="68" height="18"/>
      <g class="dv-day"><circle class="dv-sun" cx="284" cy="18" r="8" opacity=".3"/><circle class="dv-sun" cx="284" cy="18" r="4.5"/></g><g class="dv-night">${stars}<circle class="dv-moon" cx="284" cy="17" r="3.8"/></g>
      <g class="dv-cloud"><circle cx="241" cy="21" r="3.4"/><circle cx="246" cy="18" r="4.4"/><circle cx="252" cy="17" r="5.2"/><circle cx="258" cy="20" r="4"/><rect x="238" y="20" width="24" height="4.4" rx="2.2"/></g>
      <path class="dv-hill" d="M229 38q18 -8 36 -3t32 -3v14H229Z"/></svg>
    ${car ? dvStreet(car) : ""}
    <rect class="dv-desk" x="214" y="64" width="216" height="4" rx="1"/><rect class="dv-drawer" x="222" y="68" width="42" height="12"/><circle cx="243" cy="74" r="1.2" fill="#ffe0b0"/><rect class="dv-leg" x="416" y="68" width="4" height="12"/>
    <path d="M230 57h9v4q0 3 -3 3h-3q-3 0 -3 -3Z" fill="#ef7a5a"/><path d="M239 58.5q3.4 .2 0 3.6" fill="none" stroke="#ef7a5a" stroke-width="1.3"/>
    <g transform="translate(256 64) scale(.55)"><path class="dv-plant" d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10"/><path d="M-7 -11H7L5 0H-5Z" fill="#c96c45"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="#d98058"/></g>
    <g transform="translate(${(right - total * k).toFixed(2)} 64) scale(${k.toFixed(3)}) translate(0 -80)">${devs}</g>
  </svg>`;
};

// The illustration's colours and animations, day and night (all still with reduced motion, see BASE_STYLE).
export const SCENE_STYLE = `
  .banner { position: relative; overflow: hidden; height: 90px; --g: 10px; --sw: min(200px, 62%); color: #0d2a45;
            background: linear-gradient(#fff, #fff) 0 calc(100% - var(--g)) / 100% 6px no-repeat, repeating-linear-gradient(90deg, rgba(255,255,255,.28) 0 8px, transparent 8px 16px), linear-gradient(180deg, #eaf1f8, #cfddec); }
  .banner.night { color: #fff; background: linear-gradient(#3f4656, #3f4656) 0 calc(100% - var(--g)) / 100% 6px no-repeat, repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 8px, transparent 8px 16px), linear-gradient(180deg, #243246, #31435c); }
  .dv-scene { position: absolute; right: 0; bottom: var(--g); width: calc(230px * var(--sk, 1)); height: calc(80px * var(--sk, 1)); overflow: visible;
              -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px)); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px)); }
  .ground { position: absolute; left: 0; right: 0; bottom: 0; height: var(--g); background: repeating-linear-gradient(90deg, #c79a6b 0 40px, #a57a4e 40px 41px); box-shadow: inset 0 1px 0 #a57a4e; }
  .night .ground { background: repeating-linear-gradient(90deg, #5b4130 0 40px, #43301f 40px 41px); box-shadow: inset 0 1px 0 #6b4d3a; }
  .dv-night, .night .dv-day { display: none; }
  .night .dv-night { display: inline; }
  .dv-pane { fill: #94cef4; } .night .dv-pane { fill: #14233f; } .dv-haze { fill: #dff2fd; opacity: .6; } .night .dv-haze { fill: #2f4a75; }
  .dv-frame { fill: #fff; } .night .dv-frame { fill: #8b95a6; }
  .dv-hill { fill: #7fb857; } .night .dv-hill { fill: #23503f; } .dv-road { fill: #8b949e; } .night .dv-road { fill: #3a4049; }
  .dv-desk { fill: #c99a68; } .night .dv-desk { fill: #7a5a40; } .dv-drawer { fill: #ab6f40; } .night .dv-drawer { fill: #5f3f2b; } .dv-leg { fill: #a57a4e; } .night .dv-leg { fill: #5b4130; }
  .dv-plant { fill: #4aa564; } .night .dv-plant { fill: #2f7a4e; }
  .dv-tag > rect:first-child { fill: #24303d; } .dv-tag.low > rect:first-child { fill: #8f1f24; } .dv-tag-b { fill: none; stroke: #c9d3dd; stroke-width: .9; } .dv-tag-v { fill: var(--c); }
  .dv-glass { fill: #d8f0ff; } .night .dv-glass { fill: #ffe9a8; }
  .dv-pct { fill: #fff; font-weight: 700; font-family: Roboto, sans-serif; } .low .dv-pct { fill: #ff8a80; }
  .dv-late { fill: none; stroke: #f0a43a; stroke-width: 1; stroke-linecap: round; }
  .dv-sun { fill: #ffb91f; }
  .dv-cloud { fill: #fff; opacity: .92; animation: dv-drift 7s ease-in-out infinite alternate; } .night .dv-cloud { fill: #566b8e; }
  .dv-moon { fill: #f4f1dc; }
  .dv-star { fill: #fff; } .dv-star.tw { animation: dv-twinkle 2.6s ease-in-out infinite alternate; }
  .dv-body { fill: #2a3038; } .dv-band { fill: #4a5260; }
  .night .dv-body { fill: #13171e; stroke: #5d6878; stroke-width: .6; } .night .dv-band { fill: #5d6878; } .dv-base { fill: #9aa3ae; } .night .dv-base { fill: #6b7482; }
  .dv-car { fill: #5a8fc9; } .night .dv-car { fill: #4a77a8; } .dv-wheel { fill: #2a3038; } .night .dv-wheel { fill: #13171e; stroke: #5d6878; stroke-width: .6; }
  .dv-scr { fill: #1d232c; } .night .dv-scr { fill: #1d222b; }
  .dv-scr.on { fill: #2f6fc4; } .night .dv-scr.on { fill: #2a5c9e; }
  .low .dv-scr.on, .night .low .dv-scr.on { fill: #3b1418; }
  .dv-text rect { fill: #fff; opacity: .7; } .night .dv-text rect { opacity: .45; }
  .dv-caret { fill: #fff; animation: dv-caret 1.1s steps(1) infinite; }
  .dv-bar { fill: rgba(255,255,255,.55); } .night .dv-bar { fill: rgba(255,255,255,.2); }
  .dv-bar-v { fill: var(--c); }
  .dv-bolt path { fill: #6ee7a0; }
  .dv-bolt { transform-box: fill-box; transform-origin: center; animation: dv-beat 1s ease-in-out infinite; }
  .dv-low rect { fill: none; stroke: #ff6b6b; stroke-width: .8; } .dv-low .tip, .dv-low .lvl { fill: #ff6b6b; stroke: none; }
  .dv-low { animation: dv-blink 1.5s ease-in-out infinite; }
  .dv-cable { fill: none; stroke: #5f6b7a; stroke-width: .8; } .night .dv-cable { stroke: #8a95a5; }
  @keyframes dv-drift { from { transform: translateX(0); } to { transform: translateX(7px); } }
  @keyframes dv-twinkle { from { opacity: .3; } to { opacity: 1; } }
  @keyframes dv-caret { 0% { opacity: 1; } 50% { opacity: 0; } }
  @keyframes dv-beat { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }
  @keyframes dv-blink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
  /* The round icon (40 px, in the color of the devices' state, the Mobile App badge at its bottom right), then the
     title and the subtitle, on the wall at the left. */
  .htext { position: absolute; z-index: 1; left: 0; top: 0; bottom: var(--g); right: var(--sw); display: flex; align-items: center; gap: 10px;
           padding: 8px 8px 8px 12px; min-width: 0; }
  .htext .titles { flex: 1 1 auto; min-width: 0; container: dc-titles / inline-size; display: flex; flex-direction: column; align-items: flex-start; }
  .htext .titles > * { max-width: 100%; }
  .banner .chip { background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .banner.night .chip { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
  .banner .name { font-size: 16px; font-weight: 500; }
  .banner .sub { font-size: 13px; color: #3b5b78; }
  .banner.night .sub { color: rgba(255,255,255,.78); }
  .banner .badge { background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 22%, transparent); }
  .banner .badge .icon { fill: color-mix(in srgb, var(--c) 82%, #0d2a45); }
  .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .banner.night .badge .icon { fill: color-mix(in srgb, var(--c) 72%, #fff); }
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; width: 24px; height: 24px; box-sizing: border-box; border: none; color: #33506b;
                  background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
  .banner .zoom .icon { width: 16px; height: 16px; }
  .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
  .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
  /* Mid-width card: the text goes on over the window, which fades out behind a long one; up to 360 px the picture is
     drawn at 75 %, up to 300 px at 60 %, and at 280 px or less only the floor strip stays, so that the title block keeps
     room for a whole status pill in every language. */
  @container dc-card (max-width: 420px) { .htext { right: calc(var(--sw) - 46px); } }
  @container dc-card (max-width: 360px) { .banner { --sw: 140px; --sk: .75; } .htext { right: 108px; } }
  @container dc-card (max-width: 300px) { .banner { --sw: 120px; --sk: .6; } .htext { right: 92px; } }
  @container dc-card (max-width: 280px) { .dv-scene { display: none; } .htext { right: 0; padding-right: 34px; } }
`;

// Night picture: forced by illustration_theme, else Home Assistant's dark theme alone (a light theme keeps the day
// picture after sunset).
export const isNight = (hass, config) => {
  if (config.illustration_theme === "night") return true;
  if (config.illustration_theme === "day") return false;
  return !!hass?.themes?.darkMode;
};

// The state of the devices together, the color of the header icon: a low battery (red), a device not seen for a
// while (amber), one charging (blue), else all good (green), grey when no device reports a battery.
export const headerState = (items) => {
  if (items.some((i) => i.battery.low)) return "crit";
  if (items.some((i) => i.stale)) return "warn";
  if (items.some((i) => i.battery.charging)) return "active";
  return items.some((i) => i.battery.v !== null) ? "ok" : "idle";
};

// The width of an element's whole text in fractional pixels, even while it is cut with an ellipsis (0 when hidden).
export const textWidth = (el) => {
  if (!el?.getClientRects?.().length || typeof document.createRange !== "function") return 0;
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".dv-scene")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};
