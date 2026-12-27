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

// The city car, seen from the side, its nose to the right: a paint and a path each, from back to front, in a frame of its
// own (x 53 to 490, wheels on y = 288). No gradient, no clip and no id: several pictures share a page safely.
const DV_CITY_CAR = [
  ["#0c1726", "M138 84L139 84 156 114Q217 111 269 113C304 114 313 126 369 158L374 159 376 161Q413 165 447 173Q468 177 476 190L485 202 488 213 487 218Q491 228 485 244L487 251 490 256 490 258 467 263 454 261C449 277 434 288 415 288Q392 288 382 273L369 269 366 265 338 265 333 266 185 265 162 265 159 270 146 274Q134 288 115 288C95 288 81 276 76 255L69 254Q56 246 54 239L52.5 213 62 206 63 187 61 186 63 181 72 170 82 156 94 147 99 147 114 132 127 123 108 125Q102 121 132 117L154 114Z"],
  ["#34ab4b", "M295 117 288.6 115.2 282.6 114.1 276.1 113.4 261.5 112.7 246.3 112.4 222.8 112.2 198.4 112.5 181.7 112.9 156 114 153.7 110 151.9 110 154 114 132 117Z"],
  ["#2aa349", "M305.4 121.1 299.9 118.7 294.3 116.8 291.5 116 139.3 116 124.2 118.1 115.2 119.9 109.5 121.6 108.3 122.1 107.3 123 309.4 123Z"],
  ["#209a47", "M320.3 129 307.3 122 108.6 122 107.5 122.7 107.1 123.3 107 123.9 107.3 124.4 108 125 127 123 118.3 129Z"],
  ["#169245", "M330.4 135 318.6 128 119.8 128 114 132 111 135Z"],
  ["#159444", "M340.3 141 328.7 134 112 134 105 141Z"],
  ["#199a43", "M350.2 147 338.6 140 106 140 99 147Z"],
  ["#1c9f43", "M360.4 153 348.5 146 100 146 99 147 94 147 86 153Z"],
  ["#1fa542", "M369 158 358.6 152 87.3 152 82 156 79.9 159 374 159Z"],
  ["#2baf45", "M406.1 165 386.5 162.2 376 161 374 159 369 158 80.6 158 75.6 165Z"],
  ["#41be4b", "M438.1 171 417.3 166.9 399.5 164 76.3 164 71.2 171Z"],
  ["#55cd51", "M457.9 176 452.7 174.3 449.9 173.6 433.5 170 72 170 66.3 177 460.3 177Z"],
  ["#3fc24b", "M470 183 466.8 180.5 462.6 178.1 457.9 176 67.1 176 63 181 62.2 183Z"],
  ["#28b745", "M475.3 189 472 184.8 468.8 182 62.6 182 61 186 63 187 62.9 189Z"],
  ["#18ad41", "M479.8 195 474.6 188 62.9 188 62.6 195Z"],
  ["#16a841", "M479 194 62.6 194 62.3 201 484.2 201Z"],
  ["#14a340", "M485 202 483.5 200 62.3 200 62 206 60.6 207 486.4 207Z"],
  ["#139e40", "M486.1 206 62 206 52.9 212.7 52.9 213 488 213Z"],
  ["#119940", "M487 218 488 213 487.7 212 53.9 212 52.9 212.7 53.1 219 487.4 219Z"],
  ["#0f9440", "M53.2 225 488.5 225 487.9 221 487 218 53 218Z"],
  ["#0e8f3f", "M53.5 231 488.3 231 488.6 225.9 488.4 224 53.2 224Z"],
  ["#0c8a3f", "M53.9 237 487.2 237 488 233.3 488.4 230 53.5 230Z"],
  ["#0a853f", "M54 239 54.8 241 56 243 485.4 243 487.5 236 53.8 236Z"],
  ["#09803f", "M55.4 242 57.7 245.2 61.8 249 486.4 249 485 244 485.7 242Z"],
  ["#077b3e", "M60.6 248 65.5 251.7 69 254 76 255 162.1 255 193 253 304.3 255 489.4 255 487 251 486.1 248Z"],
  ["#05763e", "M76 255 77.6 260.5 177.6 254 69 254ZM360 256 485.9 258.9 490 258 490 256 488.8 254 248.7 254Z"],
  ["None", "M77.6 260.5 84.9 260 77.4 260Z"],
  ["#112334", "M155 117 159 117 157.2 113.9 156 114 139 84 138 84 154 114 153.4 114.1Z"],
  ["#112134", "M117.5 124 127 123 125.6 124 126 124 102 144 99 147 98.4 147 90 154 116 156 151 126 292 130 297 131.2 303.3 133.5 315.5 139.2 330.8 147.7 342.7 154.7 356 163 369 162 318 130 314.9 128.2 308.5 125 302.2 122.4 299 121.2 292.5 119.4 286.1 118.1 282.8 117.6 276.3 117.1 241.6 116.2 212.6 115.9 185.9 116.3 161.7 117.3 139.7 118.9 120.2 121.2 107.1 123.3 107 123.9 107.1 124Z"],
  ["#a2e779", "M124.7 119.4 135 118.3 145.7 117.3 168.1 115.8 191.9 114.8 204.3 114.5 230.3 114.3 257.7 114.6 275.9 115.1 279.7 115.3 287.1 116.1 290.7 116.8 297.5 118.5 300.7 119.5 303.9 120.7 307 122.1 310 123.5 312.9 125.1 315.7 126.9 318.5 128.9 370.5 160.9 371.5 159.1 370 158.2 369 158 357.7 151.4 323.7 131 317.2 127.2 311.1 123.9 305.4 121.1 299.9 118.7 294.3 116.8 288.6 115.2 282.6 114.1 276.1 113.4 269 113 257.8 112.6 243.9 112.4 217.1 112.3 204.3 112.5 179.7 113.3 156.5 114.5 141.4 115.7 127.9 117.6 120.8 118.7 115.2 119.9 110.3 121.3Z"],
  ["#24434c", "M98 148L124 126 146 124 117 149Z"],
  ["#1c3149", "M124 159L126 153 148 128Q152 123 161 123L266 122Q289 122 306 132L355 164 331 166Z"],
  ["#0c1828", "M331 167 355.1 165 355.5 164.8 355.9 164.5 356 164 355.9 163.5 355.5 163.2 306.5 131.2 301.5 128.5 296.1 126.2 290.6 124.3 287.7 123.5 281.9 122.3 278.8 121.8 275.7 121.5 269.3 121.1 266 121 161 122 157.3 122.2 154.9 122.7 152.9 123.3 151 124.2 149.4 125.3 147.9 126.6 125.2 152.3 123.1 158.7 123 159.1 123.2 159.6 123.5 159.9 124 160ZM126.9 153.5 149.3 128 151.2 126.4 152.8 125.5 154.5 124.9 156.5 124.4 158.6 124.1 161 124 269.2 123.1 275.5 123.5 278.5 123.8 284.4 124.8 287.3 125.5 292.8 127.1 295.4 128 300.6 130.2 305.5 132.9 352 163.2 331 165 125.4 158Z"],
  ["#172238", "M126 157L148 130 150 158ZM212 123H240L247 162H218Z"],
  ["#668291", "M159 157L178 134H193L177 158ZM264 160L284 132 296 135 276 161Z", 0.43],
  ["#91d587", "M333 165.5 120 158.5 120 159.5 333 166.5Z"],
  ["#a3e672", "M79 171Q147 168 160 178L182 194Q186 186 203 188L365 195Q421 174 468 203Q452 183 422 181L327 176 115 170Z", 0.5],
  ["#cdf5ac", "M93.9 171.8 105.1 172.1 119.8 172.8 124.2 173.2 132 174.1 138.8 175.3 141.8 176 142.2 174 135.9 172.7 132.3 172.1 124.4 171.2 115.3 170.5 99.7 169.9 87.9 169.8 75 170 75 172ZM397.3 180.3 414.1 181.7 421.4 182.5 428.1 183.5 434.1 184.5 439.4 185.7 444 186.9 447.8 188.2 451 189.7 453.5 191.1 455.3 192.8 456.7 191.2 454.6 189.5 452 187.9 448.5 186.4 444.5 185 439.8 183.7 434.4 182.6 428.4 181.5 421.7 180.6 414.3 179.7 406.2 179 388 177.8 367 177 367 179 377.8 179.3Z"],
  ["#108643", "M160 253 161 221 148 202 140.8 198.5 133.8 195.7 127 193.6 120.3 192.2 113.9 191.5 107.6 191.5 101.5 192.2 95.6 193.7 89.9 195.8 84.3 198.6 79 202.2 73.8 206.4 68.8 211.4 64 217 64 250.7 67.4 253ZM468 255 468 226 450 203 442.9 199.2 436 196.2 429.2 194 422.6 192.5 416.1 191.7 409.7 191.7 403.5 192.5 397.4 194 391.5 196.3 385.7 199.3 380.1 203.1 374.6 207.7 369.2 212.9 364 219 364 255Z"],
  ["#115335", "M120.7 159 119.6 162.2 118.7 165.2 118 168.3 117.4 171.4 117.1 174.4 117 177.5 117.1 180.5 117.4 183.5 117.8 186.4 118.5 189.4 119.4 192.3 120.4 195.2 121.6 194.8 120.5 191.9 119.7 189.1 119.1 186.2 118.6 183.3 118.3 180.4 118.3 177.5 118.4 174.5 118.7 171.6 119.2 168.6 119.9 165.6 120.8 162.5 121.8 159.5 123.1 156.4 124.6 153.3 123.4 152.7 122 155.9ZM235.9 179.7 237.1 190 237.5 195.5 238.1 207.3 238.2 213.6 238.2 227 238 234.1 237.4 249 238.6 249 239.3 234.1 239.5 227 239.5 213.6 239.1 201.2 238.3 189.9 237.8 184.5 236.4 174.7 235.6 170.1 224.6 120.9 223.4 121.1 234.3 170.4ZM362.2 177.4 363.4 182.3 364.2 187.8 364.6 194 364.6 200.9 364.3 208.4 363.5 216.6 362.3 225.4 360.7 234.9 358.8 245.1 356.4 255.9 357.6 256.1 360 245.3 362 235.1 363.5 225.6 364.7 216.7 365.5 208.5 365.9 200.9 365.9 194 365.5 187.7 364.6 182.1 363.4 177.1 361.8 172.7 359.7 168.9 357.3 165.9 354.4 163.5 353.6 164.5 356.4 166.8 358.7 169.7 360.6 173.2Z"],
  ["#1c2a39", "M164 255L197 245 335 248 360 254 367 264H161Z"],
  ["#455166", "M174 255L196 249 336 252 352 256Z"],
  ["#1d2735", "M469 245 467.6 233 463.7 221.6 457.2 211.3 448.7 202.8 438.4 196.3 427 192.4 415 191 403 192.4 391.6 196.3 381.3 202.8 372.8 211.3 366.3 221.6 362.4 233 361 245 361 264 452.9 264 454 261 467 263 469 262.6ZM160.8 267 162 265 169 265 169 245 168.2 232.9 164.7 221.3 158.8 210.8 150.6 201.8 140.7 194.9 129.5 190.4 117.5 188.5 105.4 189.3 93.8 192.8 83.3 198.7 74.3 206.9 67.4 216.8 62.9 228 61 240 61 248.3 63.9 250.6 69 254 76 255 77.2 259.4 78.7 263.4 80.3 267Z"],
  ["#0d1523", "M464 248 462.8 237.1 459.1 226.7 453.3 217.4 445.6 209.7 436.3 203.9 425.9 200.2 415 199 404.1 200.2 393.7 203.9 384.4 209.7 376.7 217.4 370.9 226.7 367.2 237.1 366 248 366 264 452.9 264 454 261 464 262.5ZM159 270 162 265 164 265 164 248 162.8 237.1 159.1 226.7 153.3 217.4 145.6 209.7 136.3 203.9 125.9 200.2 115 199 104.1 200.2 93.7 203.9 84.4 209.7 76.7 217.4 70.9 226.7 67.2 237.1 66 248 66 252.1 69 254 76 255 77.2 259.4 78.7 263.4 80.4 267.2 82 270Z"],
  ["#75ce6d", "M376.5 207.8 381 203.7 385.9 200.2 391.2 197.4 397 195.2 403.2 193.7 409.8 192.9 416.9 192.7 424.5 193.2 432.5 194.4 440.9 196.2 449.8 198.7 450.2 197.3 441.3 194.8 432.8 192.9 424.7 191.7 417 191.2 409.8 191.4 402.9 192.2 396.5 193.8 390.6 196 385.1 198.9 380 202.6 375.4 206.8 371.3 211.8 367.6 217.4 364.3 223.7 365.7 224.3 368.9 218.1 372.5 212.7ZM165.2 224.6 163.4 219.6 161.1 215 158.5 210.8 155.4 207 152 203.7 148.2 200.8 143.9 198.3 139.3 196.2 134.3 194.6 128.9 193.4 123.1 192.6 117 192.3 117 193.7 123 194.1 128.7 194.9 133.9 196 138.8 197.6 143.2 199.6 147.3 202 151 204.8 154.3 208 157.3 211.7 159.8 215.7 162 220.2 163.8 225.1 165.2 230.4 166.3 236.1 167.7 235.9 166.7 230.1Z"],
  ["#151d2b", "M73 187 86 165 104 147 94 147 90 150 77 163 72 170 63 181 61 186 63 187 63 187.8Z"],
  ["#152234", "M458 181Q476 187 482 201L467 198Z"],
  ["#122230", "M475 243 485.2 244.8 485 244 487.1 237.4 488 233.3 488.5 229.5 488.5 224.2 487.9 221 487 218 487.2 217 475 217Z"],
  ["#f3faff", "M483 225 483 233 485 233 485 224 484.9 223.5 484.5 223.1 484 223 478 223 477.5 223.1 477.1 223.5 477 224 477 241 479 241 479 225Z"],
  ["#364451", "M478.3 260.5 490 258 490 256 487 251 472 251 464 260Z"],
  ["#0b6335", "M241 182Q255 175 271 183L267 187H246Z"],
  ["#71cd6e", "M265.8 183.3 266.3 182.8 266.5 182 266.3 181.2 265.8 180.7 265 180.5 247 180.5 246.2 180.7 245.7 181.2 245.5 182 245.7 182.8 246.2 183.3 247 183.5 265 183.5Z"],
  ["#102130", "M316 167L326 158Q317 145 330 147Q344 149 345 160L361 164 359 169 334 166Z"],
  ["#bcc8ce", "M323 154Q326 143 341 155Z"],
  ["#ef3a32", "M63 183L69 175 76 175 71 183ZM75 169L93 150H99L81 169Z"],
  ["#fff5cf", "M462 184L476 191 481 198 470 195Z"],
  ["#121c2c", "M75 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0ZM375 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z"],
  ["#354153", "M84 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0ZM384 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z"],
  ["#bcc8ce", "M85 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0ZM385 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z"],
  ["#101825", "M87 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0ZM387 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z"],
  ["#bcc8ce", "M114 219 116 219 117 230 113 230ZM125.2 220.8 127 221.6 123.7 232.1 120 230.6ZM134.8 226.8 136.2 228.2 129.1 236.7 126.3 233.9ZM141.4 236 142.2 237.8 132.4 243 130.9 239.3ZM144 247 144 249 133 250 133 246ZM142.2 258.2 141.4 260 130.9 256.7 132.4 253ZM136.2 267.8 134.8 269.2 126.3 262.1 129.1 259.3ZM127 274.4 125.2 275.2 120 265.4 123.7 263.9ZM116 277 114 277 113 266 117 266ZM104.8 275.2 103 274.4 106.3 263.9 110 265.4ZM95.2 269.2 93.8 267.8 100.9 259.3 103.7 262.1ZM88.6 260 87.8 258.2 97.6 253 99.1 256.7ZM86 249 86 247 97 246 97 250ZM87.8 237.8 88.6 236 99.1 239.3 97.6 243ZM93.8 228.2 95.2 226.8 103.7 233.9 100.9 236.7ZM103 221.6 104.8 220.8 110 230.6 106.3 232.1ZM414 219 416 219 417 230 413 230ZM425.2 220.8 427 221.6 423.7 232.1 420 230.6ZM434.8 226.8 436.2 228.2 429.1 236.7 426.3 233.9ZM441.4 236 442.2 237.8 432.4 243 430.9 239.3ZM444 247 444 249 433 250 433 246ZM442.2 258.2 441.4 260 430.9 256.7 432.4 253ZM436.2 267.8 434.8 269.2 426.3 262.1 429.1 259.3ZM427 274.4 425.2 275.2 420 265.4 423.7 263.9ZM416 277 414 277 413 266 417 266ZM404.8 275.2 403 274.4 406.3 263.9 410 265.4ZM395.2 269.2 393.8 267.8 400.9 259.3 403.7 262.1ZM388.6 260 387.8 258.2 397.6 253 399.1 256.7ZM386 249 386 247 397 246 397 250ZM387.8 237.8 388.6 236 399.1 239.3 397.6 243ZM393.8 228.2 395.2 226.8 403.7 233.9 400.9 236.7ZM403 221.6 404.8 220.8 410 230.6 406.3 232.1Z"],
  ["#404e5b", "M95.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0ZM395.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0Z"],
  ["#bcc8ce", "M96.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0ZM396.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z"],
  ["#172333", "M104 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM404 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z"],
  ["#a2afb7", "M107 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM407 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z"],
  ["#132030", "M110 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM410 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"],
  ["#ffffff", "M115 244l2 4-2 4-2-4ZM115 245.8l-1.1 2.2 1.1 2.2 1.1-2.2ZM415 244l2 4-2 4-2-4ZM415 245.8l-1.1 2.2 1.1 2.2 1.1-2.2Z"],
];
// The car, its rear bumper at `x`, `w` wide, its wheels on `y`.
const dvCityCar = (x, y, w) => {
  const k = w / 437;
  const parts = DV_CITY_CAR.map(([fill, d, opacity]) => `<path d="${d}" fill="${fill}"${opacity ? ` opacity="${opacity}"` : ""}/>`);
  return `<g transform="translate(${(x - 53 * k).toFixed(2)} ${(y - 288 * k).toFixed(2)}) scale(${k.toFixed(4)} ${k.toFixed(4)})">${parts.join("")}</g>`;
};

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
  return `<rect class="dv-road" x="229" y="38" width="68" height="7"/><g class="dv-dev car">${dvCityCar(240, 44, 46)}</g>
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
