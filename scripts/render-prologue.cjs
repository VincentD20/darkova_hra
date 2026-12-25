// Requires @napi-rs/canvas. Render with:
// node scripts/render-prologue.cjs | ffmpeg -f rawvideo -pix_fmt rgba -s 1280x720 -r 24 -i - -an -vcodec libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -movflags +faststart public/metropolis.mp4
const { createCanvas } = require("@napi-rs/canvas"),
  { once } = require("events");
const w = 1280,
  h = 720,
  c = createCanvas(w, h),
  g = c.getContext("2d"),
  pi = Math.PI;
let seed = 123,
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function rect(col, ...p) {
  g.fillStyle = col;
  g.fillRect(...p);
}
function line(col, s, ...p) {
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.strokeStyle = col;
  g.lineWidth = s;
  g.stroke();
}
function poly(col, ...p) {
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fillStyle = col;
  g.fill();
}
function dot(col, x, y, r) {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * pi);
  g.fill();
}
function ring(col, x, y, r, l = 2) {
  g.strokeStyle = col;
  g.lineWidth = l;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * pi);
  g.stroke();
}
function glow(col, x, y, r) {
  const a = g.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, col);
  a.addColorStop(1, col.slice(0, 7) + "00");
  rect(a, x - r, y - r, r * 2, r * 2);
}
const ink = "#10132b",
  ice = "#89faff",
  gold = "#ffd483";
