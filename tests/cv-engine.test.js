"use strict";
const assert = require("assert");
global.window = {};
require("../js/cv-engine.js");
const jd = (text) => window.analyzeCV("", text).missing;

// [job text, skills that must be found, skills that must not be found]
const CASES = [
  ["Join the rest of the team and excel in a fast paced role.", [], ["REST APIs", "MS Office"]],
  ["You will express ideas, keep your word and value job security.", [], ["Node.js", "MS Office", "Cybersecurity"]],
  ["Experience with CI/CD, UI/UX and PL/SQL.", ["CI/CD", "UI/UX", "SQL"], []],
  ["Knowledge of scikit-learn, cross-functional work, TCP/IP.", ["Machine Learning", "Teamwork", "Networking"], []],
  ["We use MySQL. React.js, Node.js and C#/.NET.", ["SQL", "React", "Node.js", "C#"], ["C++"]],
  ["JavaScript only", ["JavaScript"], ["Java"]],
  ["Good with Excel, PowerPoint", ["MS Office"], []],
  ["C++ developer; REST API design; Docker.", ["C++", "REST APIs", "Docker"], ["C#"]],
  ["Digital marketing intern: social media, Canva", ["Digital Marketing", "Social Media", "Graphic Design"], []],
];
for (const [text, yes, no] of CASES) {
  const got = jd(text);
  yes.forEach((s) => assert(got.includes(s), `"${text}" should find ${s}, got ${got}`));
  no.forEach((s) => assert(!got.includes(s), `"${text}" should not find ${s}`));
}
const r = window.analyzeCV("Built APIs in Python and MySQL, used by 200 users", "Python, SQL and Docker needed");
assert.deepStrictEqual([r.score, r.matched, r.missing], [67, ["Python", "SQL"], ["Docker"]]);
assert.strictEqual(window.analyzeCV("", "").score, 0);
console.log(`OK: ${CASES.length + 2} checks passed`);
