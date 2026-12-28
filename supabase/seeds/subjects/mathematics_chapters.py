"""Complete NCERT Class 11, Class 12 & Entrance/BSc-MSc Dual Mathematics Curriculum (30 chapters)."""

MATHEMATICS_CHAPTERS = [
    # ===================== CLASS 11 (kemh101..kemh114) =====================
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 1,
        "chapter_name": "Sets",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh101.pdf",
        "diagram_key": "math_venn",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Roster & set-builder forms, subsets & power sets, Venn diagrams, set operations, De Morgan's laws, symmetric difference, and inclusion-exclusion cardinality.",
        "formulas": [
            {"name": "Power Set Cardinality", "expression": "|P(A)| = 2^n,  Proper subsets = 2^n - 1", "units": "count"},
            {"name": "Two-Set Inclusion-Exclusion", "expression": "n(A ∪ B) = n(A) + n(B) - n(A ∩ B)", "units": "count"},
            {"name": "Three-Set Inclusion-Exclusion", "expression": "n(A∪B∪C) = Σn(A) - Σn(A∩B) + n(A∩B∩C)", "units": "count"},
            {"name": "De Morgan's Laws", "expression": "(A ∪ B)' = A' ∩ B',  (A ∩ B)' = A' ∪ B'", "units": "identity"},
        ],
        "key_points": [
            "The empty set φ is a subset of EVERY set; {φ} is NOT empty (it has 1 element: φ).",
            "Symmetric difference A Δ B = (A - B) ∪ (B - A) = (A ∪ B) - (A ∩ B).",
            "Number of non-empty proper subsets of a set of n elements is 2^n - 2 (for n >= 1).",
            "Distributive laws hold BOTH ways: A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C) and A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)."
        ],
        "common_traps": [
            "Confusing ∈ (element of) with ⊂ (subset of): for A = {1, {2}}, {2} ∈ A is TRUE while {{2}} ⊂ A is TRUE!",
            "Forgetting to add back n(A ∩ B ∩ C) in the 3-set inclusion-exclusion formula."
        ],
        "exam_tips": [
            "Always draw a 3-circle Venn diagram and fill from the INNERMOST triple intersection outward!",
            "Check extremal values of n(A ∩ B): max = min(n(A), n(B)), min = max(0, n(A) + n(B) - n(U))."
        ],
        "flashcards": [
            ("Two finite sets have m and n elements. If the first set has 56 more subsets than the second, find m and n.", "2^m - 2^n = 56 = 64 - 8 = 2^6 - 2^3 => m = 6, n = 3."),
            ("What is the cardinality of P(P(φ))?", "P(φ) = {φ} has 1 element => P(P(φ)) = {φ, {φ}} has 2^1 = 2 elements."),
            ("Express A - (B ∪ C) using De Morgan's Law.", "(A - B) ∩ (A - C)."),
            ("In a survey of 100 people, 70 drink tea and 60 drink coffee. What is the MINIMUM number who drink both?", "min n(T ∩ C) = 70 + 60 - 100 = 30.")
        ],
        "mcqs": [
            ("If n(A) = 4 and n(B) = 6, the minimum possible value of n(A ∪ B) is:",
             ["4", "6", "10", "2"], 1,
             "Minimum union occurs when A ⊂ B => n(A ∪ B) = max(4, 6) = 6.", "min n(A∪B) = max(n(A), n(B))"),
            ("If a set A has 5 elements, the number of subsets of A containing at least 2 elements is:",
             ["26", "25", "30", "16"], 0,
             "Total subsets 2^5 = 32; subtract C(5,0)=1 and C(5,1)=5 => 32 - 6 = 26.", "2^n - 1 - n"),
            ("For any two sets A and B, A ∩ (A ∪ B)' equals:",
             ["A", "B", "φ", "A ∩ B"], 2,
             "(A ∪ B)' = A' ∩ B', so A ∩ A' ∩ B' = φ.", "De Morgan's Law")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 2,
        "chapter_name": "Relations and Functions",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh102.pdf",
        "diagram_key": "math_venn",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Cartesian product A × B, number of relations & functions, domain/codomain/range, modulus/signum/greatest-integer [x] functions, and functional algebra.",
        "formulas": [
            {"name": "Total Relations & Functions (|A|=m, |B|=n)", "expression": "Relations = 2^(mn)  |  Functions A -> B = n^m", "units": "count"},
            {"name": "Greatest Integer (Floor) Property", "expression": "[x] + [-x] = 0 (x ∈ Z),  -1 (x ∉ Z)", "units": "identity"},
            {"name": "Fractional Part Function", "expression": "{x} = x - [x] ∈ [0, 1)", "units": "range"},
        ],
        "key_points": [
            "Every function is a relation, but a relation is a function only if EVERY element in domain A has a UNIQUE image in B.",
            "Domain restrictions: denominator ≠ 0, expression inside even root >= 0, argument of log > 0, base of log > 0 and ≠ 1.",
            "Modulus inequality: |x| <= a <=> -a <= x <= a; |x| >= a <=> x <= -a or x >= a.",
            "Greatest integer inequality: [x] <= n <=> x < n + 1 (for integer n); [x] >= n <=> x >= n."
        ],
        "common_traps": [
            "Writing [x] <= 3 implies x <= 3 (WRONG! x = 3.99 has [3.99] = 3, so [x] <= 3 <=> x < 4!).",
            "Reversing m and n in number of functions from A to B (it is |B|^|A| = n^m, NOT m^n!)."
        ],
        "exam_tips": [
            "Range of a/(b + c sin x) is found immediately by plugging extreme values sin x = -1 and +1 (if denominator never vanishes).",
            "For rational quadratic range y = (ax^2+bx+c)/(px^2+qx+r), form quadratic in x and set Discriminant D >= 0!"
        ],
        "flashcards": [
            ("How many total relations and total functions exist from set A (3 elements) to set B (2 elements)?", "Relations = 2^(3×2) = 64. Functions = 2^3 = 8."),
            ("What is the value of [x] + [-x] when x = 2.7 vs x = 3?", "For x = 2.7: 2 + (-3) = -1. For integer x = 3: 3 + (-3) = 0."),
            ("What is the domain and range of f(x) = sqrt(9 - x^2)?", "Domain: [-3, 3]. Range: [0, 3]."),
            ("What is the range of the Signum function sgn(x)?", "{-1, 0, 1} (a finite 3-element set).")
        ],
        "mcqs": [
            ("The domain of f(x) = 1 / sqrt(|x| - x) is:",
             ["(0, ∞)", "(-∞, 0)", "R - {0}", "(-∞, 0]"], 1,
             "Requires |x| - x > 0. For x >= 0, |x| - x = 0; for x < 0, |x| - x = -2x > 0 => Domain = (-∞, 0).", "|x| - x > 0"),
            ("The range of f(x) = (x^2) / (1 + x^2) for real x is:",
             ["[0, 1]", "[0, 1)", "(0, 1)", "R"], 1,
             "f(x) = 1 - 1/(1 + x^2). Since x^2 >= 0, 1/(1+x^2) ∈ (0, 1] => f(x) ∈ [0, 1).", "Rewrite as 1 - 1/(1+x^2)"),
            ("If n(A) = 3 and n(B) = 4, the number of non-empty relations from A to B is:",
             ["4^3 - 1", "2^12 - 1", "3^4 - 1", "12"], 1,
             "Total relations = 2^(3×4) = 2^12; non-empty = 2^12 - 1 = 4095.", "2^(mn) - 1")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 3,
        "chapter_name": "Trigonometric Functions",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh103.pdf",
        "diagram_key": "math_trig",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Radian measure, ASTC quadrant signs, compound & multiple-angle formulas, C-D sum-to-product identities, extreme values of a sin x + b cos x, and general trigonometric equations.",
        "formulas": [
            {"name": "Extreme Value Bound", "expression": "-sqrt(a^2 + b^2) <= a sinθ + b cosθ <= +sqrt(a^2 + b^2)", "units": "bound"},
            {"name": "Triple-Angle Identities", "expression": "sin 3A = 3 sinA - 4 sin^3 A  |  cos 3A = 4 cos^3 A - 3 cosA", "units": "identity"},
            {"name": "Golden Product Identities", "expression": "sinθ sin(60°-θ) sin(60°+θ) = (1/4) sin 3θ", "units": "identity"},
            {"name": "Cosine Doubling Product", "expression": "cosA cos2A ... cos(2^(n-1)A) = sin(2^n A) / (2^n sinA)", "units": "identity"},
        ],
        "key_points": [
            "1 radian = 180°/π ≈ 57° 16' 22''; arc length l = rθ (θ in radians).",
            "sin 15° = cos 75° = (sqrt(3) - 1) / (2 sqrt(2)); sin 18° = (sqrt(5) - 1)/4; cos 36° = (sqrt(5) + 1)/4.",
            "In any triangle ABC (A+B+C = π): tanA + tanB + tanC = tanA tanB tanC.",
            "Maximum value of sin^2 x + cos^4 x is 1 (at x = 0) and minimum is 3/4 (at x = π/4)."
        ],
        "common_traps": [
            "Writing tan(π/2 + θ) = +cotθ instead of -cotθ (Q2 tangent is NEGATIVE!).",
            "Dividing both sides of a trig equation by sin x without checking sin x = 0 as a valid root!"
        ],
        "exam_tips": [
            "Memorize sinθ sin(60°-θ) sin(60°+θ) = (1/4) sin3θ and cosθ cos(60°-θ) cos(60°+θ) = (1/4) cos3θ — solves JEE/NDA product problems in 5 seconds!",
            "Check options by substituting smart angles like θ = 0°, 30°, or 45° whenever verifying identities."
        ],
        "flashcards": [
            ("What are the maximum and minimum values of 3 sin x + 4 cos x + 7?", "3 sin x + 4 cos x lies in [-5, +5], so adding 7 gives min = 2, max = 12."),
            ("Evaluate sin 20° sin 40° sin 60° sin 80° quickly.", "sin 60° × [sin 20° sin 40° sin 80°] = (sqrt(3)/2) × (1/4) sin 60° = (sqrt(3)/2)(sqrt(3)/8) = 3/16."),
            ("What is the exact value of sin 18° and cos 36°?", "sin 18° = (sqrt(5) - 1)/4; cos 36° = (sqrt(5) + 1)/4."),
            ("If A + B = 45°, what is (1 + tan A)(1 + tan B)?", "Always equal to 2! (Proof: tan(A+B) = 1 => tanA + tanB + tanA tanB = 1).")
        ],
        "mcqs": [
            ("The value of cos 20° cos 40° cos 60° cos 80° is:",
             ["1/8", "1/16", "3/16", "1/4"], 1,
             "cos 60° × (1/4) cos(3×20°) = (1/2) × (1/4) × (1/2) = 1/16.", "cosθ cos(60-θ) cos(60+θ) = (1/4)cos3θ"),
            ("The minimum value of 5 cos x + 12 sin x + 15 is:",
             ["2", "28", "0", "3"], 0,
             "Min = 15 - sqrt(5^2 + 12^2) = 15 - 13 = 2.", "Min = c - sqrt(a^2+b^2)"),
            ("If tan A + tan B = p and cot A + cot B = q, then cot(A + B) equals:",
             ["1/p - 1/q", "1/q - 1/p", "p - q", "1/(p + q)"], 1,
             "cotA + cotB = (tanA+tanB)/(tanA tanB) => tanA tanB = p/q. cot(A+B) = (1 - p/q)/p = 1/p - 1/q? Wait: (1 - tanA tanB)/(tanA+tanB) = (1 - p/q)/p = 1/p - 1/q!", "cot(A+B) = (1 - tanA tanB)/(tanA+tanB)")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 4,
        "chapter_name": "Complex Numbers and Quadratic Equations",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh104.pdf",
        "diagram_key": "math_complex",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Algebra of i, Argand plane, modulus & principal argument, polar/Euler form, De Moivre's theorem, cube roots of unity (1, ω, ω^2), triangle inequality, and quadratic roots.",
        "formulas": [
            {"name": "Modulus & Conjugate", "expression": "z · z̄ = |z|^2,  |z1 z2| = |z1||z2|,  |z1 + z2| <= |z1| + |z2|", "units": "identity"},
            {"name": "Cube Roots of Unity", "expression": "1 + ω + ω^2 = 0,  ω^3 = 1,  ω = (-1 + i sqrt(3))/2", "units": "identity"},
            {"name": "Euler & De Moivre", "expression": "e^(iθ) = cosθ + i sinθ,  (e^(iθ))^n = cos nθ + i sin nθ", "units": "identity"},
            {"name": "Quadratic Vieta Relations", "expression": "α + β = -b/a,  αβ = c/a,  D = b^2 - 4ac", "units": "roots"},
        ],
        "key_points": [
            "Powers of i cycle every 4: i^1 = i, i^2 = -1, i^3 = -i, i^4 = 1; sum of any 4 consecutive powers of i is ZERO!",
            "Principal argument lies in (-π, π]: watch the quadrant carefully before computing arctan(|y/x|)!",
            "Geometric loci: |z - z0| = r is a circle; |z - z1| = |z - z2| is the perpendicular bisector; |z - z1| + |z - z2| = 2a (> |z1-z2|) is an ellipse.",
            "Complex roots of a polynomial with REAL coefficients ALWAYS occur in conjugate pairs (p + iq and p - iq).",
            "Rotation theorem: multiplying a complex vector by e^(iθ) rotates it anticlockwise by angle θ."
        ],
        "common_traps": [
            "Applying sqrt(a) × sqrt(b) = sqrt(ab) when BOTH a and b are negative (sqrt(-2) × sqrt(-3) = -sqrt(6), NOT +sqrt(6)!).",
            "Reporting principal argument of (-1 - i) as +π/4 instead of -3π/4 (Q3!)."
        ],
        "exam_tips": [
            "Memorize (1 + i)/(1 - i) = i and (1 - i)/(1 + i) = -i — saves huge algebra in JEE Main!",
            "Triangle inequality bounds: ||z1| - |z2|| <= |z1 + z2| <= |z1| + |z2|."
        ],
        "flashcards": [
            ("What is the value of ((1 + i) / (1 - i))^2026?", "(1+i)/(1-i) = i => i^2026 = i^(4×506 + 2) = i^2 = -1."),
            ("What locus in the Argand plane is represented by |z - 2| = |z + 4i|?", "The perpendicular bisector of the line segment joining (2, 0) and (0, -4)."),
            ("Evaluate (1 + ω - ω^2)^6 where ω is a non-real cube root of unity.", "1 + ω = -ω^2 => (-2ω^2)^6 = 64 ω^12 = 64."),
            ("Why is sqrt(-4) × sqrt(-9) equal to -6 and NOT +6?", "sqrt(-4) = 2i and sqrt(-9) = 3i, so (2i)(3i) = 6 i^2 = -6.")
        ],
        "mcqs": [
            ("The principal argument of the complex number z = -1 - i sqrt(3) is:",
             ["π/3", "2π/3", "-2π/3", "-π/3"], 2,
             "z lies in Quadrant III with reference angle π/3 => arg(z) = -(π - π/3) = -2π/3.", "Q3 arg = -(π - α)"),
            ("If |z - 4/z| = 2, the maximum possible value of |z| is:",
             ["sqrt(5) + 1", "sqrt(5) - 1", "sqrt(3) + 1", "3"], 0,
             "|z| - 4/|z| <= |z - 4/z| = 2 => |z|^2 - 2|z| - 4 <= 0 => |z| <= 1 + sqrt(5).", "Reverse triangle inequality"),
            ("The value of i^101 + i^102 + i^103 + i^104 is:",
             ["1", "-1", "i", "0"], 3,
             "The sum of any four consecutive integer powers of i is identically zero.", "1 + i - 1 - i = 0")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 5,
        "chapter_name": "Linear Inequalities",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh105.pdf",
        "diagram_key": "math_lpp",
        "exam_tags": ["Class 11", "JEE Main", "IISER"],
        "summary": "Algebraic rules of inequalities, wavy-curve method for rational & polynomial inequalities, modulus inequalities, and 2D half-plane graphical solution regions.",
        "formulas": [
            {"name": "Modulus Inequalities", "expression": "|x - a| < r <=> x ∈ (a - r, a + r)  |  |x - a| > r <=> x < a-r or x > a+r", "units": "interval"},
            {"name": "AM-GM Inequality", "expression": "(a + b)/2 >= sqrt(ab)  for a, b > 0", "units": "bound"},
        ],
        "key_points": [
            "Multiplying or dividing an inequality by a NEGATIVE number ALWAYS reverses the inequality sign!",
            "NEVER cross-multiply by an unknown expression (x - 2) whose sign isn't fixed — bring all terms to one side and use the Wavy-Curve method!",
            "In Wavy-Curve: sign alternates across odd-multiplicity roots and DOES NOT change across even-multiplicity roots (e.g. (x - 3)^2).",
            "Denominator roots are ALWAYS excluded (open circles) even for >= or <= inequalities."
        ],
        "common_traps": [
            "Cross-multiplying x/(x - 1) > 2 to get x > 2x - 2 (misses negative x - 1 case!).",
            "Including denominator zeros in the closed solution interval of (x-1)/(x-3) >= 0."
        ],
        "exam_tips": [
            "Always factorize numerator and denominator with positive leading x-coefficients before marking wavy-curve signs from right (+).",
            "For any positive real x, x + 1/x >= 2 (minimum at x = 1); for negative x, x + 1/x <= -2."
        ],
        "flashcards": [
            ("Why must you NEVER cross-multiply (x + 1)/(x - 2) < 3 directly?", "Because (x - 2) can be negative, which reverses the inequality! Instead solve (x+1)/(x-2) - 3 < 0 via wavy curve."),
            ("In the wavy-curve method, what happens to the sign across a repeated even-power factor like (x - 4)^2?", "The sign stays the SAME on both sides of x = 4 (still check if x = 4 itself satisfies >= 0 or > 0!)."),
            ("Solve |2x - 3| <= 5.", "-5 <= 2x - 3 <= 5 => -2 <= 2x <= 8 => x ∈ [-1, 4]."),
            ("What is the minimum value of x + 9/x for x > 0?", "By AM >= GM: (x + 9/x)/2 >= sqrt(9) = 3 => min value = 6 (at x = 3).")
        ],
        "mcqs": [
            ("The solution set of (x - 1) / (x - 3) >= 0 is:",
             ["(-∞, 1] ∪ [3, ∞)", "(-∞, 1] ∪ (3, ∞)", "[1, 3)", "(1, 3)"], 1,
             "Wavy curve gives x <= 1 or x > 3 (x = 3 excluded because denominator cannot be zero).", "Wavy-curve method"),
            ("The solution set of |x - 2| < 4 is:",
             ["(-2, 6)", "[-2, 6]", "(-6, 2)", "(-∞, -2) ∪ (6, ∞)"], 0,
             "-4 < x - 2 < 4 => -2 < x < 6.", "|x-a| < r"),
            ("For all positive real numbers x, the minimum value of 4x + 1/x is:",
             ["2", "4", "5", "8"], 1,
             "By AM-GM: (4x + 1/x)/2 >= sqrt(4) = 2 => 4x + 1/x >= 4.", "AM >= GM")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 6,
        "chapter_name": "Permutations and Combinations",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh106.pdf",
        "diagram_key": "math_pnc_binomial",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Fundamental counting principles, nPr & nCr, arrangements with repetitions, circular permutations, gap/string methods, beggars (stars-and-bars) method, and derangements.",
        "formulas": [
            {"name": "Permutations & Combinations", "expression": "nPr = n!/(n-r)!,  nCr = n!/[r!(n-r)!]", "units": "count"},
            {"name": "Circular Permutations", "expression": "(n - 1)!  [Necklace/Garland: (n - 1)! / 2]", "units": "count"},
            {"name": "Non-Negative Integral Solutions (x1+..+xr = n)", "expression": "C(n + r - 1, r - 1)  |  Positive: C(n - 1, r - 1)", "units": "count"},
            {"name": "Derangements D_n", "expression": "D_n = n! [1 - 1/1! + 1/2! - ... + (-1)^n/n!]", "units": "count"},
        ],
        "key_points": [
            "Gap Method: to ensure NO two of k objects are adjacent among m others, arrange the m others first and place k objects in the (m + 1) gaps.",
            "String Method: to keep k objects ALWAYS together, tie them as 1 super-object (arranging n - k + 1 units) and multiply by internal k! permutations.",
            "Dividing 2n distinct objects into 2 UNLABELED equal groups requires dividing by 2!: (2n)! / (n! n! 2!).",
            "Number of diagonals of an n-sided convex polygon is C(n, 2) - n = n(n - 3)/2.",
            "Memorize small derangement numbers: D_1 = 0, D_2 = 1, D_3 = 2, D_4 = 9, D_5 = 44!"
        ],
        "common_traps": [
            "Double-counting when dividing objects into equal unlabeled groups (forgetting to divide by k! for k equal-sized groups!).",
            "Using Total - All Together when the question says 'NO two are together' for >= 3 items (use Gap Method instead!)."
        ],
        "exam_tips": [
            "Exponent of prime p in n! (Legendre's formula): floor(n/p) + floor(n/p^2) + floor(n/p^3) + ...",
            "Dictionary rank of a word without repeated letters can be computed in 20 seconds by counting smaller letters to the right of each position!"
        ],
        "flashcards": [
            ("How many non-negative integral solutions exist for x + y + z = 10?", "C(10 + 3 - 1, 3 - 1) = C(12, 2) = 66 (Stars and Bars)."),
            ("How many ways can 4 letters be placed in 4 addressed envelopes so that NONE goes into the right envelope?", "Derangement D_4 = 4!(1/2 - 1/6 + 1/24) = 9 ways."),
            ("How many distinct ways can 6 beads of different colours be strung into a necklace?", "(6 - 1)! / 2 = 120 / 2 = 60 (clockwise and anticlockwise flips are identical!)."),
            ("What is the highest power of 5 dividing 100! (i.e., trailing zeros in 100!)?", "floor(100/5) + floor(100/25) = 20 + 4 = 24 trailing zeros.")
        ],
        "mcqs": [
            ("The number of diagonals in a convex decagon (10-sided polygon) is:",
             ["35", "45", "40", "30"], 0,
             "Diagonals = n(n - 3)/2 = 10(7)/2 = 35.", "n(n-3)/2"),
            ("The number of positive integral solutions of x + y + z = 8 is:",
             ["21", "45", "28", "56"], 0,
             "C(n - 1, r - 1) = C(7, 2) = 21.", "Positive solutions: C(n-1, r-1)"),
            ("How many ways can the letters of the word 'MISSISSIPPI' be arranged?",
             ["34650", "11!", "69300", "17325"], 0,
             "11 letters with 4 I's, 4 S's, 2 P's => 11! / (4! 4! 2!) = 34650.", "Multinomial permutations")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 7,
        "chapter_name": "Binomial Theorem",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh107.pdf",
        "diagram_key": "math_pnc_binomial",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Binomial expansion for positive integers, general & middle terms, term independent of x, binomial coefficient sums, remainder problems, and multinomial theorem.",
        "formulas": [
            {"name": "General Term in (a + b)^n", "expression": "T_(r+1) = C(n, r) a^(n-r) b^r", "units": "term"},
            {"name": "Sum of Binomial Coefficients", "expression": "Σ C(n,r) = 2^n  |  Σ_even = Σ_odd = 2^(n-1)", "units": "sum"},
            {"name": "Sum of Squares of Coefficients", "expression": "Σ [C(n, r)]^2 = C(2n, n)", "units": "sum"},
            {"name": "Multinomial Number of Terms", "expression": "(x1 + x2 + ... + xk)^n has C(n + k - 1, k - 1) terms", "units": "count"},
        ],
        "key_points": [
            "Total number of terms in (a + b)^n is (n + 1); greatest binomial coefficient is always the middle term C(n, floor(n/2)).",
            "Sum of ALL coefficients of any polynomial P(x) is simply P(1); sum of even-power coefficients is (P(1) + P(-1))/2.",
            "To find remainder of a^n divided by d, express a^k = m d ± 1 and expand binomially!",
            "Sum Σ r C(n, r) = n 2^(n-1); Vandermonde identity: Σ C(m, r) C(n, k - r) = C(m + n, k)."
        ],
        "common_traps": [
            "Confusing the r-th term T_r with T_(r+1) = C(n, r) a^(n-r) b^r (T_r uses r - 1!).",
            "Confusing the numerically greatest TERM (depends on x!) with the greatest binomial COEFFICIENT (middle term)."
        ],
        "exam_tips": [
            "In (ax^p + b/x^q)^n, the term independent of x has r = np / (p + q) — instant 5-second JEE shortcut!",
            "Remember the fractional-part trick for (sqrt(3) + 1)^(2n): add its conjugate (sqrt(3) - 1)^(2n) ∈ (0, 1) to get an exact even integer!"
        ],
        "flashcards": [
            ("What is the shortcut for the index r of the term independent of x in (x^p + 1/x^q)^n?", "r = n p / (p + q). If r is not an integer in [0, n], no constant term exists."),
            ("What is the sum of C(n,0)^2 + C(n,1)^2 + ... + C(n,n)^2?", "C(2n, n) = (2n)! / (n!)^2."),
            ("Find the remainder when 7^100 is divided by 24.", "7^100 = (49)^50 = (48 + 1)^50 ≡ 1^50 = 1 (mod 24)."),
            ("How many distinct terms appear in the expansion of (x + y + z)^10?", "C(10 + 3 - 1, 3 - 1) = C(12, 2) = 66 terms.")
        ],
        "mcqs": [
            ("The term independent of x in the expansion of (x^2 + 1/x)^9 is:",
             ["C(9, 3)", "C(9, 6)", "C(9, 4)", "Does not exist"], 1,
             "r = np/(p+q) = 9(2)/(2+1) = 6 => C(9, 6) = C(9, 3) = 84.", "r = np / (p+q)"),
            ("The remainder when 2^2025 is divided by 7 is:",
             ["1", "2", "4", "6"], 0,
             "2^2025 = (2^3)^675 = 8^675 = (7 + 1)^675 ≡ 1 (mod 7).", "8 = 7 + 1"),
            ("The sum of coefficients in the expansion of (1 + 2x - 3x^2)^10 is:",
             ["0", "1", "2^10", "(-2)^10"], 0,
             "Put x = 1: (1 + 2 - 3)^10 = 0^10 = 0.", "Put x = 1")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 8,
        "chapter_name": "Sequences and Series",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh108.pdf",
        "diagram_key": "math_sequences",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Arithmetic Progression (AP), Geometric Progression (GP), infinite GP convergence, AGP, telescoping V_n series, and AM >= GM >= HM inequalities.",
        "formulas": [
            {"name": "AP General Term & Sum", "expression": "a_n = a + (n-1)d,  S_n = (n/2)[2a + (n-1)d]", "units": "AP"},
            {"name": "GP Sum & Infinite Sum", "expression": "S_n = a(r^n - 1)/(r - 1),  S_∞ = a / (1 - r) for |r| < 1", "units": "GP"},
            {"name": "AM-GM-HM Relation", "expression": "AM >= GM >= HM  and  GM^2 = AM × HM (for 2 positive numbers)", "units": "inequality"},
            {"name": "Special Power Sums", "expression": "Σn = n(n+1)/2,  Σn^2 = n(n+1)(2n+1)/6,  Σn^3 = [n(n+1)/2]^2", "units": "sum"},
        ],
        "key_points": [
            "If S_n = An^2 + Bn is a quadratic in n with zero constant term, the sequence is an AP with common difference d = 2A!",
            "Equality holds in AM >= GM >= HM if and only if ALL positive terms are EQUAL!",
            "For three numbers in AP take (a - d, a, a + d); in GP take (a/r, a, ar) so the product gives a^3 instantly.",
            "Telescoping partial fractions: 1/[k(k+1)] = 1/k - 1/(k+1) collapses to 1 - 1/(n+1) = n/(n+1)."
        ],
        "common_traps": [
            "Applying S_∞ = a/(1 - r) when |r| >= 1 (diverges!).",
            "Applying AM >= GM to negative numbers (ONLY valid for POSITIVE real numbers!)."
        ],
        "exam_tips": [
            "For AGP (a, (a+d)r, (a+2d)r^2, ...), multiply S by r and subtract S - rS to reduce it to a clean GP!",
            "In any AP, if p-th term is 1/q and q-th term is 1/p, then the (pq)-th term is ALWAYS 1!"
        ],
        "flashcards": [
            ("If the sum of n terms of a sequence is S_n = 3n^2 + 5n, what is its common difference d?", "d = 2 × (coefficient of n^2) = 2 × 3 = 6 (and first term a = S_1 = 8)."),
            ("What is the relation between AM, GM, and HM of two positive numbers a and b?", "G^2 = A × H, and A >= G >= H."),
            ("Evaluate 1/(1×2) + 1/(2×3) + ... + 1/(99×100).", "Telescoping sum = 1 - 1/100 = 99/100."),
            ("Find the sum of the infinite AGP: 1 + 2/3 + 3/9 + 4/27 + ...", "S = a/(1-r) + dr/(1-r)^2 = 1/(2/3) + (1/3)/(4/9) = 3/2 + 3/4 = 9/4.")
        ],
        "mcqs": [
            ("The sum of the infinite geometric series 1 + 1/3 + 1/9 + 1/27 + ... is:",
             ["4/3", "3/2", "2", "5/3"], 1,
             "S_∞ = a / (1 - r) = 1 / (1 - 1/3) = 3/2.", "S_∞ = a/(1-r)"),
            ("If a, b, c > 0, the minimum value of (a/b + b/c + c/a) is:",
             ["1", "2", "3", "6"], 2,
             "By AM >= GM on 3 positive terms: (a/b + b/c + c/a)/3 >= (1)^(1/3) = 1 => min = 3.", "3-term AM >= GM"),
            ("If the AM and GM of two positive numbers are 10 and 8 respectively, their HM is:",
             ["6.4", "9.0", "6.0", "12.5"], 0,
             "G^2 = A × H => H = 64 / 10 = 6.4.", "G^2 = A H")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 9,
        "chapter_name": "Straight Lines",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh109.pdf",
        "diagram_key": "math_conics",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Slope, forms of line equations (intercept, normal, parametric), angle between lines, perpendicular distance, foot/image of a point, concurrency, and family of lines.",
        "formulas": [
            {"name": "Angle Between Two Lines", "expression": "tanθ = |(m1 - m2) / (1 + m1 m2)|", "units": "angle"},
            {"name": "Distance from Point (x1,y1) to ax+by+c=0", "expression": "d = |a x1 + b y1 + c| / sqrt(a^2 + b^2)", "units": "length"},
            {"name": "Distance Between Parallel Lines", "expression": "d = |c1 - c2| / sqrt(a^2 + b^2)", "units": "length"},
            {"name": "Image (h,k) of (x1,y1) in ax+by+c=0", "expression": "(h - x1)/a = (k - y1)/b = -2(ax1 + by1 + c) / (a^2 + b^2)", "units": "point"},
        ],
        "key_points": [
            "For Foot of Perpendicular use factor -1 in the image formula; for Mirror Image use factor -2!",
            "Euler Line: Orthocentre (H), Centroid (G), and Circumcentre (O) are ALWAYS collinear with G dividing HO internally in ratio 2 : 1!",
            "In a right-angled triangle, the Orthocentre is at the right-angle vertex and the Circumcentre is at the midpoint of the hypotenuse.",
            "Family of lines passing through intersection of L1=0 and L2=0 is L1 + λ L2 = 0."
        ],
        "common_traps": [
            "Applying |c1 - c2|/sqrt(a^2+b^2) BEFORE making coefficients (a, b) identical in both parallel line equations!",
            "Forgetting vertical lines (undefined slope) when solving angle/tangent problems."
        ],
        "exam_tips": [
            "Parametric line form (x1 + r cosθ, y1 + r sinθ) is the fastest weapon for finding points at fixed distance r along a line!",
            "Area of triangle formed by ax + by + c = 0 with coordinate axes is c^2 / (2|ab|)."
        ],
        "flashcards": [
            ("How do you find the mirror image of point (x1, y1) across the line ax + by + c = 0?", "(h - x1)/a = (k - y1)/b = -2(a x1 + b y1 + c) / (a^2 + b^2). (Use -1 instead of -2 for foot of perpendicular!)."),
            ("In what ratio does the Centroid G divide the line joining Orthocentre H and Circumcentre O?", "2 : 1 internally (HG : GO = 2 : 1)."),
            ("What is the distance between parallel lines 3x + 4y - 5 = 0 and 6x + 8y + 15 = 0?", "Normalize 2nd line to 3x + 4y + 7.5 = 0 => d = |7.5 - (-5)| / 5 = 12.5 / 5 = 2.5 units."),
            ("Where do the orthocentre and circumcentre of a right-angled triangle lie?", "Orthocentre = right-angle vertex; Circumcentre = midpoint of the hypotenuse.")
        ],
        "mcqs": [
            ("The distance between the parallel lines 3x - 4y + 7 = 0 and 3x - 4y - 3 = 0 is:",
             ["1", "2", "4", "10"], 1,
             "d = |7 - (-3)| / sqrt(3^2 + (-4)^2) = 10 / 5 = 2.", "d = |c1-c2|/sqrt(a^2+b^2)"),
            ("The image of the point (1, 2) in the line x + y - 5 = 0 is:",
             ["(3, 4)", "(4, 3)", "(2, 1)", "(3, 3)"], 0,
             "(h-1)/1 = (k-2)/1 = -2(1+2-5)/(1+1) = +2 => h = 3, k = 4.", "Image formula"),
            ("If lines 2x + 3y - 5 = 0 and kx - 6y + 1 = 0 are perpendicular, then k equals:",
             ["9", "-9", "4", "-4"], 0,
             "Slopes m1 = -2/3, m2 = k/6; m1 m2 = -1 => (-2/3)(k/6) = -1 => k = 9.", "a1 a2 + b1 b2 = 0")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 10,
        "chapter_name": "Conic Sections",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh110.pdf",
        "diagram_key": "math_conics",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Circles, Parabola (y^2 = 4ax), Ellipse (x^2/a^2 + y^2/b^2 = 1), Hyperbola (x^2/a^2 - y^2/b^2 = 1), eccentricity, latus rectum, focal properties, and tangent conditions.",
        "formulas": [
            {"name": "Circle Standard & General", "expression": "x^2 + y^2 + 2gx + 2fy + c = 0,  Center(-g,-f), R = sqrt(g^2+f^2-c)", "units": "circle"},
            {"name": "Parabola y^2 = 4ax", "expression": "Focus(a,0), Directrix x=-a, Latus Rectum = 4a, Tangent: y = mx + a/m", "units": "parabola"},
            {"name": "Ellipse (a > b)", "expression": "b^2 = a^2(1 - e^2),  LR = 2b^2/a,  PS + PS' = 2a", "units": "ellipse"},
            {"name": "Hyperbola", "expression": "b^2 = a^2(e^2 - 1),  LR = 2b^2/a,  |PS - PS'| = 2a", "units": "hyperbola"},
        ],
        "key_points": [
            "Tangent condition for y = mx + c: Circle c = ±r sqrt(1+m^2); Parabola c = a/m; Ellipse c = ±sqrt(a^2 m^2 + b^2); Hyperbola c = ±sqrt(a^2 m^2 - b^2).",
            "Reflection property: rays from focus of a parabola reflect parallel to axis; rays from one focus of an ellipse reflect straight through the other focus!",
            "Rectangular hyperbola (a = b, e.g., xy = c^2) ALWAYS has eccentricity e = sqrt(2)!",
            "For two circles with centers d apart: orthogonal condition is 2g1g2 + 2f1f2 = c1 + c2 (equivalently d^2 = r1^2 + r2^2)."
        ],
        "common_traps": [
            "Swapping e formulas of ellipse (e = sqrt(1 - b^2/a^2)) and hyperbola (e = sqrt(1 + b^2/a^2))!",
            "Using a > b formula when an ellipse is vertical (x^2/9 + y^2/25 = 1 has foci on Y-axis!)."
        ],
        "exam_tips": [
            "For focal chord of parabola y^2 = 4ax with endpoints t1, t2: t1 t2 = -1 and chord length = a(t1 - t2)^2 = 4a cosec^2θ!",
            "Director circle (locus of perpendicular tangents): Ellipse x^2+y^2 = a^2+b^2; Hyperbola x^2+y^2 = a^2-b^2; Parabola -> its Directrix!"
        ],
        "flashcards": [
            ("What is the eccentricity of every rectangular hyperbola?", "e = sqrt(2), since a = b => e = sqrt(1 + b^2/a^2) = sqrt(2)."),
            ("What is the condition for line y = mx + c to touch the ellipse x^2/a^2 + y^2/b^2 = 1?", "c^2 = a^2 m^2 + b^2."),
            ("What is the locus of intersection of two perpendicular tangents to parabola y^2 = 4ax?", "Its directrix x = -a!"),
            ("If P(at1^2, 2at1) and Q(at2^2, 2at2) are ends of a focal chord of y^2 = 4ax, what is t1 · t2?", "t1 · t2 = -1.")
        ],
        "mcqs": [
            ("The eccentricity and length of latus rectum of the ellipse x^2/25 + y^2/16 = 1 are:",
             ["3/5 and 32/5", "4/5 and 16/5", "3/5 and 16/5", "4/5 and 32/5"], 0,
             "a = 5, b = 4 => e = sqrt(1 - 16/25) = 3/5; LR = 2b^2/a = 32/5.", "e = sqrt(1-b^2/a^2), LR = 2b^2/a"),
            ("If y = 2x + c is tangent to the parabola y^2 = 16x, then c equals:",
             ["1", "2", "4", "8"], 1,
             "a = 4, m = 2 => c = a/m = 4/2 = 2.", "c = a/m"),
            ("The length of the latus rectum of the hyperbola x^2/9 - y^2/16 = 1 is:",
             ["32/3", "18/4", "16/3", "8/3"], 0,
             "a = 3, b = 4 => LR = 2b^2/a = 32/3.", "LR = 2b^2/a")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 11,
        "chapter_name": "Introduction to Three Dimensional Geometry",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh111.pdf",
        "diagram_key": "math_3d_geometry",
        "exam_tags": ["Class 11", "JEE Main", "IISER"],
        "summary": "Eight octants in 3D Cartesian space, 3D distance formula, section formula (internal & external), centroid of triangle/tetrahedron, and coordinate plane ratios.",
        "formulas": [
            {"name": "3D Distance Formula", "expression": "d = sqrt((x2-x1)^2 + (y2-y1)^2 + (z2-z1)^2)", "units": "length"},
            {"name": "Section Formula (m : n)", "expression": "((m x2 + n x1)/(m+n), (m y2 + n y1)/(m+n), (m z2 + n z1)/(m+n))", "units": "point"},
            {"name": "Distance from Axes", "expression": "From X-axis: sqrt(y^2 + z^2)  |  From XY-plane: |z|", "units": "length"},
        ],
        "key_points": [
            "Distance of point P(x, y, z) from the XY-plane is |z|, whereas distance from the Z-axis is sqrt(x^2 + y^2)!",
            "Ratio in which YZ-plane divides the segment joining P(x1,y1,z1) and Q(x2,y2,z2) is simply -x1 : x2!",
            "Centroid of a tetrahedron with vertices A, B, C, D is ((Σx)/4, (Σy)/4, (Σz)/4)."
        ],
        "common_traps": [
            "Confusing distance from X-axis (sqrt(y^2 + z^2)) with distance from YZ-plane (|x|)!",
            "Mixing up signs of the 8 octants."
        ],
        "exam_tips": [
            "Use -x1:x2 (YZ-plane), -y1:y2 (ZX-plane), and -z1:z2 (XY-plane) for instant section-ratio answers!",
            "Image of (x, y, z) in XY-plane is (x, y, -z); in X-axis is (x, -y, -z)."
        ],
        "flashcards": [
            ("What is the perpendicular distance of point (3, 4, 12) from the X-axis vs from the XY-plane?", "From X-axis: sqrt(4^2 + 12^2) = sqrt(160) = 4 sqrt(10). From XY-plane: |z| = 12."),
            ("In what ratio does the XY-plane divide the segment joining (2, 3, -4) and (1, -2, 6)?", "-z1 : z2 = -(-4) : 6 = 4 : 6 = 2 : 3 internally."),
            ("What is the reflection of (a, b, c) in the YZ-plane?", "(-a, b, c) — only the x-coordinate flips sign."),
            ("What is the reflection of (a, b, c) about the Z-axis?", "(-a, -b, c) — both x and y flip sign.")
        ],
        "mcqs": [
            ("The perpendicular distance of point P(6, 7, 8) from the XY-plane is:",
             ["8", "sqrt(85)", "10", "6"], 0,
             "Distance to XY-plane is simply |z| = 8.", "d(XY) = |z|"),
            ("The distance of point (3, 4, 5) from the Z-axis is:",
             ["5", "sqrt(34)", "sqrt(41)", "3"], 0,
             "d = sqrt(x^2 + y^2) = sqrt(3^2 + 4^2) = 5.", "d(Z-axis) = sqrt(x^2+y^2)"),
            ("The YZ-plane divides the join of (-2, 4, 7) and (3, -5, 8) in the ratio:",
             ["2 : 3 internally", "2 : 3 externally", "4 : 5 internally", "7 : 8 externally"], 0,
             "-x1 : x2 = -(-2) : 3 = 2 : 3 (positive => internal).", "-x1 : x2")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 12,
        "chapter_name": "Limits and Derivatives",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh112.pdf",
        "diagram_key": "math_limits",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Existence of limits (LHL = RHL), standard algebraic/trig/exponential limits, 1^∞ indeterminate form, L'Hopital's rule, Taylor expansions, and first-principles differentiation.",
        "formulas": [
            {"name": "Standard Limits (x -> 0)", "expression": "sinx/x = 1,  tanx/x = 1,  (1-cosx)/x^2 = 1/2,  (e^x-1)/x = 1", "units": "limit"},
            {"name": "1^∞ Indeterminate Form", "expression": "lim [f(x)]^g(x) = exp( lim g(x)[f(x) - 1] )", "units": "limit"},
            {"name": "Algebraic Power Limit", "expression": "lim(x->a) (x^n - a^n)/(x - a) = n a^(n-1)", "units": "limit"},
            {"name": "Product & Quotient Rules", "expression": "(uv)' = u'v + uv',  (u/v)' = (u'v - uv') / v^2", "units": "derivative"},
        ],
        "key_points": [
            "Limit exists at x = a iff BOTH LHL and RHL exist finitely and are EQUAL (value f(a) need not even exist!).",
            "Essential Maclaurin expansions near x = 0: sinx = x - x^3/6, cosx = 1 - x^2/2 + x^4/24, tanx = x + x^3/3, e^x = 1 + x + x^2/2, ln(1+x) = x - x^2/2.",
            "L'Hopital's rule applies ONLY to 0/0 or ∞/∞ indeterminate forms — NEVER apply it before confirming 0/0!",
            "Sandwich (Squeeze) Theorem proves lim(x->0) x sin(1/x) = 0 cleanly since -|x| <= x sin(1/x) <= |x|."
        ],
        "common_traps": [
            "Writing lim(x->0) (sin x°)/x = 1 (x must be in RADIANS; in degrees the limit is π/180!).",
            "Applying L'Hopital's rule to a non-indeterminate fraction like (1 + x)/(2 + x) as x -> 0!"
        ],
        "exam_tips": [
            "Taylor/Maclaurin series solves nasty 0/0 JEE Advanced limits in 2 lines where L'Hopital takes 4 tedious differentiations!",
            "Memorize lim(x->0) (1 + ax)^(b/x) = e^(ab)."
        ],
        "flashcards": [
            ("Evaluate lim(x->0) (1 - cos 4x) / x^2.", "Using (1 - cos kx)/x^2 -> k^2 / 2, we get 4^2 / 2 = 8."),
            ("What is lim(x->∞) ((x + 3)/(x - 1))^(2x)?", "1^∞ form: exp(lim 2x × 4/(x-1)) = e^8."),
            ("What is lim(x->0) (sin x°) / x?", "π / 180 (convert x° = πx/180 radians first!)."),
            ("Evaluate lim(x->0) (tan x - sin x) / x^3.", "(x + x^3/3) - (x - x^3/6) = x^3/2 => limit = 1/2.")
        ],
        "mcqs": [
            ("The value of lim(x->0) (1 - cos 2x) / (x tan x) is:",
             ["1", "2", "4", "1/2"], 1,
             "(2 sin^2 x) / (x tan x) = 2 (sin x / x) cos x -> 2.", "1 - cos 2x = 2 sin^2 x"),
            ("The value of lim(x->∞) (1 + 3/x)^(2x) is:",
             ["e^3", "e^6", "e^2", "1"], 1,
             "1^∞ form: exp(lim 2x (3/x)) = e^6.", "exp(lim g(f-1))"),
            ("The derivative of x^2 sin x with respect to x is:",
             ["2x cos x", "x^2 cos x + 2x sin x", "2x sin x - x^2 cos x", "x^2 cos x"], 1,
             "By product rule: (x^2)' sin x + x^2 (sin x)' = 2x sin x + x^2 cos x.", "Product rule")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 13,
        "chapter_name": "Statistics",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh113.pdf",
        "diagram_key": "math_probability",
        "exam_tags": ["Class 11", "JEE Main", "IISER"],
        "summary": "Mean, Median, Mean Deviation, Variance σ^2, Standard Deviation σ, effect of change of origin & scale, and combined variance of two datasets.",
        "formulas": [
            {"name": "Variance Computational Formula", "expression": "σ^2 = (1/n) Σ x_i^2 - (x̄)^2", "units": "units^2"},
            {"name": "Origin & Scale Transformation (y = a x + b)", "expression": "ȳ = a x̄ + b,  σ_y = |a| σ_x,  Var(y) = a^2 Var(x)", "units": "rule"},
            {"name": "Variance of First n Natural Numbers", "expression": "σ^2 = (n^2 - 1) / 12", "units": "variance"},
        ],
        "key_points": [
            "Variance and Standard Deviation are COMPLETELY INDEPENDENT of change of origin (adding/subtracting constant b), but scale by a^2 and |a| respectively!",
            "Mean Deviation is MINIMUM when taken about the MEDIAN; sum of squared deviations Σ(x_i - c)^2 is MINIMUM when c = MEAN (x̄)!",
            "Standard deviation of ANY constant dataset {c, c, ..., c} is 0; variance is always non-negative (σ^2 >= 0).",
            "Every JEE Main shift reliably features 1 straightforward 4-mark question on Variance/Mean!"
        ],
        "common_traps": [
            "Adding constant b to variance when transforming y_i = a x_i + b (adding b DOES NOT change variance!).",
            "Using n instead of n^2 in σ^2 = (Σx^2)/n - (Σx / n)^2."
        ],
        "exam_tips": [
            "Memorize Variance of {1, 2, ..., n} = (n^2 - 1)/12, and for any AP with common difference d: σ^2 = d^2 (n^2 - 1)/12!",
            "For replacing a wrong observation x_wrong with x_right: correct Σx and Σx^2 cleanly before recomputing σ^2."
        ],
        "flashcards": [
            ("If every observation x_i is transformed to y_i = 3 x_i - 10, how do Mean and Variance change?", "New Mean = 3 x̄ - 10. New Variance = 3^2 σ^2 = 9 σ^2 (the -10 has zero effect on variance!)."),
            ("What is the variance of the first n natural numbers 1, 2, ..., n?", "σ^2 = (n^2 - 1) / 12."),
            ("About which measure of central tendency is Mean Deviation minimized vs Root-Mean-Square Deviation minimized?", "Mean Deviation is minimized about the MEDIAN; Variance/RMS deviation is minimized about the MEAN."),
            ("What is the variance of the 5 consecutive even numbers 2, 4, 6, 8, 10?", "AP with n=5, d=2 => σ^2 = 2^2 (25 - 1)/12 = 4 × 2 = 8.")
        ],
        "mcqs": [
            ("The variance of the first 7 natural numbers (1, 2, 3, 4, 5, 6, 7) is:",
             ["4", "6", "3", "2"], 0,
             "σ^2 = (7^2 - 1)/12 = 48/12 = 4.", "σ^2 = (n^2 - 1)/12"),
            ("If the variance of a dataset is 5 and each observation is multiplied by 2 and then increased by 7, the new variance is:",
             ["10", "17", "20", "27"], 2,
             "Var(2X + 7) = 2^2 Var(X) = 4 × 5 = 20.", "Var(aX + b) = a^2 Var(X)"),
            ("For 10 observations, Σx_i = 50 and Σx_i^2 = 340. The standard deviation is:",
             ["3", "9", "sqrt(34)", "4"], 0,
             "x̄ = 5; σ^2 = 340/10 - 5^2 = 34 - 25 = 9 => σ = 3.", "σ = sqrt(Σx^2/n - x̄^2)")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "11", "chapter_number": 14,
        "chapter_name": "Probability",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kemh114.pdf",
        "diagram_key": "math_probability",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Axiomatic probability, sample spaces, mutually exclusive vs exhaustive events, addition theorem, complement rule, dice/card/leap-year classic problems.",
        "formulas": [
            {"name": "Addition Theorem", "expression": "P(A ∪ B) = P(A) + P(B) - P(A ∩ B)", "units": "prob"},
            {"name": "Complement & De Morgan", "expression": "P(A' ∩ B') = 1 - P(A ∪ B)", "units": "prob"},
            {"name": "Exactly One Event", "expression": "P(only A or only B) = P(A) + P(B) - 2 P(A ∩ B)", "units": "prob"},
        ],
        "key_points": [
            "Mutually exclusive events have P(A ∩ B) = 0; Exhaustive events have P(A ∪ B) = 1.",
            "A leap year has 366 days = 52 full weeks + 2 consecutive extra days => P(53 Sundays) = 2/7; non-leap year => 1/7.",
            "For two fair dice (36 outcomes), sum S has count: 2->1, 3->2, 4->3, 5->4, 6->5, 7->6, 8->5, 9->4, 10->3, 11->2, 12->1.",
            "Odds in favour = P(E) : P(E') = a : b implies P(E) = a / (a + b)."
        ],
        "common_traps": [
            "Confusing mutually exclusive events (P(A ∩ B) = 0) with independent events (P(A ∩ B) = P(A)P(B)). Two positive-probability events CANNOT be both!",
            "Counting 'at least one' directly instead of 1 - P(none)."
        ],
        "exam_tips": [
            "Whenever a question asks for 'at least one success', immediately compute 1 - P(zero successes)!",
            "Remember standard 52-card deck: 4 suits × 13 cards; 12 face cards (J, Q, K); 26 red + 26 black."
        ],
        "flashcards": [
            ("What is the probability that a randomly chosen leap year contains 53 Sundays?", "2/7 (the 2 extra days can be {Sat,Sun} or {Sun,Mon} out of 7 pairs)."),
            ("Can two events A and B with P(A) > 0 and P(B) > 0 be BOTH mutually exclusive AND independent?", "NO! Mutually exclusive requires P(A∩B)=0, while independent requires P(A∩B)=P(A)P(B) > 0."),
            ("What is the probability of getting a sum of 9 when two fair dice are rolled?", "4/36 = 1/9 (outcomes: (3,6), (4,5), (5,4), (6,3))."),
            ("If P(A) = 0.5, P(B) = 0.4, and P(A ∩ B) = 0.2, find P(neither A nor B).", "P(A ∪ B) = 0.5 + 0.4 - 0.2 = 0.7 => P(A' ∩ B') = 1 - 0.7 = 0.3.")
        ],
        "mcqs": [
            ("Two fair dice are thrown simultaneously. The probability of obtaining a total of 7 or 11 is:",
             ["2/9", "1/6", "1/9", "5/18"], 0,
             "Sum 7 has 6 outcomes, Sum 11 has 2 outcomes => (6 + 2)/36 = 8/36 = 2/9.", "Dice sum pyramid"),
            ("Three coins are tossed simultaneously. The probability of getting at least one head is:",
             ["1/8", "3/8", "7/8", "5/8"], 2,
             "1 - P(TTT) = 1 - 1/8 = 7/8.", "1 - P(none)"),
            ("If A and B are mutually exclusive with P(A) = 0.35 and P(B) = 0.45, then P(A' ∩ B') is:",
             ["0.80", "0.20", "0.15", "0.10"], 1,
             "P(A ∪ B) = 0.35 + 0.45 = 0.80 => P(A' ∩ B') = 1 - 0.80 = 0.20.", "Complement of union")
        ]
    },
    # ===================== CLASS 12 PART 1 (lemh101..lemh106) =====================
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 1,
        "chapter_name": "Relations and Functions",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh101.pdf",
        "diagram_key": "math_venn",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Reflexive, symmetric, transitive & equivalence relations, equivalence classes, injective (one-one), surjective (onto), bijective functions, composition, and inverse.",
        "formulas": [
            {"name": "Reflexive & Symmetric Relation Counts (|A|=n)", "expression": "Reflexive = 2^(n^2 - n)  |  Symmetric = 2^(n(n+1)/2)", "units": "count"},
            {"name": "Injective & Bijective Function Counts", "expression": "One-One (|A|=m<=|B|=n): nPm  |  Bijections (m=n): n!", "units": "count"},
            {"name": "Onto Functions (|A|=m -> |B|=n)", "expression": "Σ_{k=0}^n (-1)^k C(n,k) (n-k)^m", "units": "count"},
        ],
        "key_points": [
            "Equivalence relation = Reflexive + Symmetric + Transitive; it partitions set A into mutually disjoint Equivalence Classes.",
            "A function f: A -> B is invertible IF AND ONLY IF it is bijective (both one-one and onto).",
            "Strictly increasing (f' > 0) or strictly decreasing (f' < 0) continuous functions are ALWAYS one-one!",
            "Every even function on a symmetric domain [-a, a] is MANY-ONE (f(-x) = f(x)).",
            "(g ∘ f)^(-1) = f^(-1) ∘ g^(-1) (reversal law for inverse of composition)."
        ],
        "common_traps": [
            "Checking f(x) = x^2 as 'not onto' without checking its codomain! On R -> [0, ∞) it IS onto; on R -> R it is NOT onto!",
            "Forgetting that for n = 3 elements, the number of equivalence relations is the Bell number B_3 = 5 (NOT 2^3!)."
        ],
        "exam_tips": [
            "Count onto functions onto a 2-element set rapidly: 2^m - 2! Onto a 3-element set: 3^m - 3(2^m) + 3!",
            "For horizontal line test: if any horizontal line cuts graph y = f(x) more than once, f is MANY-ONE."
        ],
        "flashcards": [
            ("How many reflexive relations and how many symmetric relations exist on a set of n = 3 elements?", "Reflexive = 2^(9-3) = 64. Symmetric = 2^(3×4/2) = 2^6 = 64."),
            ("How many onto (surjective) functions exist from a set of 5 elements onto a set of 2 elements?", "2^5 - 2 = 30 onto functions."),
            ("What condition guarantees that a function f: A -> B possesses an inverse function?", "f must be a bijection (both injective/one-one and surjective/onto)."),
            ("How many equivalence relations exist on a 3-element set {1, 2, 3}?", "5 (corresponding to the 5 partitions of a 3-element set: Bell number B_3 = 5).")
        ],
        "mcqs": [
            ("Let A = {1, 2, 3, 4} and B = {a, b}. The number of onto functions from A to B is:",
             ["16", "14", "12", "8"], 1,
             "Total functions = 2^4 = 16; subtract the 2 constant functions => 16 - 2 = 14.", "2^m - 2"),
            ("The function f: R -> R defined by f(x) = x^3 + 3x + 5 is:",
             ["One-one and onto", "Many-one and onto", "One-one and into", "Many-one and into"], 0,
             "f'(x) = 3x^2 + 3 > 0 everywhere => strictly increasing (one-one), and odd-degree polynomial covers (-∞, ∞) => onto.", "f'(x) > 0 + cubic range"),
            ("The number of reflexive relations on a set with 4 elements is:",
             ["2^16", "2^12", "2^10", "2^4"], 1,
             "Diagonal pairs (4) are fixed; remaining 16 - 4 = 12 pairs are free => 2^12.", "2^(n^2 - n)")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 2,
        "chapter_name": "Inverse Trigonometric Functions",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh102.pdf",
        "diagram_key": "math_trig",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Principal value branches (domain & range), complementary identities (sin^-1 + cos^-1 = π/2), negative-argument identities, and tan^-1(x) + tan^-1(y) formulas.",
        "formulas": [
            {"name": "Principal Ranges", "expression": "sin^-1: [-π/2, π/2] | cos^-1: [0, π] | tan^-1: (-π/2, π/2)", "units": "rad"},
            {"name": "Complementary Identities", "expression": "sin^-1 x + cos^-1 x = tan^-1 x + cot^-1 x = sec^-1 x + csc^-1 x = π/2", "units": "rad"},
            {"name": "tan^-1 Addition Formula", "expression": "tan^-1 x + tan^-1 y = tan^-1((x+y)/(1-xy))  [for xy < 1; +π if x,y>0, xy>1]", "units": "rad"},
        ],
        "key_points": [
            "Negative arguments: sin^-1(-x) = -sin^-1(x), tan^-1(-x) = -tan^-1(x), whereas cos^-1(-x) = π - cos^-1(x), cot^-1(-x) = π - cot^-1(x), sec^-1(-x) = π - sec^-1(x)!",
            "sin^-1(sin θ) = θ ONLY when θ ∈ [-π/2, π/2]! For θ = 2π/3, sin^-1(sin 2π/3) = π/3 (NOT 2π/3!).",
            "Always check the product xy before applying tan^-1 x + tan^-1 y: if x > 0, y > 0 and xy > 1, you MUST add π!",
            "telescoping tan^-1 series: tan^-1(1/(1 + k + k^2)) = tan^-1(k + 1) - tan^-1(k)."
        ],
        "common_traps": [
            "Canceling cos^-1(cos(7π/6)) = 7π/6 (WRONG! 7π/6 > π, so cos^-1(cos(7π/6)) = 5π/6!).",
            "Forgetting the +π branch correction in tan^-1(2) + tan^-1(3) = π + tan^-1(-1) = 3π/4!"
        ],
        "exam_tips": [
            "Draw the sawtooth graphs of sin^-1(sin x) and cos^-1(cos x) to get exact answers for radian integers like sin^-1(sin 5) = 5 - 2π!",
            "Memorize tan^-1(1) + tan^-1(2) + tan^-1(3) = π."
        ],
        "flashcards": [
            ("Evaluate cos^-1(cos(7π/6)).", "5π/6 (since cos(7π/6) = cos(2π - 7π/6) = cos(5π/6) and 5π/6 ∈ [0, π])."),
            ("What is the exact value of tan^-1(2) + tan^-1(3)?", "Since 2×3 = 6 > 1: π + tan^-1((2+3)/(1-6)) = π + tan^-1(-1) = π - π/4 = 3π/4."),
            ("Which three inverse trig functions satisfy f(-x) = π - f(x)?", "cos^-1(-x), sec^-1(-x), and cot^-1(-x)."),
            ("Evaluate sin^-1(sin 3) in terms of π.", "Since 3 ≈ 3.0 lies in [π/2, 3π/2], sin^-1(sin 3) = π - 3.")
        ],
        "mcqs": [
            ("The principal value of sin^-1(sin(3π/5)) is:",
             ["3π/5", "2π/5", "-2π/5", "π/5"], 1,
             "3π/5 > π/2, and sin(3π/5) = sin(π - 3π/5) = sin(2π/5) with 2π/5 ∈ [-π/2, π/2].", "Principal branch [-π/2, π/2]"),
            ("The value of tan^-1(1/2) + tan^-1(1/3) is:",
             ["π/2", "π/3", "π/4", "3π/4"], 2,
             "xy = 1/6 < 1 => tan^-1((1/2 + 1/3)/(1 - 1/6)) = tan^-1(1) = π/4.", "tan^-1 addition"),
            ("If sin^-1 x + sin^-1 y + sin^-1 z = 3π/2, then x + y + z equals:",
             ["0", "1", "3", "-3"], 2,
             "Max value of each sin^-1 is π/2, so each must equal π/2 => x = y = z = 1 => sum = 3.", "Max range bound")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 3,
        "chapter_name": "Matrices",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh103.pdf",
        "diagram_key": "math_matrices",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Matrix algebra, non-commutativity of multiplication, transpose, symmetric & skew-symmetric decomposition, orthogonal/idempotent/involutory matrices, and Cayley-Hamilton.",
        "formulas": [
            {"name": "Reversal Laws", "expression": "(AB)^T = B^T A^T,  (AB)^(-1) = B^(-1) A^(-1)", "units": "identity"},
            {"name": "Symmetric Decomposition", "expression": "A = (1/2)(A + A^T) [Sym] + (1/2)(A - A^T) [Skew-Sym]", "units": "identity"},
            {"name": "Trace Property", "expression": "Tr(AB) = Tr(BA),  Tr(A + B) = Tr(A) + Tr(B)", "units": "scalar"},
        ],
        "key_points": [
            "Matrix multiplication is associative (AB)C = A(BC) and distributive, but generally NOT commutative (AB ≠ BA) and AB = O does NOT imply A = O or B = O!",
            "Every diagonal element of a skew-symmetric matrix (A^T = -A) is strictly ZERO; an odd-order skew-symmetric matrix ALWAYS has determinant 0!",
            "For any square matrix A, A A^T and A^T A are ALWAYS symmetric.",
            "Cayley-Hamilton Theorem: every square matrix satisfies its own characteristic equation det(A - λI) = 0 (for 2×2: A^2 - Tr(A)A + |A|I = O!)."
        ],
        "common_traps": [
            "Expanding (A + B)^2 as A^2 + 2AB + B^2 (WRONG unless AB = BA! Always write A^2 + AB + BA + B^2!).",
            "Writing (AB)^(-1) = A^(-1) B^(-1) instead of reversed order B^(-1) A^(-1)."
        ],
        "exam_tips": [
            "Use the 2×2 Cayley-Hamilton shortcut A^2 - (a+d)A + (ad-bc)I = O to find high matrix powers A^10 or A^(-1) in seconds!",
            "Number of 3×3 matrices with entries from {0, 1} is 2^9 = 512."
        ],
        "flashcards": [
            ("What is the 2×2 Cayley-Hamilton identity for any 2×2 matrix A?", "A^2 - Tr(A)·A + det(A)·I = O."),
            ("What is the determinant of any odd-order skew-symmetric matrix (e.g., 3×3 or 5×5)?", "Always ZERO! Proof: |A| = |A^T| = |-A| = (-1)^n |A| = -|A| => |A| = 0."),
            ("How many distinct 3×3 symmetric matrices can be formed using entries from {0, 1}?", "A 3×3 symmetric matrix has 3 diagonal + 3 upper-triangular = 6 independent entries => 2^6 = 64."),
            ("If A is an orthogonal matrix (A A^T = I), what are the only possible values of det(A)?", "+1 or -1 (since |A||A^T| = |A|^2 = 1).")
        ],
        "mcqs": [
            ("If A is a skew-symmetric matrix of order 3, then det(A) is always:",
             ["1", "-1", "0", "3"], 2,
             "For odd order n = 3, |A^T| = |-A| = (-1)^3 |A| = -|A| => |A| = 0.", "Odd-order skew-symmetric det"),
            ("If A and B are symmetric matrices of the same order, then AB - BA is always:",
             ["Symmetric", "Skew-symmetric", "Zero matrix", "Identity matrix"], 1,
             "(AB - BA)^T = B^T A^T - A^T B^T = BA - AB = -(AB - BA) => skew-symmetric.", "Transpose reversal law"),
            ("If A = [[2, 1], [3, 4]], then by Cayley-Hamilton theorem A^2 - 6A equals:",
             ["-5 I", "+5 I", "11 I", "-11 I"], 0,
             "Tr(A) = 6, det(A) = 8 - 3 = 5 => A^2 - 6A + 5I = O => A^2 - 6A = -5I.", "A^2 - Tr(A)A + |A|I = O")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 4,
        "chapter_name": "Determinants",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh104.pdf",
        "diagram_key": "math_matrices",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Minors, cofactors, adjoint properties, inverse A^(-1) = adj(A)/|A|, Cramer's rule & consistency of linear systems, and area of triangles.",
        "formulas": [
            {"name": "Scalar Scaling of Determinant", "expression": "|k A| = k^n |A|  (for n × n matrix)", "units": "scalar"},
            {"name": "Adjoint Determinant Identities", "expression": "|adj(A)| = |A|^(n-1)  |  |adj(adj A)| = |A|^((n-1)^2)", "units": "scalar"},
            {"name": "Matrix Inverse Formula", "expression": "A^(-1) = adj(A) / |A|  (iff |A| ≠ 0)", "units": "matrix"},
            {"name": "Adjoint of Adjoint", "expression": "adj(adj A) = |A|^(n-2) A", "units": "matrix"},
        ],
        "key_points": [
            "Row/column addition R_i -> R_i + k R_j leaves det(A) UNCHANGED; swapping two rows flips the sign of det(A).",
            "Sum of products of elements of any row with cofactors of ANOTHER row is ALWAYS ZERO (with its OWN cofactors = |A|!).",
            "System AX = B: if |A| ≠ 0 -> unique solution X = A^(-1) B; if |A| = 0 and (adj A)B ≠ O -> NO solution (inconsistent).",
            "Homogeneous system AX = O has a non-trivial (non-zero) solution IF AND ONLY IF |A| = 0!"
        ],
        "common_traps": [
            "Writing |2A| = 2|A| for a 3×3 matrix (it is 2^3 |A| = 8|A|!).",
            "Forgetting that |adj(kA)| = |k^(n-1) adj(A)| = k^(n(n-1)) |A|^(n-1)."
        ],
        "exam_tips": [
            "Memorize |adj(A)| = |A|^(n-1) and |adj(adj A)| = |A|^((n-1)^2) — appears in nearly every JEE Main session!",
            "For 2×2 matrix [[a,b],[c,d]], adj(A) is instant: swap diagonal (d, a) and negate off-diagonal (-b, -c)!"
        ],
        "flashcards": [
            ("If A is a 3×3 matrix with |A| = 2, find |3A|, |adj(A)|, and |adj(adj A)|.", "|3A| = 3^3 × 2 = 54. |adj(A)| = 2^(3-1) = 4. |adj(adj A)| = 2^((3-1)^2) = 2^4 = 16."),
            ("When does a homogeneous system AX = O have infinitely many non-trivial solutions?", "If and only if det(A) = 0."),
            ("What is |A · adj(A)| for an n × n matrix A?", "Since A · adj(A) = |A| I_n, taking determinant gives |A|^n."),
            ("What is the determinant of A^(-1) in terms of |A|?", "|A^(-1)| = 1 / |A|.")
        ],
        "mcqs": [
            ("If A is a 3×3 non-singular matrix with |A| = 5, then |adj(A)| equals:",
             ["5", "25", "125", "1/5"], 1,
             "|adj(A)| = |A|^(3-1) = 5^2 = 25.", "|adj A| = |A|^(n-1)"),
            ("If A is a 3×3 matrix and |A| = 4, then |2 A^(-1)| equals:",
             ["2", "1/2", "8", "32"], 0,
             "|2 A^(-1)| = 2^3 |A^(-1)| = 8 / 4 = 2.", "|kA| = k^n |A|"),
            ("The homogeneous system x + y + z = 0, x + 2y + 3z = 0, x + 3y + kz = 0 has a non-trivial solution when k =",
             ["4", "5", "6", "3"], 1,
             "Set det = 0: 1(2k-9) - 1(k-3) + 1(3-2) = k - 5 = 0 => k = 5.", "det(A) = 0")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 5,
        "chapter_name": "Continuity and Differentiability",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh105.pdf",
        "diagram_key": "math_limits",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Continuity & discontinuity classification, differentiability (LHD = RHD), chain rule, implicit/logarithmic/parametric differentiation, Rolle's & Lagrange Mean Value Theorems.",
        "formulas": [
            {"name": "Logarithmic Differentiation", "expression": "d/dx (x^x) = x^x (1 + ln x)", "units": "derivative"},
            {"name": "Parametric Second Derivative", "expression": "d^2y/dx^2 = [d/dt (dy/dx)] / (dx/dt)", "units": "derivative"},
            {"name": "Lagrange Mean Value Theorem (LMVT)", "expression": "f'(c) = [f(b) - f(a)] / (b - a)  for some c ∈ (a, b)", "units": "theorem"},
            {"name": "Inverse Function Derivative", "expression": "(f^(-1))'(y) = 1 / f'(x)  where y = f(x)", "units": "derivative"},
        ],
        "key_points": [
            "Differentiable => ALWAYS Continuous; Continuous does NOT imply Differentiable (e.g., f(x) = |x| is continuous at 0 with a sharp corner, so NOT differentiable!).",
            "Sum of a continuous + discontinuous function is ALWAYS discontinuous; product of a continuous and discontinuous function CAN be continuous (e.g. x · |x| is differentiable at 0!).",
            "In parametric second derivatives, NEVER write d^2y/dx^2 = (d^2y/dt^2)/(d^2x/dt^2) — always divide d(dy/dx)/dt by dx/dt!",
            "Rolle's Theorem guarantees at least one root of f'(x) = 0 strictly between any two roots of a smooth function f(x)."
        ],
        "common_traps": [
            "Computing parametric d^2y/dx^2 as y''(t)/x''(t) (CLASSIC BLUNDER! Must include 1/(dx/dt) chain factor!).",
            "Assuming |x - 1| + |x - 2| is differentiable at x = 1 or 2 (sharp corners!)."
        ],
        "exam_tips": [
            "Fast test for differentiability of |g(x)| at root a of g(a)=0: differentiable iff g'(a) = 0 (i.e., repeated root like (x-1)^2)!",
            "Memorize d/dx(tan^-1 x) = 1/(1+x^2), d/dx(sin^-1 x) = 1/sqrt(1-x^2)."
        ],
        "flashcards": [
            ("Is f(x) = x |x| differentiable at x = 0?", "YES! For x >= 0, f'(x) = 2x -> 0; for x < 0, f'(x) = -2x -> 0. LHD = RHD = 0!"),
            ("Write the exact formula for d^2y/dx^2 when x = x(t) and y = y(t).", "d^2y/dx^2 = (d/dt (dy/dx)) / (dx/dt)."),
            ("Where is f(x) = |x - 1| + |x - 3| continuous and where is it non-differentiable?", "Continuous EVERYWHERE on R; non-differentiable at the two sharp corners x = 1 and x = 3."),
            ("What does Rolle's Theorem say if a smooth function f has f(a) = f(b)?", "There exists at least one point c ∈ (a, b) where f'(c) = 0 (horizontal tangent).")
        ],
        "mcqs": [
            ("The function f(x) = |x - 2| + |x - 5| is NOT differentiable at:",
             ["x = 2 only", "x = 5 only", "x = 2 and x = 5", "Nowhere"], 2,
             "Sharp corners where each modulus argument vanishes occur at x = 2 and x = 5.", "Corner points of |g(x)|"),
            ("If y = x^x, then dy/dx equals:",
             ["x · x^(x-1)", "x^x (1 + ln x)", "x^x ln x", "x^x / x"], 1,
             "ln y = x ln x => y'/y = 1 + ln x => dy/dx = x^x (1 + ln x).", "Logarithmic differentiation"),
            ("If x = a t^2 and y = 2 a t, then d^2y / dx^2 equals:",
             ["-1 / (2 a t^3)", "1 / (2 a t^3)", "-1 / t^2", "0"], 0,
             "dy/dx = (2a)/(2at) = 1/t => d^2y/dx^2 = (-1/t^2) / (2at) = -1 / (2 a t^3).", "Parametric 2nd derivative")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 6,
        "chapter_name": "Application of Derivatives",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh106.pdf",
        "diagram_key": "math_aod",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Rate of change, monotonicity (increasing/decreasing), tangents & normals, local & global maxima/minima, second derivative test, and geometry optimization.",
        "formulas": [
            {"name": "Tangent & Normal Slopes", "expression": "m_T = f'(x0),  m_N = -1 / f'(x0)", "units": "slope"},
            {"name": "Second Derivative Test (f'(c)=0)", "expression": "f''(c) < 0 => Local Max  |  f''(c) > 0 => Local Min", "units": "test"},
            {"name": "Shortest Distance Between Curves", "expression": "Occurs strictly along their COMMON NORMAL!", "units": "geometry"},
        ],
        "key_points": [
            "Critical points include BOTH where f'(x) = 0 AND where f'(x) is undefined (e.g., |x| has a local minimum at x = 0 where f'(0) does not exist!).",
            "On a closed interval [a, b], ALWAYS evaluate f at the endpoints a and b alongside critical points to find Absolute (Global) Max/Min!",
            "Classic optimization results: max-area rectangle inscribed in a circle is a SQUARE; max-volume cylinder in a sphere of radius R has height h = 2R/sqrt(3).",
            "For f(x) = x^(1/x) (x > 0), global maximum occurs at x = e (so e^π > π^e!)."
        ],
        "common_traps": [
            "Assuming f'(c) = 0 guarantees an extremum (for f(x) = x^3, f'(0) = 0 is a point of inflection, NOT max or min!).",
            "Forgetting boundary values f(a), f(b) when computing absolute extrema on [a, b]."
        ],
        "exam_tips": [
            "Memorize e^π > π^e (proven via f(x) = (ln x)/x peaking at x = e) — classic JEE & IISER compare-powers trick!",
            "Two curves intersect orthogonally iff m1 · m2 = -1 at their intersection point."
        ],
        "flashcards": [
            ("Which is larger: e^π or π^e? How do you prove it via AOD?", "e^π > π^e! Because f(x) = (ln x)/x attains its unique global maximum at x = e, so (ln e)/e > (ln π)/π => π ln e > e ln π."),
            ("What geometric property defines the shortest distance between a curve and a line (or two smooth curves)?", "The shortest segment is ALWAYS along their common normal (tangent parallel to the line)."),
            ("If f'(c) = 0 and f''(c) = 0, how do you classify point c?", "Check sign change of f'(x) around c (First Derivative Test): + to - is max, - to + is min, no sign change is inflection!"),
            ("What is the maximum value of x^(1/x) for x > 0?", "e^(1/e), attained at x = e.")
        ],
        "mcqs": [
            ("The function f(x) = x^3 - 3x^2 - 9x + 5 is strictly decreasing on the interval:",
             ["(-1, 3)", "(-3, 1)", "(-∞, -1)", "(3, ∞)"], 0,
             "f'(x) = 3(x^2 - 2x - 3) = 3(x - 3)(x + 1) < 0 for x ∈ (-1, 3).", "f'(x) < 0"),
            ("The maximum value of f(x) = (ln x) / x for x > 0 occurs at x =",
             ["1", "e", "1/e", "2"], 1,
             "f'(x) = (1 - ln x) / x^2 = 0 => x = e (with f''(e) < 0).", "f'(x) = 0"),
            ("The angle of intersection between y^2 = 4x and x^2 = 4y at the origin (0, 0) is:",
             ["0°", "45°", "60°", "90°"], 3,
             "At (0,0), y^2=4x has vertical tangent (y-axis) and x^2=4y has horizontal tangent (x-axis) => 90°.", "Tangents at origin")
        ]
    },
    # ===================== CLASS 12 PART 2 (lemh201..lemh207) =====================
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 7,
        "chapter_name": "Integrals",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh201.pdf",
        "diagram_key": "math_integrals",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Indefinite integration (substitution, partial fractions, by parts ILATE, e^x[f+f']), definite integrals, King's & Queen's properties, Newton-Leibniz rule, and Wallis formula.",
        "formulas": [
            {"name": "Exponential Cancellation Integral", "expression": "∫ e^x [f(x) + f'(x)] dx = e^x f(x) + C", "units": "integral"},
            {"name": "King's Property", "expression": "∫_a^b f(x) dx = ∫_a^b f(a + b - x) dx", "units": "definite"},
            {"name": "Newton-Leibniz Differentiation", "expression": "d/dx ∫_{g(x)}^{h(x)} f(t) dt = f(h(x)) h'(x) - f(g(x)) g'(x)", "units": "derivative"},
            {"name": "Even / Odd Symmetry", "expression": "∫_{-a}^a f(x) dx = 0 (odd)  |  2 ∫_0^a f(x) dx (even)", "units": "definite"},
        ],
        "key_points": [
            "ILATE priority for choosing u in Integration by Parts (∫ u dv = uv - ∫ v du): Inverse trig > Logarithmic > Algebraic > Trig > Exponential.",
            "King's Property instantly evaluates ∫_a^b f(x) / [f(x) + f(a+b-x)] dx = (b - a) / 2!",
            "Wallis formula for ∫_0^(π/2) sin^n x dx (or cos^n x): [(n-1)(n-3)... / (n(n-2)...)] × (π/2 if n even, 1 if n odd).",
            "For periodic function f(x + T) = f(x): ∫_0^(nT) f(x) dx = n ∫_0^T f(x) dx.",
            "Limit as a sum: lim(n->∞) (1/n) Σ_{r=1}^n f(r/n) = ∫_0^1 f(x) dx!"
        ],
        "common_traps": [
            "Ignoring a discontinuity inside [a, b] (e.g. integrating 1/x^2 across x = 0 from -1 to 1 does NOT give -2 — it diverges!).",
            "Forgetting to update integration limits when making a substitution u = g(x) in a definite integral."
        ],
        "exam_tips": [
            "Whenever a definite integral has symmetric denominator like sqrt(sin x) + sqrt(cos x), apply King's Property immediately -> answer is ALWAYS (b - a)/2!",
            "Always check if integrand on [-a, a] is ODD (or split into even + odd parts) before computing!"
        ],
        "flashcards": [
            ("Evaluate ∫_0^(π/2) [sin^5 x / (sin^5 x + cos^5 x)] dx in 3 seconds.", "By King's Property (x -> π/2 - x), I + I = ∫_0^(π/2) 1 dx = π/2 => I = π/4!"),
            ("What is ∫ e^x (tan x + sec^2 x) dx?", "e^x tan x + C (since d/dx(tan x) = sec^2 x)."),
            ("Evaluate ∫_{-1}^1 x^3 cos^4 x dx.", "Zero! Because x^3 is odd and cos^4 x is even, making the product ODD on symmetric interval [-1, 1]."),
            ("What is ∫_0^(π/2) ln(sin x) dx (classic JEE / IISER integral)?", "-(π/2) ln 2.")
        ],
        "mcqs": [
            ("The value of ∫_0^(π/2) [sqrt(sin x) / (sqrt(sin x) + sqrt(cos x))] dx is:",
             ["π/2", "π/4", "π", "1"], 1,
             "By King's property, I = (π/2 - 0) / 2 = π/4.", "King's Property"),
            ("The value of ∫_{-π/2}^{π/2} sin^7 x dx is:",
             ["0", "2/7", "1", "π/7"], 0,
             "sin^7 x is an odd function integrated over symmetric limits [-π/2, π/2] => 0.", "Odd function symmetry"),
            ("If F(x) = ∫_0^{x^2} cos(t) dt, then F'(x) equals:",
             ["cos(x^2)", "2x cos(x^2)", "sin(x^2)", "-2x sin(x^2)"], 1,
             "By Newton-Leibniz rule: F'(x) = cos(x^2) · d(x^2)/dx = 2x cos(x^2).", "Newton-Leibniz Rule")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 8,
        "chapter_name": "Application of Integrals",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh202.pdf",
        "diagram_key": "math_integrals",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Area bounded by curves (vertical dx vs horizontal dy strips), areas of circle/ellipse, parabola-line & two-parabola shortcut formulas.",
        "formulas": [
            {"name": "Area of Ellipse x^2/a^2 + y^2/b^2 = 1", "expression": "Area = π a b", "units": "sq units"},
            {"name": "Area Between Two Parabolas (y^2=4ax, x^2=4by)", "expression": "Area = (16 a b) / 3", "units": "sq units"},
            {"name": "Area Between y^2 = 4ax and Line y = mx", "expression": "Area = (8 a^2) / (3 m^3)", "units": "sq units"},
            {"name": "Archimedes Parabolic Segment", "expression": "Area = (2/3) × (Base × Height)", "units": "sq units"},
        ],
        "key_points": [
            "Area is ALWAYS non-negative: split the integral wherever y_upper - y_lower changes sign!",
            "Use horizontal dy strips ∫ (x_right - x_left) dy whenever curves are simpler as x = f(y) (e.g., y^2 = 4x and x = y + 2).",
            "Area of one arch of y = sin x from 0 to π is EXACTLY 2 sq units (and for sin(kx) one arch is 2/k).",
            "By symmetry, compute 1 quadrant of a circle/ellipse and multiply by 4."
        ],
        "common_traps": [
            "Computing signed integral ∫_0^(2π) sin x dx = 0 instead of total bounded area ∫ |sin x| dx = 4!",
            "Forgetting to find intersection points first before setting integration limits."
        ],
        "exam_tips": [
            "Memorize the 3 powerhouse JEE area shortcuts: Ellipse = πab, Two parabolas = 16ab/3, Parabola + line y=mx = 8a^2/(3m^3)!",
            "Area enclosed by |x|/a + |y|/b = 1 (rhombus) is simply 2ab."
        ],
        "flashcards": [
            ("What is the area bounded between the two parabolas y^2 = 4x and x^2 = 4y?", "a = 1, b = 1 => Area = 16ab/3 = 16/3 sq units!"),
            ("What is the total area enclosed by the ellipse x^2/16 + y^2/9 = 1?", "π a b = π (4)(3) = 12π sq units."),
            ("What is the area bounded by y = sin x and the x-axis from x = 0 to x = 2π?", "2 + 2 = 4 sq units (NOT 0 — area takes |sin x|!)."),
            ("What is the area enclosed between y = x^2 and y = 2x?", "Intersections at x = 0, 2: ∫_0^2 (2x - x^2) dx = [x^2 - x^3/3]_0^2 = 4 - 8/3 = 4/3 sq units.")
        ],
        "mcqs": [
            ("The area bounded by the two parabolas y^2 = 8x and x^2 = 8y is:",
             ["16/3", "32/3", "64/3", "128/3"], 2,
             "4a = 8 => a = 2; 4b = 8 => b = 2 => Area = 16ab/3 = 64/3 sq units.", "Area = 16ab/3"),
            ("The area of the region enclosed by the curve y = cos x and the x-axis from x = 0 to x = π is:",
             ["0", "1", "2", "4"], 2,
             "∫_0^(π/2) cos x dx + ∫_(π/2)^π (-cos x) dx = 1 + 1 = 2 sq units.", "Split at zero crossing"),
            ("The area enclosed by the ellipse x^2/9 + y^2/4 = 1 is:",
             ["6π", "12π", "36π", "9π"], 0,
             "a = 3, b = 2 => Area = πab = 6π.", "Area = πab")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 9,
        "chapter_name": "Differential Equations",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh203.pdf",
        "diagram_key": "math_diff_eq",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Order & degree, variable separable, homogeneous (y = vx), linear first-order equations with Integrating Factor, Bernoulli's equation, and orthogonal trajectories.",
        "formulas": [
            {"name": "Linear First-Order ODE", "expression": "dy/dx + P(x)y = Q(x),  IF = e^(∫ P(x) dx)", "units": "ODE"},
            {"name": "Linear General Solution", "expression": "y · (IF) = ∫ Q(x) · (IF) dx + C", "units": "solution"},
            {"name": "Exact Differentials Toolkit", "expression": "d(xy) = xdy+ydx  |  d(y/x) = (xdy-ydx)/x^2  |  d(tan^-1(y/x)) = (xdy-ydx)/(x^2+y^2)", "units": "exact"},
        ],
        "key_points": [
            "Order is the highest derivative present (always defined); Degree is the power of the highest derivative ONLY when the equation is a polynomial in all derivatives (otherwise degree is NOT DEFINED, e.g. sin(dy/dx) = 0!).",
            "Number of arbitrary independent constants in the general solution equals the ORDER of the differential equation.",
            "If dy/dx + P(x)y = Q(x) fails to be linear in y, flip it to dx/dy + P(y)x = Q(y) — huge JEE Main trick!",
            "To find orthogonal trajectories of a family of curves, form its ODE and replace dy/dx with -dx/dy, then solve!"
        ],
        "common_traps": [
            "Assigning a finite degree to d^2y/dx^2 + cos(dy/dx) = 0 (Degree is NOT DEFINED because of transcendental cos(dy/dx)!).",
            "Forgetting to simplify e^(k ln x) = x^k when computing Integrating Factor!"
        ],
        "exam_tips": [
            "Memorize exact differentials: (x dy - y dx)/x^2 = d(y/x) and (x dy - y dx)/(x^2 + y^2) = d(tan^-1(y/x)) — solves tough JEE ODEs in 1 line!",
            "Always check the initial value condition y(x0) = y0 to pin down constant C."
        ],
        "flashcards": [
            ("What are the order and degree of (d^2y/dx^2)^3 + sin(dy/dx) = 0?", "Order = 2; Degree = NOT DEFINED (equation is not a polynomial in derivatives due to sin(dy/dx))."),
            ("Find the Integrating Factor of x (dy/dx) + 2y = x^2 (x > 0).", "Standard form: dy/dx + (2/x)y = x => IF = exp(∫ (2/x) dx) = e^(2 ln x) = x^2."),
            ("What exact differential equals (x dy - y dx) / (x^2 + y^2)?", "d(tan^-1(y/x))."),
            ("How do you find the orthogonal trajectory of a differential equation F(x, y, dy/dx) = 0?", "Replace dy/dx with -dx/dy and integrate the resulting differential equation.")
        ],
        "mcqs": [
            ("The integrating factor of the differential equation (dy/dx) + y tan x = sec x is:",
             ["cos x", "sec x", "tan x", "e^(tan x)"], 1,
             "IF = exp(∫ tan x dx) = exp(ln |sec x|) = sec x.", "IF = exp(∫ P dx)"),
            ("The order and degree of [1 + (dy/dx)^2]^(3/2) = d^2y/dx^2 are respectively:",
             ["2, 1", "2, 2", "1, 3", "2, 3"], 1,
             "Square both sides to clear fractional power: [1 + (y')^2]^3 = (y'')^2 => Order = 2, Degree = 2.", "Clear radicals first"),
            ("The general solution of dy/dx = y/x (for x, y > 0) represents a family of:",
             ["Circles", "Straight lines through origin", "Parabolas", "Hyperbolas"], 1,
             "dy/y = dx/x => ln y = ln x + ln C => y = C x (lines through origin).", "Variable separable")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 10,
        "chapter_name": "Vector Algebra",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh204.pdf",
        "diagram_key": "math_vectors",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Position vectors, section formula, dot (scalar) product & projection, cross (vector) product & triangle/parallelogram areas, scalar triple product [a b c], and Lagrange's identity.",
        "formulas": [
            {"name": "Scalar Projection of a on b", "expression": "Proj_b(a) = (a · b) / |b|", "units": "scalar"},
            {"name": "Lagrange's Identity", "expression": "|a × b|^2 + (a · b)^2 = |a|^2 |b|^2", "units": "identity"},
            {"name": "Area of Triangle & Parallelogram", "expression": "Triangle = (1/2)|a × b|  |  Parallelogram (diagonals d1,d2) = (1/2)|d1 × d2|", "units": "area"},
            {"name": "Vector Triple Product (Entrance)", "expression": "a × (b × c) = (a · c)b - (a · b)c", "units": "vector"},
        ],
        "key_points": [
            "a ⊥ b <=> a · b = 0; a ∥ b <=> a × b = 0.",
            "Scalar Triple Product [a b c] = a · (b × c) equals the signed volume of the parallelepiped; three vectors are COPLANAR iff [a b c] = 0!",
            "Volume of tetrahedron with coterminous edges a, b, c is (1/6) |[a b c]|.",
            "If a, b, c are unit vectors with a + b + c = 0, then a·b + b·c + c·a = -3/2 (equilateral triangle of 120° angles!)."
        ],
        "common_traps": [
            "Forgetting the factor 1/2 when given DIAGONALS d1, d2 of a parallelogram (Area = (1/2)|d1 × d2|, NOT |d1 × d2|!).",
            "Swapping cross product order: b × a = -(a × b)."
        ],
        "exam_tips": [
            "Memorize Lagrange's identity |a × b|^2 + (a · b)^2 = |a|^2 |b|^2 — solves dot-to-cross conversion questions instantly!",
            "Remember for any vector r: r = (r·i)i + (r·j)j + (r·k)k, and |r × i|^2 + |r × j|^2 + |r × k|^2 = 2 |r|^2!"
        ],
        "flashcards": [
            ("If a, b, c are unit vectors such that a + b + c = 0, find a·b + b·c + c·a.", "|a+b+c|^2 = 0 => 1 + 1 + 1 + 2(a·b + b·c + c·a) = 0 => -3/2."),
            ("What is |r × i|^2 + |r × j|^2 + |r × k|^2 for any 3D vector r?", "2 |r|^2 (since |r × i|^2 = y^2 + z^2, etc., summing gives 2(x^2+y^2+z^2))."),
            ("How is the area of a parallelogram expressed in terms of its diagonals d1 and d2?", "Area = (1/2) |d1 × d2|."),
            ("What is the condition for three vectors a, b, c to be coplanar?", "Their scalar triple product [a b c] = det(a, b, c) = 0.")
        ],
        "mcqs": [
            ("If |a| = 3, |b| = 4, and |a × b| = 6, then |a · b| equals:",
             ["6 sqrt(3)", "6", "12", "8"], 0,
             "By Lagrange's identity: (a·b)^2 = (3×4)^2 - 6^2 = 144 - 36 = 108 => |a·b| = 6 sqrt(3).", "|a×b|^2 + (a·b)^2 = |a|^2|b|^2"),
            ("The scalar projection of vector a = 2i + 3j + 2k on b = i + 2j + k is:",
             ["10 / sqrt(6)", "10 / sqrt(17)", "8 / sqrt(6)", "5 / sqrt(6)"], 0,
             "(a·b)/|b| = (2 + 6 + 2) / sqrt(1 + 4 + 1) = 10 / sqrt(6).", "Proj = (a·b)/|b|"),
            ("The area of a parallelogram whose diagonals are d1 = 2i and d2 = 3j is:",
             ["6", "3", "12", "1.5"], 1,
             "Area = (1/2)|d1 × d2| = (1/2)|6k| = 3 sq units.", "Area = (1/2)|d1 × d2|")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 11,
        "chapter_name": "Three Dimensional Geometry",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh205.pdf",
        "diagram_key": "math_3d_geometry",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Direction cosines & ratios, vector & Cartesian equations of a line in space, angle between lines, shortest distance between skew & parallel lines, and foot of perpendicular.",
        "formulas": [
            {"name": "Direction Cosines Identity", "expression": "l^2 + m^2 + n^2 = 1  (sin^2α + sin^2β + sin^2γ = 2)", "units": "identity"},
            {"name": "Shortest Distance (Skew Lines)", "expression": "d = |(a2 - a1) · (b1 × b2)| / |b1 × b2|", "units": "length"},
            {"name": "Shortest Distance (Parallel Lines)", "expression": "d = |(a2 - a1) × b| / |b|", "units": "length"},
            {"name": "Angle Between Two Lines", "expression": "cosθ = |b1 · b2| / (|b1| |b2|)", "units": "angle"},
        ],
        "key_points": [
            "Two lines in 3D space are skew if they are neither parallel nor intersecting; they intersect iff shortest distance d = 0 (i.e. [(a2-a1) b1 b2] = 0).",
            "To find foot of perpendicular from P onto line (x-x1)/a = (y-y1)/b = (z-z1)/c = λ: take general point Q(λ), impose PQ · (a, b, c) = 0, solve for λ!",
            "Always normalize Cartesian line form to +1 coefficients of x, y, z before reading direction ratios (e.g., (2 - x)/3 -> (x - 2)/(-3)!).",
            "The four diagonals of a cube make angle cos^-1(1/3) with each other; a line making equal angles with all 3 axes has l = m = n = ±1/sqrt(3)."
        ],
        "common_traps": [
            "Reading direction ratio of (1 - x)/3 as +3 instead of -3!",
            "Using the skew-lines formula when b1 and b2 are parallel (b1 × b2 = 0 -> gives 0/0! Use parallel-lines formula |(a2-a1)×b|/|b|!)."
        ],
        "exam_tips": [
            "3D Geometry carries 2–3 guaranteed questions in EVERY JEE Main paper — master the general point Q(λ) method for foot/image/intersection!",
            "Check if sin^2α + sin^2β + sin^2γ = 2 saves time on direction-angle MCQs."
        ],
        "flashcards": [
            ("If a line makes angles α, β, γ with the X, Y, Z axes, what is sin^2α + sin^2β + sin^2γ?", "2 (since cos^2α + cos^2β + cos^2γ = 1 => (1-sin^2α)+(1-sin^2β)+(1-sin^2γ) = 1)."),
            ("What are the direction ratios of the line (1 - x)/2 = (2y - 4)/6 = z/5?", "Rewrite as (x-1)/(-2) = (y-2)/3 = (z-0)/5 => DRs are (-2, 3, 5)."),
            ("What is the acute angle between any two main diagonals of a cube?", "cos^-1(1/3) (vectors (1,1,1) and (1,1,-1) have dot product 1 and magnitudes sqrt(3))."),
            ("When do two non-parallel lines r = a1 + λb1 and r = a2 + μb2 intersect?", "When their shortest distance is zero: (a2 - a1) · (b1 × b2) = 0.")
        ],
        "mcqs": [
            ("If a line makes equal angles with all three positive coordinate axes, its direction cosines are:",
             ["(1, 1, 1)", "(1/3, 1/3, 1/3)", "(1/sqrt(3), 1/sqrt(3), 1/sqrt(3))", "(1/2, 1/2, 1/2)"], 2,
             "l = m = n and l^2 + m^2 + n^2 = 1 => 3l^2 = 1 => l = 1/sqrt(3).", "l^2+m^2+n^2=1"),
            ("The angle between the lines x/2 = y/2 = z/1 and (x-5)/4 = (y-2)/1 = (z-3)/8 is:",
             ["cos^-1(2/3)", "cos^-1(1/3)", "π/2", "cos^-1(4/9)"], 0,
             "b1=(2,2,1) |b1|=3; b2=(4,1,8) |b2|=9; b1·b2 = 8+2+8 = 18 => cosθ = 18/(3×9) = 2/3.", "cosθ = |b1·b2|/(|b1||b2|)"),
            ("The direction ratios of the line (3 - x)/2 = (y + 1)/4 = (2z - 6)/6 are:",
             ["(2, 4, 6)", "(-2, 4, 3)", "(2, 4, 3)", "(-2, 4, 6)"], 1,
             "(x-3)/(-2) = (y+1)/4 = (z-3)/3 => DRs = (-2, 4, 3).", "Normalize x, y, z coeff to +1")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 12,
        "chapter_name": "Linear Programming",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh206.pdf",
        "diagram_key": "math_lpp",
        "exam_tags": ["Class 12", "JEE Main", "IISER"],
        "summary": "Linear objective function Z = ax + by, linear constraints, bounded vs unbounded feasible regions, convex polygon vertices, and Corner Point Theorem.",
        "formulas": [
            {"name": "Fundamental Theorem of LPP", "expression": "If a bounded feasible region exists, max & min of Z = ax + by ALWAYS occur at corner points (vertices).", "units": "theorem"},
            {"name": "Multiple Optimal Solutions", "expression": "If Z achieves the same optimum M at two adjacent vertices A & B, EVERY point on segment AB is optimal!", "units": "rule"},
        ],
        "key_points": [
            "For an UNBOUNDED feasible region, the corner value M is the true maximum ONLY if the open half-plane ax + by > M has NO point in common with the feasible region!",
            "Every feasible region defined by linear inequalities is a CONVEX set (contains the line segment between any two of its points).",
            "Infeasible LPP occurs when constraints contradict each other and the feasible region is empty.",
            "Always test origin (0, 0) in each inequality (when the line doesn't pass through origin) to shade the correct half-plane effortlessly."
        ],
        "common_traps": [
            "Declaring the largest vertex value as global maximum in an UNBOUNDED region without checking ax + by > M!",
            "Missing non-negativity constraints x >= 0, y >= 0 (restricting to Quadrant I)."
        ],
        "exam_tips": [
            "Board exams award full marks for cleanly tabulating all corner points (x, y) alongside Z = ax + by and marking the shaded feasible polygon.",
            "When two vertices yield the same maximum Z, explicitly state 'infinitely many optimal solutions along the edge joining them'."
        ],
        "flashcards": [
            ("When does a Linear Programming Problem have infinitely many optimal solutions?", "When the objective function attains its optimal value at TWO adjacent corner points — every point on the connecting line segment is also optimal."),
            ("What extra check is mandatory for an UNBOUNDED feasible region when maximizing Z = ax + by?", "Check whether the open half-plane ax + by > M (where M is the best corner value) overlaps the feasible region. If it does, NO maximum exists!"),
            ("Is the feasible region of an LPP always convex?", "Yes! The intersection of finitely many closed half-planes is always a convex polygon/region."),
            ("Find the maximum of Z = 3x + 4y subject to x + y <= 4, x >= 0, y >= 0.", "Corners (0,0)->0, (4,0)->12, (0,4)->16 => Max Z = 16 at (0, 4).")
        ],
        "mcqs": [
            ("The maximum value of Z = 5x + 3y subject to x + y <= 6, x >= 0, y >= 0 is:",
             ["18", "30", "24", "36"], 1,
             "Corner points (0,0)->0, (6,0)->30, (0,6)->18 => Max Z = 30 at (6, 0).", "Corner point method"),
            ("If the objective function Z = ax + by achieves its maximum value M at two corner points P and Q of a bounded feasible region, then Z = M at:",
             ["Only P and Q", "Only the midpoint of PQ", "Every point on the segment PQ", "Every interior point"], 2,
             "Linearity guarantees Z = M at every convex combination on the boundary edge PQ.", "Multiple optimal theorem"),
            ("The corner points of a bounded feasible region are (0, 0), (5, 0), (3, 4), and (0, 5). Minimum of Z = 2x - 3y occurs at:",
             ["(0, 0)", "(5, 0)", "(3, 4)", "(0, 5)"], 3,
             "Values: 0, 10, -6, -15 => Minimum is -15 at (0, 5).", "Evaluate Z at all vertices")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "12", "chapter_number": 13,
        "chapter_name": "Probability",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lemh207.pdf",
        "diagram_key": "math_probability",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "IISER", "NEST"],
        "summary": "Conditional probability P(A|B), multiplication theorem, independent events, Law of Total Probability, Bayes' theorem, random variables, expectation & variance, and Binomial distribution.",
        "formulas": [
            {"name": "Conditional Probability", "expression": "P(A | B) = P(A ∩ B) / P(B)  (P(B) > 0)", "units": "prob"},
            {"name": "Bayes' Theorem", "expression": "P(E_i | A) = [P(E_i) P(A | E_i)] / Σ [P(E_j) P(A | E_j)]", "units": "prob"},
            {"name": "Binomial Distribution B(n, p)", "expression": "P(X = r) = C(n,r) p^r q^(n-r),  Mean = np,  Var = npq", "units": "PMF"},
            {"name": "Variance of Discrete Random Variable", "expression": "Var(X) = E(X^2) - [E(X)]^2", "units": "var"},
        ],
        "key_points": [
            "If A and B are independent, then (A, B'), (A', B), and (A', B') are ALSO independent!",
            "Pairwise independence of A, B, C does NOT guarantee mutual independence — you must ALSO verify P(A ∩ B ∩ C) = P(A)P(B)P(C)!",
            "For Binomial B(n, p): Mean (np) is ALWAYS strictly greater than Variance (npq) since 0 < q < 1!",
            "Bayes' Theorem reverses conditioning: given observed effect A (e.g., positive medical test / defective item / red ball drawn), find posterior probability of cause E_i!"
        ],
        "common_traps": [
            "Confusing P(A | B) with P(B | A) in Bayes' medical-test or urn problems!",
            "Accepting a Binomial distribution where Mean < Variance (IMPOSSIBLE because Var = npq < np = Mean!)."
        ],
        "exam_tips": [
            "Draw a 2-level probability tree for every Bayes' problem: multiply along branches, sum target branches for denominator!",
            "For independent events, P(A ∪ B) = 1 - P(A')P(B') — fastest way to compute 'at least one solves the problem'."
        ],
        "flashcards": [
            ("Two independent students have probabilities 1/2 and 1/3 of solving a problem. What is the probability the problem gets solved?", "1 - P(both fail) = 1 - (1/2)(2/3) = 1 - 1/3 = 2/3."),
            ("Can a Binomial distribution have Mean = 4 and Variance = 6?", "NO! For Binomial B(n, p), Variance = npq = Mean × q, so Variance MUST be strictly less than Mean (since q = 1 - p < 1)."),
            ("If P(A) = 0.4, P(B) = 0.5 and A, B are independent, find P(A | B).", "P(A | B) = P(A) = 0.4 (independence means B gives no information about A)."),
            ("What is the mean and variance of a Binomial distribution with n = 16 and p = 1/4?", "Mean = np = 4; Variance = npq = 16(1/4)(3/4) = 3.")
        ],
        "mcqs": [
            ("If P(A) = 0.6, P(B) = 0.3, and P(A ∩ B) = 0.2, then P(A | B) equals:",
             ["1/3", "2/3", "1/2", "3/5"], 1,
             "P(A | B) = P(A ∩ B) / P(B) = 0.2 / 0.3 = 2/3.", "P(A|B) = P(A∩B)/P(B)"),
            ("For a binomial variate X ~ B(n, p) with Mean = 4 and Variance = 3, the value of n is:",
             ["12", "16", "8", "20"], 1,
             "q = Var/Mean = 3/4 => p = 1/4 => n = Mean/p = 4 / (1/4) = 16.", "q = Var/Mean"),
            ("Bag I has 3 Red, 2 Black balls; Bag II has 2 Red, 3 Black balls. One bag is chosen at random and a Red ball is drawn. Probability it came from Bag I is:",
             ["3/5", "2/5", "1/2", "3/4"], 0,
             "By Bayes: P(I|R) = [(1/2)(3/5)] / [(1/2)(3/5) + (1/2)(2/5)] = 3 / (3 + 2) = 3/5.", "Bayes' Theorem")
        ]
    },
    # ===================== MATHEMATICS ENTRANCE / BSc-MSc DUAL (3 Bridge Chapters) =====================
    {
        "subject": "Mathematics", "class_level": "Entrance", "chapter_number": 14,
        "chapter_name": "Theory of Equations, Location of Roots & Inequalities (JEE Adv / IISER)",
        "pdf_url": "https://jeeadv.ac.in/archive.html",
        "diagram_key": "math_aod",
        "exam_tags": ["JEE Main", "JEE Advanced", "IISER", "NEST", "BSc-MSc Dual"],
        "summary": "Location of quadratic roots, Descartes' rule of signs, Newton's sum of powers, Cauchy-Schwarz inequality, and Jensen's convexity inequality.",
        "formulas": [
            {"name": "Both Roots > k (a > 0)", "expression": "D >= 0,  -b/(2a) > k,  and  a·f(k) > 0", "units": "condition"},
            {"name": "k Strictly Between Roots", "expression": "a · f(k) < 0  (sufficient by itself!)", "units": "condition"},
            {"name": "Cauchy-Schwarz Inequality", "expression": "(Σ a_i^2)(Σ b_i^2) >= (Σ a_i b_i)^2", "units": "inequality"},
        ],
        "key_points": [
            "For a single number k to lie strictly between the two roots of ax^2 + bx + c = 0, the ONLY condition needed is a · f(k) < 0!",
            "Descartes' Rule of Signs: maximum number of positive real roots of P(x) = 0 cannot exceed the number of sign changes in P(x); negative real roots bounded by sign changes in P(-x).",
            "Newton's Identities link S_n = α^n + β^n directly to the recurrence a S_n + b S_(n-1) + c S_(n-2) = 0 — huge JEE Main 2023–2026 favorite!",
            "Cauchy-Schwarz solves weighted sum-of-squares optimization in 2 lines without Lagrange multipliers!"
        ],
        "common_traps": [
            "Forgetting D >= 0 when enforcing both roots > k (a·f(k) > 0 alone can hold for complex roots!).",
            "Missing sign flip of 'a' when leading coefficient isn't positive."
        ],
        "exam_tips": [
            "Memorize Newton's recurrence a S_n + b S_(n-1) + c S_(n-2) = 0 — appears in almost every JEE Main shift!",
            "Use Titu's Lemma (Engel form of Cauchy-Schwarz): Σ (x_i^2 / y_i) >= (Σ x_i)^2 / (Σ y_i) for y_i > 0."
        ],
        "flashcards": [
            ("What single inequality guarantees that real number k lies strictly between the roots of ax^2 + bx + c = 0?", "a · f(k) < 0 (guarantees D > 0 automatically!)."),
            ("If α, β are roots of x^2 - 5x + 3 = 0 and S_n = α^n + β^n, what recurrence connects S_n, S_(n-1), S_(n-2)?", "S_n - 5 S_(n-1) + 3 S_(n-2) = 0 (so S_10 + 3 S_8 = 5 S_9!)."),
            ("State Titu's Lemma (Engel form of Cauchy-Schwarz) for positive denominators y_i.", "x1^2/y1 + x2^2/y2 + ... >= (x1 + x2 + ...)^2 / (y1 + y2 + ...)."),
            ("By Descartes' rule, what is the maximum number of positive real roots of x^5 + 2x^3 + 7x + 1 = 0?", "Zero! There are 0 sign changes in coefficients (+, +, +, +).")
        ],
        "mcqs": [
            ("If α and β are roots of x^2 - 6x - 2 = 0 with a_n = α^n - β^n, then (a_10 - 2 a_8) / (2 a_9) equals:",
             ["3", "6", "1/3", "-3"], 0,
             "a_10 - 6 a_9 - 2 a_8 = 0 => a_10 - 2 a_8 = 6 a_9 => ratio = 6/2 = 3.", "Newton's recurrence"),
            ("The set of real values of k for which 0 lies strictly between the roots of x^2 - 3x + (k - 2) = 0 is:",
             ["k < 2", "k > 2", "k <= 2", "k < 0"], 0,
             "Require a·f(0) < 0 => 1 × (k - 2) < 0 => k < 2.", "a f(k) < 0"),
            ("For positive reals x, y with x + y = 1, the minimum value of (1/x + 4/y) is:",
             ["5", "9", "8", "6"], 1,
             "By Titu's Lemma: 1^2/x + 2^2/y >= (1 + 2)^2 / (x + y) = 9.", "Cauchy-Schwarz / Titu's Lemma")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "Entrance", "chapter_number": 15,
        "chapter_name": "Linear Algebra: Rank, Eigenvalues & Transformations (IISER / NEST / BSc-MSc Dual)",
        "pdf_url": "https://www.nestexam.in/docs/27/NEST2027_Syllabus.pdf",
        "diagram_key": "math_matrices",
        "exam_tags": ["IISER", "NEST", "BSc-MSc Dual", "JEE Advanced"],
        "summary": "Vector spaces, linear independence, matrix rank & nullity theorem, characteristic polynomial, eigenvalues & eigenvectors, diagonalization, and spectral properties.",
        "formulas": [
            {"name": "Trace & Determinant via Eigenvalues", "expression": "Σ λ_i = Tr(A),  Π λ_i = det(A)", "units": "spectral"},
            {"name": "Rank-Nullity Theorem", "expression": "Rank(A) + Nullity(A) = n  (number of columns)", "units": "dim"},
            {"name": "Eigenvalues of Matrix Functions", "expression": "If A has eigenvalue λ, then A^k has λ^k and A^(-1) has 1/λ", "units": "spectral"},
        ],
        "key_points": [
            "Every REAL SYMMETRIC matrix has strictly REAL eigenvalues and mutually orthogonal eigenvectors for distinct eigenvalues!",
            "A square matrix A is invertible (non-singular) IF AND ONLY IF 0 is NOT an eigenvalue of A (equivalently Rank(A) = n).",
            "Eigenvalues of any triangular (upper/lower) or diagonal matrix are simply its main diagonal entries!",
            "Idempotent matrix (A^2 = A) can only have eigenvalues 0 or 1; Involutory (A^2 = I) only +1 or -1; Nilpotent (A^k = O) only 0!"
        ],
        "common_traps": [
            "Forgetting that non-symmetric real matrices can have complex conjugate eigenvalues (e.g., 2D rotation matrix!).",
            "Assuming algebraic multiplicity always equals geometric multiplicity (not true for defective/non-diagonalizable matrices)."
        ],
        "exam_tips": [
            "Always check Tr(A) = λ1 + λ2 + λ3 and det(A) = λ1 λ2 λ3 first — eliminates wrong eigenvalue options in 5 seconds!",
            "If every row of matrix A sums to constant s, then s is GUARANTEED to be an eigenvalue (with eigenvector [1, 1, ..., 1]^T)!"
        ],
        "flashcards": [
            ("How are the eigenvalues of matrix A linked to its Trace and Determinant?", "Sum of all eigenvalues = Trace(A); Product of all eigenvalues = det(A)."),
            ("What are the only possible eigenvalues of an idempotent matrix (A^2 = A)?", "0 and 1 (since λ^2 = λ => λ(λ - 1) = 0)."),
            ("If every row of a 3×3 matrix sums to 7, name one guaranteed eigenvalue and its eigenvector.", "Eigenvalue λ = 7 with eigenvector [1, 1, 1]^T!"),
            ("What is guaranteed about the eigenvalues of every real symmetric matrix?", "All eigenvalues are strictly REAL numbers (never complex).")
        ],
        "mcqs": [
            ("The eigenvalues of the upper triangular matrix [[2, 5, 9], [0, -3, 4], [0, 0, 7]] are:",
             ["2, -3, 7", "2, 5, 9", "0, -3, 7", "2, 4, 7"], 0,
             "Eigenvalues of any triangular matrix are its diagonal entries: 2, -3, 7.", "Triangular matrix spectrum"),
            ("If a 3×3 matrix A has eigenvalues 2, -1, and 5, then det(A^2 + I) equals:",
             ["260", "130", "520", "100"], 0,
             "Eigenvalues of A^2 + I are 2^2+1=5, (-1)^2+1=2, 5^2+1=26 => det = 5 × 2 × 26 = 260.", "det(f(A)) = Π f(λ_i)"),
            ("A 4×4 matrix has Rank 2. The dimension of its null space (Nullity) is:",
             ["1", "2", "3", "4"], 1,
             "By Rank-Nullity Theorem: Nullity = n - Rank = 4 - 2 = 2.", "Rank + Nullity = n")
        ]
    },
    {
        "subject": "Mathematics", "class_level": "Entrance", "chapter_number": 16,
        "chapter_name": "Real Analysis, Series Convergence & Multivariable Calculus (IISER / NEST / BSc-MSc Dual)",
        "pdf_url": "https://iiseradmission.in/iat",
        "diagram_key": "math_integrals",
        "exam_tags": ["IISER", "NEST", "BSc-MSc Dual", "JEE Advanced"],
        "summary": "Sequence convergence, p-series & ratio/root tests, Taylor series with remainder, partial derivatives, Euler's homogeneous theorem, and Jacobians/double integrals.",
        "formulas": [
            {"name": "p-Series Convergence", "expression": "Σ 1/n^p converges iff p > 1  (Harmonic p=1 diverges!)", "units": "series"},
            {"name": "Euler's Theorem (Homogeneous Degree n)", "expression": "x (∂f/∂x) + y (∂f/∂y) = n f(x, y)", "units": "PDE"},
            {"name": "Gaussian Integral", "expression": "∫_{-∞}^∞ e^(-x^2) dx = sqrt(π)", "units": "integral"},
        ],
        "key_points": [
            "Harmonic series 1 + 1/2 + 1/3 + ... DIVERGES even though 1/n -> 0! (Necessary condition a_n -> 0 is NOT sufficient!).",
            "Alternating harmonic series 1 - 1/2 + 1/3 - 1/4 + ... converges CONDITIONALLY to ln 2; Σ 1/n^2 = π^2/6 (Basel problem!).",
            "D'Alembert Ratio Test: L = lim |a_(n+1)/a_n|; L < 1 converges absolutely, L > 1 diverges, L = 1 inconclusive.",
            "Polar coordinate Jacobian: dx dy = r dr dθ (turns ∫∫ e^(-(x^2+y^2)) dx dy into Gaussian integral sqrt(π)!)."
        ],
        "common_traps": [
            "Concluding Σ a_n converges merely because lim a_n = 0 (counterexample: Σ 1/n diverges!).",
            "Forgetting the extra Jacobian factor 'r' when switching double integrals to polar coordinates!"
        ],
        "exam_tips": [
            "Memorize classic exact series sums: Σ 1/n! = e, Σ (-1)^(n-1)/n = ln 2, Σ (-1)^n/(2n+1) = π/4, Σ 1/n^2 = π^2/6.",
            "Use Euler's homogeneous theorem immediately for x f_x + y f_y expressions in IISER/NEST/BSc exams!"
        ],
        "flashcards": [
            ("Does the harmonic series Σ (1/n) converge since 1/n -> 0?", "NO! It diverges (grows like ln n). Σ 1/n^p converges if and only if p > 1."),
            ("What are the exact sums of Σ_{n=1}^∞ 1/n^2 and Σ_{n=1}^∞ (-1)^(n-1)/n?", "Σ 1/n^2 = π^2 / 6 (Euler's Basel sum); Σ (-1)^(n-1)/n = ln 2."),
            ("State Euler's Theorem for a homogeneous function f(x, y) of degree n.", "x (∂f/∂x) + y (∂f/∂y) = n f(x, y)."),
            ("What is the value of the Gaussian integral ∫_0^∞ e^(-x^2) dx?", "sqrt(π) / 2.")
        ],
        "mcqs": [
            ("For which range of p does the infinite series Σ_{n=1}^∞ 1 / n^p converge?",
             ["p >= 1", "p > 1", "p > 0", "0 < p < 1"], 1,
             "By the integral test, p-series converges strictly for p > 1.", "p-series test"),
            ("If u = (x^3 + y^3) / (x + y), then x(∂u/∂x) + y(∂u/∂y) equals:",
             ["u", "2u", "3u", "0"], 1,
             "u(tx, ty) = t^2 u(x, y) is homogeneous of degree n = 2 => by Euler's theorem, x u_x + y u_y = 2u.", "Euler's theorem"),
            ("The value of the improper integral ∫_{-∞}^∞ e^(-x^2) dx is:",
             ["π", "sqrt(π)", "sqrt(π)/2", "2 sqrt(π)"], 1,
             "Squaring and switching to polar coordinates yields I^2 = ∫_0^{2π} ∫_0^∞ e^(-r^2) r dr dθ = π => I = sqrt(π).", "Gaussian integral")
        ]
    },
]