function sky(a, b, t) {
  const grad = g.createLinearGradient(0, 0, 0, 570);
  grad.addColorStop(0, a);
  grad.addColorStop(1, b);
  rect(grad, -200, -100, 1700, 920);
  for (let i = 0; i < 80; i++) {
    let x = rand() * 1600 - 220 + t * (15 + rand() * 55),
      y = rand() * 390;
    rect("#ffecd91a", x, y, rand() * 210, rand() * 4);
  }
  for (let i = 0; i < 100; i++)
    dot("#fff2d88a", rand() * 1450 - 80, rand() * 320, rand() * 1.5);
}
function city(t, power, night = false) {
  seed = 51;
  for (let j = 0; j < 3; j++) {
    for (let x = -170; x < 1500;) {
      const a = 35 + rand() * 85,
        y = 215 + j * 86 + rand() * 205,
        px = x - t * (j + 1) * 29;
      let color = (
        night
          ? ["#483453", "#302645", "#171b34"]
          : ["#a06a80", "#594765", "#292c51"]
      )[j];
      rect(color, px, y, a, 800 - y);
      rect(color, px + 9, y - 14, a / 2, 20);
      line(color, 2, px + 15, y, px + 15, y - 63);
      rect("#ffe59f42", px, y, 4, 750 - y);
      const lit = rand() < power;
      for (let m = 9; m < a - 9; m += 12)
        for (let k = y + 12; k < 620; k += 16) {
          let r = rand();
          if (lit && r < 0.44) rect(r < 0.12 ? ice : gold, px + m, k, 6, 3);
        }
      if (lit) dot("#ff6d64", px + 15, y - 63, 2);
      x += a + rand() * 15;
    }
  }
}
function train(t, lit) {
  rect(ink, -200, 469, 1800, 26);
  line("#9895ab", 2, -200, 464, 1500, 464);
  for (let x = -200; x < 1480; x += 210) {
    poly(
      ink,
      x,
      486,
      x + 80,
      486,
      x + 52,
      527,
      x + 52,
      800,
      x + 28,
      800,
      x + 28,
      527,
    );
  }
  g.save();
  g.translate(t, 0);
  for (let x = 0; x < 5; x++) {
    let a = x * 215;
    poly("#e8c69d", a, 455, a, 397, a + 184, 397, a + 206, 419, a + 206, 454);
    rect("#994853", a, 436, 206, 11);
    for (let z = 9; z < 182; z += 28)
      rect(lit ? "#ffeb99" : ink, a + z, 408, 20, 19);
    rect(ink, a + 21, 455, 161, 9);
  }
  if (lit) glow("#fff7b5", 1060, 429, 86);
  g.restore();
}
function person(x, y, s, color) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  dot("#f7b976", 0, -93, 13);
  dot(ink, -2, -94, 13);
  poly(color, -22, -9, -17, -70, -8, -83, 9, -83, 19, -68, 22, -9);
  rect(ink, -14, -13, 10, 26);
  rect(ink, 4, -13, 10, 26);
  line("#ffcc8d", 2, 9, -83, 19, -68, 22, -9);
  g.restore();
}
function tower(t) {
  g.save();
  g.translate(640, 266);
  poly(ink, -105, 405, -53, 47, -25, 0, 0, -184, 25, 0, 53, 47, 105, 405);
  for (let k of [-1, 1])
    line(ice, 3, 0, -158, k * 23, 26, k * 39, 68, k * 70, 344);
  for (let j = 1; j <= 4; j++) {
    g.save();
    g.rotate(t * 2 + j * 0.8);
    g.scale(1, 0.34);
    ring("#8cffffaa", 0, 0, 126 + j * 9, 2);
    dot(ice, 126 + j * 9, 0, 5);
    g.restore();
  }
  glow("#37fbffbc", 0, 0, 161);
  dot(ice, 0, 0, 33);
  ring(ice, 0, 0, 45, 3);
  g.restore();
}
function bird(x, y, s, t) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.16 + Math.sin(t * 7) * 0.09);
  g.scale(s, s);
  let v = 55 * Math.cos(t * 11);
  poly("#eac9a7", 0, 13, -41, -81 + v, 45, -8);
  poly("#fff4d0", -126, -24, 36, 25, 74, -34, 86, -32, 61, -56, 30, 1);
  poly("#d29385", -126, -24, 0, 11, 35, 25);
  poly("#ffffed", -3, 15, -97, -98 + v, 30, 6);
  poly("#f1d8bc", -3, 15, -97, -98 + v, 12, 10);
  g.restore();
}
const frames = 144;
function frame(k, i) {
  const t = i / frames;
  seed = 30;
  g.save();
  g.translate(640, 360);
  g.scale(1.02 + 0.075 * t, 1.02 + 0.075 * t);
  g.translate(-640, -360);
  if (k === 0 || k === 1) {
    sky("#101832", k ? "#514565" : "#d26756", t);
    glow("#ff93678a", 670, 292, 330);
    city(t, k ? 0 : Math.max(0, 1.1 - t * 1.6), true);
    train(k ? 140 : -190 + 300 * (1 - Math.pow(1 - t, 4)), !k && t < 0.62);
    if (k) {
      rect(ink, -100, 556, 1600, 200);
      g.save();
      g.translate(-t * 67, 0);
      rect(ink, 686, 0, 12, 200);
      dot(ink, 692, 250, 101);
      ring("#968084", 692, 250, 91, 5);
      for (let n = 0; n < 12; n++) {
        const a = (n * pi) / 6;
        line(
          gold,
          3,
          692 + 70 * Math.cos(a),
          250 + 70 * Math.sin(a),
          692 + 82 * Math.cos(a),
          250 + 82 * Math.sin(a),
        );
      }
      line("#ffe5a0", 6, 642, 234, 692, 250, 692, 183);
      person(634, 548, 1.47, ink);
      person(694, 550, 0.9, "#744050");
      g.restore();
      for (let j = 0; j < 430; j++) {
        let x = rand() * 1440 - 60,
          y = ((rand() * 860 + t * 2000) % 860) - 60;
        line("#bfdef352", 1, x, y, x - 5, y + 18);
      }
    }
  } else if (k === 2) {
    sky("#303055", "#ffb67a", t);
    glow("#ff987db9", 640, 365, 376);
    dot("#ffdf97", 640, 360 - t * 67, 134);
    city(t * 0.3, 0);
    poly(ink, -100, 552, 470, 452, 782, 452, 1420, 553, 1460, 900, -90, 900);
    for (let n = -3; n <= 3; n++) {
      let x = 640 + 87 * n;
      person(x, 451 + Math.abs(n) * 11, 1.62 - Math.abs(n) * 0.08, ink);
      glow("#ffce8b80", x, 260 + Math.abs(n) * 21, 28);
      dot("#fff7b1", x, 260 + Math.abs(n) * 21, 4);
    }
  } else if (k === 3) {
    sky("#091534", "#618ad0", t);
    city(t, Math.min(1, t * 1.8), true);
    tower(t);
    for (let n = 0; n < 4; n++) {
      let r = 460 * ((t + n * 0.25) % 1);
      ring("#69edff4a", 640, 266, r);
    }
  } else if (k === 4 || k === 6) {
    sky("#3a3979", "#ffc47d", t);
    glow("#ffb15c", 748, 251, 282);
    dot("#fff1b6", 748, 251, 95);
    city(t, 1);
    tower(t);
    train(-1150 + 2600 * t, true);
    if (k === 6) {
      for (let j = 0; j < 2; j++) {
        let y = 52 + j * 56;
        for (let x = -70; x < 1380; x += 60) {
          let a = y + 88 * Math.sin((pi * x) / 1280);
          line(ink, 3, x, a, x + 60, y + 88 * Math.sin((pi * (x + 60)) / 1280));
          poly(
            ["#ff856c", "#fbd884", "#87e7db"][Math.abs((x + 70) / 60) % 3],
            x,
            a,
            x + 39,
            a + 3,
            x + 14 + 9 * Math.sin(x + t * 11),
            a + 52,
          );
        }
      }
      bird(350 + 530 * t, 341 + Math.sin(t * 9) * 33, 1.15 + t * 0.6, t);
    }
  } else {
    sky("#0a142d", "#584356", t);
    for (let j = 0; j < 33; j++)
      glow("#ffc76b38", rand() * 1280, rand() * 700, rand() * 110);
    g.save();
    g.translate(640, 329);
    g.rotate(-0.08 + 0.08 * t);
    g.translate(-640, -329);
    rect("#ede1c4", 370, 94, 540, 474);
    rect("#ae6472", 391, 115, 498, 367);
    dot("#ffc878", 649, 264, 91);
    for (let x = 391; x < 876; x += 38)
      rect("#603e62", x, 300 + rand() * 80, 38, 151);
    rect(ink, 391, 422, 498, 60);
    person(574, 443, 1.87, "#293657");
    g.save();
    g.globalAlpha = Math.min(1, Math.max(0, (0.72 - t) * 9));
    person(692, 443, 1.87, "#bf5356");
    g.restore();
    bird(643, 367, 0.44, 0.05);
    if (t > 0.58 && t < 0.73)
      for (let j = 0; j < 28; j++)
        rect(
          "#79ffff87",
          649 + rand() * 96,
          228 + rand() * 215,
          rand() * 90,
          3,
        );
    g.restore();
  }
  g.restore();
  let v = g.createRadialGradient(640, 320, 165, 640, 320, 779);
  v.addColorStop(0, "#00000000");
  v.addColorStop(1, "#060d21ad");
  rect(v, 0, 0, w, h);
  g.globalAlpha = Math.max(0, 1 - Math.min(t, 1 - t) * 12);
  rect("#070d1d", 0, 0, w, h);
  g.globalAlpha = 1;
}
(async () => {
  for (let k = 0; k < 7; k++)
    for (let i = 0; i < frames; i++) {
      frame(k, i);
      if (!process.stdout.write(c.data())) await once(process.stdout, "drain");
    }
})();
