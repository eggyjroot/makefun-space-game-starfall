/* STARFALL SURVEY 3D · 05-geometry.js — Geometry: smooth lathe/grid builders for ships, station, drones, Warden, rover, terrain rocks; particle pools. */
// ---------- Geometry builders ----------
function sphereGeo(r, w, h) {
  const pos = [], nor = [], idx = [];
  for (let j = 0; j <= h; j++) {
    const phi = j / h * Math.PI;
    for (let i = 0; i <= w; i++) {
      const th = i / w * Math.PI * 2;
      const x = -Math.cos(th) * Math.sin(phi), y = Math.cos(phi), z = Math.sin(th) * Math.sin(phi);
      pos.push(x * r, y * r, z * r);
      nor.push(x, y, z);
    }
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = j * (w + 1) + i, b = a + w + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return { pos: buffer(new Float32Array(pos)), nor: buffer(new Float32Array(nor)), idx: ibuffer(new Uint16Array(idx)), n: idx.length };
}
function annulusGeo(r0, r1, seg) {
  const pos = [], rr = [], idx = [];
  const rows = 10;
  for (let j = 0; j <= rows; j++) {
    const r = r0 + (r1 - r0) * j / rows;
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      rr.push(j / rows);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return { pos: buffer(new Float32Array(pos)), r: buffer(new Float32Array(rr)), idx: ibuffer(new Uint16Array(idx)), n: idx.length };
}
function torusGeo(R, r, seg, tub, plain) {
  const pos = [], nor = [], col = [], mat = [], idx = [];
  for (let j = 0; j <= tub; j++) {
    const v = j / tub * Math.PI * 2;
    for (let i = 0; i <= seg; i++) {
      const u = i / seg * Math.PI * 2;
      const cx = Math.cos(u) * R, cz = Math.sin(u) * R;
      const nx = Math.cos(u) * Math.cos(v), ny = Math.sin(v), nz = Math.sin(u) * Math.cos(v);
      pos.push(cx + nx * r, ny * r, cz + nz * r);
      nor.push(nx, ny, nz);
      const win = !plain && (Math.cos(v) > .55 && (u * 28) % 1 < .35);
      if (plain) { col.push(.38, .27, .18); mat.push(.5, .12); }
      else { col.push(win ? 1.0 : .62, win ? .85 : .68, win ? .55 : .78); mat.push(.4, win ? 1.1 : .03); }
    }
  }
  for (let j = 0; j < tub; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return { pos: buffer(new Float32Array(pos)), nor: buffer(new Float32Array(nor)), col: buffer(new Float32Array(col)), mat: buffer(new Float32Array(mat)), idx: ibuffer(new Uint16Array(idx)), n: idx.length };
}
function h3(x, y, z) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function vnoiseJS(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let xf = x - xi, yf = y - yi, zf = z - zi;
  xf = xf * xf * (3 - 2 * xf);
  yf = yf * yf * (3 - 2 * yf);
  zf = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), xf), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), xf), yf), L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), xf), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), xf), yf), zf);
}
function Smooth() { return { pos: [], nor: [], col: [], mat: [], idx: [], vc: 0 }; }
function sVert(s, p, n, col, mat) {
  s.pos.push(p[0], p[1], p[2]);
  s.nor.push(n[0], n[1], n[2]);
  s.col.push(col[0], col[1], col[2]);
  s.mat.push(mat[0], mat[1]);
  return s.vc++;
}
function sFinish(s) {
  return {
    pos: buffer(new Float32Array(s.pos)),
    nor: buffer(new Float32Array(s.nor)),
    col: buffer(new Float32Array(s.col)),
    mat: buffer(new Float32Array(s.mat)),
    idx: ibuffer(new Uint16Array(s.idx)),
    n: s.idx.length
  };
}
function numNormal(fnP, u, v, ref) {
  const e = .004;
  const p0 = fnP(u, v), pu = fnP(u + e, v), pv = fnP(u, v + e);
  let n = cross3([pu[0] - p0[0], pu[1] - p0[1], pu[2] - p0[2]], [pv[0] - p0[0], pv[1] - p0[1], pv[2] - p0[2]]);
  if (Math.hypot(n[0], n[1], n[2]) < 1e-9) n = ref ? norm3(ref) : [0, 1, 0]; else n = norm3(n);
  if (ref && (n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2]) < 0) n = [-n[0], -n[1], -n[2]];
  return n;
}
function sGrid(s, nu, nv, fnP, fnCM, wrapU, refFn) {
  const base = s.vc;
  const cols = wrapU ? nu : nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) {
    const u = i / nu, v = j / nv;
    const p = fnP(u, v);
    const ref = refFn ? refFn(u, v, p) : null;
    const n = numNormal(fnP, u, v, ref);
    const cm = fnCM(u, v, p);
    sVert(s, p, n, cm[0], cm[1]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const i2 = wrapU ? (i + 1) % nu : i + 1;
    const a = base + j * cols + i, b = base + j * cols + i2, c = base + (j + 1) * cols + i, d = base + (j + 1) * cols + i2;
    s.idx.push(a, c, b, b, c, d);
  }
}
function catmull(pts, n) {
  const out = [];
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
    const seg = Math.max(2, Math.round(n / (P.length - 3)));
    for (let k = 0; k < seg; k++) {
      const t = k / seg, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), Math.max(.001, f(p0[1], p1[1], p2[1], p3[1]))]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function latheX(s, profile, seg, flatY, off, colFn) {
  const pts = catmull(profile, 36);
  const fnP = (u, v) => {
    const th = u * Math.PI * 2;
    const fi = v * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(fi));
    const fr = fi - i0;
    const x = pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * fr;
    const r = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * fr;
    return [x + off[0], Math.cos(th) * r * flatY + off[1], Math.sin(th) * r + off[2]];
  };
  sGrid(s, seg, pts.length - 1, fnP, (u, v, p) => colFn(p[0] - off[0], u * Math.PI * 2, p), true, (u, v, p) => [0, Math.cos(u * Math.PI * 2), Math.sin(u * Math.PI * 2)]);
}
function latheY(s, profile, seg, off, colFn) {
  const pts = catmull(profile, 30);
  const fnP = (u, v) => {
    const th = u * Math.PI * 2;
    const fi = v * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(fi));
    const fr = fi - i0;
    const y = pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * fr;
    const r = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * fr;
    return [Math.cos(th) * r + off[0], y + off[1], Math.sin(th) * r + off[2]];
  };
  sGrid(s, seg, pts.length - 1, fnP, (u, v, p) => colFn(p[1] - off[1], u * Math.PI * 2, p), true, (u, v, p) => [Math.cos(u * Math.PI * 2), 0, Math.sin(u * Math.PI * 2)]);
}
function wingGeo(s, side, cfg) {
  const spanL = cfg.span, z0 = .16;
  const P = (u, v, top) => {
    const z = side * (z0 + u * spanL);
    const chord = cfg.chord * (1 - u * .55) * (1 - .25 * Math.pow(u, 3));
    const xLead = cfg.xLead - u * cfg.sweep;
    const x = xLead - v * chord;
    const th = cfg.thick * (1 - u * .72) * Math.pow(Math.sin(Math.PI * Math.min(.999, Math.max(.001, v))), .65);
    const y = cfg.y0 + u * cfg.dihedral + (top ? th / 2 : -th / 2);
    return [x, y, z];
  };
  const colFn = (u, v) => {
    const tip = u > .82;
    return [tip ? cfg.accent : cfg.hull, [.38, tip ? .25 : .03]];
  };
  sGrid(s, 12, 8, (u, v) => P(u, v, true), colFn, false, () => [0, 1, 0]);
  sGrid(s, 12, 8, (u, v) => P(u, v, false), colFn, false, () => [0, -1, 0]);
  sGrid(s, 8, 3, (u, v) => {
    const a = P(1, u, true), b = P(1, u, false);
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v];
  }, colFn, false, () => [0, 0, side]);
}
function finGeo(s, cfg) {
  const P = (u, v, side) => {
    const y = .05 + u * cfg.finH;
    const chord = .62 * (1 - u * .5);
    const x = -.42 - u * .3 - v * chord;
    const th = .07 * (1 - u * .6) * Math.pow(Math.sin(Math.PI * Math.min(.999, Math.max(.001, v))), .65);
    return [x, y, side * th / 2];
  };
  const colFn = (u) => [u > .7 ? cfg.accent : cfg.hull, [.38, u > .7 ? .2 : .03]];
  sGrid(s, 8, 7, (u, v) => P(u, v, 1), colFn, false, () => [0, 0, 1]);
  sGrid(s, 8, 7, (u, v) => P(u, v, -1), colFn, false, () => [0, 0, -1]);
}
function canopyGeo(s, c, rx, ry, rz, col) {
  const fnP = (u, v) => {
    const th = u * Math.PI * 2, ph = v * Math.PI * .60;
    return [c[0] + Math.cos(th) * Math.sin(ph) * rx, c[1] + Math.cos(ph) * ry, c[2] + Math.sin(th) * Math.sin(ph) * rz];
  };
  sGrid(s, 28, 10, fnP, () => [col, [1.0, .22]], true, (u, v, p) => [p[0] - c[0], (p[1] - c[1]) * 2 + .4, p[2] - c[2]]);
}
function nozzleGeo(s, off, r, col) {
  const fnP = (u, v) => {
    const th = u * Math.PI * 2;
    return [off[0], off[1] + Math.cos(th) * r * v, off[2] + Math.sin(th) * r * v];
  };
  sGrid(s, 20, 2, fnP, () => [col, [.2, 1.5]], true, () => [-1, 0, 0]);
}
function buildShipGeo(cfg) {
  const s = Smooth();
  latheX(s, cfg.profile, 44, .82, [0, 0, 0], (x, th) => {
    if (x > cfg.stripe[0] && x < cfg.stripe[1]) return [cfg.accent, [.42, .18]];
    if (x > cfg.noseAccent) return [cfg.accent, [.42, .1]];
    const belly = Math.cos(th) < -.55;
    return [belly ? cfg.dark : cfg.hull, [.36, .02]];
  });
  canopyGeo(s, cfg.canopyC, cfg.canopyR[0], cfg.canopyR[1], cfg.canopyR[2], cfg.canopy);
  wingGeo(s, 1, cfg.wing);
  wingGeo(s, -1, cfg.wing);
  finGeo(s, cfg);
  if (cfg.stab) {
    const st = { ...cfg.wing, span: .55, chord: .5, sweep: .35, xLead: -.55, thick: .06, dihedral: .05, y0: .02 };
    wingGeo(s, 1, st);
    wingGeo(s, -1, st);
  }
  cfg.nacelles.forEach(nz => {
    latheX(s, [[-1.08, .02], [-1.02, .1], [-.8, .13], [-.5, .12], [-.28, .07], [-.2, .015]], 24, 1, [0, 0, nz], () => [[.30, .34, .42], [.6, .03]]);
    nozzleGeo(s, [-1.07, 0, nz], .085, cfg.nozzle);
  });
  if (cfg.pods) {
    [1, -1].forEach(sd => {
      latheX(s, [[-.75, .02], [-.6, .13], [-.25, .16], [.05, .12], [.18, .02]], 20, .9, [0, -.12, sd * .42], () => [[.55, .42, .25], [.3, .04]]);
    });
  }
  return sFinish(s);
}
const HULL_RIVAL = {
  hull: [.52, .15, .13], accent: [1.0, .3, .2], dark: [.2, .08, .08], canopy: [1.0, .45, .3], nozzle: [1.0, .4, .25],
  profile: [[-1.15, .015], [-1.05, .11], [-.8, .18], [-.35, .22], [.15, .22], [.55, .19], [.9, .13], [1.25, .07], [1.55, .02], [1.72, .004]],
  stripe: [-.9, -.78], noseAccent: 1.5, canopyC: [.55, .11, 0], canopyR: [.38, .14, .16],
  wing: { span: 1.3, chord: .8, sweep: .55, xLead: .3, thick: .09, dihedral: -.06, y0: -.02, hull: [.52, .15, .13], accent: [1.0, .3, .2] },
  finH: .62, stab: true, nacelles: [.26, -.26], pods: false
};
function panelGeo(s, side) {
  const fn = (top) => (u, v) => {
    const x = side * (.75 + u * 2.3);
    const z = (v - .5) * 1.15 * (.8 + .2 * Math.sin(Math.PI * u));
    const th = .045 * Math.pow(Math.sin(Math.PI * u) * Math.sin(Math.PI * v), .5);
    return [x, 1.3 + (top ? th : -th), z];
  };
  const colFn = () => [[.12, .30, .75], [.72, .05]];
  sGrid(s, 10, 6, fn(true), colFn, false, () => [0, 1, 0]);
  sGrid(s, 10, 6, fn(false), colFn, false, () => [0, -1, 0]);
}
function buildStationCore() {
  const s = Smooth();
  latheY(s, [[-2.3, .02], [-1.9, .38], [-1.3, .54], [-.5, .62], [.3, .6], [.9, .52], [1.4, .44], [1.8, .3], [2.05, .16], [2.2, .02]], 36, [0, 0, 0], (y) => [y > .75 && y < 1.05 ? [.95, .55, .2] : [.64, .7, .8], [.45, .04]]);
  canopyGeo(s, [0, 1.55, 0], .5, .42, .5, [.45, .8, 1.0]);
  latheY(s, [[2.1, .05], [2.6, .035], [3.3, .02], [3.55, .05]], 10, [0, 0, 0], () => [[.8, .85, .95], [.5, .1]]);
  const dishP = (u, v) => {
    const th = u * Math.PI * 2, r = v * .65;
    const y = r * r * .55;
    const p = [Math.cos(th) * r, y, Math.sin(th) * r];
    const m = mMul(mTrans(.9, 2.0, .4), mRotZ(-.7));
    return xform(m, p);
  };
  sGrid(s, 24, 6, dishP, () => [[.85, .88, .94], [.55, .03]], true, (u, v, p) => [p[0] - .9, p[1] - 1.9, p[2] - .4]);
  panelGeo(s, 1);
  panelGeo(s, -1);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + .4;
    const armP = (u, v) => {
      const th = u * Math.PI * 2;
      const r = .09 * (1 - v * .3);
      const local = [Math.cos(th) * r, v * 1.6, Math.sin(th) * r];
      const m = mMul(mTrans(Math.cos(a) * .3, 0, Math.sin(a) * .3), mMul(mRotY(-a), mRotZ(-Math.PI / 2)));
      return xform(m, local);
    };
    sGrid(s, 12, 4, armP, () => [[.58, .64, .74], [.4, .03]], true, (u, v, p) => [p[0], p[1], p[2]]);
  }
  return sFinish(s);
}
function buildRocks(field) {
  const s = Smooth();
  const r2 = mulberry32(Math.floor(field.seed * 1000) + 7);
  for (let i = 0; i < 34; i++) {
    const a = r2() * Math.PI * 2, d = Math.sqrt(r2()) * field.r * S * .95;
    const cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = (r2() - .5) * 2.2, sc = .16 + r2() * .5;
    const shade = .52 + r2() * .26, seed = field.seed + i * 3.7, rot = r2() * 6.28, sy = .7 + r2() * .5;
    const fnP = (u, v) => {
      const th = u * Math.PI * 2, ph = v * Math.PI;
      const dir = [-Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph)];
      const disp = 1 + .19 * (vnoiseJS(dir[0] * 1.9 + seed, dir[1] * 1.9 + seed, dir[2] * 1.9 + seed) - .5)
        + .09 * (vnoiseJS(dir[0] * 4.6 + seed * 2, dir[1] * 4.6 + seed * 2, dir[2] * 4.6 + seed * 2) - .5);
      let p = [dir[0] * disp * sc, dir[1] * disp * sc * sy, dir[2] * disp * sc];
      const m = mMul(mTrans(cx, cy, cz), mRotY(rot));
      return xform(m, p);
    };
    sGrid(s, 20, 13, fnP, (u, v, p) => {
      const t = vnoiseJS(p[0] * 3 + seed, p[1] * 3, p[2] * 3);
      return [[shade * (.85 + t * .35), shade * .88 * (.85 + t * .3), shade * .76 * (.85 + t * .28)], [.14, .0]];
    }, true, (u, v, p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  }
  return sFinish(s);
}
function buildAnomalyModel(kind) {
  const s = Smooth();
  if (kind === 0) {
    latheX(s, [[-1.3, .02], [-1.1, .24], [-.5, .32], [.4, .3], [.9, .2], [1.25, .02]], 26, .85, [0, 0, 0], () => [[.68, .64, .56], [.3, .03]]);
    canopyGeo(s, [.35, .18, 0], .45, .3, .34, [.4, .9, .6]);
    finGeo(s, { finH: .5, hull: [.5, .48, .42], accent: [.85, .7, .3] });
  } else if (kind === 1) {
    const fnP = (u, v) => {
      const th = u * Math.PI * 2, ph = v * Math.PI;
      const dir = [-Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph)];
      const disp = .55 * (1 + .22 * (vnoiseJS(dir[0] * 2.4 + 9, dir[1] * 2.4, dir[2] * 2.4) - .5));
      return [dir[0] * disp, dir[1] * disp, dir[2] * disp];
    };
    sGrid(s, 22, 14, fnP, () => [[.75, .9, 1.0], [.5, .12]], true, (u, v, p) => p);
  } else if (kind === 2) {
    const fnP = (u, v) => {
      const th = u * Math.PI * 2, ph = v * Math.PI;
      const d = [-Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph)];
      const sh = (t) => Math.sign(t) * Math.pow(Math.abs(t), .62);
      return [sh(d[0]) * .5, sh(d[1]) * .4, sh(d[2]) * .5];
    };
    sGrid(s, 24, 16, fnP, () => [[.85, .6, .25], [.35, .05]], true, (u, v, p) => p);
    latheY(s, [[.35, .07], [.7, .05], [.9, .08]], 12, [0, 0, 0], () => [[.9, .9, .95], [.5, .3]]);
  } else {
    const fnP = (u, v) => {
      const th = u * Math.PI * 2, ph = v * Math.PI;
      return [-Math.cos(th) * Math.sin(ph) * .8, Math.cos(ph) * .8, Math.sin(th) * Math.sin(ph) * .8];
    };
    sGrid(s, 36, 24, fnP, () => [[.03, .02, .08], [.9, .0]], true, (u, v, p) => p);
  }
  return sFinish(s);
}
function buildRibbonGeo() {
  const pos = [], tt = [], sd = [], idx = [];
  const segs = 24;
  let vc = 0;
  [.28, -.28].forEach(ez => {
    const base = vc;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const hw = .10 * (1 - t * .65) + .015;
      [-1, 0, 1].forEach(side => {
        pos.push(-1.02 - t * 2.4, 0, ez + side * hw);
        tt.push(t);
        sd.push(side);
        vc++;
      });
    }
    for (let i = 0; i < segs; i++) {
      const a = base + i * 3;
      idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5);
    }
  });
  return { pos: buffer(new Float32Array(pos)), t: buffer(new Float32Array(tt)), side: buffer(new Float32Array(sd)), idx: ibuffer(new Uint16Array(idx)), n: idx.length };
}

