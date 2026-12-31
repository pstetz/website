// Table of contents shared by every page. Set ready: true when a unit's page exists.
window.BOOK_TOC = {
  title: "Spinor Helicity, Worked Out",
  subtitle: "A companion to Schwartz, Quantum Field Theory and the Standard Model, ch. 27",
  front: { href: "index.html", title: "Start here" },
  back: { href: "reference.html", title: "Conventions, identities, glossary" },
  parts: [
    { title: "Part I · Spinors for massless particles", units: [
      { n: 1, href: "unit-01.html", title: "Why helicity amplitudes", ready: true },
      { n: 2, href: "unit-02.html", title: "A null momentum is a product of spinors", ready: true },
      { n: 3, href: "unit-03.html", title: "The spinor toolkit", ready: true },
      { n: 4, href: "unit-04.html", title: "Polarization vectors", ready: true },
    ]},
    { title: "Part II · Amplitudes from Feynman rules", units: [
      { n: 5, href: "unit-05.html", title: "Fermions first: QED", ready: true },
      { n: 6, href: "unit-06.html", title: "Colour ordering", ready: true },
      { n: 7, href: "unit-07.html", title: "Gluons by Feynman diagrams", ready: true },
      { n: 8, href: "unit-08.html", title: "The Parke–Taylor formula", ready: true },
    ]},
    { title: "Part III · Amplitudes without diagrams", units: [
      { n: 9, href: "unit-09.html", title: "Little-group scaling and three-point amplitudes", ready: true },
      { n: 10, href: "unit-10.html", title: "Complex momenta and factorization", ready: true },
      { n: 11, href: "unit-11.html", title: "BCFW recursion", ready: true },
      { n: 12, href: "unit-12.html", title: "Gravity, supersymmetry and beyond", ready: true },
    ]},
  ],
};
