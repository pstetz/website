// Numerical spinor-helicity library shared by the in-page tools and scripts/verify.mjs.
// Conventions (see reference.html#conventions): metric (+,-,-,-); Weyl representation with
// sigma^mu = (1, sigma^i); p_{a b'} = p_mu sigma^mu = lambda_a lambdaTilde_b';
// <pq> = lambda_p^a lambda_{q a},  [pq] = lambdaTilde_{p a'} lambdaTilde_q^{a'},  eps^{12} = +1;
// so <pq>[qp] = 2 p.q.  Polarizations: eps_-(p;r) = <p|g^mu|r]/(sqrt2 [pr]),
// eps_+(p;r) = <r|g^mu|p]/(sqrt2 <rp>), as in Schwartz (27.1); then eps_- = (eps_+)^* for real momenta.
(function (root, factory) {
  const SH = factory();
  if (typeof module === "object" && module.exports) module.exports = SH;
  else root.SH = SH;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------- complex numbers ----------
  const cx = (re, im = 0) => ({ re, im });
  const ZERO = cx(0), ONE = cx(1), I = cx(0, 1);
  const toC = (a) => (typeof a === "number" ? cx(a) : a);
  const add = (a, b) => (a = toC(a), b = toC(b), cx(a.re + b.re, a.im + b.im));
  const sub = (a, b) => (a = toC(a), b = toC(b), cx(a.re - b.re, a.im - b.im));
  const mul = (a, b) => (a = toC(a), b = toC(b), cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re));
  const div = (a, b) => {
    a = toC(a); b = toC(b);
    const d = b.re * b.re + b.im * b.im;
    return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
  };
  const neg = (a) => cx(-a.re, -a.im);
  const conj = (a) => cx(a.re, -a.im);
  const abs = (a) => Math.hypot(a.re, a.im);
  const arg = (a) => Math.atan2(a.im, a.re);
  const scale = (a, s) => cx(a.re * s, a.im * s);
  const csqrt = (a) => {
    a = toC(a);
    const r = abs(a);
    if (r === 0) return ZERO;
    const re = Math.sqrt((r + a.re) / 2);
    const im = Math.sqrt(Math.max(0, (r - a.re) / 2));
    return cx(re, a.im < 0 ? -im : im);
  };
  const cpow = (a, n) => {
    a = toC(a);
    if (Number.isInteger(n)) {
      let r = ONE, b = n < 0 ? div(ONE, a) : a;
      for (let k = 0; k < Math.abs(n); k++) r = mul(r, b);
      return r;
    }
    const m = Math.pow(abs(a), n), t = arg(a) * n;
    return cx(m * Math.cos(t), m * Math.sin(t));
  };
  const expi = (t) => cx(Math.cos(t), Math.sin(t));
  const sum = (arr) => arr.reduce((s, x) => add(s, x), ZERO);
  const prod = (arr) => arr.reduce((s, x) => mul(s, x), ONE);
  const close = (a, b, tol = 1e-8) => {
    a = toC(a); b = toC(b);
    return abs(sub(a, b)) <= tol * Math.max(1, abs(a), abs(b));
  };
  const fmt = (a, d = 4) => {
    a = toC(a);
    const r = (x) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
    if (Math.abs(a.im) < 0.5 * Math.pow(10, -d)) return r(a.re);
    if (Math.abs(a.re) < 0.5 * Math.pow(10, -d)) return r(a.im) + "i";
    return r(a.re) + (a.im < 0 ? " − " : " + ") + r(Math.abs(a.im)) + "i";
  };

  // ---------- four-vectors (contravariant components, complex allowed) ----------
  const vec = (a) => a.map(toC);
  const vadd = (p, q) => p.map((x, i) => add(x, q[i]));
  const vsub = (p, q) => p.map((x, i) => sub(x, q[i]));
  const vscale = (p, s) => p.map((x) => mul(x, s));
  const vneg = (p) => p.map(neg);
  const dot = (p, q) => sub(sub(sub(mul(p[0], q[0]), mul(p[1], q[1])), mul(p[2], q[2])), mul(p[3], q[3]));
  const vsum = (list) => list.reduce((s, p) => vadd(s, p), [ZERO, ZERO, ZERO, ZERO]);

  // ---------- spinors ----------
  // P_{a b'} = p_mu sigma^mu = [[p0-p3, -(p1 - i p2)], [-(p1 + i p2), p0+p3]].
  const pmatrix = (p) => [
    [sub(p[0], p[3]), neg(sub(p[1], mul(I, p[2])))],
    [neg(add(p[1], mul(I, p[2]))), add(p[0], p[3])],
  ];
  // Factorise P = lambda lambdaTilde^T. For real p with p0>0 this gives lambdaTilde = lambda^*;
  // for p0<0 it gives |-p> = i|p>, |-p] = i|p] (principal square root of a negative number).
  function spinorsOf(p) {
    p = vec(p);
    const P = pmatrix(p);
    if (abs(P[1][1]) > 1e-12 * Math.max(1, abs(p[0]))) {
      const s = csqrt(P[1][1]);
      return { la: [div(P[0][1], s), s], lt: [div(P[1][0], s), s] };
    }
    const s = csqrt(P[0][0]);
    return { la: [s, div(P[1][0], s)], lt: [s, div(P[0][1], s)] };
  }
  // Momentum from spinors: p^mu = (1/2) <p|g^mu|p].
  function momentumOf(la, lt) {
    const P = [[mul(la[0], lt[0]), mul(la[0], lt[1])], [mul(la[1], lt[0]), mul(la[1], lt[1])]];
    return [
      scale(add(P[0][0], P[1][1]), 0.5),
      scale(neg(add(P[0][1], P[1][0])), 0.5),
      div(sub(P[0][1], P[1][0]), cx(0, 2)),
      scale(sub(P[1][1], P[0][0]), 0.5),
    ];
  }
  const particle = (p) => { p = vec(p); const s = spinorsOf(p); return { p, la: s.la, lt: s.lt }; };
  const fromSpinors = (la, lt) => ({ la, lt, p: momentumOf(la, lt) });

  // <ab> = lambda_a^1 lambda_{b1} + lambda_a^2 lambda_{b2}, with lambda^1 = lambda_2, lambda^2 = -lambda_1.
  const angL = (la, lb) => sub(mul(la[1], lb[0]), mul(la[0], lb[1]));
  // [ab] = lambdaTilde_{a1'} lambdaTilde_b^{1'} + ..., with lambdaTilde^{1'} = lambdaTilde_{2'} etc.
  const sqL = (ta, tb) => sub(mul(ta[0], tb[1]), mul(ta[1], tb[0]));
  const ang = (a, b) => angL(a.la, b.la);
  const sq = (a, b) => sqL(a.lt, b.lt);

  const SIGMA = [
    [[ONE, ZERO], [ZERO, ONE]],
    [[ZERO, ONE], [ONE, ZERO]],
    [[ZERO, neg(I)], [I, ZERO]],
    [[ONE, ZERO], [ZERO, neg(ONE)]],
  ];
  // <a|g^mu|b] = lambda_a^alpha sigma^mu_{alpha beta'} lambdaTilde_b^{beta'} (contravariant mu).
  function sandwichL(la, tb) {
    const up = [la[1], neg(la[0])];
    const tup = [tb[1], neg(tb[0])];
    return SIGMA.map((s) => add(add(mul(mul(up[0], s[0][0]), tup[0]), mul(mul(up[0], s[0][1]), tup[1])),
      add(mul(mul(up[1], s[1][0]), tup[0]), mul(mul(up[1], s[1][1]), tup[1]))));
  }
  const sandwich = (a, b) => sandwichL(a.la, b.lt);
  // <a|K|b] for a four-vector K: lambda_a^alpha K_{alpha beta'} lambdaTilde_b^{beta'}.
  const angKsq = (a, K, b) => dot(sandwich(a, b), K);

  const SQRT2 = Math.SQRT2;
  function polarization(h, p, r) {
    if (h > 0) return vscale(sandwich(r, p), div(ONE, scale(ang(r, p), SQRT2)));
    return vscale(sandwich(p, r), div(ONE, scale(sq(p, r), SQRT2)));
  }

  // ---------- kinematics ----------
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function randomRotation(rand) {
    // Random unit quaternion -> rotation matrix.
    const u1 = rand(), u2 = rand(), u3 = rand();
    const q = [Math.sqrt(1 - u1) * Math.sin(2 * Math.PI * u2), Math.sqrt(1 - u1) * Math.cos(2 * Math.PI * u2),
      Math.sqrt(u1) * Math.sin(2 * Math.PI * u3), Math.sqrt(u1) * Math.cos(2 * Math.PI * u3)];
    const [x, y, z, w] = q;
    return [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
      [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
      [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]];
  }
  // RAMBO for massless momenta: n outgoing momenta summing to (sqrtS, 0, 0, 0).
  function rambo(n, sqrtS, rand) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const c = 2 * rand() - 1, phi = 2 * Math.PI * rand();
      const e = -Math.log(rand() * rand());
      const s = Math.sqrt(1 - c * c);
      q.push([e, e * s * Math.cos(phi), e * s * Math.sin(phi), e * c]);
    }
    const Q = [0, 1, 2, 3].map((m) => q.reduce((a, v) => a + v[m], 0));
    const M = Math.sqrt(Q[0] * Q[0] - Q[1] * Q[1] - Q[2] * Q[2] - Q[3] * Q[3]);
    const b = [-Q[1] / M, -Q[2] / M, -Q[3] / M];
    const g = Q[0] / M, a = 1 / (1 + g), x = sqrtS / M;
    return q.map((v) => {
      const bq = b[0] * v[1] + b[1] * v[2] + b[2] * v[3];
      const e = x * (g * v[0] + bq);
      return [e, ...[1, 2, 3].map((k) => x * (v[k] + b[k - 1] * v[0] + a * bq * b[k - 1]))];
    });
  }
  // Physical 2 -> n-2 kinematics, all momenta incoming: particles 1, 2 are the beams (positive
  // energy), 3..n are the final state written as -k (negative energy). Randomly rotated.
  function physicalKinematics(n, seed = 1, sqrtS = 2) {
    const rand = rng(seed);
    const E = sqrtS / 2;
    const raw = [[E, 0, 0, E], [E, 0, 0, -E], ...rambo(n - 2, sqrtS, rand).map((v) => v.map((x) => -x))];
    const R = randomRotation(rand);
    const ps = raw.map((v) => [v[0], ...[0, 1, 2].map((i) => R[i][0] * v[1] + R[i][1] * v[2] + R[i][2] * v[3])]);
    return ps.map(particle);
  }
  // Generic complex kinematics: random lambda_i, lambdaTilde_i with sum_i lambda_i lambdaTilde_i = 0.
  function complexKinematics(n, seed = 1) {
    const rand = rng(seed);
    const rc = () => cx(2 * rand() - 1, 2 * rand() - 1);
    const la = [], lt = [];
    for (let i = 0; i < n; i++) la.push([rc(), rc()]);
    for (let i = 0; i < n - 2; i++) lt.push([rc(), rc()]);
    // K_{a b'} = sum_{i<n-1} la_i[a] lt_i[b]; solve la_{n-1}[a] x[b] + la_n[a] y[b] = -K[a][b].
    const K = [[ZERO, ZERO], [ZERO, ZERO]];
    for (let i = 0; i < n - 2; i++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++)
      K[a][b] = add(K[a][b], mul(la[i][a], lt[i][b]));
    const A = la[n - 2], B = la[n - 1];
    const det = sub(mul(A[0], B[1]), mul(A[1], B[0]));
    const x = [0, 1].map((b) => div(neg(sub(mul(B[1], K[0][b]), mul(B[0], K[1][b]))), det));
    const y = [0, 1].map((b) => div(neg(sub(mul(A[0], K[1][b]), mul(A[1], K[0][b]))), det));
    lt.push(x, y);
    return la.map((l, i) => fromSpinors(l, lt[i]));
  }

  // ---------- colour-ordered gluon amplitudes by Berends-Giele recursion ----------
  // Colour-ordered Feynman rules applied to the momenta as given (the book calls them all incoming),
  // Tr(T^a T^b) = delta^{ab}, Feynman gauge. This is Schwartz's vertex with g -> -g, chosen so that
  // A_n = i <ij>^4/(<12>...<n1>) for all-incoming momenta with no extra (-1)^n:
  //   V3^{mu nu rho}(k1,k2,k3) = (i/sqrt2) [g^{nu rho}(k2-k3)^mu + g^{rho mu}(k3-k1)^nu + g^{mu nu}(k1-k2)^rho]
  //   V4^{mu nu rho sigma}     = (i/2) [2 g^{mu rho} g^{nu sigma} - g^{mu nu} g^{rho sigma} - g^{mu sigma} g^{nu rho}]
  //   propagator               = -i g_{mu nu} / p^2
  // Returns the colour-stripped A_n (so the full amplitude is i M = g^{n-2} sum Tr(...) A_n).
  function gluonAmplitude(parts, hel, refs) {
    const n = parts.length;
    const eps = parts.map((pt, i) => polarization(hel[i], pt, refs ? refs[i] : parts[(i + 1) % n]));
    const memo = new Map();
    const P = (i, j) => vsum(parts.slice(i, j + 1).map((x) => x.p));
    const iOverRt2 = cx(0, 1 / SQRT2), iOver2 = cx(0, 0.5);
    function vertexSum(i, j) {
      // Sum of all ways the leg (i..j) attaches through one vertex; returns the vector V^mu.
      let V = [ZERO, ZERO, ZERO, ZERO];
      for (let k = i; k < j; k++) {
        const J1 = cur(i, k), J2 = cur(k + 1, j), P1 = P(i, k), P2 = P(k + 1, j);
        const t = vadd(vadd(vscale(J2, dot(vadd(P1, vscale(P2, 2)), J1)), vscale(J1, neg(dot(vadd(vscale(P1, 2), P2), J2)))),
          vscale(vsub(P1, P2), dot(J1, J2)));
        V = vadd(V, vscale(t, iOverRt2));
      }
      for (let k = i; k < j; k++) for (let l = k + 1; l < j; l++) {
        const J1 = cur(i, k), J2 = cur(k + 1, l), J3 = cur(l + 1, j);
        const t = vsub(vsub(vscale(J2, scale(dot(J1, J3), 2)), vscale(J3, dot(J1, J2))), vscale(J1, dot(J2, J3)));
        V = vadd(V, vscale(t, iOver2));
      }
      return V;
    }
    function cur(i, j) {
      const key = i * 100 + j;
      if (memo.has(key)) return memo.get(key);
      let J;
      if (i === j) J = eps[i];
      else J = vscale(vertexSum(i, j), div(cx(0, -1), dot(P(i, j), P(i, j))));
      memo.set(key, J);
      return J;
    }
    return dot(vertexSum(0, n - 2), eps[n - 1]);
  }

  // Parke-Taylor: <ij>^4 / (<12><23>...<n1>) for negative-helicity gluons i, j.
  function parkeTaylor(parts, i, j) {
    const n = parts.length;
    const den = prod(parts.map((_, k) => ang(parts[k], parts[(k + 1) % n])));
    return div(cpow(ang(parts[i], parts[j]), 4), den);
  }
  function parkeTaylorBar(parts, i, j) {
    const n = parts.length;
    const den = prod(parts.map((_, k) => sq(parts[k], parts[(k + 1) % n])));
    return div(cpow(sq(parts[i], parts[j]), 4), den);
  }

  return {
    cx, ZERO, ONE, I, add, sub, mul, div, neg, conj, abs, arg, scale, csqrt, cpow, expi, sum, prod, close, fmt, toC,
    vec, vadd, vsub, vscale, vneg, dot, vsum, pmatrix, spinorsOf, momentumOf, particle, fromSpinors,
    angL, sqL, ang, sq, sandwichL, sandwich, angKsq, polarization, SIGMA,
    rng, rambo, physicalKinematics, complexKinematics, gluonAmplitude, parkeTaylor, parkeTaylorBar,
  };
});