const planetGeo = sphereGeo(1, 96, 64);
const atmoGeo = sphereGeo(1.14, 64, 48);
const atmoGeo2 = sphereGeo(1.24, 48, 32);
const ringGeo = annulusGeo(1.45, 2.35, 160);
let shipGeo = buildShipGeo(HULL_SURVEYOR);
const captainGeos = CAPTAIN_DEFS.map(d => buildShipGeo({
  ...HULL_RIVAL,
  hull: d.hull,
  accent: d.accent,
  canopy: d.canopy,
  wing: { ...HULL_RIVAL.wing, hull: d.hull, accent: d.accent }
}));
function buildDroneGeo(coreCol, ringCol) {
  const s = Smooth();
  const fnP = (u, v) => {
    const th = u * Math.PI * 2, ph = v * Math.PI;
    return [-Math.cos(th) * Math.sin(ph) * .22, Math.cos(ph) * .22, Math.sin(th) * Math.sin(ph) * .22];
  };
  sGrid(s, 20, 12, fnP, () => [coreCol, [.6, .5]], true, (u, v, p) => p);
  const ringP = (u, v) => {
    const th = u * Math.PI * 2, ph = v * Math.PI * 2;
    const R = .42, r = .055;
    return [Math.cos(th) * (R + Math.cos(ph) * r), Math.sin(ph) * r, Math.sin(th) * (R + Math.cos(ph) * r)];
  };
  sGrid(s, 28, 8, ringP, () => [ringCol, [.4, .7]], true, (u, v, p) => [p[0], p[1] * 3, p[2]]);
  return sFinish(s);
}
const droneGeoMagpie = buildDroneGeo([.95, .7, .25], [.6, .45, .2]);
const droneGeoWraith = buildDroneGeo([.55, .3, .95], [.35, .2, .6]);
function buildBossCoreGeo() {
  const s = Smooth();
  const fnP = (u, v) => {
    const th = u * Math.PI * 2, ph = v * Math.PI;
    const dir = [-Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph)];
    const disp = 1 + .06 * (vnoiseJS(dir[0] * 3 + 4, dir[1] * 3, dir[2] * 3) - .5);
    return [dir[0] * disp * 1.5, dir[1] * disp * 1.5, dir[2] * disp * 1.5];
  };
  sGrid(s, 44, 30, fnP, (u, v, p) => {
    const hot = vnoiseJS(p[0] * 3.2 + 8, p[1] * 3.2, p[2] * 3.2) > .66 && vnoiseJS(p[0] * 9 + 3, p[1] * 9, p[2] * 9) > .42;
    return [hot ? [1.0, .45, .12] : [.14, .09, .12], [.5, hot ? 1.15 : .05]];
  }, true, (u, v, p) => p);
  return sFinish(s);
}
const bossCoreGeo = buildBossCoreGeo();
const bossRingGeo = torusGeo(2.5, .3, 72, 16, true);
const bossNodeGeo = (() => {
  const s = Smooth();
  const fnP = (u, v) => {
    const th = u * Math.PI * 2, ph = v * Math.PI;
    return [-Math.cos(th) * Math.sin(ph) * .34, Math.cos(ph) * .34, Math.sin(th) * Math.sin(ph) * .34];
  };
  sGrid(s, 22, 14, fnP, () => [[.95, .3, .05], [.5, 1.0]], true, (u, v, p) => p);
  return sFinish(s);
})();
function buildRoverGeo() {
  const s = Smooth();
  latheX(s, [[-.52, .02], [-.5, .2], [-.34, .3], [-.05, .36], [.24, .34], [.44, .24], [.54, .06]], 26, .9, [0, .32, 0],
    (x) => {
      const band = (x > -.06 && x < .1);
      return [band ? [.95, .5, .15] : [.62, .66, .7], [.5, band ? .15 : .0]];
    });
  latheX(s, [[-.66, .02], [-.62, .15], [-.54, .19], [-.46, .08]], 18, .75, [0, .3, 0], () => [[.95, .5, .15], [.45, .1]]);
  canopyGeo(s, [.18, .46, 0], .2, .1, .13, [.4, .9, 1.0]);
  latheY(s, [[.45, .03], [.75, .02], [.9, .045]], 8, [-.3, 0, 0], () => [[.8, .85, .95], [.5, .2]]);
  const dishP = (u, v) => {
    const th = u * Math.PI * 2;
    const r = v * .2;
    return [-.3 + Math.cos(th) * r * .4 + .05, .92 + Math.sin(th) * r, Math.cos(th) * r];
  };
  sGrid(s, 14, 4, dishP, () => [[.75, .8, .85], [.55, 0]], false, (u, v, p) => [.4, .2, 0]);
  [-.38, 0, .38].forEach(wx => {
    [.42, -.42].forEach(wz => {
      const wheelP = (u, v) => {
        const th = u * Math.PI * 2;
        const r = .17 * (1 - .3 * Math.pow(Math.abs(v - .5) * 2, 3));
        return [wx + Math.cos(th) * r, .17 + Math.sin(th) * r, wz + (v - .5) * .12];
      };
      sGrid(s, 16, 5, wheelP, (u, v) => {
        const hub = Math.abs(v - .5) > .42;
        return [hub ? [.85, .6, .3] : [.16, .16, .18], [.25, hub ? .2 : .0]];
      }, true, (u, v, p) => [p[0] - wx, p[1] - .17, 0]);
    });
  });
  [-.18, .18].forEach(sz => {
    const lp = (u, v) => {
      const ph = v * Math.PI, th = u * Math.PI * 2;
      return [-.62 + Math.sin(ph) * Math.cos(th) * .05, .36 + Math.cos(ph) * .05, sz + Math.sin(ph) * Math.sin(th) * .05];
    };
    sGrid(s, 10, 6, lp, () => [[1.0, .3, .1], [.4, 1.6]], true, (u, v, p) => [-1, 0, 0]);
  });
  return sFinish(s);
}
const roverGeo = buildRoverGeo();
const ribbonGeo = buildRibbonGeo();
const stationCoreGeo = buildStationCore();
const stationRingGeo = torusGeo(1.55, .2, 96, 24);
const anomalyGeos = [0, 1, 2, 3].map(buildAnomalyModel);
let rockGeos = [];
const quadBuf = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
const skyBuf = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
const starCount = 900;
const starPos = new Float32Array(starCount * 3), starCol = new Float32Array(starCount * 4), starSize = new Float32Array(starCount);
{
  const r3 = mulberry32(SEED + 99);
  for (let i = 0; i < starCount; i++) {
    const th = r3() * Math.PI * 2, ph = Math.acos(r3() * 2 - 1), R = 380 + r3() * 60;
    starPos[i * 3] = Math.sin(ph) * Math.cos(th) * R;
    starPos[i * 3 + 1] = Math.cos(ph) * R;
    starPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * R;
    const c = .55 + r3() * .45, warm = r3();
    starCol[i * 4] = c;
    starCol[i * 4 + 1] = c * (.9 + warm * .1);
    starCol[i * 4 + 2] = c * (1 - warm * .25);
    starCol[i * 4 + 3] = .9;
    starSize[i] = 1.4 + r3() * 2.6;
  }
}
const starPosBuf = buffer(starPos), starColBuf = buffer(starCol), starSizeBuf = buffer(starSize);
const PMAX = 900;
const pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 4), pSize = new Float32Array(PMAX);
const particles = [];
for (let i = 0; i < PMAX; i++) particles.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 1, g: 1, b: 1, size: 2, drag: 0 });
let pNext = 0;
const pPosBuf = buffer(pPos, true), pColBuf = buffer(pCol, true), pSizeBuf = buffer(pSize, true);
function spawnP(x, y, z, vx, vy, vz, life, r, g, b, size, drag) {
  const p = particles[pNext];
  pNext = (pNext + 1) % PMAX;
  p.x = x; p.y = y; p.z = z;
  p.vx = vx; p.vy = vy; p.vz = vz;
  p.life = life; p.max = life;
  p.r = r; p.g = g; p.b = b;
  p.size = size; p.drag = drag || 0;
}
function burst(x, y, z, n, r, g, b, speed, life, size) {
  for (let i = 0; i < n; i++) {
    const th = Math.random() * 6.283, ph = Math.acos(Math.random() * 2 - 1), sp = speed * (.3 + Math.random() * .9);
    spawnP(x, y, z, Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp * .7, Math.sin(ph) * Math.sin(th) * sp, life * (.5 + Math.random() * .8), r, g, b, size * (.7 + Math.random() * .8), 1.2);
  }
}
const SLN = 36;
const slPos = new Float32Array(SLN * 6), slCol = new Float32Array(SLN * 8);
const slPosBuf = buffer(slPos, true), slColBuf = buffer(slCol, true);
const speedLines = [];
for (let i = 0; i < SLN; i++) speedLines.push({ a: Math.random() * 6.28, r: 2.5 + Math.random() * 5, d: Math.random() * 22 });
