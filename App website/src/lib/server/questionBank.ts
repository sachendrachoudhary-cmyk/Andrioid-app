export interface LiveTestQuestion {
  id: string;
  subject: "Physics" | "Chemistry" | "Mathematics" | "Biology";
  classLevel: "11" | "12";
  chapter: string;
  difficulty: "Easy" | "Medium" | "Hard";
  examTag: string;
  marks: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const CURATED_LIVE_TEST_BANK: LiveTestQuestion[] = [
  // PHYSICS
  {
    id: "phy-kin-1",
    subject: "Physics",
    classLevel: "11",
    chapter: "Motion in a Straight Line",
    difficulty: "Easy",
    examTag: "JEE Main / NEET",
    marks: 4,
    question: "A particle starts from rest with uniform acceleration 4 m/s². What distance does it cover in the 5th second of its motion?",
    options: ["16 m", "18 m", "20 m", "36 m"],
    correctIndex: 1,
    explanation: "Distance in nth second s_n = u + (a/2)(2n - 1) = 0 + (4/2)(10 - 1) = 18 m.",
  },
  {
    id: "phy-nlm-2",
    subject: "Physics",
    classLevel: "11",
    chapter: "Laws of Motion",
    difficulty: "Medium",
    examTag: "JEE Main",
    marks: 4,
    question: "Two blocks of masses 4 kg and 6 kg are connected by a light string passing over a frictionless pulley. Taking g = 10 m/s², the tension in the string is:",
    options: ["24 N", "40 N", "48 N", "60 N"],
    correctIndex: 2,
    explanation: "T = 2 m1 m2 g / (m1 + m2) = 2 × 4 × 6 × 10 / 10 = 48 N.",
  },
  {
    id: "phy-wep-3",
    subject: "Physics",
    classLevel: "11",
    chapter: "Work, Energy and Power",
    difficulty: "Medium",
    examTag: "NEET / JEE",
    marks: 4,
    question: "If the linear momentum of a body increases by 50%, its kinetic energy increases by:",
    options: ["50%", "100%", "125%", "150%"],
    correctIndex: 2,
    explanation: "K ∝ p². New momentum p' = 1.5 p ⇒ K' = 2.25 K, a 125% increase.",
  },
  {
    id: "phy-rot-4",
    subject: "Physics",
    classLevel: "11",
    chapter: "Systems of Particles and Rotational Motion",
    difficulty: "Hard",
    examTag: "JEE Advanced / IISER",
    marks: 4,
    question: "A solid sphere rolls without slipping down an incline of angle θ. Its linear acceleration down the incline is:",
    options: ["(1/2) g sin θ", "(5/7) g sin θ", "(2/3) g sin θ", "(3/5) g sin θ"],
    correctIndex: 1,
    explanation: "For a solid sphere I = (2/5)MR², so a = g sin θ / (1 + I/MR²) = (5/7) g sin θ.",
  },
  {
    id: "phy-thm-5",
    subject: "Physics",
    classLevel: "11",
    chapter: "Thermodynamics",
    difficulty: "Medium",
    examTag: "JEE Main / NEET",
    marks: 4,
    question: "A Carnot engine operates between reservoirs at 227 °C and 27 °C. Its maximum theoretical efficiency is:",
    options: ["25%", "40%", "60%", "88%"],
    correctIndex: 1,
    explanation: "η = 1 - T_c/T_h = 1 - 300/500 = 0.40 = 40%.",
  },
  {
    id: "phy-elec-6",
    subject: "Physics",
    classLevel: "12",
    chapter: "Electric Charges and Fields",
    difficulty: "Easy",
    examTag: "Class 12 / NEET",
    marks: 4,
    question: "A charge q is placed at the centre of a cube of side a. The electric flux through one single face of the cube is:",
    options: ["q / ε₀", "q / 2ε₀", "q / 6ε₀", "q / 8ε₀"],
    correctIndex: 2,
    explanation: "By Gauss's law total flux is q/ε₀; by symmetry across 6 identical faces, flux per face is q/(6ε₀).",
  },
  {
    id: "phy-curr-7",
    subject: "Physics",
    classLevel: "12",
    chapter: "Current Electricity",
    difficulty: "Medium",
    examTag: "JEE Main / NEET",
    marks: 4,
    question: "A copper wire of resistance R is stretched uniformly so that its length doubles while volume stays constant. Its new resistance is:",
    options: ["R", "2R", "4R", "8R"],
    correctIndex: 2,
    explanation: "Since V = A·L is constant, R = ρL²/V ∝ L². Doubling L quadruples R to 4R.",
  },
  {
    id: "phy-opt-8",
    subject: "Physics",
    classLevel: "12",
    chapter: "Ray Optics and Optical Instruments",
    difficulty: "Medium",
    examTag: "JEE Main / IISER",
    marks: 4,
    question: "A thin convex lens of focal length 20 cm is placed in contact with a thin concave lens of focal length 30 cm. The power of the combination is:",
    options: ["+1.67 D", "-1.67 D", "+8.33 D", "+5.00 D"],
    correctIndex: 0,
    explanation: "P = P1 + P2 = (1/0.20) + (1/-0.30) = +5 - 3.33 = +1.67 D.",
  },
  {
    id: "phy-mod-9",
    subject: "Physics",
    classLevel: "12",
    chapter: "Dual Nature of Radiation and Matter",
    difficulty: "Medium",
    examTag: "NEET / NEST",
    marks: 4,
    question: "When light of photon energy 5.2 eV strikes a metal surface of work function 2.8 eV, the stopping potential is:",
    options: ["1.2 V", "2.4 V", "2.8 V", "8.0 V"],
    correctIndex: 1,
    explanation: "eV_0 = hν - φ_0 = 5.2 - 2.8 = 2.4 eV ⇒ V_0 = 2.4 V.",
  },
  {
    id: "phy-emi-10",
    subject: "Physics",
    classLevel: "12",
    chapter: "Electromagnetic Induction",
    difficulty: "Hard",
    examTag: "JEE Main",
    marks: 4,
    question: "The magnetic flux through a coil varies with time as Φ = (4t² + 2t + 5) mWb. The magnitude of induced emf at t = 2 s is:",
    options: ["14 mV", "18 mV", "21 mV", "25 mV"],
    correctIndex: 1,
    explanation: "|ε| = |dΦ/dt| = 8t + 2. At t = 2 s, |ε| = 8(2) + 2 = 18 mV.",
  },

  // CHEMISTRY
  {
    id: "chem-atom-1",
    subject: "Chemistry",
    classLevel: "11",
    chapter: "Structure of Atom",
    difficulty: "Easy",
    examTag: "Class 11 / NEET",
    marks: 4,
    question: "The maximum number of electrons that can be accommodated in a subshell with azimuthal quantum number l = 3 is:",
    options: ["6", "10", "14", "18"],
    correctIndex: 2,
    explanation: "Maximum electrons in a subshell = 2(2l + 1). For l = 3 (f-subshell), 2(7) = 14.",
  },
  {
    id: "chem-bond-2",
    subject: "Chemistry",
    classLevel: "11",
    chapter: "Chemical Bonding and Molecular Structure",
    difficulty: "Medium",
    examTag: "JEE Main / NEET",
    marks: 4,
    question: "According to VSEPR theory, the molecular geometry of SF₄ is:",
    options: ["Tetrahedral", "Square planar", "See-saw", "Trigonal bipyramidal"],
    correctIndex: 2,
    explanation: "SF₄ has 4 bond pairs and 1 lone pair (sp³d), giving a see-saw shape.",
  },
  {
    id: "chem-eq-3",
    subject: "Chemistry",
    classLevel: "11",
    chapter: "Equilibrium",
    difficulty: "Medium",
    examTag: "JEE Main / IISER",
    marks: 4,
    question: "What is the pH of a 0.005 M aqueous Ba(OH)₂ solution at 298 K assuming complete dissociation?",
    options: ["2.0", "11.7", "12.0", "12.3"],
    correctIndex: 2,
    explanation: "[OH⁻] = 2 × 0.005 = 0.01 M = 10⁻² M ⇒ pOH = 2 ⇒ pH = 14 - 2 = 12.0.",
  },
  {
    id: "chem-goc-4",
    subject: "Chemistry",
    classLevel: "11",
    chapter: "Organic Chemistry - Some Basic Principles and Techniques",
    difficulty: "Medium",
    examTag: "NEET / JEE",
    marks: 4,
    question: "Which of the following carbocations is the most stable?",
    options: ["CH₃⁺", "CH₃CH₂⁺", "(CH₃)₂CH⁺", "(CH₃)₃C⁺"],
    correctIndex: 3,
    explanation: "tert-Butyl carbocation (CH₃)₃C⁺ has 9 α-hydrogens for hyperconjugation plus three +I methyl groups.",
  },
  {
    id: "chem-sol-5",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Solutions",
    difficulty: "Medium",
    examTag: "Class 12 / JEE Main",
    marks: 4,
    question: "Which aqueous solution has the highest boiling point assuming 100% ionization?",
    options: ["0.1 M Urea", "0.1 M NaCl", "0.1 M Na₂SO₄", "0.1 M AlCl₃"],
    correctIndex: 3,
    explanation: "ΔT_b = i K_b m. Van 't Hoff factor i is highest for AlCl₃ (i = 4).",
  },
  {
    id: "chem-kin-6",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Chemical Kinetics",
    difficulty: "Easy",
    examTag: "NEET / JEE Main",
    marks: 4,
    question: "For a first-order reaction with half-life 20 minutes, the time required for 75% completion is:",
    options: ["30 min", "40 min", "60 min", "80 min"],
    correctIndex: 1,
    explanation: "75% completion leaves 25% = (1/2)² of reactant, requiring 2 half-lives = 40 min.",
  },
  {
    id: "chem-coord-7",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Coordination Compounds",
    difficulty: "Hard",
    examTag: "JEE Advanced / NEST",
    marks: 4,
    question: "The spin-only magnetic moment of [Fe(CN)₆]⁴⁻ is:",
    options: ["0 BM", "1.73 BM", "4.90 BM", "5.92 BM"],
    correctIndex: 0,
    explanation: "Fe²⁺ is d⁶; CN⁻ is a strong-field ligand causing pairing (t₂g⁶ eg⁰), leaving 0 unpaired electrons ⇒ 0 BM.",
  },
  {
    id: "chem-ald-8",
    subject: "Chemistry",
    classLevel: "12",
    chapter: "Aldehydes, Ketones and Carboxylic Acids",
    difficulty: "Medium",
    examTag: "Class 12 / NEET",
    marks: 4,
    question: "Which of the following compounds undergoes Cannizzaro reaction with concentrated NaOH?",
    options: ["Acetaldehyde", "Acetone", "Benzaldehyde", "Propanal"],
    correctIndex: 2,
    explanation: "Benzaldehyde lacks α-hydrogen atoms and thus undergoes disproportionation via Cannizzaro reaction.",
  },

  // MATHEMATICS
  {
    id: "math-quad-1",
    subject: "Mathematics",
    classLevel: "11",
    chapter: "Complex Numbers and Quadratic Equations",
    difficulty: "Easy",
    examTag: "JEE Main",
    marks: 4,
    question: "If α and β are the roots of x² - 5x + 6 = 0, then the value of α² + β² is:",
    options: ["11", "13", "19", "25"],
    correctIndex: 1,
    explanation: "α + β = 5, αβ = 6 ⇒ α² + β² = (α + β)² - 2αβ = 25 - 12 = 13.",
  },
  {
    id: "math-seq-2",
    subject: "Mathematics",
    classLevel: "11",
    chapter: "Sequences and Series",
    difficulty: "Medium",
    examTag: "JEE Main / IISER",
    marks: 4,
    question: "The sum of the infinite geometric series 1 + 1/3 + 1/9 + 1/27 + ... is:",
    options: ["4/3", "3/2", "2", "5/3"],
    correctIndex: 1,
    explanation: "S_∞ = a / (1 - r) = 1 / (1 - 1/3) = 3/2.",
  },
  {
    id: "math-conic-3",
    subject: "Mathematics",
    classLevel: "11",
    chapter: "Conic Sections",
    difficulty: "Medium",
    examTag: "JEE Main",
    marks: 4,
    question: "The eccentricity of the ellipse x²/25 + y²/16 = 1 is:",
    options: ["3/5", "4/5", "3/4", "√41/5"],
    correctIndex: 0,
    explanation: "a = 5, b = 4 ⇒ e = √(1 - b²/a²) = √(1 - 16/25) = 3/5.",
  },
  {
    id: "math-mat-4",
    subject: "Mathematics",
    classLevel: "12",
    chapter: "Matrices and Determinants",
    difficulty: "Medium",
    examTag: "Class 12 / JEE Main",
    marks: 4,
    question: "If A is a 3×3 matrix with det(A) = 4, then det(2A) equals:",
    options: ["8", "16", "32", "64"],
    correctIndex: 2,
    explanation: "For an n×n matrix, det(kA) = kⁿ det(A) = 2³ × 4 = 32.",
  },
  {
    id: "math-calc-5",
    subject: "Mathematics",
    classLevel: "12",
    chapter: "Continuity and Differentiability",
    difficulty: "Easy",
    examTag: "Class 12 / JEE Main",
    marks: 4,
    question: "The value of lim (x → 0) [sin(5x) / (3x)] is:",
    options: ["3/5", "1", "5/3", "0"],
    correctIndex: 2,
    explanation: "lim_{x→0} sin(5x)/(5x) × (5/3) = 5/3.",
  },
  {
    id: "math-int-6",
    subject: "Mathematics",
    classLevel: "12",
    chapter: "Integrals",
    difficulty: "Hard",
    examTag: "JEE Main / IISER",
    marks: 4,
    question: "The definite integral ∫₀^(π/2) [sin x / (sin x + cos x)] dx evaluates to:",
    options: ["π/8", "π/4", "π/2", "1"],
    correctIndex: 1,
    explanation: "Using King's property f(a-x), 2I = ∫₀^(π/2) 1 dx = π/2 ⇒ I = π/4.",
  },
  {
    id: "math-prob-7",
    subject: "Mathematics",
    classLevel: "12",
    chapter: "Probability",
    difficulty: "Medium",
    examTag: "JEE Main / NEST",
    marks: 4,
    question: "Two fair dice are thrown simultaneously. What is the probability that the sum of the numbers obtained is 9?",
    options: ["1/12", "1/9", "1/6", "5/36"],
    correctIndex: 1,
    explanation: "Favourable outcomes: (3,6), (4,5), (5,4), (6,3) → 4/36 = 1/9.",
  },

  // BIOLOGY
  {
    id: "bio-cell-1",
    subject: "Biology",
    classLevel: "11",
    chapter: "Cell: The Unit of Life",
    difficulty: "Easy",
    examTag: "NEET",
    marks: 4,
    question: "Which eukaryotic organelles possess their own circular DNA and 70S ribosomes?",
    options: [
      "Golgi apparatus and Lysosomes",
      "Mitochondria and Chloroplasts",
      "Peroxisomes and Vacuoles",
      "Endoplasmic reticulum and Ribosomes",
    ],
    correctIndex: 1,
    explanation: "Mitochondria and chloroplasts are semi-autonomous organelles containing circular DNA and 70S ribosomes.",
  },
  {
    id: "bio-div-2",
    subject: "Biology",
    classLevel: "11",
    chapter: "Cell Cycle and Cell Division",
    difficulty: "Medium",
    examTag: "NEET / IISER",
    marks: 4,
    question: "Crossing over between non-sister chromatids of homologous chromosomes occurs during which substage of Prophase I?",
    options: ["Leptotene", "Zygotene", "Pachytene", "Diakinesis"],
    correctIndex: 2,
    explanation: "Recombinase-mediated crossing over takes place during Pachytene of Prophase I.",
  },
  {
    id: "bio-photo-3",
    subject: "Biology",
    classLevel: "11",
    chapter: "Photosynthesis in Higher Plants",
    difficulty: "Medium",
    examTag: "NEET",
    marks: 4,
    question: "In C₄ plants like maize and sugarcane, the primary CO₂ acceptor in mesophyll cells is:",
    options: ["RuBP", "PEP (Phosphoenolpyruvate)", "OAA", "3-PGA"],
    correctIndex: 1,
    explanation: "PEP carboxylase fixes CO₂ onto 3-carbon PEP in mesophyll cells to form 4-carbon oxaloacetic acid.",
  },
  {
    id: "bio-gen-4",
    subject: "Biology",
    classLevel: "12",
    chapter: "Molecular Basis of Inheritance",
    difficulty: "Medium",
    examTag: "NEET / NEST",
    marks: 4,
    question: "In the lac operon of E. coli, allolactose acts as an inducer by binding directly to the:",
    options: ["Operator sequence", "Promoter sequence", "Repressor protein", "RNA polymerase"],
    correctIndex: 2,
    explanation: "Allolactose binds to the lac repressor protein, inactivating it so it cannot block the operator.",
  },
  {
    id: "bio-biotech-5",
    subject: "Biology",
    classLevel: "12",
    chapter: "Biotechnology: Principles and Processes",
    difficulty: "Easy",
    examTag: "Class 12 / NEET",
    marks: 4,
    question: "The thermostable DNA polymerase (Taq polymerase) used in PCR is isolated from:",
    options: [
      "Escherichia coli",
      "Thermus aquaticus",
      "Agrobacterium tumefaciens",
      "Bacillus thuringiensis",
    ],
    correctIndex: 1,
    explanation: "Taq polymerase from Thermus aquaticus stays active at the high denaturation temperature (~94 °C) of PCR.",
  },
  {
    id: "bio-eco-6",
    subject: "Biology",
    classLevel: "12",
    chapter: "Ecosystem",
    difficulty: "Easy",
    examTag: "NEET",
    marks: 4,
    question: "Which ecological pyramid is always upright for every natural ecosystem?",
    options: [
      "Pyramid of biomass",
      "Pyramid of numbers",
      "Pyramid of energy",
      "Pyramid of standing crop",
    ],
    correctIndex: 2,
    explanation: "By the second law of thermodynamics and Lindeman's 10% law, energy always decreases at higher trophic levels.",
  },
];

export function selectPersonalizedQuestions(
  studiedChapters: Array<{ subject?: string; chapter_name?: string }>,
  preferredSubjects?: string[],
  count = 25
): { questions: LiveTestQuestion[]; matchedChapters: string[] } {
  const chapterTokens = studiedChapters
    .map((c) => (c.chapter_name ?? "").toLowerCase().trim())
    .filter(Boolean);
  const subjectSet = new Set(
    [
      ...(preferredSubjects ?? []),
      ...studiedChapters.map((c) => c.subject ?? ""),
    ]
      .map((s) => s.toLowerCase().trim())
      .filter(Boolean)
  );

  const scored = CURATED_LIVE_TEST_BANK.map((q) => {
    const chLower = q.chapter.toLowerCase();
    const subjLower = q.subject.toLowerCase();
    let priority = 0;

    for (const token of chapterTokens) {
      if (chLower.includes(token) || token.includes(chLower)) {
        priority += 100;
        break;
      }
      const words = token.split(/\s+/).filter((w) => w.length > 3);
      if (words.some((w) => chLower.includes(w))) {
        priority += 45;
      }
    }

    if (subjectSet.size > 0 && subjectSet.has(subjLower)) {
      priority += 20;
    }

    return { q, priority };
  });

  scored.sort((a, b) => b.priority - a.priority);
  const chosen = scored.slice(0, Math.min(count, scored.length)).map((s) => s.q);
  const matchedChapters = Array.from(new Set(chosen.map((q) => q.chapter)));

  return { questions: chosen, matchedChapters };
}
