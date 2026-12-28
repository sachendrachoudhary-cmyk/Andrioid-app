"""Complete NCERT Class 11, Class 12 & Entrance/BSc-MSc Dual Chemistry Curriculum (22 chapters)."""

CHEMISTRY_CHAPTERS = [
    # ===================== CLASS 11 PART 1 (kech101..kech106) =====================
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 1,
        "chapter_name": "Some Basic Concepts of Chemistry",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech101.pdf",
        "diagram_key": "chem_orbitals",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Laws of chemical combination, mole concept, Avogadro constant, empirical & molecular formulas, stoichiometry, limiting reagent, and concentration terms (M, m, χ).",
        "formulas": [
            {"name": "Mole Relations", "expression": "n = m/M = N/N_A = V(STP)/22.7 L", "units": "mol", "note": "IUPAC STP (1 bar, 273.15 K) = 22.7 L; 1 atm = 22.4 L"},
            {"name": "Molarity & Molality", "expression": "M = n_solute / V_soln(L),  m = n_solute / W_solvent(kg)", "units": "mol/L, mol/kg"},
            {"name": "Molarity-Molality Conversion", "expression": "m = 1000 M / (1000 d - M · M_solute)", "units": "mol/kg"},
            {"name": "Dilution & Mixing Law", "expression": "M1 V1 = M2 V2", "units": "mol"},
        ],
        "key_points": [
            "Molality (m), mole fraction (χ), and mass percentage (% w/w) are TEMPERATURE-INDEPENDENT because they involve only masses.",
            "Molarity (M) and normality (N) depend on temperature because solution volume expands upon heating.",
            "Limiting reagent is the reactant with the smallest ratio of (moles available / stoichiometric coefficient); it dictates maximum product yield.",
            "Principle of Atom Conservation (POAC) lets you solve multi-step stoichiometry without even balancing full reaction equations!",
            "1 amu (u) = (1/12) mass of one C-12 atom = 1.66056 × 10^-24 g = 1 / N_A grams."
        ],
        "common_traps": [
            "Using total solution mass instead of SOLVENT mass (kg) in molality m!",
            "Confusing 1 mole of O atoms (16 g) with 1 mole of O2 molecules (32 g)."
        ],
        "exam_tips": [
            "For pure water (density 1 g/mL, M = 18 g/mol), Molarity = 1000/18 = 55.55 M — memorize this!",
            "Always check limiting reagent first whenever amounts of TWO reactants are given."
        ],
        "flashcards": [
            ("Which concentration units are independent of temperature?", "Molality (m), Mole Fraction (χ), and Mass Percent (% w/w) — all mass-based!"),
            ("What is the molarity of pure liquid water at 4°C?", "55.55 M (1000 g / 18 g mol^-1 per 1 L)."),
            ("How do you quickly identify the limiting reagent in aA + bB -> products?", "Compute n_A/a and n_B/b; whichever ratio is SMALLER is the limiting reagent."),
            ("What is the relationship between Molecular Formula and Empirical Formula?", "Molecular Formula = n × Empirical Formula, where n = Molar Mass / Empirical Formula Mass.")
        ],
        "mcqs": [
            ("Which of the following contains the largest number of atoms?",
             ["1 g of Au (197)", "1 g of Na (23)", "1 g of Li (7)", "1 g of Cl2 (71)"], 2,
             "Atoms = (1/M_atom) × N_A. Smallest atomic mass gives largest atom count => Li (7) has N_A/7 atoms.", "Atoms = (m/M_a) N_A"),
            ("4 g of H2 reacts with 32 g of O2 to form H2O. The mass of water formed is:",
             ["36 g", "18 g", "32 g", "27 g"], 0,
             "2 H2 + O2 -> 2 H2O. n(H2) = 2 mol, n(O2) = 1 mol -> exact stoichiometric match -> 2 mol H2O = 36 g.", "Stoichiometry"),
            ("The molarity of a 9.8% (w/w) H2SO4 solution of density 1.02 g/mL (M = 98) is approximately:",
             ["1.02 M", "0.98 M", "2.04 M", "0.51 M"], 0,
             "M = (10 × %w/w × d) / M_solute = (10 × 9.8 × 1.02) / 98 = 1.02 M.", "M = 10 x d / M_solute")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 2,
        "chapter_name": "Structure of Atom",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech102.pdf",
        "diagram_key": "chem_orbitals",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Bohr model, quantum mechanical model, Schrödinger wave equation, quantum numbers (n, l, m, s), orbital shapes & radial/angular nodes, Aufbau, Pauli & Hund's rules.",
        "formulas": [
            {"name": "Nodes in an Orbital (n, l)", "expression": "Radial = n - l - 1,  Angular = l,  Total = n - 1", "units": "count"},
            {"name": "Orbital Angular Momentum", "expression": "L = sqrt(l(l + 1)) · (h / 2π)", "units": "J·s"},
            {"name": "Spin-Only Magnetic Moment", "expression": "μ = sqrt(n(n + 2)) BM", "units": "BM"},
            {"name": "Max Electrons in Shell / Subshell", "expression": "Shell: 2n^2  |  Subshell: 2(2l + 1)", "units": "count"},
        ],
        "key_points": [
            "Four quantum numbers: n (size/energy), l (shape, 0..n-1), m_l (orientation, -l..+l), m_s (+1/2 or -1/2).",
            "For hydrogen (1-electron species), orbital energy depends ONLY on n (2s = 2p, 3s = 3p = 3d); for multi-electron atoms, energy follows the (n + l) rule.",
            "Extra stability of half-filled & fully-filled subshells (exchange energy + symmetry) explains Cr ([Ar] 3d^5 4s^1) and Cu ([Ar] 3d^10 4s^1).",
            "s-orbitals are spherical (0 angular nodes); p-orbitals have 1 nodal plane; d_z^2 has 2 nodal cones instead of planar nodes.",
            "Pauli Exclusion Principle: no two electrons in an atom can share all four quantum numbers."
        ],
        "common_traps": [
            "Writing Cr as [Ar] 3d^4 4s^2 or Cu as [Ar] 3d^9 4s^2 (both promote one 4s electron!).",
            "Saying 3d has lower energy than 4s in Hydrogen (in H atom, 3d < 4s because energy depends ONLY on n!)."
        ],
        "exam_tips": [
            "Quick node check for 3p: n=3, l=1 => Radial = 3-1-1 = 1, Angular = 1, Total = 2.",
            "When removing electrons to form transition-metal cations (e.g. Fe -> Fe2+), ALWAYS remove from 4s BEFORE 3d!"
        ],
        "flashcards": [
            ("How many radial nodes and angular nodes does a 4d orbital have?", "n=4, l=2 => Radial nodes = 4 - 2 - 1 = 1; Angular nodes = 2; Total = 3."),
            ("What is the orbital angular momentum of a d-electron (l = 2)?", "sqrt(2(2+1)) ħ = sqrt(6) ħ."),
            ("Why is the electronic configuration of Chromium (Z=24) [Ar] 3d^5 4s^1 instead of 3d^4 4s^2?", "Symmetrical electron distribution and maximum exchange energy of the half-filled 3d^5 subshell."),
            ("What is the energy ordering of 3s, 3p, 3d in a Hydrogen atom?", "3s = 3p = 3d (degenerate! Single-electron energy depends solely on principal quantum number n).")
        ],
        "mcqs": [
            ("The number of radial nodes and angular nodes in a 3p orbital are respectively:",
             ["1, 1", "2, 1", "1, 2", "0, 1"], 0,
             "For 3p: n = 3, l = 1. Radial = n - l - 1 = 1; Angular = l = 1.", "Radial = n-l-1, Angular = l"),
            ("Which set of quantum numbers (n, l, m_l, m_s) is NOT permissible?",
             ["(3, 2, -2, +1/2)", "(4, 0, 0, -1/2)", "(3, 3, -1, +1/2)", "(2, 1, 0, -1/2)"], 2,
             "l must satisfy 0 <= l <= n - 1, so n = 3, l = 3 is impossible.", "0 <= l <= n-1"),
            ("How many unpaired electrons are present in Fe3+ (Z = 26)?",
             ["4", "5", "6", "3"], 1,
             "Fe: [Ar] 3d^6 4s^2. Remove two 4s and one 3d electron => Fe3+: [Ar] 3d^5 => 5 unpaired electrons.", "Remove 4s before 3d")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 3,
        "chapter_name": "Classification of Elements and Periodicity in Properties",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech103.pdf",
        "diagram_key": "chem_periodic_trends",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Modern periodic law, s/p/d/f blocks, atomic & ionic radii (isoelectronic series), ionization enthalpy anomalies, electron gain enthalpy (Cl > F), electronegativity, and oxide acidity.",
        "formulas": [
            {"name": "Isoelectronic Ionic Radius", "expression": "Radius ∝ 1 / Z  (Higher nuclear charge = smaller ion)", "units": "pm"},
            {"name": "Period 2 IE1 Exact Order", "expression": "Li < B < Be < C < O < N < F < Ne", "units": "kJ/mol"},
            {"name": "Halogen Electron Affinity Order", "expression": "Cl > F > Br > I  (Cl most negative Δ_eg H)", "units": "kJ/mol"},
        ],
        "key_points": [
            "Across Period 2, IE1 has TWO famous inversions: Be (2s^2) > B (2p^1) and N (2p^3) > O (2p^4)!",
            "Chlorine has MORE negative electron gain enthalpy than Fluorine (-349 vs -328 kJ/mol) because compact 2p orbitals in F suffer strong electron-electron repulsion (similarly S > O!).",
            "Isoelectronic series size order: N^3- > O^2- > F^- > Na^+ > Mg^2+ > Al^3+.",
            "Oxide nature across a period goes Basic (Na2O) -> Amphoteric (Al2O3, ZnO, BeO, SnO2, PbO2) -> Acidic (SO3, Cl2O7); neutral oxides: CO, NO, N2O.",
            "Diagonal relationships (similar charge/radius ratio): Li–Mg, Be–Al, B–Si."
        ],
        "common_traps": [
            "Picking Fluorine as having the highest electron affinity (F is most ELECTRONEGATIVE, but Chlorine has the highest electron gain enthalpy!).",
            "Forgetting Be > B and N > O in ionization enthalpy order."
        ],
        "exam_tips": [
            "Memorize neutral oxides (CO, NO, N2O) and amphoteric oxides (Al2O3, ZnO, BeO, Ga2O3, PbO, SnO, Cr2O3) — NEET & JEE favorites!",
            "In Group 13 atomic radius: Ga < Al due to poor shielding by 3d^10 electrons (d-block contraction)."
        ],
        "flashcards": [
            ("Why is the first ionization enthalpy of Nitrogen greater than Oxygen?", "N has a stable half-filled 2p^3 configuration, whereas O (2p^4) has paired electrons experiencing inter-electronic repulsion."),
            ("Why does Chlorine have a more negative electron gain enthalpy than Fluorine?", "F's tiny 2p subshell experiences stronger electron-electron repulsion on adding an incoming electron than Cl's larger 3p subshell."),
            ("Arrange O^2-, F^-, Na^+, Mg^2+ in increasing order of ionic radius.", "Mg^2+ < Na^+ < F^- < O^2- (all have 10 electrons; larger Z pulls shells tighter)."),
            ("Name the three neutral oxides tested repeatedly in NCERT/NEET/JEE.", "CO, NO, and N2O.")
        ],
        "mcqs": [
            ("The correct order of increasing first ionization enthalpy for B, C, N, O is:",
             ["B < C < N < O", "B < C < O < N", "C < B < O < N", "B < O < C < N"], 1,
             "Half-filled 2p^3 makes IE1(N) > IE1(O), giving B < C < O < N.", "Period 2 IE1 anomaly"),
            ("Which element has the most negative electron gain enthalpy in the periodic table?",
             ["Fluorine", "Chlorine", "Oxygen", "Sulphur"], 1,
             "Chlorine (-349 kJ/mol) beats Fluorine (-328 kJ/mol) due to lower inter-electronic repulsion in 3p.", "Cl > F > Br > I"),
            ("Which of the following sets consists strictly of amphoteric oxides?",
             ["CO, NO, N2O", "Al2O3, ZnO, BeO", "Na2O, MgO, CaO", "Cl2O7, SO3, P4O10"], 1,
             "Al2O3, ZnO, and BeO react with both strong acids and strong bases.", "Amphoteric oxides")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 4,
        "chapter_name": "Chemical Bonding and Molecular Structure",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech104.pdf",
        "diagram_key": "chem_vsepr",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Ionic lattice energy, Fajans' rules, VSEPR geometries, Valence Bond hybridization, dipole moment, Molecular Orbital Theory (MOT) bond order & magnetism, and hydrogen bonding.",
        "formulas": [
            {"name": "Steric Number (Hybridization)", "expression": "SN = (1/2) [V + M - C + A]", "units": "count", "note": "V=valence e-, M=monovalent atoms, C=+charge, A=-charge"},
            {"name": "MOT Bond Order", "expression": "BO = (N_b - N_a) / 2", "units": "dimensionless"},
            {"name": "Dipole Moment", "expression": "μ = q × d  (1 D = 3.335 × 10^-30 C·m)", "units": "Debye"},
            {"name": "Formal Charge", "expression": "FC = V - L - (1/2) B", "units": "e"},
        ],
        "key_points": [
            "Fajans' Rules: covalent character increases with smaller cation, larger anion, higher charge, and pseudo-noble gas configuration (Cu+, Ag+).",
            "VSEPR famous shapes: SF4 (see-saw), ClF3 (T-shaped), XeF2 / I3- (linear), XeF4 (square planar), BrF5 (square pyramidal), XeF6 (distorted octahedral).",
            "MOT s-p mixing holds up to N2 (<= 14 e-): π2px = π2py < σ2pz; from O2 onward (> 14 e-): σ2pz < π2px = π2py!",
            "O2 (BO=2, 2 unpaired e- in π*2p) and B2 (BO=1, 2 unpaired e- in π2p) are PARAMAGNETIC; C2 has 2 pure π bonds!",
            "Dipole moment of NH3 (1.47 D) > NF3 (0.23 D) because in NF3 the N-F bond dipoles oppose the lone pair dipole."
        ],
        "common_traps": [
            "Calling O2 diamagnetic from Lewis dot structure (MOT proves O2 has 2 unpaired π* electrons -> PARAMAGNETIC!).",
            "Assuming XeF4 is tetrahedral (it has 4 bp + 2 lp -> sp3d2 -> SQUARE PLANAR, zero dipole moment!)."
        ],
        "exam_tips": [
            "Shortcut for Bond Order of 10–18 electrons: 14e -> BO 3.0; step down by 0.5 per electron away from 14 (15e->2.5, 16e->2.0, 17e->1.5, 18e->1.0)!",
            "o-Nitrophenol has INTRAMOLECULAR H-bonding (more volatile, steam-distillable) while p-nitrophenol has INTERMOLECULAR H-bonding (higher BP)."
        ],
        "flashcards": [
            ("Why is the dipole moment of NH3 significantly larger than NF3?", "In NH3, orbital dipole of the lone pair reinforces the N-H bond dipoles; in NF3, the highly electronegative F pulls opposite to the lone pair."),
            ("What are the bond orders of O2+, O2, O2-, and O2^2-?", "O2+ (2.5) > O2 (2.0) > O2- (1.5) > O2^2- (1.0). Higher bond order = shorter, stronger bond!"),
            ("What is the hybridization and molecular shape of ClF3 and XeF4?", "ClF3: sp3d (3 bp + 2 lp) -> T-shaped. XeF4: sp3d2 (4 bp + 2 lp) -> Square planar."),
            ("Which diatomic molecule has a double bond consisting purely of two π-bonds and zero σ-bonds?", "C2 (12 electrons; σ2s^2 σ*2s^2 π2px^2 π2py^2).")
        ],
        "mcqs": [
            ("Which species has the shortest O–O bond length?",
             ["O2^2-", "O2-", "O2", "O2+"], 3,
             "Bond orders: O2+ (2.5) > O2 (2.0) > O2- (1.5) > O2^2- (1.0). Highest BO has shortest bond.", "Bond length ∝ 1 / BO"),
            ("The molecular geometry of SF4 and XeF4 are respectively:",
             ["Tetrahedral and Square planar", "See-saw and Square planar", "See-saw and Tetrahedral", "Trigonal bipyramidal and Octahedral"], 1,
             "SF4 has 4 bp + 1 lp (sp3d, see-saw); XeF4 has 4 bp + 2 lp (sp3d2, square planar).", "VSEPR lone pair rules"),
            ("Which of the following molecules has zero net dipole moment?",
             ["NH3", "NF3", "BF3", "H2O"], 2,
             "BF3 is symmetric trigonal planar (sp2, 0 lone pairs), so the three B-F dipoles cancel identically.", "Symmetry cancellation")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 5,
        "chapter_name": "Thermodynamics",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech105.pdf",
        "diagram_key": "chem_thermochem",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "System/surroundings, intensive vs extensive properties, Chemistry First Law (ΔU = q + w), enthalpy ΔH, Hess's law, bond enthalpies, entropy ΔS, and Gibbs free energy ΔG.",
        "formulas": [
            {"name": "First Law (IUPAC Chemistry)", "expression": "ΔU = q + w,  w = -∫ P_ext dV", "units": "J"},
            {"name": "Enthalpy-Internal Energy Link", "expression": "ΔH = ΔU + Δn_g R T", "units": "J or kJ"},
            {"name": "Gibbs-Helmholtz & Equilibrium", "expression": "ΔG = ΔH - TΔS,  ΔG° = -2.303 RT log K", "units": "kJ/mol"},
            {"name": "Entropy Change (Ideal Gas)", "expression": "ΔS = n C_v ln(T2/T1) + n R ln(V2/V1)", "units": "J/K"},
        ],
        "key_points": [
            "Extensive properties depend on matter quantity (m, V, U, H, S, G, heat capacity); Intensive properties don't (T, P, d, molar H/U/S, pH, E°).",
            "Reversible isothermal expansion performs MORE magnitude of work than irreversible single-step expansion against final pressure.",
            "Enthalpy of neutralization of ANY strong acid + strong base is constant ≈ -57.1 kJ/mol (H+ + OH- -> H2O).",
            "Bond enthalpy calculation: ΔH_rxn = Σ BE(reactants broken) - Σ BE(products formed) — opposite order to Δ_f H°!",
            "Spontaneity criterion at constant T, P: ΔG < 0 (spontaneous), ΔG = 0 (equilibrium), ΔG > 0 (non-spontaneous)."
        ],
        "common_traps": [
            "Computing ΔH_rxn from bond energies as Products - Reactants (WRONG! Bond energies are Reactants - Products; Formation enthalpies are Products - Reactants!).",
            "Counting solids/liquids in Δn_g (ONLY gaseous moles enter Δn_g = n_g,prod - n_g,react!)."
        ],
        "exam_tips": [
            "If ΔH > 0 and ΔS > 0, reaction turns spontaneous above crossover temperature T = ΔH / ΔS (watch J vs kJ units!).",
            "Standard enthalpy of formation Δ_f H° of every element in its reference state (O2(g), C(graphite), S(rhombic)) is ZERO."
        ],
        "flashcards": [
            ("How is ΔH_rxn calculated from enthalpies of formation vs bond enthalpies?", "From Δ_f H°: Σ Products - Σ Reactants. From Bond Enthalpies: Σ Reactants - Σ Products."),
            ("When is ΔH strictly equal to ΔU for a chemical reaction?", "When Δn_g = 0 (no net change in moles of gaseous species, e.g. H2(g) + I2(g) -> 2HI(g))."),
            ("Under what signs of ΔH and ΔS is a reaction spontaneous at ALL temperatures?", "ΔH < 0 (exothermic) and ΔS > 0 (entropy increase), ensuring ΔG = ΔH - TΔS < 0 always."),
            ("Why is the enthalpy of neutralization of HF + NaOH more exothermic than -57.1 kJ/mol (~ -68.6 kJ/mol)?", "Due to the unusually large exothermic hydration enthalpy of the tiny F- ion.")
        ],
        "mcqs": [
            ("For the reaction N2(g) + 3H2(g) -> 2NH3(g), ΔH - ΔU equals:",
             ["+2RT", "-2RT", "-RT", "+RT"], 1,
             "Δn_g = 2 - (1 + 3) = -2 => ΔH - ΔU = -2RT.", "ΔH = ΔU + Δn_g RT"),
            ("A reaction has ΔH = +30 kJ/mol and ΔS = +100 J/(mol·K). Above what temperature does it become spontaneous?",
             ["300 K", "30 K", "3000 K", "273 K"], 0,
             "T > ΔH / ΔS = 30,000 / 100 = 300 K.", "ΔG = ΔH - TΔS < 0"),
            ("Which of the following is an intensive property?",
             ["Enthalpy", "Entropy", "Molar Heat Capacity", "Gibbs Free Energy"], 2,
             "Ratio of two extensive properties (Heat capacity / moles) is an intensive property.", "Intensive vs Extensive")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 6,
        "chapter_name": "Equilibrium",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech106.pdf",
        "diagram_key": "chem_equilibrium",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Law of mass action, Kp-Kc relation, Le Chatelier's principle, Bronsted/Lewis acids & bases, Ostwald dilution law, pH & buffers (Henderson-Hasselbalch), salt hydrolysis, and K_sp.",
        "formulas": [
            {"name": "Kp and Kc Relation", "expression": "K_p = K_c (R T)^(Δn_g)", "units": "bar^(Δn_g)"},
            {"name": "Henderson-Hasselbalch (Acid Buffer)", "expression": "pH = pK_a + log([Salt] / [Acid])", "units": "pH"},
            {"name": "Salt Hydrolysis (Weak Acid + Strong Base)", "expression": "pH = 7 + (1/2)pK_a + (1/2)log C", "units": "pH"},
            {"name": "Solubility Product (A_x B_y)", "expression": "K_sp = x^x y^y S^(x+y)", "units": "M^(x+y)"},
        ],
        "key_points": [
            "Equilibrium constant K depends ONLY on temperature (and stoichiometry); a catalyst speeds forward and reverse rates equally without shifting K!",
            "Le Chatelier: raising T shifts endothermic reactions forward (K increases) and exothermic reactions backward (K decreases).",
            "For 10^-8 M HCl in water, ALWAYS include water's H+ (10^-7 M): pH ≈ 6.96 (NEVER 8 — an acid cannot be basic!).",
            "Common Ion Effect suppresses solubility of a sparingly soluble salt and suppresses ionization of weak acids/bases.",
            "Precipitation occurs if and only if Ionic Product Q_ip > K_sp."
        ],
        "common_traps": [
            "Reporting pH = 8 for 10^-8 M HCl (must include auto-ionization of water -> pH ≈ 6.96!).",
            "Thinking a catalyst shifts equilibrium yield or changes K_eq (it only reduces time to reach equilibrium!)."
        ],
        "exam_tips": [
            "For a Weak Acid + Weak Base salt (e.g. CH3COONH4), pH = 7 + (1/2)(pK_a - pK_b) is INDEPENDENT of concentration C!",
            "Remember K_sp patterns: AB -> S^2, AB2/A2B -> 4S^3, AB3 -> 27S^4, A2B3 -> 108S^5."
        ],
        "flashcards": [
            ("What is the pH of a 10^-8 M aqueous HCl solution at 25°C?", "Approximately 6.96 (just below 7), because [H+]_total includes ~10^-7 M from water auto-ionization."),
            ("How does adding an inert gas at CONSTANT VOLUME affect a gaseous equilibrium?", "No shift whatsoever! Partial pressures and molar concentrations of all reactants/products remain unchanged."),
            ("Write the K_sp expression in terms of molar solubility S for Ca3(PO4)2.", "x=3, y=2 => K_sp = 3^3 × 2^2 × S^5 = 108 S^5."),
            ("What is the pH of a buffer containing equal molar concentrations of CH3COOH (pK_a = 4.74) and CH3COONa?", "pH = pK_a + log(1) = 4.74 (maximum buffer capacity!).")
        ],
        "mcqs": [
            ("For CaF2 (K_sp = 4×10^-11), its molar solubility in pure water is:",
             ["2.15×10^-4 M", "10^-4 M", "4×10^-4 M", "2×10^-5 M"], 0,
             "K_sp = 4 S^3 = 4×10^-11 => S^3 = 10^-11 => S = 2.15×10^-4 M.", "K_sp = 4S^3"),
            ("Which pair forms an acidic buffer solution?",
             ["HCl + NaCl", "CH3COOH + CH3COONa", "NH4OH + NH4Cl", "NaOH + Na2SO4"], 1,
             "An acidic buffer consists of a weak acid (CH3COOH) and its conjugate base salt (CH3COONa).", "Acidic buffer definition"),
            ("If K_c for A + B <-> 2C is 16, then K_c for C <-> (1/2)A + (1/2)B is:",
             ["1/4", "1/16", "4", "1/8"], 0,
             "Reversing gives 1/16; halving stoichiometry takes square root => sqrt(1/16) = 1/4.", "K' = (1/K)^(1/2)")
        ]
    },
    # ===================== CLASS 11 PART 2 (kech201..kech203) =====================
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 7,
        "chapter_name": "Redox Reactions",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech201.pdf",
        "diagram_key": "chem_redox",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER"],
        "summary": "Oxidation number rules & peroxide/paradox structures (CrO5, H2SO5, S4O6^2-), disproportionation reactions, balancing by ion-electron method, n-factor, and redox titrations.",
        "formulas": [
            {"name": "Law of Chemical Equivalence", "expression": "N1 V1 = N2 V2  (n1 M1 V1 = n2 M2 V2)", "units": "eq"},
            {"name": "KMnO4 n-Factors", "expression": "Acidic -> Mn2+ (n=5) | Neutral -> MnO2 (n=3) | Strong Base -> MnO4^2- (n=1)", "units": "e-/mol"},
            {"name": "K2Cr2O7 n-Factor (Acidic)", "expression": "Cr2O7^2- -> 2 Cr3+  (n = 6)", "units": "e-/mol"},
        ],
        "key_points": [
            "Special oxidation states (from structure, NOT naive algebra!): CrO5 (Cr = +6, two peroxy -O-O- rings), H2SO5 Caro's acid (S = +6), H2S2O8 Marshall's acid (S = +6), Bleaching powder Ca(OCl)Cl (Cl = +1 and -1!).",
            "Disproportionation requires an element in an intermediate oxidation state (e.g. Cl2 -> Cl- + ClO- in NaOH; P4 -> PH3 + H2PO2-). Fluorine NEVER disproportionates!",
            "Average oxidation state of S in tetrathionate S4O6^2- is +2.5 (two terminal S are +5, two middle S are 0).",
            "In Fe3O4, average Fe is +8/3 (mixed oxide FeO·Fe2O3 with one Fe2+ and two Fe3+)."
        ],
        "common_traps": [
            "Computing Cr = +10 in CrO5 or S = +8 in H2SO5 (exceeds group max oxidation state -> ALWAYS indicates peroxy linkages!).",
            "Thinking F2 can disproportionate in alkali (F only exhibits 0 and -1, NEVER positive oxidation states!)."
        ],
        "exam_tips": [
            "Memorize KMnO4 n-factors (5 in acid, 3 in neutral, 1 in strong alkali) and Oxalate C2O4^2- -> 2CO2 (n = 2) for instant titration answers!",
            "1 mole of KMnO4 oxidizes 5 moles of Fe2+ or 2.5 moles of C2O4^2- in acidic medium."
        ],
        "flashcards": [
            ("What is the oxidation state of Chromium in CrO5 (butterfly peroxide) and Sulphur in H2SO5?", "Both are +6! CrO5 has two peroxy (-O-O-) bridges (four O at -1, one O at -2); H2SO5 has one peroxy bridge."),
            ("What are the two oxidation states of Chlorine in bleaching powder CaOCl2?", "+1 (in OCl-) and -1 (in Cl-)."),
            ("How many moles of KMnO4 are required to completely oxidize 1 mole of Ferrous Oxalate (FeC2O4) in acidic medium?", "3/5 = 0.6 mol! Fe2+ -> Fe3+ (1e) + C2O4^2- -> 2CO2 (2e) => total n-factor of FeC2O4 = 3; KMnO4 has n = 5."),
            ("Why can't Fluorine undergo disproportionation reactions?", "Being the most electronegative element, F cannot exhibit any positive oxidation state (only 0 and -1).")
        ],
        "mcqs": [
            ("The oxidation number of Cr in CrO5 is:",
             ["+10", "+6", "+5", "+3"], 1,
             "CrO5 contains two peroxy linkages (4 oxygen atoms at -1 and 1 oxo oxygen at -2): x + 4(-1) + (-2) = 0 => x = +6.", "Butterfly peroxide structure"),
            ("The number of moles of KMnO4 needed to oxidize 1 mole of FeC2O4 in acidic solution is:",
             ["2/5", "3/5", "4/5", "1"], 1,
             "Equivalents: n(KMnO4) × 5 = 1 × (1 + 2) => n = 3/5 mol.", "n1 M1 = n2 M2"),
            ("Which species CANNOT undergo disproportionation?",
             ["ClO-", "ClO2-", "ClO3-", "ClO4-"], 3,
             "In ClO4-, Cl is already at its maximum oxidation state (+7), so it cannot be oxidized further.", "Max OS cannot disproportionate")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 8,
        "chapter_name": "Organic Chemistry - Some Basic Principles and Techniques",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech202.pdf",
        "diagram_key": "chem_organic_isomerism",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "IUPAC nomenclature, structural & stereoisomerism, electronic effects (Inductive, Resonance/Mesomeric, Hyperconjugation), carbocation/carbanion/radical stability, and purification/Lassaigne's test.",
        "formulas": [
            {"name": "Carbocation & Free Radical Stability", "expression": "3° > 2° > 1° > CH3+  (Benzyl/Allyl resonance stabilized)", "units": "order"},
            {"name": "Carbanion Stability", "expression": "CH3- > 1° > 2° > 3°  (Stabilized by -I, -M)", "units": "order"},
            {"name": "Huckel Aromaticity Rule", "expression": "Planar, cyclic, fully conjugated with (4n + 2) π electrons", "units": "π e-"},
            {"name": "Kjeldahl % Nitrogen", "expression": "%N = (1.4 × M_acid × V_acid × basicity) / W_compound", "units": "%"},
        ],
        "key_points": [
            "Effect strength generally follows: Aromaticity > Resonance (M) > Hyperconjugation (no-bond resonance) > Inductive (I) — except halogens where -I dominates +M for reactivity!",
            "Hyperconjugation stabilizes carbocations & alkenes proportionally to the number of α-hydrogens (more substituted alkene = more stable).",
            "Lassaigne's Sodium Fusion Test converts covalent N, S, X into ionic NaCN, Na2S, NaX; Prussian blue (Fe4[Fe(CN)6]3) confirms N, violet [Fe(CN)5NOS]^4- confirms S, blood-red [Fe(SCN)]^2+ confirms BOTH N & S!",
            "Kjeldahl's method FAILS for nitro (-NO2), azo (-N=N-), and ring nitrogen (pyridine) compounds; Dumas method works for ALL nitrogenous compounds.",
            "Steam distillation separates steam-volatile, water-immiscible liquids (e.g., o-nitrophenol from p-nitrophenol, aniline)."
        ],
        "common_traps": [
            "Applying Kjeldahl's method to pyridine or nitrobenzene (it does NOT work!).",
            "Thinking (CH3)3C+ is stable mainly due to +I effect (9 α-H HYPERCONJUGATION is the dominant stabilizing factor!)."
        ],
        "exam_tips": [
            "Memorize IUPAC priority order: -COOH > -SO3H > -COOR > -COCl > -CONH2 > -CN > -CHO > >C=O > -OH > -NH2 > C=C > C≡C.",
            "Remember Tropylium cation (C7H7+, 6π) and Cyclopentadienyl anion (C5H5-, 6π) are AROMATIC (super stable!)."
        ],
        "flashcards": [
            ("Why is Kjeldahl's nitrogen estimation NOT applicable to nitrobenzene or pyridine?", "Nitro, azo, and ring-nitrogen groups do not convert quantitatively to ammonium sulphate on heating with conc. H2SO4."),
            ("What complex causes the blood-red colour in Lassaigne's test when BOTH N and S are present?", "[Fe(SCN)]^2+ (ferric thiocyanate), formed from NaSCN + Fe3+."),
            ("Arrange carbocations in stability order: (CH3)3C+, C6H5CH2+, CH3CH2+, CH3+.", "(CH3)3C+ (9 α-H) > C6H5CH2+ (resonance) > CH3CH2+ > CH3+."),
            ("Which chromatography technique separates compounds based on differential partitioning between two liquids?", "Partition chromatography (such as Paper Chromatography).")
        ],
        "mcqs": [
            ("Which carbocation is the MOST stable?",
             ["CH3+", "CH3CH2+", "(CH3)2CH+", "C7H7+ (Tropylium)"], 3,
             "Tropylium cation (C7H7+) is cyclic, planar, conjugated with 6π electrons (Huckel aromatic)!", "Aromaticity > Resonance > HC"),
            ("In Lassaigne's test, a compound containing both N and S gives a blood-red colour with FeCl3 due to:",
             ["Fe4[Fe(CN)6]3", "Na4[Fe(CN)5NOS]", "[Fe(SCN)]^2+", "Fe(CN)3"], 2,
             "Fusion forms NaSCN, which reacts with Fe3+ to give blood-red [Fe(SCN)]^2+.", "Lassaigne's N+S test"),
            ("Which compound has the highest number of hyperconjugable α-hydrogens?",
             ["Propene", "But-1-ene", "2-Methylbut-2-ene", "2,3-Dimethylbut-2-ene"], 3,
             "Tetramethylethylene (2,3-dimethylbut-2-ene) has 4 methyl groups on C=C => 12 α-hydrogens!", "Count C-H bonds alpha to C=C")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "11", "chapter_number": 9,
        "chapter_name": "Hydrocarbons",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kech203.pdf",
        "diagram_key": "chem_benzene",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Alkanes (Wurtz, Kolbe, conformations), Alkenes (Markovnikov vs Kharasch peroxide effect, ozonolysis, Baeyer's test), Alkynes (acidic terminal H, Birch/Lindlar), and Benzene EAS.",
        "formulas": [
            {"name": "Markovnikov vs Anti-Markovnikov", "expression": "HBr -> Markovnikov (carbocation) | HBr + ROOR -> Anti-Markovnikov (free radical)", "units": "rule"},
            {"name": "Alkyne Partial Reduction", "expression": "H2/Lindlar -> cis-Alkene  |  Na/liq. NH3 (Birch) -> trans-Alkene", "units": "stereo"},
            {"name": "Ozonolysis Shortcut", "expression": "C=C -> break double bond & cap both carbons with =O", "units": "rule"},
        ],
        "key_points": [
            "Peroxide (Kharasch) anti-Markovnikov effect works EXCLUSIVELY with HBr (NOT HCl or HI, because one propagation step is endothermic for HCl/HI!).",
            "Reductive ozonolysis (O3 / Zn-H2O) cleaves C=C into aldehydes/ketones; oxidative ozonolysis (O3 / H2O2) oxidizes aldehydes further to carboxylic acids.",
            "Terminal alkynes (R-C≡CH, sp carbon) are acidic enough to react with Na, NaNH2, Tollens' reagent (white ppt), and ammoniacal Cu2Cl2 (red ppt).",
            "In Benzene EAS: ortho/para directors are activating (-OH, -NH2, -OR, -R) EXCEPT halogens (-F, -Cl, -Br, -I) which are DEACTIVATING yet ortho/para directing!",
            "Friedel-Crafts reactions FAIL on strongly deactivated rings (nitrobenzene) and aniline (which complexes with AlCl3 Lewis acid)."
        ],
        "common_traps": [
            "Applying peroxide anti-Markovnikov rule to HCl or HI (ONLY HBr shows peroxide effect!).",
            "Expecting Friedel-Crafts alkylation on nitrobenzene or aniline (neither works!)."
        ],
        "exam_tips": [
            "In Wurtz reaction (2RX + 2Na), only symmetrical even-carbon alkanes form cleanly; 3° alkyl halides undergo elimination instead!",
            "Kolbe electrolysis of RCOONa gives R-R + 2CO2 at ANODE and H2 + OH- at CATHODE (solution pH rises!)."
        ],
        "flashcards": [
            ("Why does the peroxide (anti-Markovnikov) effect occur ONLY with HBr and not with HCl or HI?", "Only for HBr are BOTH free-radical chain propagation steps exothermic; for HCl (2nd step) and HI (1st step) a step is endothermic."),
            ("How do you selectively reduce But-2-yne to cis-But-2-ene vs trans-But-2-ene?", "cis-But-2-ene: H2 / Pd-BaSO4 (Lindlar's catalyst). trans-But-2-ene: Na / liquid NH3 (Birch reduction)."),
            ("Why does Aniline NOT undergo Friedel-Crafts alkylation with CH3Cl / anhy. AlCl3?", "Basic aniline forms an acid-base salt with Lewis acid AlCl3, putting a strongly deactivating -NH2+AlCl3- group on the ring."),
            ("What products form upon reductive ozonolysis (O3 / Zn-H2O) of 2-methylbut-2-ene?", "Acetone (CH3COCH3) + Acetaldehyde (CH3CHO).")
        ],
        "mcqs": [
            ("Addition of HBr to propene in the presence of benzoyl peroxide yields primarily:",
             ["2-Bromopropane", "1-Bromopropane", "1,2-Dibromopropane", "Allyl bromide"], 1,
             "Kharasch peroxide effect proceeds via more stable 2° free radical, giving anti-Markovnikov 1-bromopropane.", "HBr + ROOR -> Anti-Markovnikov"),
            ("Which reagent converts But-2-yne selectively into trans-But-2-ene?",
             ["H2 / Pd-BaSO4", "Na / liquid NH3", "H2 / Ni", "Zn / HCl"], 1,
             "Dissolving-metal Birch reduction (Na / liq. NH3) gives anti-addition => trans-alkene.", "Birch vs Lindlar"),
            ("Which group is deactivating yet ortho/para-directing in electrophilic aromatic substitution?",
             ["-NO2", "-OH", "-Cl", "-CHO"], 2,
             "Halogens deactivate via strong -I effect while directing ortho/para via lone-pair +M resonance stabilization of the arenium ion.", "Halogen EAS exception")
        ]
    },
    # ===================== CLASS 12 PART 1 (lech101..lech105) =====================
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 1,
        "chapter_name": "Solutions",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech101.pdf",
        "diagram_key": "chem_colligative",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Henry's law, Raoult's law, ideal & non-ideal solutions (positive/negative azeotropes), four colligative properties (RLVP, ΔT_b, ΔT_f, osmotic pressure π), and van't Hoff factor i.",
        "formulas": [
            {"name": "Henry's & Raoult's Laws", "expression": "p = K_H χ  |  P_total = P_A° χ_A + P_B° χ_B", "units": "bar or atm"},
            {"name": "Boiling Elevation & Freezing Depression", "expression": "ΔT_b = i K_b m,  ΔT_f = i K_f m", "units": "K"},
            {"name": "Osmotic Pressure", "expression": "π = i C R T", "units": "atm or bar"},
            {"name": "van't Hoff Factor (Dissociation / Association)", "expression": "i = 1 + (n - 1)α  |  i = 1 + (1/n - 1)α", "units": "dimensionless"},
        ],
        "key_points": [
            "Higher Henry's constant K_H means LOWER gas solubility at a given pressure; K_H rises with T (cold water holds more dissolved O2!).",
            "Positive deviation from Raoult's law (Ethanol + Acetone, Ethanol + H2O): ΔH_mix > 0, ΔV_mix > 0, forms MINIMUM-boiling azeotrope.",
            "Negative deviation (Chloroform + Acetone via H-bonding, HNO3 + H2O): ΔH_mix < 0, ΔV_mix < 0, forms MAXIMUM-boiling azeotrope.",
            "Osmotic pressure π is the best colligative property for measuring molar masses of polymers/proteins (measurable at room T without denaturation).",
            "Benzoic acid dimerizes in benzene (i ≈ 0.5, observed molar mass doubles), while K4[Fe(CN)6] gives 5 ions (i = 5 for 100% dissociation)."
        ],
        "common_traps": [
            "Forgetting the van't Hoff factor i when comparing boiling/freezing points of 0.1 M urea (i=1), NaCl (i=2), BaCl2 (i=3), Al2(SO4)3 (i=5)!",
            "Thinking higher K_H means higher gas solubility (it is INVERSELY proportional!)."
        ],
        "exam_tips": [
            "Isotonic solutions have equal osmotic pressure: i1 C1 = i2 C2 at the same temperature.",
            "Remember blood cells shrink (crenate) in hypertonic (> 0.9% w/v NaCl) and swell/burst in hypotonic (< 0.9% NaCl) solutions."
        ],
        "flashcards": [
            ("Why do aquatic species feel more comfortable in cold water than warm water?", "Henry's constant K_H decreases at lower temperature, increasing dissolved oxygen solubility."),
            ("What kind of deviation and azeotrope does Chloroform + Acetone exhibit?", "Negative deviation (H-bond forms between CHCl3 and (CH3)2C=O), ΔH_mix < 0, forming a MAXIMUM-boiling azeotrope."),
            ("Which 0.1 M aqueous solution has the LOWEST freezing point: Glucose, NaCl, CaCl2, or Al2(SO4)3?", "Al2(SO4)3 (i = 5), giving the largest freezing-point depression ΔT_f = i K_f m."),
            ("Why is osmotic pressure preferred to determine molar mass of biomolecules?", "It gives large, accurate readings at room temperature even for dilute solutions, avoiding thermal denaturation.")
        ],
        "mcqs": [
            ("Which 0.01 M aqueous solution has the HIGHEST boiling point?",
             ["Urea", "NaCl", "Na2SO4", "K3[Fe(CN)6]"], 3,
             "i values: Urea=1, NaCl=2, Na2SO4=3, K3[Fe(CN)6]=4 => highest ΔT_b = i K_b m.", "ΔT_b = i K_b m"),
            ("A 0.1 M aqueous solution of a weak electrolyte AB is 40% ionized. Its van't Hoff factor i is:",
             ["1.4", "1.2", "0.6", "1.8"], 0,
             "n = 2 => i = 1 + (2 - 1)(0.4) = 1.4.", "i = 1 + (n-1)α"),
            ("An aqueous solution of 5% (w/v) cane sugar (M = 342) is isotonic with 1% (w/v) solution of substance X. Molar mass of X is:",
             ["68.4 g/mol", "171 g/mol", "34.2 g/mol", "136.8 g/mol"], 0,
             "C1 = C2 => 50/342 = 10/M_X => M_X = 342 / 5 = 68.4 g/mol.", "Isotonic: w1/M1 = w2/M2")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 2,
        "chapter_name": "Electrochemistry",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech102.pdf",
        "diagram_key": "chem_electrochemistry",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Galvanic cells, SHE, Nernst equation, ΔG° = -nFE°_cell, electrolytic conductance & Kohlrausch's law, Faraday's laws of electrolysis, and commercial batteries/fuel cells.",
        "formulas": [
            {"name": "Nernst Equation (298 K)", "expression": "E_cell = E°_cell - (0.0591 / n) log Q", "units": "V"},
            {"name": "Gibbs Energy & Equilibrium", "expression": "ΔG° = -n F E°_cell  |  E°_cell = (0.0591 / n) log K_c", "units": "J, V"},
            {"name": "Molar Conductivity & Kohlrausch", "expression": "Λ_m = 1000 κ / M,  Λ°_m = ν+ λ°+ + ν- λ°-", "units": "S cm^2 mol^-1"},
            {"name": "Faraday's First Law", "expression": "w = (E_eq × I × t) / 96500 = (M × Q) / (n F)", "units": "g"},
        ],
        "key_points": [
            "E° is an INTENSIVE property — NEVER add E° directly when combining two half-reactions to get a third! Add ΔG° = -nFE° instead!",
            "Upon dilution: conductivity κ DECREASES (fewer ions per cm^3), while molar conductivity Λ_m INCREASES (strongly for weak electrolytes via Ostwald's law).",
            "Faraday's constant F = 96487 ≈ 96500 C/mol equals the charge of 1 mole of electrons.",
            "In H2–O2 fuel cell: overall reaction 2H2 + O2 -> 2H2O, ~70% efficiency, pollution-free (used in Apollo space program).",
            "During lead storage battery DISCHARGE, H2SO4 is consumed (density falls) and PbSO4 forms at BOTH electrodes; charging reverses it."
        ],
        "common_traps": [
            "Adding E°1 + E°2 directly for Fe3+/Fe from Fe3+/Fe2+ and Fe2+/Fe (MUST use n3 E°3 = n1 E°1 + n2 E°2!).",
            "Saying conductivity κ increases with dilution (κ DECREASES; Λ_m INCREASES!)."
        ],
        "exam_tips": [
            "Memorize n3 E°3 = n1 E°1 + n2 E°2 — tested almost every year in JEE Main & NEET!",
            "In aqueous NaCl electrolysis, H2 is liberated at cathode (not Na) and Cl2 at anode (due to O2 overpotential)."
        ],
        "flashcards": [
            ("How do conductivity (κ) and molar conductivity (Λ_m) change upon dilution?", "κ DECREASES (fewer ions per unit volume), whereas Λ_m INCREASES for both strong and weak electrolytes."),
            ("Given E°(Cu2+/Cu) = +0.34 V and E°(Cu2+/Cu+) = +0.15 V, find E°(Cu+/Cu).", "2(0.34) = 1(0.15) + 1(E°) => E°(Cu+/Cu) = 0.68 - 0.15 = +0.53 V (add ΔG°, not E°!)."),
            ("How many Faradays are required to reduce 1 mole of MnO4- to Mn2+?", "5 Faradays (Mn goes from +7 to +2, gaining 5 electrons)."),
            ("How does Kohlrausch's Law determine Λ°_m of weak acetic acid (CH3COOH)?", "Λ°_m(CH3COOH) = Λ°_m(CH3COONa) + Λ°_m(HCl) - Λ°_m(NaCl).")
        ],
        "mcqs": [
            ("The charge required to deposit 27 g of Aluminium (M = 27) from molten Al2O3 is:",
             ["1 F", "2 F", "3 F", "6 F"], 2,
             "Al3+ + 3e- -> Al: 1 mol Al requires 3 mol e- = 3 Faradays.", "Q = n F"),
            ("Given Λ°_m for NaCl, HCl, and CH3COONa are 126, 426, and 91 S cm^2 mol^-1 respectively, Λ°_m of CH3COOH is:",
             ["391 S cm^2 mol^-1", "517 S cm^2 mol^-1", "209 S cm^2 mol^-1", "461 S cm^2 mol^-1"], 0,
             "Λ°_m(CH3COOH) = 91 + 426 - 126 = 391 S cm^2 mol^-1.", "Kohlrausch's Law"),
            ("If E°_cell = +0.295 V for a 2-electron reaction at 298 K, the equilibrium constant K_c is:",
             ["10^5", "10^10", "10^2", "10^20"], 1,
             "log K_c = n E° / 0.059 = 2(0.295)/0.059 = 10 => K_c = 10^10.", "E° = (0.059/n) log K")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 3,
        "chapter_name": "Chemical Kinetics",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech103.pdf",
        "diagram_key": "chem_kinetics",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Rate laws, order vs molecularity, zero & first-order integrated rate equations & half-lives, pseudo first-order reactions, Arrhenius equation, catalysis, and collision theory.",
        "formulas": [
            {"name": "Zero-Order Kinetics", "expression": "[R] = [R]_0 - kt,  t_1/2 = [R]_0 / (2k)", "units": "M s^-1"},
            {"name": "First-Order Kinetics", "expression": "k = (2.303 / t) log([R]_0 / [R]),  t_1/2 = 0.693 / k", "units": "s^-1"},
            {"name": "General nth-Order Half-Life", "expression": "t_1/2 ∝ [R]_0^(1 - n)", "units": "s"},
            {"name": "Arrhenius Equation", "expression": "k = A e^(-E_a / RT),  log(k2/k1) = (E_a / 2.303R)(1/T1 - 1/T2)", "units": "varies"},
        ],
        "key_points": [
            "Order is experimental (can be 0, fractional, negative); Molecularity is theoretical for an elementary step (always positive integer 1, 2, or 3, NEVER zero!).",
            "Units of rate constant k = (mol L^-1)^(1-n) s^-1 instantly reveal reaction order n!",
            "First-order golden shortcut: t_99.9% ≈ 10 × t_1/2; t_99% = 2 × t_90%; t_75% = 2 × t_50%; t_87.5% = 3 × t_50%!",
            "A catalyst lowers activation energy E_a equally for forward and reverse reactions without changing ΔH, ΔG, or K_eq.",
            "Pseudo first-order examples: acid hydrolysis of ethyl acetate and inversion of cane sugar (excess water stays constant)."
        ],
        "common_traps": [
            "Thinking half-life of a zero-order reaction is independent of concentration (ONLY 1st-order half-life is independent of [R]_0!).",
            "Saying a catalyst changes ΔH or equilibrium constant K."
        ],
        "exam_tips": [
            "Memorize 1st-order milestone ratios: t_75% = 2 t_50%, t_99% = 2 t_90%, t_99.9% = 10 t_50% — instant 5-second marks!",
            "Slope of ln k vs 1/T is -E_a / R; slope of log k vs 1/T is -E_a / (2.303 R)."
        ],
        "flashcards": [
            ("For a first-order reaction, how is t_99.9% related to half-life t_1/2?", "t_99.9% ≈ 10 × t_1/2 (since log(1000)/log(2) = 3 / 0.3010 ≈ 9.97)."),
            ("A rate constant has units L mol^-1 s^-1. What is the order of the reaction?", "Second order (n = 2), from units (mol L^-1)^(1-n) s^-1."),
            ("How does half-life t_1/2 depend on initial concentration [R]_0 for 0th, 1st, and 2nd order reactions?", "0th order: t_1/2 ∝ [R]_0. 1st order: independent. 2nd order: t_1/2 ∝ 1/[R]_0."),
            ("Why can molecularity NEVER be zero or fractional?", "Molecularity counts the actual integer number of molecules colliding simultaneously in an elementary step.")
        ],
        "mcqs": [
            ("A first-order reaction is 75% complete in 32 minutes. Time required for 50% completion is:",
             ["8 min", "16 min", "24 min", "4 min"], 1,
             "For 1st-order reactions, t_75% = 2 × t_50% => t_50% = 32/2 = 16 min.", "t_75% = 2 t_1/2"),
            ("The slope of the graph of ln k versus 1/T in the Arrhenius equation is:",
             ["-E_a / R", "-E_a / (2.303 R)", "+E_a / R", "-R / E_a"], 0,
             "ln k = ln A - (E_a / R)(1/T) => slope = -E_a / R.", "Arrhenius linear plot"),
            ("For a zero-order reaction, doubling the initial reactant concentration makes the half-life:",
             ["Half", "Unchanged", "Double", "Four times"], 2,
             "t_1/2 = [R]_0 / (2k) ∝ [R]_0 => doubles.", "t_1/2 = [R]_0 / (2k)")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 4,
        "chapter_name": "The d- and f-Block Elements",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech104.pdf",
        "diagram_key": "chem_d_f_block",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "3d transition series trends, variable oxidation states, magnetic moments, coloured ions, K2Cr2O7 & KMnO4 chemistry, Lanthanoid contraction, and Actinoids.",
        "formulas": [
            {"name": "Spin-Only Magnetic Moment", "expression": "μ = sqrt(n(n + 2)) BM", "units": "BM"},
            {"name": "Chromate-Dichromate Equilibrium", "expression": "2 CrO4^2- (Yellow) + 2 H+ <-> Cr2O7^2- (Orange) + H2O", "units": "pH shift"},
            {"name": "KMnO4 Oxidizing Equations", "expression": "MnO4- + 8H+ + 5e- -> Mn2+ + 4H2O (Acid)", "units": "redox"},
        ],
        "key_points": [
            "Zn, Cd, Hg have fully filled d^10 orbitals in both ground & common +2 states, so they are NOT true transition elements!",
            "Highest oxidation state in 3d series is +7 (Mn in MnO4-); Cu is the ONLY 3d metal with positive E°(M2+/M) = +0.34 V (does not liberate H2 from dilute acids!).",
            "Lanthanoid contraction (poor shielding of 4f electrons) causes 4d and 5d pairs (Zr/Hf, Nb/Ta, Mo/W) to have virtually identical atomic radii and makes Lu(OH)3 less basic than La(OH)3.",
            "Colours of KMnO4 (purple) and K2Cr2O7 (orange) arise from Ligand-to-Metal Charge Transfer (LMCT), NOT d-d transitions (both are d^0!).",
            "Eu2+ (4f^7) and Yb2+ (4f^14) are strong reducing agents; Ce4+ (4f^0) is a strong oxidizing agent."
        ],
        "common_traps": [
            "Attributing the intense purple colour of MnO4- to d-d transition (Mn(VII) is d^0 — it is CHARGE TRANSFER!).",
            "Thinking Cr2+ is a weaker reducing agent than Fe2+ (Cr2+ -> Cr3+ reaches stable half-filled t_2g^3, making Cr2+ a STRONG reducing agent!)."
        ],
        "exam_tips": [
            "Memorize Zr & Hf twin radii due to lanthanoid contraction, and Mischmetall (~95% lanthanoids + 5% Fe).",
            "In neutral/faintly alkaline medium, KMnO4 oxidizes I- to IO3- (iodate), whereas in acidic medium I- goes to I2!"
        ],
        "flashcards": [
            ("Why are KMnO4 (purple) and K2Cr2O7 (orange) deeply coloured despite having zero d-electrons (d^0)?", "Ligand-to-Metal Charge Transfer (LMCT) from O^2- to empty d-orbitals of Mn(VII) / Cr(VI)."),
            ("Why do Zirconium (4d) and Hafnium (5d) have almost identical atomic radii?", "Lanthanoid contraction caused by poor shielding of nuclear charge by intervening 4f electrons."),
            ("What does KMnO4 oxidize I- to in (a) acidic medium vs (b) neutral/faintly alkaline medium?", "(a) Acidic: I2.  (b) Neutral/alkaline: IO3- (iodate ion)."),
            ("Why is Cu+ unstable in aqueous solution, disproportionating to Cu2+ and Cu?", "The much more negative hydration enthalpy of Cu2+ more than compensates for Cu's high second ionization enthalpy.")
        ],
        "mcqs": [
            ("Which ion has a spin-only magnetic moment of 5.92 BM?",
             ["Fe2+", "Mn2+", "Cr3+", "Co2+"], 1,
             "sqrt(n(n+2)) = 5.92 => n = 5 unpaired electrons => Mn2+ (3d^5).", "μ = sqrt(n(n+2)) BM"),
            ("On adding NaOH to an orange aqueous solution of K2Cr2O7, the colour turns:",
             ["Green", "Yellow", "Purple", "Colourless"], 1,
             "Alkali shifts Cr2O7^2- (orange) + 2OH- -> 2CrO4^2- (yellow) + H2O.", "pH-dependent chromate equilibrium"),
            ("Which lanthanoid ion is a well-known strong oxidizing agent in volumetric analysis?",
             ["Eu2+", "Ce4+", "Yb2+", "Gd3+"], 1,
             "Ce4+ (4f^0) readily reduces to stable Ce3+ (E° = +1.74 V).", "Lanthanoid +4/+2 stability")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 5,
        "chapter_name": "Coordination Compounds",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech105.pdf",
        "diagram_key": "chem_cft",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Werner's theory, IUPAC naming, chelating/ambidentate ligands, structural & stereoisomerism, Valence Bond Theory (inner vs outer orbital), Crystal Field Theory (Δ_o vs Δ_t), and metal carbonyl synergic bonding.",
        "formulas": [
            {"name": "Octahedral CFSE", "expression": "CFSE = (-0.4 n_t2g + 0.6 n_eg) Δ_o + m P", "units": "Δ_o"},
            {"name": "Tetrahedral vs Octahedral Splitting", "expression": "Δ_t = (4 / 9) Δ_o", "units": "energy"},
            {"name": "Spectrochemical Series", "expression": "I- < Br- < Cl- < F- < OH- < H2O < NH3 < en < CN- < CO", "units": "Δ_o order"},
        ],
        "key_points": [
            "Strong-field ligands (CO, CN-, en, NH3) cause Δ_o > P (pairing energy) -> low-spin inner-orbital (d^2sp^3) complexes.",
            "Weak-field ligands (halides, H2O) cause Δ_o < P -> high-spin outer-orbital (sp^3d^2) complexes.",
            "Classic Ni2+ (d^8) trio: [Ni(CN)4]^2- = dsp^2 square planar DIAMAGNETIC; [NiCl4]^2- = sp^3 tetrahedral PARAMAGNETIC (2 unpaired); [Ni(CO)4] (Ni^0, d^10) = sp^3 tetrahedral DIAMAGNETIC!",
            "Tetrahedral complexes are ALWAYS high-spin because Δ_t = (4/9)Δ_o is always smaller than pairing energy P.",
            "Metal carbonyls (M-CO) gain extra stability via synergic π-backbonding (filled metal d -> empty π* of CO), shortening M-C bond and lengthening C-O bond."
        ],
        "common_traps": [
            "Calling [Ni(CO)4] square planar (Ni is in 0 oxidation state, 3d^10 -> sp^3 TETRAHEDRAL and diamagnetic!).",
            "Thinking trans-[Co(en)2Cl2]+ is optically active (it has a plane of symmetry -> optically INACTIVE; only the cis-isomer is optically active!)."
        ],
        "exam_tips": [
            "Remember facial (fac) & meridional (mer) geometrical isomerism occurs specifically in [Ma3b3] octahedral complexes!",
            "Ambidentate ligands causing linkage isomerism: NO2-/ONO-, SCN-/NCS-, CN-/NC-."
        ],
        "flashcards": [
            ("Compare the geometry and magnetism of [Ni(CN)4]^2-, [NiCl4]^2-, and [Ni(CO)4].", "[Ni(CN)4]^2-: dsp^2 square planar, diamagnetic. [NiCl4]^2-: sp^3 tetrahedral, paramagnetic (2 e-). [Ni(CO)4]: sp^3 tetrahedral, diamagnetic."),
            ("What is the relation between tetrahedral splitting Δ_t and octahedral splitting Δ_o?", "Δ_t = (4/9) Δ_o, so tetrahedral complexes are practically always high-spin."),
            ("Which geometrical isomer of [Co(en)2Cl2]+ exhibits optical isomerism?", "Only the cis-isomer (d and l forms); the trans-isomer is symmetric and optically inactive."),
            ("How does π-backbonding affect the C–O bond strength in metal carbonyls?", "Donation of metal d-electrons into CO's antibonding π* orbital strengthens M–C while WEAKENING (lengthening) the C–O bond.")
        ],
        "mcqs": [
            ("Which complex is an inner-orbital, diamagnetic octahedral complex?",
             ["[CoF6]^3-", "[Co(NH3)6]^3+", "[Ni(NH3)6]^2+", "[Fe(H2O)6]^2+"], 1,
             "Co3+ is d^6; strong field NH3 pairs all 6 electrons in t_2g^6 => d^2sp^3 inner-orbital & diamagnetic.", "CFT pairing for Co3+ (d6)"),
            ("The number of ions produced in aqueous solution by one formula unit of [Co(NH3)5Cl]Cl2 is:",
             ["2", "3", "4", "6"], 1,
             "Dissociates into 1 [Co(NH3)5Cl]^2+ cation + 2 Cl- anions = 3 ions total.", "Werner secondary vs primary valency"),
            ("Which complex exhibits facial (fac) and meridional (mer) isomerism?",
             ["[Co(NH3)4Cl2]+", "[Co(NH3)3(NO2)3]", "[Co(en)3]^3+", "[Pt(NH3)2Cl2]"], 1,
             "Octahedral [Ma3b3] complexes show fac-mer geometrical isomerism.", "Ma3b3 -> fac/mer")
        ]
    },
    # ===================== CLASS 12 PART 2 (lech201..lech205) =====================
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 6,
        "chapter_name": "Haloalkanes and Haloarenes",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech201.pdf",
        "diagram_key": "chem_sn1_sn2",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Finkelstein & Swarts halide exchange, SN1 vs SN2 mechanisms & stereochemistry, Zaitsev β-elimination, ambident nucleophiles (KCN vs AgCN), and haloarene EAS & Wurtz-Fittig.",
        "formulas": [
            {"name": "SN2 Reactivity Order", "expression": "CH3X > 1° > 2° > 3°  (Polar aprotic, 100% Walden inversion)", "units": "order"},
            {"name": "SN1 Reactivity Order", "expression": "3° > 2° > 1° > CH3X  (Polar protic, racemization)", "units": "order"},
            {"name": "Leaving Group Order", "expression": "R-I > R-Br > R-Cl > R-F", "units": "order"},
        ],
        "key_points": [
            "Finkelstein reaction (NaI / dry acetone) makes R-I; Swarts reaction (AgF / Hg2F2 / SbF3) makes R-F.",
            "Ambident nucleophiles: KCN (ionic) yields R-CN (nitrile), whereas AgCN (covalent) yields R-NC (isocyanide)! Similarly KNO2 -> R-ONO vs AgNO2 -> R-NO2.",
            "Aryl & vinyl halides are unreactive to SN1/SN2 due to partial double-bond C-X resonance, sp^2 carbon electronegativity, and unstable phenyl cation.",
            "With alcoholic KOH, haloalkanes undergo dehydrohalogenation (E2) following Zaitsev's rule (more substituted alkene is major); aqueous KOH gives substitution (alcohol).",
            "Chloroform slowly oxidizes in air & sunlight into poisonous phosgene (COCl2), hence stored in dark filled bottles with 1% ethanol."
        ],
        "common_traps": [
            "Confusing aqueous KOH (nucleophilic substitution -> alcohol) with alcoholic KOH (β-elimination -> alkene)!",
            "Swapping KCN (-> R-CN) and AgCN (-> R-NC) products."
        ],
        "exam_tips": [
            "Benzylic and allylic halides react RAPIDLY via BOTH SN1 (resonance-stabilized carbocation) and SN2 (stabilized transition state)!",
            "Darzens process (R-OH + SOCl2) is the best method for pure R-Cl because SO2 and HCl escape as gases."
        ],
        "flashcards": [
            ("Why does R-X give a nitrile (R-CN) with KCN but an isocyanide (R-NC) with AgCN?", "KCN is ionic so attack happens via softer/richer carbon atom; AgCN is covalent so only the nitrogen lone pair is free to attack."),
            ("Why are haloarenes (chlorobenzene) extremely reluctant toward nucleophilic substitution?", "Partial double-bond C-Cl character via resonance, sp2-hybridized carbon, and instability of phenyl cation."),
            ("What differentiates Finkelstein reaction from Swarts reaction?", "Finkelstein (NaI/acetone) prepares alkyl IODIDES; Swarts (AgF/SbF3) prepares alkyl FLUORIDES."),
            ("Why is Chloroform stored in dark-coloured bottles filled to the brim?", "To exclude light and air, preventing oxidation to deadly phosgene gas (COCl2).")
        ],
        "mcqs": [
            ("Which alkyl halide undergoes SN1 hydrolysis most rapidly?",
             ["CH3Cl", "CH3CH2Cl", "(CH3)2CHCl", "(CH3)3C-Br"], 3,
             "(CH3)3C-Br forms the most stable 3° carbocation and has the better leaving group Br-.", "3° carbocation + Br-"),
            ("Reaction of ethyl bromide with AgCN yields predominantly:",
             ["Propanenitrile", "Ethyl isocyanide", "Ethanol", "Ethene"], 1,
             "Covalent AgCN attacks through the lone pair on N, forming ethyl isocyanide (CH3CH2NC).", "AgCN -> R-NC"),
            ("In the presence of electron-withdrawing -NO2 groups at ortho and para positions, nucleophilic substitution on chlorobenzene:",
             ["Becomes slower", "Becomes much faster", "Stops completely", "Changes to free radical"], 1,
             "-NO2 at o/p stabilizes the anionic Meisenheimer intermediate via -M effect (e.g., 2,4,6-trinitrochlorobenzene hydrolyzes in warm water!).", "SNAr activation")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 7,
        "chapter_name": "Alcohols, Phenols and Ethers",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech202.pdf",
        "diagram_key": "chem_benzene",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Hydroboration-oxidation, Lucas test, Phenol acidity, Kolbe & Reimer-Tiemann reactions, Cumene process, Williamson ether synthesis, and HI cleavage of unsymmetrical ethers.",
        "formulas": [
            {"name": "Lucas Test (conc. HCl + anhy. ZnCl2)", "expression": "3°: Immediate turbidity | 2°: 5 min | 1°: No turbidity at room T", "units": "test"},
            {"name": "Williamson Ether Synthesis (SN2)", "expression": "R-O- Na+ (can be 3°) + R'-X (MUST be 1°)", "units": "rule"},
            {"name": "Phenol Key Named Reactions", "expression": "Kolbe (CO2/NaOH -> Salicylic acid) | Reimer-Tiemann (CHCl3/NaOH -> Salicylaldehyde)", "units": "named"},
        ],
        "key_points": [
            "Hydroboration-oxidation (B2H6 / H2O2, OH-) adds H2O to alkenes in an ANTI-Markovnikov, syn-addition fashion without carbocation rearrangement!",
            "Phenol is far more acidic than alcohols because the phenoxide ion is resonance-stabilized; electron-withdrawing groups (-NO2) boost acidity (Picric acid pK_a ≈ 0.4!).",
            "In Reimer-Tiemann reaction, the attacking electrophile is neutral dichlorocarbene (:CCl2)!",
            "To prepare tert-butyl methyl ether via Williamson synthesis, react Sodium tert-butoxide + CH3Br (NOT tert-butyl bromide + NaOCH3, which gives isobutene via E2!).",
            "HI cleavage of ethers: if one group forms a stable 3° or benzyl carbocation, it goes via SN1 giving 3°-I + 1°-OH; otherwise SN2 puts I on the smaller alkyl group!"
        ],
        "common_traps": [
            "Using 3° alkyl halide in Williamson ether synthesis (gives alkene via elimination, NOT ether!).",
            "Putting I on methyl in tert-butyl methyl ether + cold HI (it goes SN1 -> tert-butyl iodide + methanol!)."
        ],
        "exam_tips": [
            "PCC (Pyridinium Chlorochromate) cleanly stops 1° alcohol oxidation at the ALDEHYDE stage (unlike KMnO4/K2Cr2O7 which go to carboxylic acid).",
            "Phenol + Br2 water gives white ppt of 2,4,6-tribromophenol; Phenol + Br2 in CS2 (non-polar) gives mono-brominated p-bromophenol!"
        ],
        "flashcards": [
            ("What is the electrophile in the Reimer-Tiemann reaction of phenol with CHCl3 / NaOH?", "Dichlorocarbene (:CCl2), a neutral electron-deficient intermediate."),
            ("What products form when tert-butyl methyl ether reacts with 1 equivalent of HI?", "(CH3)3C-I + CH3OH (SN1 pathway via stable tert-butyl carbocation!)."),
            ("How does Phenol react differently with Br2 in water vs Br2 in CS2?", "In polar H2O, phenoxide forms rapidly -> 2,4,6-tribromophenol (white ppt). In non-polar CS2 -> monobrominated p-bromophenol (major)."),
            ("Which reagents best convert a 1° alcohol into an aldehyde without over-oxidation?", "PCC (Pyridinium Chlorochromate) in CH2Cl2, or Cu at 573 K.")
        ],
        "mcqs": [
            ("The reaction of (CH3)3C-O-CH3 with HI yields:",
             ["(CH3)3C-OH + CH3I", "(CH3)3C-I + CH3OH", "(CH3)3C-I + CH3I", "(CH3)2C=CH2 + CH3OH"], 1,
             "Protonated ether cleaves via stable 3° carbocation (SN1), giving tert-butyl iodide and methanol.", "SN1 ether cleavage"),
            ("Which reagent converts phenol into salicylaldehyde?",
             ["CO2 / NaOH, H+", "CHCl3 / aq. NaOH, H+", "Zn dust", "conc. HNO3"], 1,
             "Reimer-Tiemann reaction introduces an ortho -CHO group using CHCl3 + aq. NaOH.", "Reimer-Tiemann"),
            ("Among the following, which is the STRONGEST acid?",
             ["Ethanol", "Phenol", "p-Cresol", "p-Nitrophenol"], 3,
             "-NO2 at para stabilizes phenoxide strongly via both -M and -I effects.", "Phenol acidity")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 8,
        "chapter_name": "Aldehydes, Ketones and Carboxylic Acids",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech203.pdf",
        "diagram_key": "chem_carbonyls",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Rosenmund/Stephen/Etard syntheses, nucleophilic addition reactivity, Tollens/Fehling/Iodoform tests, Aldol & Cannizzaro reactions, Clemmensen/Wolff-Kishner, and HVZ carboxylic acid chemistry.",
        "formulas": [
            {"name": "Carbonyl Nucleophilic Reactivity", "expression": "HCHO > CH3CHO > RCHO > CH3COCH3 > R2CO", "units": "order"},
            {"name": "Iodoform Test Positive Groups", "expression": "CH3-CO-  or  CH3-CH(OH)-  (Ethanal, Acetone, Ethanol, 2-Propanol)", "units": "yellow CHI3"},
            {"name": "Carboxylic Acid Strength", "expression": "CF3COOH > CCl3COOH > HCOOH > PhCOOH > CH3COOH", "units": "pKa order"},
        ],
        "key_points": [
            "Aldehydes are MORE reactive than ketones toward nucleophilic addition due to less steric crowding and weaker +I electron donation.",
            "Aldol condensation requires at least one α-H (dil. NaOH); Cannizzaro disproportionation requires ZERO α-H (HCHO, PhCHO, (CH3)3C-CHO with conc. NaOH).",
            "Tollens' reagent reduces ALL aldehydes (aliphatic & aromatic) to a silver mirror; Fehling's solution reduces ONLY aliphatic aldehydes (NOT benzaldehyde!).",
            "Clemmensen (Zn-Hg/conc. HCl) works for base-sensitive compounds; Wolff-Kishner (NH2NH2/KOH) works for acid-sensitive compounds — both reduce C=O to CH2.",
            "Hell-Volhard-Zelinsky (HVZ: X2 / red P) selectively halogenates the α-carbon of carboxylic acids possessing an α-hydrogen."
        ],
        "common_traps": [
            "Saying Benzaldehyde gives a positive Fehling's test (it gives Tollens' silver mirror, NEVER Fehling's red ppt!).",
            "Choosing Clemmensen reduction for an alcohol/alkene-containing ketone (strong HCl will dehydrate/add to the alkene; use Wolff-Kishner!)."
        ],
        "exam_tips": [
            "Ethanol and Ethanal are the ONLY 1° alcohol and aldehyde that give a positive Iodoform test!",
            "Formic acid (HCOOH) is stronger than benzoic acid and reduces Tollens' reagent because it hides an aldehyde-like -CHO moiety!"
        ],
        "flashcards": [
            ("How do you chemically distinguish Propanal from Benzaldehyde?", "Fehling's test! Aliphatic propanal gives a reddish-brown Cu2O precipitate, whereas aromatic benzaldehyde does NOT react."),
            ("Which carbonyl compounds undergo Cannizzaro reaction instead of Aldol condensation?", "Aldehydes lacking any α-hydrogen (e.g., HCHO, PhCHO, (CH3)3C-CHO) in concentrated NaOH."),
            ("Which reagent converts an acid chloride (RCOCl) selectively into an aldehyde (RCHO)?", "H2 / Pd-BaSO4 (Rosenmund reduction)."),
            ("Why is Wolff-Kishner reduction chosen over Clemmensen reduction if the molecule contains an -OH group?", "Clemmensen uses conc. HCl which would substitute/dehydrate the -OH group; Wolff-Kishner runs in basic medium.")
        ],
        "mcqs": [
            ("Which of the following gives a positive Iodoform test?",
             ["Methanol", "Propan-1-ol", "Pentan-3-one", "Pentan-2-one"], 3,
             "Pentan-2-one has a CH3-CO- methyl ketone group required for haloform reaction.", "Iodoform test group"),
            ("Formaldehyde treated with 50% NaOH yields:",
             ["Aldol", "Methanol + Sodium formate", "Ethanol + Sodium acetate", "Formic acid only"], 1,
             "HCHO lacks α-H, so it undergoes Cannizzaro disproportionation to CH3OH and HCOONa.", "Cannizzaro reaction"),
            ("Benzaldehyde does NOT respond to:",
             ["Tollens' test", "2,4-DNP test", "Fehling's test", "Cannizzaro reaction"], 2,
             "Aromatic aldehydes are not oxidized by mild Fehling's reagent.", "Fehling's limitation")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 9,
        "chapter_name": "Amines",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech204.pdf",
        "diagram_key": "chem_amines_diazonium",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Gabriel phthalimide & Hofmann bromamide synthesis, gas vs aqueous basicity order, Hinsberg & carbylamine tests, aniline EAS protection, and diazonium salt Sandmeyer/coupling chemistry.",
        "formulas": [
            {"name": "Aqueous Methylamine Basicity", "expression": "(CH3)2NH > CH3NH2 > (CH3)3N > NH3", "units": "2° > 1° > 3°"},
            {"name": "Aqueous Ethylamine Basicity", "expression": "(C2H5)2NH > (C2H5)3N > C2H5NH2 > NH3", "units": "2° > 3° > 1°"},
            {"name": "Gas-Phase Basicity", "expression": "3° > 2° > 1° > NH3  (Pure +I effect)", "units": "gas phase"},
        ],
        "key_points": [
            "Hofmann bromamide degradation (RCONH2 + Br2 + 4NaOH -> RNH2) produces a 1° amine with ONE FEWER carbon atom.",
            "Gabriel phthalimide synthesis yields ONLY pure 1° ALIPHATIC amines (cannot make aniline because aryl halides resist SN2!).",
            "Carbylamine test (CHCl3 + alc. KOH -> foul-smelling isocyanide R-NC) is given exclusively by 1° amines (aliphatic AND aromatic).",
            "Hinsberg reagent (PhSO2Cl): 1° amine gives alkali-soluble sulphonamide; 2° gives alkali-insoluble sulphonamide; 3° does not react.",
            "Nitration of aniline in conc. HNO3/H2SO4 yields an unexpected 47% META-nitroaniline because protonated anilinium (-NH3+) is strongly meta-directing!"
        ],
        "common_traps": [
            "Using gas-phase basicity (3° > 2° > 1°) for aqueous methyl/ethyl amines (memorize 213 for Methyl, 231 for Ethyl!).",
            "Thinking Gabriel phthalimide can synthesize Aniline (it CANNOT!)."
        ],
        "exam_tips": [
            "Mnemonic for aqueous amine basicity: Methyl = 2-1-3, Ethyl = 2-3-1! Never miss a NEET/JEE basicity question again!",
            "To prepare pure p-bromoaniline or p-nitroaniline, first protect -NH2 by acetylation to acetanilide, substitute, then hydrolyze."
        ],
        "flashcards": [
            ("What is the exact basicity order of methylamines vs ethylamines in AQUEOUS solution?", "Methyl: 2° > 1° > 3° > NH3 (213). Ethyl: 2° > 3° > 1° > NH3 (231)."),
            ("Why does direct nitration of aniline produce 47% meta-nitroaniline despite -NH2 being ortho/para-directing?", "In strongly acidic nitrating mix, aniline protonates to the meta-directing anilinium ion (C6H5-NH3+)."),
            ("Which reagent distinguishes 1°, 2°, and 3° amines in a single lab protocol?", "Hinsberg's reagent (benzenesulphonyl chloride, C6H5SO2Cl) + KOH."),
            ("What converts Benzene Diazonium Chloride cleanly into Benzene (C6H6)?", "Hypophosphorous acid (H3PO2 + H2O) or Ethanol (CH3CH2OH).")
        ],
        "mcqs": [
            ("Which amine CANNOT be prepared by Gabriel phthalimide synthesis?",
             ["Ethylamine", "Benzylamine", "Aniline", "n-Propylamine"], 2,
             "Aryl halides do not undergo SN2 nucleophilic substitution with potassium phthalimide.", "Gabriel SN2 limitation"),
            ("The strongest base in aqueous solution among the following is:",
             ["CH3NH2", "(CH3)2NH", "(CH3)3N", "C6H5NH2"], 1,
             "Dimethylamine (2°) maximizes combined +I inductive effect and H-bonding solvation (2 > 1 > 3).", "Methyl aqueous 213 rule"),
            ("Carbylamine test (CHCl3 + alc. KOH) is positive for:",
             ["Only 1° aliphatic amines", "All 1° amines (aliphatic & aromatic)", "2° amines", "3° amines"], 1,
             "Both aliphatic and aromatic 1° amines form foul-smelling isocyanides R-NC.", "Carbylamine test")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "12", "chapter_number": 10,
        "chapter_name": "Biomolecules",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lech205.pdf",
        "diagram_key": "chem_biomolecules",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Monosaccharides (glucose cyclic hemiacetals, anomers), disaccharides (sucrose non-reducing), polysaccharides, amino acid zwitterions, protein structures, vitamins, and DNA/RNA nucleic acids.",
        "formulas": [
            {"name": "Glucose Anomers & Mutarotation", "expression": "α-D-Glucose (+111°) <-> Equilibrium (+52.5°) <-> β-D-Glucose (+19°)", "units": "rotation"},
            {"name": "Glycosidic Linkages", "expression": "Sucrose: α-C1(Glu)-β-C2(Fru) | Maltose: α-1,4 | Lactose: β-1,4", "units": "bond"},
            {"name": "DNA Base Pairing", "expression": "A = T (2 H-bonds),  G ≡ C (3 H-bonds)", "units": "H-bonds"},
        ],
        "key_points": [
            "Sucrose is a NON-REDUCING disaccharide because BOTH anomeric carbons (C1 of α-glucose and C2 of β-fructose) are locked in the glycosidic bond (Maltose & Lactose ARE reducing!).",
            "All natural α-amino acids EXCEPT Glycine are optically active (L-configuration); Essential amino acids (PVT TIM HALL) must come from diet.",
            "Denaturation of proteins destroys 2° and 3° structures (coagulating egg white), while leaving the 1° covalent peptide sequence INTACT!",
            "Fat-soluble vitamins: A, D, E, K (stored in liver/adipose); Water-soluble: B-complex & C (except B12, must be supplied regularly).",
            "Nucleoside = Base + Pentose Sugar; Nucleotide = Base + Sugar + Phosphate (linked by 3'-5' phosphodiester bonds)."
        ],
        "common_traps": [
            "Calling Fructose a non-reducing sugar (Fructose IS a reducing sugar — it tautomerizes to glucose/mannose in basic Tollens'/Fehling's!).",
            "Saying protein denaturation breaks peptide bonds (1° structure stays intact!)."
        ],
        "exam_tips": [
            "Memorize vitamin deficiencies: A (Xerophthalmia/night blindness), B1 (Beriberi), B12 (Pernicious anemia), C (Scurvy), D (Rickets), K (Delayed blood clotting).",
            "Amylose (water-soluble, unbranched α-1,4) makes 15–20% of starch; Amylopectin (water-insoluble, branched α-1,4 & α-1,6) makes 80–85%."
        ],
        "flashcards": [
            ("Why is Sucrose a non-reducing sugar whereas Maltose and Lactose are reducing sugars?", "In sucrose, the reducing hemiacetal/hemiketal groups of both glucose (C1) and fructose (C2) are tied up in the glycosidic bond."),
            ("Which α-amino acid is optically INACTIVE?", "Glycine (H2N-CH2-COOH), because its α-carbon has two identical H atoms (no chiral center)."),
            ("What happens to primary, secondary, and tertiary structures when a protein is denatured?", "2° and 3° structures unfold and lose biological activity, while the 1° amino acid sequence remains completely intact."),
            ("What is the exact structural difference between a Nucleoside and a Nucleotide?", "Nucleoside = Nitrogenous Base + Pentose Sugar. Nucleotide = Nucleoside + Phosphate group.")
        ],
        "mcqs": [
            ("Which of the following is a NON-REDUCING disaccharide?",
             ["Maltose", "Lactose", "Sucrose", "Cellobiose"], 2,
             "Both anomeric carbons (C1 of glucose, C2 of fructose) participate in sucrose's glycosidic linkage.", "Sucrose C1-C2 linkage"),
            ("Deficiency of Vitamin B12 causes:",
             ["Scurvy", "Rickets", "Pernicious anaemia", "Beriberi"], 2,
             "Vitamin B12 (cyanocobalamin, containing Cobalt!) deficiency produces pernicious anaemia.", "Vitamin deficiency table"),
            ("During denaturation of proteins, which structural level remains unaffected?",
             ["Primary structure", "Secondary structure", "Tertiary structure", "Quaternary structure"], 0,
             "Covalent peptide bonds (1° structure) are not cleaved during thermal/pH denaturation.", "Protein denaturation")
        ]
    },
    # ===================== CHEMISTRY ENTRANCE / BSc-MSc DUAL (3 Bridge Chapters) =====================
    {
        "subject": "Chemistry", "class_level": "Entrance", "chapter_number": 11,
        "chapter_name": "The p-Block Elements (Groups 13–18 General Trends & Anomalies)",
        "pdf_url": "https://ncert.nic.in/exemplar-problems.php",
        "diagram_key": "chem_periodic_trends",
        "exam_tags": ["JEE Main", "JEE Advanced", "NEET", "IISER", "NEST", "BSc-MSc Dual"],
        "summary": "Inert pair effect across Groups 13–15, anomalous 2nd-period pπ-pπ bonding, Boric acid/Diborane 3c-2e bonds, Oxoacids of P/S/Cl, Interhalogens, and Xenon fluorides.",
        "formulas": [
            {"name": "Inert Pair Stability Down Groups", "expression": "Tl+ > Tl3+  |  Pb2+ > Pb4+  |  Bi3+ > Bi5+", "units": "OS order"},
            {"name": "Halogen Oxoacid Acid Strength", "expression": "HOCl < HClO2 < HClO3 < HClO4", "units": "pKa order"},
            {"name": "Hydride Acid Strength (Grp 16 & 17)", "expression": "H2O < H2S < H2Se < H2Te  |  HF < HCl < HBr < HI", "units": "bond length"},
        ],
        "key_points": [
            "Still heavily tested in JEE Main, JEE Advanced, NEET, and IISER! Focus on inert pair effect, hydride boiling points (H2O, NH3, HF spike due to H-bonding), and oxoacid basicities.",
            "Phosphorus oxoacid basicities: H3PO2 (monobasic, 2 P-H bonds, strong reducer!), H3PO3 (dibasic, 1 P-H bond), H3PO4 (tribasic, 0 P-H bonds).",
            "Boric acid H3BO3 is a weak MONOBASIC Lewis acid (accepts OH- from H2O -> [B(OH)4]- + H+), NOT a proton donor!",
            "Diborane (B2H6) has 4 terminal 2c-2e B-H bonds and 2 bridging 3c-2e banana B-H-B bonds (sp3 boron).",
            "Xenon fluoride hydrolysis: XeF6 + 3H2O -> XeO3 (explosive pyramidal) + 6HF; partial hydrolysis gives XeOF4 (square pyramidal)."
        ],
        "common_traps": [
            "Calling H3PO3 a tribasic acid (it has only TWO P-OH groups and one P-H bond -> DIBASIC!).",
            "Thinking H3BO3 donates 3 protons (it is a MONOBASIC Lewis acid!)."
        ],
        "exam_tips": [
            "Group 16 boiling point order: H2O >> H2Te > H2Se > H2S (NOT monotonic because H2O has strong H-bonds!).",
            "Group 15 boiling point order: BiH3 > SbH3 > NH3 > AsH3 > PH3!"
        ],
        "flashcards": [
            ("What are the basicities of H3PO2, H3PO3, and H3PO4?", "H3PO2 = 1 (monobasic, 2 P-H), H3PO3 = 2 (dibasic, 1 P-H), H3PO4 = 3 (tribasic, 0 P-H). Only -OH hydrogens are ionizable!"),
            ("Why is Boric Acid (H3BO3) classified as a monobasic Lewis acid?", "It accepts one OH- lone pair from water to form [B(OH)4]- + H+, rather than donating its own H+."),
            ("Why is PbCl4 a strong oxidizing agent whereas SnCl2 is a strong reducing agent?", "Inert pair effect makes Pb2+ far more stable than Pb4+, while Sn4+ is more stable than Sn2+."),
            ("What types of bonds exist in Diborane (B2H6)?", "Four coplanar 2-center-2-electron terminal B-H bonds and two perpendicular 3-center-2-electron (banana) B-H-B bridges.")
        ],
        "mcqs": [
            ("The basicity of orthophosphorous acid (H3PO3) is:",
             ["1", "2", "3", "4"], 1,
             "H3PO3 has one P=O, one P-H, and two P-OH bonds => dibasic (basicity = 2).", "Count P-OH bonds"),
            ("Which compound is the strongest oxidizing agent due to the inert pair effect?",
             ["GeCl4", "SnCl4", "PbCl4", "SiCl4"], 2,
             "Pb4+ eagerly reduces to stable Pb2+ because 6s^2 electrons resist bonding (inert pair effect).", "Inert pair effect"),
            ("The correct order of acid strength of halogen oxoacids is:",
             ["HClO4 > HClO3 > HClO2 > HOCl", "HOCl > HClO2 > HClO3 > HClO4", "HClO3 > HClO4 > HClO2 > HOCl", "HClO2 > HOCl > HClO3 > HClO4"], 0,
             "More terminal =O atoms better delocalize negative charge in the conjugate base (ClO4- most stable).", "Oxoacid stability")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "Entrance", "chapter_number": 12,
        "chapter_name": "Qualitative Salt Analysis & Volumetric Titrations (JEE / NEET Practical)",
        "pdf_url": "https://ncert.nic.in/exemplar-problems.php",
        "diagram_key": "chem_redox",
        "exam_tags": ["JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Cation group separation (HCl, H2S, NH4OH, (NH4)2CO3), Chromyl chloride test, Brown Ring nitrate test, Nessler's reagent, Borax bead & flame colours, and iodometric titrations.",
        "formulas": [
            {"name": "Brown Ring Complex (NO3-)", "expression": "[Fe(H2O)5(NO)]^2+  (Fe in +1 OS, NO+, 3 unpaired e-)", "units": "complex"},
            {"name": "Chromyl Chloride Test (Cl-)", "expression": "4NaCl + K2Cr2O7 + 6H2SO4 -> 2CrO2Cl2 (red vapour) + ...", "units": "test"},
            {"name": "Iodometric Hypo Reaction", "expression": "I2 + 2 S2O3^2- -> 2 I- + S4O6^2-", "units": "titration"},
        ],
        "key_points": [
            "Cation Group Reagents: Grp I (dil. HCl: Pb2+, Ag+, Hg2^2+), Grp II (H2S + dil. HCl: Cu2+, Bi3+, Cd2+, As3+, Sb3+, Sn2+), Grp III (NH4OH + NH4Cl: Fe3+, Al3+, Cr3+), Grp IV (H2S + NH4OH: Zn2+, Mn2+, Co2+, Ni2+), Grp V ((NH4)2CO3: Ba2+, Sr2+, Ca2+).",
            "Chromyl chloride test (red vapours of CrO2Cl2) is positive for ionic chlorides (NaCl, KCl) but FAILS for covalent chlorides (AgCl, HgCl2, PbCl2, SnCl2)!",
            "Nessler's reagent (alkaline K2[HgI4]) produces a brown precipitate of Iodide of Millon's base with NH4+ / NH3.",
            "Potassium ferrocyanide K4[Fe(CN)6] gives Prussian Blue with Fe3+ and Chocolate-brown precipitate Cu2[Fe(CN)6] with Cu2+.",
            "Flame test colours: Na (Golden yellow), K (Lilac/violet), Ca (Brick red), Sr (Crimson red), Ba (Apple green), Cu (Blue-green)."
        ],
        "common_traps": [
            "Reporting Fe in +2 state in Brown Ring [Fe(H2O)5NO]^2+ (modern spectroscopy/NCERT confirms Fe is +1 with NO+ ligand, μ = 3.87 BM!).",
            "Thinking AgCl or HgCl2 gives a positive chromyl chloride test (they are too covalent — NO red vapours!)."
        ],
        "exam_tips": [
            "In Group III precipitation, NH4Cl is added BEFORE NH4OH to suppress [OH-] via common ion effect so Group IV hydroxides (Zn, Mn) don't precipitate prematurely!",
            "Ni2+ + Dimethylglyoxime (DMG) in NH4OH gives bright Rosy-Red chelate precipitate!"
        ],
        "flashcards": [
            ("Which chlorides do NOT give the Chromyl Chloride test?", "Covalent/insoluble chlorides: AgCl, Hg2Cl2, HgCl2, PbCl2, and SnCl2."),
            ("What is the formula and Iron oxidation state of the Brown Ring complex for Nitrate (NO3-)?", "[Fe(H2O)5(NO)]^2+, with Fe in +1 oxidation state (3 unpaired electrons, μ ≈ 3.87 BM) and NO+."),
            ("What reagent gives a rosy-red precipitate specifically with Ni2+ ions?", "Dimethylglyoxime (DMG) in ammoniacal medium -> [Ni(DMG)2] square planar chelate."),
            ("Why is NH4Cl added alongside NH4OH in Group III cation analysis?", "Common ion effect (NH4+) suppresses ionization of NH4OH so only low-K_sp Group III hydroxides (Fe3+, Al3+, Cr3+) precipitate.")
        ],
        "mcqs": [
            ("Which salt fails to give red vapours in the Chromyl Chloride test?",
             ["NaCl", "KCl", "NH4Cl", "HgCl2"], 3,
             "Covalent HgCl2 does not produce free Cl- ions for CrO2Cl2 formation.", "Covalent chloride exception"),
            ("Nessler's reagent used to detect NH4+ ions is an alkaline solution of:",
             ["K2[HgI4]", "K4[Fe(CN)6]", "K2Cr2O7", "Na2[Fe(CN)5NO]"], 0,
             "Alkaline potassium tetraiodomercurate(II) K2[HgI4] gives brown ppt with NH4+.", "Nessler's reagent"),
            ("Apple-green flame colour is characteristic of:",
             ["Calcium", "Strontium", "Barium", "Potassium"], 2,
             "Barium gives apple-green; Strontium crimson; Calcium brick-red; Potassium lilac.", "Flame test")
        ]
    },
    {
        "subject": "Chemistry", "class_level": "Entrance", "chapter_number": 13,
        "chapter_name": "Organic Stereochemistry, Named Reactions & Spectroscopy (JEE Adv / NEST / BSc-MSc Dual)",
        "pdf_url": "https://jeeadv.ac.in/archive.html",
        "diagram_key": "chem_organic_isomerism",
        "exam_tags": ["JEE Advanced", "IISER", "NEST", "BSc-MSc Dual"],
        "summary": "CIP R/S & E/Z configuration, Meso compounds & diastereomers, Grignard/Wittig/Perkin/Beckmann rearrangements, and UV-IR-NMR spectroscopy fundamentals.",
        "formulas": [
            {"name": "Max Stereoisomers (Unsymmetric)", "expression": "2^n  (for n chiral centers with no symmetry)", "units": "count"},
            {"name": "Degree of Unsaturation (DBE)", "expression": "DBE = C + 1 - (H + X - N) / 2", "units": "rings + π"},
            {"name": "Beer-Lambert Law (UV-Vis)", "expression": "A = ε c l = log(I_0 / I)", "units": "absorbance"},
        ],
        "key_points": [
            "CIP Priority Rules rank atoms directly attached to a chiral center by atomic number (I > Br > Cl > S > F > O > N > C > D > H).",
            "Meso compounds contain chiral centers YET are optically inactive (achiral) due to an internal plane/center of symmetry (internal compensation).",
            "Enantiomers have identical boiling points, melting points, and solubilities in achiral media; Diastereomers have DIFFERENT physical properties and can be separated by crystallization/chromatography!",
            "Beckmann rearrangement converts ketoximes into substituted amides (group ANTI to -OH migrates!); Hofmann/Curtius/Schmidt rearrangements proceed via nitrene/isocyanate with retention of configuration!",
            "In IR spectroscopy: O-H broad ~3200–3600 cm^-1, C=O sharp strong ~1680–1750 cm^-1, C≡N ~2250 cm^-1."
        ],
        "common_traps": [
            "Assuming every molecule with chiral carbons is optically active (meso-tartaric acid has 2 chiral carbons and is OPTICALLY INACTIVE!).",
            "Assuming optical activity requires a chiral carbon (allenes like CHCl=C=CHCl and hindered biphenyls are chiral WITHOUT any asymmetric carbon!)."
        ],
        "exam_tips": [
            "Always compute Degree of Unsaturation (DBE) first in organic structure-elucidation problems — DBE >= 4 strongly hints at a benzene ring!",
            "Remember: Syn addition to cis-alkene gives Meso (erythro); Anti addition (Br2/CCl4) to cis-alkene gives Racemic (±) mixture (CIS-ANTI-RACEMIC = CAR)!"
        ],
        "flashcards": [
            ("What is the Degree of Unsaturation (DBE) of Benzene (C6H6) and Pyridine (C5H5N)?", "Both have DBE = 4 (1 ring + 3 π bonds). Formula: C + 1 - (H + X - N)/2."),
            ("What stereochemical product forms upon anti-addition of Br2/CCl4 to cis-But-2-ene vs trans-But-2-ene?", "cis-But-2-ene + Br2 -> Racemic (±) mixture (CAR rule). trans-But-2-ene + Br2 -> Meso compound (TAM rule)!"),
            ("How do Enantiomers and Diastereomers differ in physical properties?", "Enantiomers share identical MP/BP/density (differ only in optical rotation sign); Diastereomers have distinct MP/BP/solubility."),
            ("In IR spectroscopy, which intense sharp absorption band appears near 1715 cm^-1?", "Carbonyl C=O stretching vibration (aldehydes, ketones, carboxylic acids, esters).")
        ],
        "mcqs": [
            ("How many stereoisomers exist for Tartaric acid, HOOC-CH(OH)-CH(OH)-COOH?",
             ["2", "3", "4", "6"], 1,
             "It has 2 identically substituted chiral centers => d, l (enantiomeric pair) + 1 optically inactive meso form = 3 stereoisomers.", "Symmetric 2-chiral-center count"),
            ("The Degree of Unsaturation (DBE) of C7H7NO is:",
             ["3", "4", "5", "6"], 2,
             "DBE = 7 + 1 - (7 - 1)/2 = 8 - 3 = 5 (e.g., benzamide has 1 ring + 3 ring π + 1 C=O π = 5).", "DBE = C+1-(H+X-N)/2"),
            ("Anti-addition of Br2 in CCl4 to trans-but-2-ene produces exclusively:",
             ["Racemic 2,3-dibromobutane", "Meso 2,3-dibromobutane", "Only (+)-2,3-dibromobutane", "Only (-)-2,3-dibromobutane"], 1,
             "By Trans + Anti -> Meso (TAM rule), trans-but-2-ene yields exclusively the optically inactive meso isomer.", "TAM stereochemistry rule")
        ]
    },
]
