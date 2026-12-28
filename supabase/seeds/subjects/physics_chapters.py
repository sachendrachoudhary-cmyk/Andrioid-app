"""Complete NCERT Class 11, Class 12 & Entrance/BSc-MSc Dual Physics Curriculum (31 chapters)."""

PHYSICS_CHAPTERS = [
    # ===================== CLASS 11 PART 1 (keph101..keph107) =====================
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 1,
        "chapter_name": "Units and Measurements",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph101.pdf",
        "diagram_key": "phys_projectile",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "SI base & supplementary units, dimensional analysis, principle of homogeneity, significant figures, and propagation of measurement errors.",
        "formulas": [
            {"name": "Percentage Error in Product/Power", "expression": "ΔZ/Z = a(ΔA/A) + b(ΔB/B) + c(ΔC/C)", "units": "dimensionless", "note": "For Z = A^a B^b / C^c, all relative errors add"},
            {"name": "Planck's Constant Dimensions", "expression": "[h] = [M L^2 T^-1] = [Angular Momentum]", "units": "J·s"},
            {"name": "Permittivity & Permeability Speed", "expression": "c = 1 / sqrt(μ0 ε0)", "units": "m/s", "note": "[1/sqrt(μ0 ε0)] = [L T^-1]"},
            {"name": "Parallax Distance Formula", "expression": "D = b / θ", "units": "m", "note": "θ strictly in radians"},
        ],
        "key_points": [
            "Seven SI base quantities: length (m), mass (kg), time (s), electric current (A), temperature (K), amount of substance (mol), luminous intensity (cd).",
            "Principle of Dimensional Homogeneity: only quantities with identical dimensions can be added, subtracted, or equated.",
            "Dimensionless constants, trigonometric/exponential/logarithmic arguments are purely dimensionless.",
            "Trailing zeros in a number with a decimal point are significant (e.g., 2.400 has 4 significant figures); trailing zeros without a decimal point are ambiguous.",
            "Maximum fractional error always adds across both multiplication and division."
        ],
        "common_traps": [
            "Subtracting errors when dividing quantities (e.g., Δ(A/B)/(A/B) is ΔA/A + ΔB/B, NEVER minus).",
            "Assuming dimensionally correct equations are always physically exact (dimensionless constants like 1/2 cannot be deduced)."
        ],
        "exam_tips": [
            "Check dimensions of options in JEE Main/NEET to eliminate 2–3 choices in under 15 seconds.",
            "Remember equivalent dimensional pairs: (Torque, Work/Energy), (Planck constant, Angular momentum), (Pressure, Energy density, Stress, Young's modulus)."
        ],
        "flashcards": [
            ("What are the dimensions of Universal Gravitational Constant G?", "[M^-1 L^3 T^-2], derived from F = G m1 m2 / r^2 => G = F r^2 / m^2."),
            ("If Z = A^2 B^(1/3) / (C D^(3/2)), what is the max percentage error in Z?", "2(%A) + (1/3)(%B) + (%C) + (3/2)(%D). All error terms add positively."),
            ("Which physical quantities share the dimension [M L^-1 T^-2]?", "Pressure, Stress, Young's Modulus, Bulk Modulus, Shear Modulus, and Energy Density (Energy/Volume)."),
            ("How many significant figures are in 0.0045060?", "5 significant figures (4, 5, 0, 6, 0). Leading zeros are never significant; trailing zero after decimal is significant.")
        ],
        "mcqs": [
            ("If force (F), velocity (V), and time (T) are taken as fundamental units, what are the dimensions of mass?",
             ["[F V T^-1]", "[F V^-1 T]", "[F V^-1 T^-1]", "[F V T]"], 1,
             "Since F = m a = m (V/T), mass m = F T / V = [F V^-1 T].", "m = F T / V"),
            ("The percentage errors in measuring mass and speed of a particle are 2% and 3% respectively. The maximum error in kinetic energy is:",
             ["5%", "8%", "11%", "6%"], 1,
             "K = (1/2)mv^2 => ΔK/K = Δm/m + 2(Δv/v) = 2% + 2(3%) = 8%.", "ΔK/K = Δm/m + 2Δv/v"),
            ("The dimensions of (1/2)ε0 E^2 (electric energy density) are identical to:",
             ["Force", "Pressure", "Momentum", "Surface Tension"], 1,
             "Energy per unit volume = [M L^2 T^-2]/[L^3] = [M L^-1 T^-2], identical to Pressure.", "u = Energy / Volume")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 2,
        "chapter_name": "Motion in a Straight Line",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph102.pdf",
        "diagram_key": "phys_projectile",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Instantaneous velocity & acceleration, kinematic graphs (x-t, v-t, a-t), uniformly accelerated motion equations, free fall, and relative 1D velocity.",
        "formulas": [
            {"name": "First Kinematic Equation", "expression": "v = u + at", "units": "m/s"},
            {"name": "Displacement Equation", "expression": "s = ut + (1/2)at^2", "units": "m"},
            {"name": "Velocity-Displacement Equation", "expression": "v^2 - u^2 = 2as", "units": "m^2/s^2"},
            {"name": "Distance in nth Second", "expression": "s_n = u + (a/2)(2n - 1)", "units": "m"},
            {"name": "Calculus Kinematics", "expression": "v = dx/dt,  a = dv/dt = v(dv/dx)", "units": "m/s, m/s^2"},
        ],
        "key_points": [
            "Slope of x-t graph gives instantaneous velocity; slope of v-t graph gives acceleration; area under v-t graph gives displacement.",
            "Distance >= |Displacement|; equality holds only for unidirectional motion along a straight line.",
            "Galileo's Law of Odd Numbers: a body dropped from rest covers distances in ratio 1 : 3 : 5 : 7 in successive equal time intervals.",
            "Stopping distance s_stop = u^2 / (2a) scales quadratically with initial speed u.",
            "For variable acceleration, NEVER apply v = u + at; integrate a = dv/dt or a = v dv/dx."
        ],
        "common_traps": [
            "Confusing total distance with net displacement when velocity reverses sign (must split integral at v = 0).",
            "Using average speed = (v1 + v2)/2 for equal distances instead of harmonic mean 2v1v2/(v1 + v2)."
        ],
        "exam_tips": [
            "For equal time intervals use arithmetic mean (v1+v2)/2; for equal distances use harmonic mean 2v1v2/(v1+v2).",
            "Use v dv/dx = a whenever acceleration is given as a function of position x."
        ],
        "flashcards": [
            ("What is the average speed when a car travels half the distance at v1 and the other half at v2?", "Harmonic mean: v_avg = 2 v1 v2 / (v1 + v2)."),
            ("A particle moves with x(t) = t^3 - 6t^2 + 9t. When is its acceleration zero?", "v = 3t^2 - 12t + 9, a = 6t - 12 = 0 => t = 2 s."),
            ("What does the area under an acceleration-time (a-t) curve represent?", "Change in velocity Δv = v_final - v_initial."),
            ("What is Galileo's odd-number ratio for free fall from rest in consecutive seconds?", "Distances in 1st, 2nd, 3rd seconds are in ratio 1 : 3 : 5 (4.9 m, 14.7 m, 24.5 m for g = 9.8 m/s^2).")
        ],
        "mcqs": [
            ("A particle starts from rest with uniform acceleration. The ratio of distances covered in the 3rd second and 4th second is:",
             ["3 : 4", "5 : 7", "9 : 16", "7 : 9"], 1,
             "Using s_n = (a/2)(2n - 1), s_3 / s_4 = (2(3)-1)/(2(4)-1) = 5 : 7.", "s_n = u + (a/2)(2n-1)"),
            ("A car covers the first half of a journey at 40 km/h and the second half at 60 km/h. Its average speed is:",
             ["50 km/h", "48 km/h", "52 km/h", "45 km/h"], 1,
             "For equal distances, v_avg = 2(40)(60)/(40+60) = 4800/100 = 48 km/h.", "v_avg = 2v1v2/(v1+v2)"),
            ("A stone is thrown vertically upward at 20 m/s (g = 10 m/s^2). Total time of flight before returning to the thrower is:",
             ["2 s", "4 s", "6 s", "8 s"], 1,
             "T = 2u/g = 2(20)/10 = 4 s.", "T = 2u/g")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 3,
        "chapter_name": "Motion in a Plane",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph103.pdf",
        "diagram_key": "phys_projectile",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Vector algebra, dot & cross products, 2D relative motion (river-boat & rain-umbrella), projectile motion trajectory, and uniform circular motion.",
        "formulas": [
            {"name": "Projectile Time of Flight", "expression": "T = (2u sinθ) / g", "units": "s"},
            {"name": "Maximum Height", "expression": "H = (u^2 sin^2θ) / (2g)", "units": "m"},
            {"name": "Horizontal Range", "expression": "R = (u^2 sin 2θ) / g", "units": "m", "note": "Max at θ = 45°; same for θ and 90°-θ"},
            {"name": "Trajectory Equation", "expression": "y = x tanθ - g x^2 / (2 u^2 cos^2θ)", "units": "m"},
            {"name": "Centripetal Acceleration", "expression": "a_c = v^2 / r = ω^2 r", "units": "m/s^2"},
        ],
        "key_points": [
            "Horizontal velocity u cosθ stays constant throughout projectile motion (neglecting air drag); vertical motion has constant acceleration -g.",
            "At maximum height, velocity is purely horizontal (v = u cosθ) and perpendicular to acceleration g.",
            "Complementary angles θ and (90° - θ) produce identical horizontal range R; their max heights satisfy H1 + H2 = u^2/(2g) and R = 4 sqrt(H1 H2).",
            "For shortest time to cross a river of width d, swim strictly perpendicular to the bank: t_min = d / v_br.",
            "Uniform circular motion has constant speed but non-zero radially inward centripetal acceleration."
        ],
        "common_traps": [
            "Thinking velocity is zero at the highest point of a projectile (only v_y = 0; v_x = u cosθ ≠ 0).",
            "Confusing shortest-time river crossing with shortest-path crossing (shortest path requires sinθ = v_r / v_br upstream)."
        ],
        "exam_tips": [
            "Use the golden relation R tanθ = 4H to solve ratio problems between range and max height instantaneously.",
            "Remember angular velocity ω = v/r and total acceleration in non-uniform circular motion a = sqrt(a_c^2 + a_t^2)."
        ],
        "flashcards": [
            ("What is the relation between Horizontal Range R, Max Height H, and projection angle θ?", "R tanθ = 4H (so at θ = 45°, R_max = 4H)."),
            ("At what angle θ is horizontal range equal to maximum height?", "tanθ = 4 => θ = arctan(4) ≈ 76°."),
            ("What is the speed of a projectile at the topmost point if launched at speed u and angle θ?", "v_top = u cosθ (kinetic energy K_top = K_0 cos^2θ)."),
            ("For a swimmer crossing a river of width d, how should they steer for shortest crossing time?", "Directly perpendicular to the river flow (90° to bank); t_min = d / v_swimmer.")
        ],
        "mcqs": [
            ("A projectile is fired at 45° with kinetic energy K. Its kinetic energy at the highest point of trajectory is:",
             ["K", "K/2", "K/sqrt(2)", "Zero"], 1,
             "At highest point, v = u cos 45° = u/sqrt(2), so K_top = K cos^2(45°) = K/2.", "K_top = K cos^2θ"),
            ("The range of a projectile fired at 15° is 50 m. If fired with the same speed at 45°, its range will be:",
             ["50 m", "100 m", "150 m", "200 m"], 1,
             "R_15 = (u^2/g) sin 30° = R_max / 2 = 50 m => R_max = 100 m.", "R = (u^2/g) sin 2θ"),
            ("A boat capable of 5 m/s in still water crosses a 100 m wide river flowing at 3 m/s along the shortest path. Time taken is:",
             ["20 s", "25 s", "33.3 s", "12.5 s"], 1,
             "Net perpendicular speed = sqrt(5^2 - 3^2) = 4 m/s => t = 100 / 4 = 25 s.", "t = d / sqrt(v_b^2 - v_r^2)")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 4,
        "chapter_name": "Laws of Motion",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph104.pdf",
        "diagram_key": "phys_fbd_incline",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Newton's three laws, inertia, impulse-momentum theorem, conservation of linear momentum, static/kinetic friction, pulley constraints, and circular banking.",
        "formulas": [
            {"name": "Newton's Second Law", "expression": "F_net = dp/dt = m a", "units": "N"},
            {"name": "Impulse-Momentum Theorem", "expression": "J = ∫ F dt = Δp = m(v - u)", "units": "N·s"},
            {"name": "Limiting Static Friction", "expression": "f_s,max = μ_s N", "units": "N"},
            {"name": "Banked Road Optimum Speed", "expression": "v_0 = sqrt(R g tanθ)", "units": "m/s"},
            {"name": "Pseudo Force (Non-Inertial Frame)", "expression": "F_pseudo = -m a_frame", "units": "N"},
        ],
        "key_points": [
            "Static friction is self-adjusting: f_s = F_applied up to the limiting value μ_s N; kinetic friction f_k = μ_k N is slightly smaller than f_s,max.",
            "Action and reaction forces ALWAYS act on two different bodies, so they never cancel each other in a single FBD.",
            "Angle of repose θ_r satisfies tanθ_r = μ_s; a block slides down an incline if θ > θ_r with a = g(sinθ - μ_k cosθ).",
            "In a lift accelerating upward at a, apparent weight N = m(g + a); in free fall (a = g downward), N = 0 (weightlessness).",
            "Rocket thrust F_thrust = v_rel (-dm/dt) arises directly from momentum conservation."
        ],
        "common_traps": [
            "Plugging f_s = μ_s N blindly even when applied force is less than μ_s N.",
            "Forgetting pseudo force when solving wedge-block problems in an accelerating frame."
        ],
        "exam_tips": [
            "Always isolate each block with a clean Free Body Diagram before writing ΣF = ma along and perpendicular to acceleration.",
            "For connected masses m1, m2 on a frictionless Atwood pulley: a = (m2 - m1)g / (m1 + m2) and T = 2 m1 m2 g / (m1 + m2)."
        ],
        "flashcards": [
            ("What is the tension in an ideal massless Atwood machine with masses m1 and m2?", "T = 2 m1 m2 g / (m1 + m2), and acceleration a = |m2 - m1| g / (m1 + m2)."),
            ("A 5 kg block rests on a horizontal floor (μ_s = 0.4, g = 10 m/s^2) and is pulled with 12 N. What is the friction force?", "12 N (NOT 20 N!). Limiting friction is 0.4 x 50 = 20 N, so self-adjusting static friction matches 12 N."),
            ("What is the maximum safe speed on a flat circular curve of radius R and static friction μ_s?", "v_max = sqrt(μ_s R g)."),
            ("What happens to apparent weight in an elevator moving upward while slowing down at 2 m/s^2?", "Acceleration is downward (a = -2 m/s^2), so N = m(g - 2) < mg.")
        ],
        "mcqs": [
            ("Two masses 4 kg and 6 kg hang over a smooth massless pulley (g = 10 m/s^2). The tension in the string is:",
             ["40 N", "48 N", "50 N", "60 N"], 1,
             "T = 2 m1 m2 g / (m1 + m2) = 2(4)(6)(10) / 10 = 48 N.", "T = 2m1m2g/(m1+m2)"),
            ("A block of mass 2 kg rests on a rough incline of 30° with μ_s = 0.7 (g = 10 m/s^2). The frictional force acting on the block is:",
             ["10 N", "12.1 N", "14 N", "Zero"], 0,
             "Downslope component mg sin 30° = 20(0.5) = 10 N. Limiting friction = μ_s mg cos 30° = 0.7(20)(0.866) = 12.12 N > 10 N. Hence block stays at rest with f_s = 10 N.", "f_s = mg sinθ <= μ_s mg cosθ"),
            ("A 0.15 kg ball moving at 20 m/s is struck by a bat and rebounds at 20 m/s in 0.01 s. Average force exerted is:",
             ["300 N", "600 N", "150 N", "0 N"], 1,
             "Δp = m(20 - (-20)) = 0.15 x 40 = 6 N·s; F_avg = Δp / Δt = 6 / 0.01 = 600 N.", "F = Δp / Δt")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 5,
        "chapter_name": "Work, Energy and Power",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph105.pdf",
        "diagram_key": "phys_circular_banking",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Work done by constant & variable forces, Work-Energy Theorem, conservative vs non-conservative forces, potential energy curves, vertical circular motion, and elastic/inelastic collisions.",
        "formulas": [
            {"name": "Work-Energy Theorem", "expression": "W_all = ΔK = (1/2)m v^2 - (1/2)m u^2", "units": "J"},
            {"name": "Conservative Force & Potential", "expression": "F = -dU/dx", "units": "N"},
            {"name": "Instantaneous Power", "expression": "P = dW/dt = F · v", "units": "W"},
            {"name": "Vertical Circle Min Speeds", "expression": "v_bottom = sqrt(5gR), v_mid = sqrt(3gR), v_top = sqrt(gR)", "units": "m/s"},
            {"name": "Coefficient of Restitution", "expression": "e = (v2 - v1) / (u1 - u2)", "units": "dimensionless"},
        ],
        "key_points": [
            "Work-Energy Theorem W_total = ΔK holds universally for conservative, non-conservative, and pseudo forces in all frames.",
            "Equilibrium types on U(x) curve: dU/dx = 0; Stable if d^2U/dx^2 > 0 (U minimum); Unstable if d^2U/dx^2 < 0 (U maximum).",
            "In a 1D head-on elastic collision between equal masses, velocities are completely exchanged.",
            "In a completely inelastic collision (e = 0), bodies stick together and fractional KE loss is maximum: ΔK = (1/2) μ (u1 - u2)^2 where μ = m1 m2 / (m1 + m2).",
            "Tension difference between lowest and highest points of a vertical circle is always T_bottom - T_top = 6mg."
        ],
        "common_traps": [
            "Applying mechanical energy conservation when kinetic friction or an inelastic collision is present.",
            "Using v_bottom = sqrt(4gR) for a string instead of sqrt(5gR) (sqrt(4gR) is for a rigid massless rod!)."
        ],
        "exam_tips": [
            "Use K = p^2 / (2m) for all percentage change problems linking momentum and kinetic energy.",
            "For constant power P supplied from rest: v ∝ t^(1/2) and displacement s ∝ t^(3/2)."
        ],
        "flashcards": [
            ("What minimum speed at the bottom of a vertical circle of radius R allows a stone on a string to complete the loop?", "v_min = sqrt(5gR), giving v_top = sqrt(gR) where T_top = 0."),
            ("What is the difference in tension between the bottom and top of a vertical loop?", "T_bottom - T_top = 6mg (independent of speed, as long as the string stays taut)."),
            ("If linear momentum of a body increases by 50%, by what percentage does its kinetic energy increase?", "125%! Because K ∝ p^2 => (1.5)^2 = 2.25 => +125%."),
            ("How does displacement s vary with time t when a body starts from rest under constant power P?", "P = mv dv/dt => v = sqrt(2Pt/m) ∝ t^(1/2), so s = ∫v dt ∝ t^(3/2).")
        ],
        "mcqs": [
            ("A particle is acted upon by F = (3x^2 - 2x) N from x = 0 to x = 2 m. The work done is:",
             ["2 J", "4 J", "6 J", "8 J"], 1,
             "W = ∫_0^2 (3x^2 - 2x) dx = [x^3 - x^2]_0^2 = 8 - 4 = 4 J.", "W = ∫ F dx"),
            ("A body of mass m moving at speed v collides head-on completely inelastically with an identical stationary body. The fraction of initial KE lost is:",
             ["1/4", "1/2", "3/4", "1"], 1,
             "Common velocity = v/2. Final KE = (1/2)(2m)(v/2)^2 = (1/4)mv^2 = K_i/2, so 1/2 of KE is lost.", "ΔK = (1/2)μ(u1-u2)^2"),
            ("Potential energy of a particle is U(x) = a/x^2 - b/x. Its stable equilibrium position is at x =",
             ["a/b", "2a/b", "b/2a", "a/2b"], 1,
             "dU/dx = -2a/x^3 + b/x^2 = 0 => x = 2a/b (and d^2U/dx^2 > 0 at this point).", "F = -dU/dx = 0")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 6,
        "chapter_name": "System of Particles and Rotational Motion",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph106.pdf",
        "diagram_key": "phys_rotational",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Centre of mass, torque, angular momentum conservation, moment of inertia, parallel & perpendicular axis theorems, and pure rolling on inclines.",
        "formulas": [
            {"name": "Parallel Axis Theorem", "expression": "I = I_cm + M d^2", "units": "kg·m^2"},
            {"name": "Perpendicular Axis Theorem (2D Lamina)", "expression": "I_z = I_x + I_y", "units": "kg·m^2"},
            {"name": "Torque & Angular Momentum", "expression": "τ = r × F = dL/dt = I α", "units": "N·m"},
            {"name": "Rolling Kinetic Energy", "expression": "K_total = (1/2) M v^2 (1 + k^2/R^2)", "units": "J"},
            {"name": "Rolling Acceleration on Incline", "expression": "a = g sinθ / (1 + k^2/R^2)", "units": "m/s^2"},
        ],
        "key_points": [
            "Standard Moments of Inertia (about CM): Ring MR^2, Disc (1/2)MR^2, Solid Sphere (2/5)MR^2, Hollow Sphere (2/3)MR^2, Rod (1/12)ML^2.",
            "Perpendicular axis theorem applies ONLY to planar (2D) bodies; parallel axis theorem applies to ALL 3D bodies.",
            "In pure rolling (v_cm = ωR), the instantaneous velocity of the bottom contact point is zero and static friction does zero work.",
            "Solid sphere (k^2/R^2 = 2/5) always wins a rolling race down an incline against disc (1/2), hollow sphere (2/3), and ring (1).",
            "If external torque is zero, L = Iω = constant (e.g., ice skater pulling arms inward increases ω and rotational KE!)."
        ],
        "common_traps": [
            "Applying Perpendicular Axis Theorem to a 3D sphere or cylinder.",
            "Assuming rotational KE stays constant when a skater pulls arms in (L is conserved, but K = L^2/(2I) INCREASES due to internal muscular work!)."
        ],
        "exam_tips": [
            "Memorize k^2/R^2 ratios: Solid Sphere 0.4, Solid Cylinder/Disc 0.5, Hollow Sphere 0.67, Ring/Hollow Cylinder 1.0.",
            "Minimum static friction coefficient for pure rolling on incline: μ_min = tanθ / (1 + R^2/k^2)."
        ],
        "flashcards": [
            ("What is the Moment of Inertia of a solid sphere of mass M and radius R about a tangent?", "I_tan = (2/5)MR^2 + MR^2 = (7/5)MR^2 (by Parallel Axis Theorem)."),
            ("A solid cylinder rolls without slipping. What fraction of its total KE is rotational?", "K_rot / K_total = (k^2/R^2) / (1 + k^2/R^2) = 0.5 / 1.5 = 1/3."),
            ("What is the velocity of the topmost point of a wheel rolling purely with center speed v?", "v_top = v + ωR = 2v (bottom contact point has velocity 0)."),
            ("If Earth suddenly shrinks to half its radius with same mass, what happens to the length of a day?", "I ∝ R^2 becomes I/4; since Iω = const, ω becomes 4ω => day becomes 24/4 = 6 hours.")
        ],
        "mcqs": [
            ("A solid sphere and a ring of equal mass and radius roll without slipping from rest down the same incline. The ratio of their accelerations (a_sphere : a_ring) is:",
             ["5 : 7", "10 : 7", "7 : 5", "4 : 5"], 1,
             "a_sphere = g sinθ / (1 + 2/5) = (5/7)g sinθ; a_ring = (1/2)g sinθ => ratio = (5/7)/(1/2) = 10 : 7.", "a = g sinθ / (1 + k^2/R^2)"),
            ("The moment of inertia of a uniform circular disc of mass M and radius R about a diameter is:",
             ["MR^2 / 2", "MR^2 / 4", "3MR^2 / 2", "5MR^2 / 4"], 1,
             "By perpendicular axis theorem, I_x + I_y = I_z = (1/2)MR^2 and I_x = I_y => I_d = MR^2 / 4.", "I_x + I_y = I_z"),
            ("A turntable rotates at ω with inertia I. A second stationary disc of inertia I is gently dropped onto it. Fractional loss in kinetic energy is:",
             ["0", "1/4", "1/2", "3/4"], 2,
             "L conserved => Iω = 2I ω' => ω' = ω/2. Final K = (1/2)(2I)(ω/2)^2 = K_i / 2, so 1/2 is lost.", "L = Iω = const")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 7,
        "chapter_name": "Gravitation",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph107.pdf",
        "diagram_key": "phys_gravitation",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Newton's universal law of gravitation, variation of g with altitude/depth/latitude, gravitational potential energy, Kepler's laws, escape & orbital velocities.",
        "formulas": [
            {"name": "Variation of g with Altitude & Depth", "expression": "g_h = g(1 - 2h/R) [h<<R],  g_d = g(1 - d/R)", "units": "m/s^2"},
            {"name": "Escape Velocity", "expression": "v_e = sqrt(2GM/R) = sqrt(2gR) ≈ 11.2 km/s", "units": "m/s"},
            {"name": "Orbital Velocity & Total Energy", "expression": "v_o = sqrt(GM/r),  E = -GMm/(2r) = -K = U/2", "units": "m/s, J"},
            {"name": "Kepler's Third Law", "expression": "T^2 = (4π^2 / GM) a^3", "units": "s^2"},
        ],
        "key_points": [
            "Gravitational field inside a uniform hollow spherical shell is ZERO everywhere; potential inside is constant (-GM/R).",
            "Inside a uniform solid sphere, g(r) increases linearly with r from 0 at the center to maximum g_0 at the surface.",
            "Kepler's 2nd Law (dA/dt = L / 2m = constant) is a direct consequence of angular momentum conservation under central forces.",
            "For a bound circular satellite: Kinetic Energy K = +GMm/(2r), Potential U = -GMm/r, Total E = -GMm/(2r) = -K.",
            "Binding energy of a satellite in orbit is +GMm/(2r); to escape from orbit, speed must increase by factor sqrt(2) (41.4%)."
        ],
        "common_traps": [
            "Using g_h = g(1 - 2h/R) when h is comparable to R (e.g. h = R); always use exact g_h = g / (1 + h/R)^2!",
            "Thinking escape velocity depends on mass of projectile or launch angle (it is independent of both!)."
        ],
        "exam_tips": [
            "At depth d = 2h (for small h << R), the reduction in g is identical.",
            "Satellite moving to a HIGHER orbit loses speed and kinetic energy, while its total energy and potential energy INCREASE."
        ],
        "flashcards": [
            ("At what height h above Earth's surface does g drop to 25% of its surface value?", "g_h/g = (R/(R+h))^2 = 1/4 => R/(R+h) = 1/2 => h = R (6400 km)."),
            ("What is the relation between Escape Velocity v_e and close-orbit speed v_o?", "v_e = sqrt(2) v_o (≈ 11.2 km/s vs 7.9 km/s for Earth)."),
            ("What is the work required to lift a mass m from Earth's surface to height h = R?", "W = ΔU = -GMm/(2R) - (-GMm/R) = +GMm/(2R) = (1/2)mgR."),
            ("If Earth's orbital radius around the Sun doubles, what is the new duration of a year?", "T^2 ∝ r^3 => T' = 2^(3/2) T = 2 sqrt(2) ≈ 2.83 years.")
        ],
        "mcqs": [
            ("The gravitational potential energy of a mass m raised from Earth's surface to height h = R increases by:",
             ["mgR", "(1/2)mgR", "2mgR", "(1/4)mgR"], 1,
             "ΔU = mgh / (1 + h/R) = mgR / (1 + 1) = (1/2)mgR.", "ΔU = mgh / (1 + h/R)"),
            ("A satellite orbits Earth at radius r with time period T. Another satellite at radius 4r has time period:",
             ["2T", "4T", "8T", "16T"], 2,
             "By Kepler's 3rd Law, T2/T1 = (r2/r1)^(3/2) = 4^(3/2) = 8.", "T^2 ∝ r^3"),
            ("At what depth below Earth's surface (radius R) is the value of g equal to its value at height h = R/4? (Wait: small-h approximation: h << R, depth d = 2h). For h = 10 km, depth d is:",
             ["5 km", "10 km", "20 km", "40 km"], 2,
             "For small h << R, 1 - 2h/R = 1 - d/R => d = 2h = 20 km.", "d = 2h (for h << R)")
        ]
    },
    # ===================== CLASS 11 PART 2 (keph201..keph207) =====================
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 8,
        "chapter_name": "Mechanical Properties of Solids",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph201.pdf",
        "diagram_key": "phys_fbd_incline",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER"],
        "summary": "Stress-strain curve, Hooke's law, Young's/Bulk/Shear moduli, Poisson's ratio, elastic potential energy density, and thermal stress.",
        "formulas": [
            {"name": "Young's Modulus", "expression": "Y = (F/A) / (ΔL/L) = FL / (A ΔL)", "units": "N/m^2 (Pa)"},
            {"name": "Elastic Energy Density", "expression": "u = (1/2) × Stress × Strain = (1/2) Y (strain)^2", "units": "J/m^3"},
            {"name": "Bulk Modulus & Compressibility", "expression": "B = -ΔP / (ΔV/V),  κ = 1/B", "units": "Pa, Pa^-1"},
            {"name": "Thermal Stress (Clamped Rod)", "expression": "σ = Y α ΔT", "units": "Pa"},
        ],
        "key_points": [
            "Steel is MORE elastic than rubber because steel has a much higher Young's modulus (greater restoring stress for the same strain).",
            "For a wire stretching under its OWN weight W = Mg, elongation is ΔL = MgL / (2AY) = ρgL^2 / (2Y).",
            "Theoretical range of Poisson's ratio σ is -1 to +0.5; for real metals it is typically 0.25 to 0.35.",
            "Breaking stress depends ONLY on the material and temperature, NOT on length or cross-sectional area.",
            "Elastic hysteresis loop area represents mechanical energy dissipated as heat per load-unload cycle (useful in shock absorbers)."
        ],
        "common_traps": [
            "Assuming cutting a wire in half changes its breaking stress or Young's modulus (both are material constants!).",
            "Forgetting the factor of 1/2 in elongation under self-weight (CM is at L/2)."
        ],
        "exam_tips": [
            "Compare wire as a spring with effective spring constant k = YA/L for series/parallel wire problems.",
            "Work done in stretching a wire by ΔL is (1/2)FΔL; the other half of gravitational work (for hanging weight) is lost as heat!"
        ],
        "flashcards": [
            ("Why is steel considered more elastic than rubber in physics?", "Elasticity measures resistance to deformation (Young's modulus Y). Y_steel ≈ 2×10^11 Pa >> Y_rubber."),
            ("What is the effective spring constant k of a uniform wire of length L, area A, and Young's modulus Y?", "k = Y A / L (since F = (YA/L) ΔL)."),
            ("A wire of length L elongates by l under a load Mg. What is the elastic energy stored?", "U = (1/2) M g l (half of gravitational PE loss Mgl; the remaining half dissipates as heat)."),
            ("What is the elongation of a uniform hanging rod of density ρ, length L, and modulus Y under its own weight?", "ΔL = ρ g L^2 / (2Y).")
        ],
        "mcqs": [
            ("Two wires of the same material have lengths in ratio 1:2 and radii in ratio 2:1. Under the same load, the ratio of their elongations is:",
             ["1 : 8", "1 : 4", "8 : 1", "2 : 1"], 0,
             "ΔL ∝ L / r^2 => ΔL1/ΔL2 = (1/2) × (1/2)^2 = 1/8.", "ΔL = FL / (π r^2 Y)"),
            ("The bulk modulus of a perfectly rigid body is:",
             ["Zero", "Unity", "Infinite", "Negative"], 2,
             "For a perfectly rigid body ΔV = 0, so B = -ΔP/(ΔV/V) = ∞.", "B = -ΔP / (ΔV/V)"),
            ("Elastic potential energy per unit volume of a stretched wire is:",
             ["(1/2) × stress × strain", "stress × strain", "(1/2) × stress / strain", "stress^2 / Y"], 0,
             "u = (1/2) σ ε = σ^2 / (2Y).", "u = (1/2) stress × strain")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 9,
        "chapter_name": "Mechanical Properties of Fluids",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph202.pdf",
        "diagram_key": "phys_thermodynamics",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Pascal's law, Archimedes buoyancy, Equation of Continuity, Bernoulli's principle, Torricelli's efflux, Stokes' law & terminal velocity, surface tension & capillary rise.",
        "formulas": [
            {"name": "Bernoulli's Equation", "expression": "P + (1/2)ρv^2 + ρgh = constant", "units": "Pa"},
            {"name": "Torricelli Efflux Speed", "expression": "v = sqrt(2gh)", "units": "m/s"},
            {"name": "Terminal Velocity (Stokes)", "expression": "v_t = (2 r^2 (ρ - σ) g) / (9 η)", "units": "m/s"},
            {"name": "Excess Pressure (Drop vs Bubble)", "expression": "ΔP_drop = 2T/R,  ΔP_soap_bubble = 4T/R", "units": "Pa"},
            {"name": "Capillary Ascent Formula", "expression": "h = (2T cosθ) / (r ρ g)", "units": "m"},
        ],
        "key_points": [
            "Bernoulli's theorem is conservation of mechanical energy per unit volume for steady, incompressible, non-viscous, irrotational flow.",
            "A soap bubble has TWO free surfaces (inner & outer), so excess pressure is 4T/R and surface energy is 2T(4πR^2).",
            "When n identical tiny droplets coalesce into one big drop, surface area decreases and temperature rises by ΔT = (3T / ρs)(1/r - 1/R).",
            "Terminal velocity scales as r^2; if 8 identical raindrops merge (R = 2r), terminal velocity becomes 4 times larger.",
            "If a capillary tube is shorter than theoretical height h, water NEVER overflows; its meniscus radius flattens so h' R' = h R."
        ],
        "common_traps": [
            "Using 2T/R instead of 4T/R for a soap bubble in air (an air bubble INSIDE liquid has only 1 surface => 2T/R!).",
            "Thinking water overflows from an insufficient-length capillary tube."
        ],
        "exam_tips": [
            "Remember Reynold's number Re = ρvd/η: Re < 1000 laminar, Re > 2000 turbulent.",
            "For two soap bubbles of radii r1, r2 merging isothermally in vacuum: R_new = sqrt(r1^2 + r2^2)."
        ],
        "flashcards": [
            ("What is the excess pressure inside a soap bubble in air vs an air bubble inside water?", "Soap bubble in air: 4T/R (2 free surfaces). Air bubble inside water: 2T/R (1 free surface)."),
            ("How does terminal velocity depend on the radius r of a falling sphere in a viscous fluid?", "v_t ∝ r^2, from Stokes' law v_t = 2r^2(ρ - σ)g / (9η)."),
            ("What happens if a capillary tube of insufficient length is dipped in water?", "Water rises to the top rim and stops; the radius of curvature of the meniscus increases to satisfy h'R' = hR. It never overflows."),
            ("What is the radius of curvature of the common interface between two touching soap bubbles of radii r1 and r2 (r1 < r2)?", "R_common = r1 r2 / (r2 - r1), curving towards the larger bubble (since smaller bubble has higher pressure).")
        ],
        "mcqs": [
            ("Eight identical rain drops, each falling with terminal velocity 5 cm/s, coalesce to form a single large drop. The new terminal velocity is:",
             ["10 cm/s", "20 cm/s", "40 cm/s", "15 cm/s"], 1,
             "Volume conservation: R = n^(1/3) r = 8^(1/3) r = 2r. Since v_t ∝ r^2, v' = 4 × 5 = 20 cm/s.", "v_t ∝ r^2"),
            ("Water rises to a height of 6 cm in a capillary tube. If the tube is tilted at 60° to the vertical, the length of water column in the tube will be:",
             ["3 cm", "6 cm", "12 cm", "6 sqrt(3) cm"], 2,
             "Vertical height remains 6 cm, so slanted length l = h / cos 60° = 6 / 0.5 = 12 cm.", "l = h / cosα"),
            ("The work done in blowing a soap bubble of radius R from surface tension T is:",
             ["4πR^2 T", "8πR^2 T", "2πR^2 T", "16πR^2 T"], 1,
             "Soap bubble has two surfaces => ΔA = 2 × 4πR^2 = 8πR^2 => W = 8πR^2 T.", "W = T × ΔA_total")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 10,
        "chapter_name": "Thermal Properties of Matter",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph203.pdf",
        "diagram_key": "phys_thermodynamics",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER"],
        "summary": "Thermal expansion (α, β, γ), calorimetry, latent heat, heat conduction (Fourier's law), Stefan-Boltzmann law, Wien's displacement law, and Newton's law of cooling.",
        "formulas": [
            {"name": "Thermal Expansion Coefficients", "expression": "α : β : γ = 1 : 2 : 3", "units": "K^-1"},
            {"name": "Fourier Conduction Rate", "expression": "dQ/dt = -k A (dT/dx),  R_th = L / (kA)", "units": "W, K/W"},
            {"name": "Stefan-Boltzmann Law", "expression": "P = e σ A T^4  (σ = 5.67×10^-8 W m^-2 K^-4)", "units": "W"},
            {"name": "Wien's Displacement Law", "expression": "λ_m T = b = 2.898 × 10^-3 m·K", "units": "m·K"},
            {"name": "Newton's Law of Cooling", "expression": "(T1 - T2)/t = K [ (T1 + T2)/2 - T_0 ]", "units": "K/s"},
        ],
        "key_points": [
            "Anomalous expansion of water: water has MAXIMUM density (1000 kg/m^3) and MINIMUM volume at 4°C.",
            "Thermal resistance analogy: rods in series add R_th = R1 + R2; rods in parallel add 1/R_th = 1/R1 + 1/R2.",
            "Kirchhoff's Radiation Law: good absorbers are good emitters (e_λ = a_λ at a given wavelength and temperature).",
            "A cavity inside a solid expands at the EXACT same rate as a solid of the same material (like photographic enlargement).",
            "When ice at 0°C melts and mixes with water, always check whether total heat available exceeds latent heat m L_f (80 cal/g)."
        ],
        "common_traps": [
            "Using Celsius instead of Kelvin in Stefan-Boltzmann (T^4) or Wien's law (λ_m T = b)!",
            "Thinking a hole in a metal plate shrinks upon heating (it EXPANDS!)."
        ],
        "exam_tips": [
            "Apply the average-form Newton's Cooling Law for rapid 2-step cooling NEET/JEE numericals.",
            "For two equal-length rods in series: k_eq = 2 k1 k2 / (k1 + k2); in parallel: k_eq = (k1 + k2)/2."
        ],
        "flashcards": [
            ("What happens to the diameter of a circular hole in a heated metal sheet?", "It INCREASES at the exact linear expansion coefficient α of the metal."),
            ("What is the equivalent thermal conductivity of two identical-dimension slabs (k1, k2) placed in series?", "Harmonic mean: k_eq = 2 k1 k2 / (k1 + k2)."),
            ("If a blackbody's absolute temperature doubles, how do its peak wavelength λ_m and radiated power P change?", "λ_m halves (Wien's law λ_m T = const), and total radiated power increases 16 times (P ∝ T^4)."),
            ("At what temperature does pure water reach its maximum density?", "4°C (277 K), due to hydrogen-bonded ice-like cage collapse between 0°C and 4°C.")
        ],
        "mcqs": [
            ("Two blackbodies at temperatures 327°C and 927°C radiate energy. The ratio of their peak wavelengths (λ1 : λ2) is:",
             ["2 : 1", "1 : 2", "3 : 1", "1 : 4"], 0,
             "T1 = 600 K, T2 = 1200 K. By Wien's law λ1/λ2 = T2/T1 = 1200/600 = 2 : 1.", "λ_m T = b"),
            ("A body cools from 60°C to 50°C in 10 minutes when room temperature is 25°C. Its temperature after the next 10 minutes will be approximately:",
             ["40°C", "42.8°C", "45°C", "38.5°C"], 1,
             "(60-50)/10 = K(55-25) => K = 1/30. Next: (50-T)/10 = (1/30)((50+T)/2 - 25) => 3(50-T) = T/2 => T = 300/7 ≈ 42.85°C.", "Newton's cooling average form"),
            ("10 g of ice at 0°C is mixed with 10 g of water at 50°C (L_f = 80 cal/g, s = 1 cal/g°C). Final temperature of the mixture is:",
             ["25°C", "10°C", "0°C", "5°C"], 2,
             "Heat available from water cooling to 0°C = 10 × 1 × 50 = 500 cal < 10 × 80 = 800 cal needed to melt all ice. Final T = 0°C (with 3.75 g unmelted ice).", "Check m L_f first")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 11,
        "chapter_name": "Thermodynamics",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph204.pdf",
        "diagram_key": "phys_thermodynamics",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Zeroth, First & Second Laws of Thermodynamics, Mayer's relation, isothermal/adiabatic/isobaric/isochoric processes, Carnot heat engine & refrigerator COP.",
        "formulas": [
            {"name": "First Law of Thermodynamics", "expression": "ΔQ = ΔU + ΔW  (Physics sign convention)", "units": "J"},
            {"name": "Mayer's Relation", "expression": "C_p - C_v = R,  γ = C_p / C_v = 1 + 2/f", "units": "J/(mol·K)"},
            {"name": "Isothermal & Adiabatic Work", "expression": "W_iso = nRT ln(V2/V1),  W_adia = (P1V1 - P2V2)/(γ - 1)", "units": "J"},
            {"name": "Carnot Engine Efficiency", "expression": "η = 1 - T2/T1 = 1 - Q2/Q1", "units": "dimensionless"},
            {"name": "Refrigerator COP", "expression": "β = Q2/W = T2 / (T1 - T2) = (1 - η)/η", "units": "dimensionless"},
        ],
        "key_points": [
            "Internal energy U of an ideal gas depends EXCLUSIVELY on absolute temperature T: ΔU = n C_v ΔT for ANY process!",
            "Adiabatic curve on P-V diagram is ALWAYS steeper than an isothermal curve by factor γ: (dP/dV)_adia = γ (dP/dV)_iso.",
            "In a cyclic process, ΔU = 0, so net heat absorbed equals net work done (clockwise loop = positive work).",
            "Free expansion of an ideal gas into vacuum has Q = 0, W = 0, and ΔU = 0 (temperature remains unchanged).",
            "Carnot's Theorem: No heat engine working between two temperatures T1 and T2 can exceed Carnot efficiency 1 - T2/T1."
        ],
        "common_traps": [
            "Mixing Physics sign convention (ΔQ = ΔU + W, W = work BY gas) with Chemistry sign convention (ΔU = q + w, w = work ON gas)!",
            "Plugging °C instead of Kelvin into Carnot efficiency η = 1 - T2/T1."
        ],
        "exam_tips": [
            "For any polytropic process PV^x = const, molar heat capacity is C = C_v + R / (1 - x) — huge JEE time-saver!",
            "In an isobaric process for an ideal gas: ΔQ : ΔU : ΔW = γ : 1 : (γ - 1)."
        ],
        "flashcards": [
            ("How does the slope of an adiabatic curve compare to an isothermal curve at the same (P, V) point?", "(dP/dV)_adiabatic = γ (dP/dV)_isothermal, so the adiabatic curve is steeper by factor γ (> 1)."),
            ("What is the molar heat capacity formula for any polytropic process PV^x = constant?", "C = C_v + R / (1 - x). (Check: x=1 isothermal => C=∞; x=γ adiabatic => C=0; x=0 isobaric => C=C_p)."),
            ("What fraction of heat supplied in an isobaric process of a diatomic gas (γ = 7/5) goes into work?", "ΔW / ΔQ = (γ - 1)/γ = (2/5)/(7/5) = 2/7 (about 28.6%)."),
            ("If a Carnot engine has efficiency 25%, what is the COP (β) when run backward as a refrigerator?", "β = (1 - η)/η = 0.75 / 0.25 = 3.")
        ],
        "mcqs": [
            ("A Carnot engine operates between 227°C and 27°C. Its maximum possible efficiency is:",
             ["20%", "40%", "60%", "88%"], 1,
             "T1 = 500 K, T2 = 300 K => η = 1 - 300/500 = 2/5 = 40%.", "η = 1 - T2/T1"),
            ("One mole of a monoatomic ideal gas (γ = 5/3) undergoes an isobaric heating absorbing Q heat. The work done by the gas is:",
             ["(2/5)Q", "(3/5)Q", "(2/7)Q", "(5/7)Q"], 0,
             "ΔW/ΔQ = R / C_p = R / (5R/2) = 2/5.", "ΔW/ΔQ = (γ - 1)/γ"),
            ("During a free expansion of an ideal gas in an insulated container:",
             ["T decreases", "T increases", "Q = W = ΔU = 0", "Entropy decreases"], 2,
             "No heat enters (Q=0) and external pressure is zero (W=0), so ΔU = 0 and T stays constant (while entropy increases).", "Free expansion: Q=W=ΔU=0")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 12,
        "chapter_name": "Kinetic Theory",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph205.pdf",
        "diagram_key": "phys_thermodynamics",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Ideal gas pressure derivation, Maxwell-Boltzmann speed distribution (v_rms, v_avg, v_mp), law of equipartition of energy, degrees of freedom, and mean free path.",
        "formulas": [
            {"name": "Kinetic Pressure Equation", "expression": "P = (1/3) ρ v_rms^2 = (2/3) (K_trans / V)", "units": "Pa"},
            {"name": "RMS, Average & Most Probable Speeds", "expression": "v_rms = sqrt(3RT/M),  v_avg = sqrt(8RT/πM),  v_mp = sqrt(2RT/M)", "units": "m/s"},
            {"name": "Equipartition Theorem", "expression": "U = (f/2) n R T  (Each DOF gets (1/2)k_B T)", "units": "J"},
            {"name": "Mean Free Path", "expression": "λ = 1 / (sqrt(2) π n d^2) = k_B T / (sqrt(2) π d^2 P)", "units": "m"},
        ],
        "key_points": [
            "Speed hierarchy: v_rms > v_avg > v_mp in the exact ratio sqrt(3) : sqrt(8/π) : sqrt(2) ≈ 1.732 : 1.596 : 1.414.",
            "Translational KE per molecule = (3/2) k_B T depends ONLY on absolute temperature, completely independent of molecular mass or gas identity!",
            "Degrees of freedom at room temperature: Monoatomic f = 3 (γ = 5/3), Diatomic rigid f = 5 (γ = 7/5), Non-linear polyatomic f = 6 (γ = 4/3).",
            "For a gas mixture of n1, n2 moles: C_v,mix = (n1 C_v1 + n2 C_v2) / (n1 + n2).",
            "Mean free path λ is inversely proportional to pressure P at constant temperature and inversely proportional to molecular diameter squared d^2."
        ],
        "common_traps": [
            "Using molar mass M in grams instead of kg/mol in v_rms = sqrt(3RT/M)!",
            "Assuming heavier gas molecules have higher translational KE at the same temperature (they have the SAME KE, just lower speed!)."
        ],
        "exam_tips": [
            "Remember k_B = R / N_A = 1.38 × 10^-23 J/K.",
            "Mixing 1 mole monoatomic (f=3) + 1 mole diatomic (f=5) yields f_avg = 4 => γ_mix = 1 + 2/4 = 1.5!"
        ],
        "flashcards": [
            ("What is the order of v_rms, v_avg, and v_mp for a gas at temperature T?", "v_rms (sqrt(3)) > v_avg (sqrt(8/π)) > v_mp (sqrt(2))."),
            ("Compare the average translational kinetic energy of H2 and O2 molecules at 300 K.", "Identical! Both equal (3/2) k_B T, independent of molar mass."),
            ("What is γ_mix when 1 mole of He (γ = 5/3) is mixed with 1 mole of O2 (γ = 7/5)?", "f_mix = (3 + 5)/2 = 4 => γ_mix = 1 + 2/f_mix = 1.5 (3/2)."),
            ("How does mean free path λ depend on molecular diameter d and number density n?", "λ = 1 / (sqrt(2) π n d^2), inversely proportional to n and d^2.")
        ],
        "mcqs": [
            ("At what temperature will the rms speed of O2 molecules equal that of H2 molecules at 27°C?",
             ["432°C", "4527°C", "4800°C", "327°C"], 1,
             "T_O2 / M_O2 = T_H2 / M_H2 => T_O2 / 32 = 300 / 2 => T_O2 = 4800 K = 4527°C.", "v_rms ∝ sqrt(T/M)"),
            ("The ratio of specific heats γ for a rigid diatomic gas at room temperature is:",
             ["5/3", "7/5", "4/3", "9/7"], 1,
             "f = 5 (3 trans + 2 rot) => γ = 1 + 2/5 = 7/5 = 1.4.", "γ = 1 + 2/f"),
            ("If pressure of a gas is doubled at constant temperature, its mean free path becomes:",
             ["Double", "Half", "Four times", "Unchanged"], 1,
             "λ = k_B T / (sqrt(2) π d^2 P) ∝ 1/P => becomes half.", "λ ∝ T / P")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 13,
        "chapter_name": "Oscillations",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph206.pdf",
        "diagram_key": "phys_shm",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Simple Harmonic Motion (SHM) differential equation, phase, velocity/acceleration relations, kinetic & potential energies, spring combinations, and simple/physical pendulums.",
        "formulas": [
            {"name": "SHM Equation & Acceleration", "expression": "x = A sin(ωt + φ),  a = -ω^2 x", "units": "m, m/s^2"},
            {"name": "SHM Velocity", "expression": "v = ω sqrt(A^2 - x^2),  v_max = ωA", "units": "m/s"},
            {"name": "Energy in SHM", "expression": "E = (1/2)mω^2 A^2,  U = (1/2)kx^2,  K = (1/2)k(A^2-x^2)", "units": "J"},
            {"name": "Spring-Block & Pendulum Periods", "expression": "T_spring = 2π sqrt(m/k),  T_pend = 2π sqrt(L/g_eff)", "units": "s"},
        ],
        "key_points": [
            "Velocity leads displacement by π/2; acceleration leads displacement by π (opposite phase).",
            "Frequency of Kinetic Energy and Potential Energy oscillation is 2f (TWICE the SHM frequency f)!",
            "K = U occurs at x = ±A / sqrt(2); time taken from x = 0 to A/2 is T/12, while from A/2 to A is T/6.",
            "Cutting a spring of stiffness k into n equal parts makes each piece stiffer with constant nk (kL = constant).",
            "A seconds pendulum (T = 2 s) has length L ≈ 1 m on Earth; an infinitely long pendulum has T = 2π sqrt(R_e / g) ≈ 84.6 min."
        ],
        "common_traps": [
            "Saying time from x = 0 to A/2 is T/8 (it is T/12 because sin(π/6) = 1/2!).",
            "Assuming spring period changes on the Moon (T = 2π sqrt(m/k) is INDEPENDENT of g, unlike a pendulum!)."
        ],
        "exam_tips": [
            "Use the SHM phasor circle for all time-interval questions (30° = T/12, 45° = T/8, 60° = T/6, 90° = T/4).",
            "For two masses m1, m2 connected by a spring k, replace m with reduced mass μ = m1 m2 / (m1 + m2)."
        ],
        "flashcards": [
            ("If a particle executes SHM with frequency f, what is the oscillation frequency of its kinetic energy?", "2f (kinetic energy reaches maximum twice every complete oscillation)."),
            ("At what displacement x from mean position is Kinetic Energy equal to Potential Energy?", "x = ± A / sqrt(2)."),
            ("What time does an SHM oscillator take to move from x = 0 to x = A/2?", "T/12 (since sin(ωt) = 1/2 => ωt = π/6 => t = T/12)."),
            ("What is the time period of an infinitely long simple pendulum near Earth's surface?", "T = 2π sqrt(R_e / g) ≈ 84.6 minutes.")
        ],
        "mcqs": [
            ("A spring of force constant k is cut into three equal parts. The force constant of each part is:",
             ["k/3", "k", "3k", "9k"], 2,
             "Since kL = constant, reducing L to L/3 triples stiffness to 3k.", "kL = const"),
            ("A particle in SHM has period 12 s. Minimum time taken to travel from mean position to half its amplitude is:",
             ["1 s", "1.5 s", "2 s", "3 s"], 0,
             "t = T/12 = 12/12 = 1 s.", "x = A sin(2πt/T) = A/2"),
            ("A simple pendulum is inside a lift accelerating upward at g/3. Its time period changes by factor:",
             ["sqrt(3/4)", "sqrt(4/3)", "3/4", "4/3"], 0,
             "g_eff = g + g/3 = 4g/3 => T' = T sqrt(g / g_eff) = T sqrt(3/4).", "T = 2π sqrt(L/g_eff)")
        ]
    },
    {
        "subject": "Physics", "class_level": "11", "chapter_number": 14,
        "chapter_name": "Waves",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/keph207.pdf",
        "diagram_key": "phys_waves_doppler",
        "exam_tags": ["Class 11", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Transverse & longitudinal waves, wave speed on string & Laplace sound speed, superposition, beats, standing waves in strings & organ pipes, and Doppler effect.",
        "formulas": [
            {"name": "Progressive Wave Equation", "expression": "y(x,t) = A sin(ωt - kx + φ),  v = ω/k = fλ", "units": "m, m/s"},
            {"name": "Speed on String & Sound in Gas", "expression": "v_str = sqrt(T/μ),  v_sound = sqrt(γRT/M)", "units": "m/s"},
            {"name": "Open vs Closed Organ Pipe", "expression": "f_open = nv/(2L),  f_closed = (2n-1)v/(4L)", "units": "Hz"},
            {"name": "Beat Frequency", "expression": "f_beat = |f1 - f2|", "units": "Hz"},
            {"name": "Doppler Effect", "expression": "f' = f (v ± v_o) / (v ∓ v_s)", "units": "Hz"},
        ],
        "key_points": [
            "Laplace corrected Newton's isothermal sound formula by recognizing sound propagation in air is adiabatic (v = sqrt(γP/ρ)).",
            "Speed of sound in an ideal gas is INDEPENDENT of pressure (at constant T), scales as sqrt(T), and increases with humidity.",
            "Distance between two consecutive nodes (or antinodes) in a standing wave is λ/2; node to adjacent antinode is λ/4.",
            "Closed organ pipe supports ONLY odd harmonics (1 : 3 : 5); open organ pipe supports ALL harmonics (1 : 2 : 3).",
            "Reflection from a rigid (fixed) boundary introduces a phase change of π; reflection from a free end gives 0 phase change."
        ],
        "common_traps": [
            "Thinking sound travels slower in humid air (water vapour M = 18 < dry air M ≈ 29, so density drops and speed INCREASES!).",
            "Confusing phase difference Δφ = (2π/λ)Δx with path difference Δx."
        ],
        "exam_tips": [
            "To remember Doppler signs effortlessly: numerator = observer, denominator = source; choose sign that INCREASES f' when approaching!",
            "Waxing a tuning fork DECREASES its frequency; filing it INCREASES its frequency."
        ],
        "flashcards": [
            ("Why did Laplace modify Newton's formula for the speed of sound in air?", "Compressions and rarefactions occur too rapidly for heat exchange, making the process adiabatic (B = γP) instead of isothermal (B = P)."),
            ("What is the ratio of fundamental frequencies of an open organ pipe and a closed organ pipe of equal length L?", "f_open / f_closed = (v/2L) / (v/4L) = 2 : 1."),
            ("What happens to the speed of sound in air when pressure doubles at constant temperature?", "No change! Since P/ρ = RT/M depends only on T and molar mass M."),
            ("If a wave reflects off a rigid wall, what phase shift occurs?", "A phase reversal of π radians (180°), inverting a crest into a trough.")
        ],
        "mcqs": [
            ("A closed organ pipe and an open organ pipe have the same length. The ratio of their 3rd overtone frequencies is:",
             ["7 : 8", "3 : 4", "5 : 6", "7 : 4"], 0,
             "Closed pipe 3rd overtone = 7th harmonic = 7v/(4L). Open pipe 3rd overtone = 4th harmonic = 4v/(2L) = 8v/(4L). Ratio = 7 : 8.", "Check overtone vs harmonic"),
            ("A tuning fork of frequency 256 Hz produces 4 beats/s with an unknown fork B. On waxing B, beats increase to 6/s. Frequency of B is:",
             ["260 Hz", "252 Hz", "262 Hz", "250 Hz"], 1,
             "Initially f_B = 260 or 252 Hz. Waxing lowers f_B. Since beats INCREASED from 4 to 6, f_B moved further below 256 => f_B = 252 Hz.", "Waxing lowers frequency"),
            ("A wave is described by y = 0.05 sin(20πt - 4πx) in SI units. Its wave speed is:",
             ["4 m/s", "5 m/s", "10 m/s", "20 m/s"], 1,
             "v = ω / k = 20π / 4π = 5 m/s.", "v = ω / k")
        ]
    },
    # ===================== CLASS 12 PART 1 (leph101..leph108) =====================
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 1,
        "chapter_name": "Electric Charges and Fields",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph101.pdf",
        "diagram_key": "phys_electrostatics",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Quantization & conservation of charge, Coulomb's law, electric field lines, electric dipole torque & field, electric flux, and Gauss's law applications.",
        "formulas": [
            {"name": "Coulomb's Law", "expression": "F = (1 / 4πε0) (q1 q2 / r^2),  k = 9×10^9 N·m^2/C^2", "units": "N"},
            {"name": "Dipole Axial & Equatorial Fields", "expression": "E_axial = 2kp / r^3,  E_eq = kp / r^3  (r >> a)", "units": "N/C"},
            {"name": "Torque on Dipole", "expression": "τ = p × E = pE sinθ", "units": "N·m"},
            {"name": "Gauss's Law", "expression": "∮ E · dA = q_enclosed / ε0", "units": "N·m^2/C"},
            {"name": "Infinite Sheet & Line Charge Fields", "expression": "E_sheet = σ / (2ε0),  E_line = λ / (2πε0 r)", "units": "N/C"},
        ],
        "key_points": [
            "Electric field lines start on positive charges, end on negative charges, never intersect, and never form closed loops in electrostatics.",
            "Inside a charged hollow spherical shell (or any conductor in electrostatic equilibrium), E = 0 everywhere.",
            "Gauss's Law flux depends ONLY on enclosed charge, completely independent of Gaussian surface shape or outside charges.",
            "A charge q placed at the center of a cube sends flux q/(6ε0) through each face; at a corner of a cube, flux through the whole cube is q/(8ε0).",
            "For an infinite non-conducting sheet E = σ/(2ε0) is independent of distance; near a conducting surface E = σ/ε0."
        ],
        "common_traps": [
            "Confusing E near a single thin sheet (σ/2ε0) with E near a thick conducting plate (σ/ε0).",
            "Thinking E inside Gauss's integral depends only on q_enclosed (FLUX depends only on q_in, but E at a point is due to ALL charges!)."
        ],
        "exam_tips": [
            "Remember stable dipole equilibrium at θ = 0° (U = -pE) and unstable at θ = 180° (U = +pE); small oscillation period T = 2π sqrt(I / pE).",
            "Charge q at a cube corner gives flux q/(24ε0) through each of the 3 non-touching faces and 0 through the 3 touching faces!"
        ],
        "flashcards": [
            ("What is the electric flux through ONE face of a cube when a charge q is at its center?", "Φ_face = q / (6ε0) by 6-fold symmetry."),
            ("What is the angle between electric dipole moment p and equatorial electric field E_eq?", "180° (E_eq is antiparallel to p; E_axial is parallel to p)."),
            ("How does the electric field of a uniform infinite plane sheet vary with distance r?", "It is completely independent of distance: E = σ / (2ε0)."),
            ("A charge q is placed at one corner of a cube. What is the total flux through the cube?", "q / (8ε0), since 8 identical cubes symmetrically surround that corner.")
        ],
        "mcqs": [
            ("An electric dipole of moment p is placed in a uniform electric field E. The work done in rotating it from stable equilibrium to unstable equilibrium is:",
             ["pE", "2pE", "Zero", "-2pE"], 1,
             "W = U(180°) - U(0°) = (+pE) - (-pE) = 2pE.", "W = pE(cosθ1 - cosθ2)"),
            ("A point charge +q is placed at distance d/2 directly above the center of a square of side d. Electric flux through the square is:",
             ["q / ε0", "q / 2ε0", "q / 6ε0", "q / 4ε0"], 2,
             "The square forms 1 face of an imaginary cube of side d centered on +q => flux = q / (6ε0).", "Cube symmetry + Gauss's Law"),
            ("Two charges +4q and +q are separated by distance d. A third charge placed on the line joining them is in equilibrium at distance from +q equal to:",
             ["d/3", "2d/3", "d/2", "d/4"], 0,
             "q / x^2 = 4q / (d - x)^2 => (d - x)/x = 2 => x = d/3 from +q.", "Null point: x = d / (1 + sqrt(Q2/Q1))")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 2,
        "chapter_name": "Electrostatic Potential and Capacitance",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph102.pdf",
        "diagram_key": "phys_electrostatics",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Electrostatic potential, equipotential surfaces, E = -∇V, dipole potential energy, conductor shielding, parallel-plate capacitor, dielectrics, and energy stored.",
        "formulas": [
            {"name": "Field-Potential Gradient", "expression": "E = -dV/dr,  ΔV = -∫ E · dr", "units": "V/m"},
            {"name": "Parallel-Plate Capacitor", "expression": "C = K ε0 A / d", "units": "F"},
            {"name": "Partially Filled Dielectric Slab (t)", "expression": "C = ε0 A / (d - t + t/K)", "units": "F"},
            {"name": "Energy Stored & Density", "expression": "U = (1/2)CV^2 = Q^2/(2C),  u = (1/2)K ε0 E^2", "units": "J, J/m^3"},
            {"name": "Heat Loss on Charge Sharing", "expression": "ΔH = (1/2) [C1 C2 / (C1 + C2)] (V1 - V2)^2", "units": "J"},
        ],
        "key_points": [
            "Equipotential surfaces are ALWAYS perpendicular to electric field lines; work done moving a charge along an equipotential is ZERO.",
            "Inside a charged spherical conductor, E = 0 while V is constant and equal to the surface potential kQ/R.",
            "Inserting a dielectric slab K: if battery stays CONNECTED (V const), C, Q, U all multiply by K; if battery is DISCONNECTED (Q const), V, E, U all divide by K!",
            "Capacitors in series combine like resistors in parallel (1/C_eq = Σ 1/C_i); in parallel they simply add (C_eq = Σ C_i).",
            "Dielectric strength of air is ~3×10^6 V/m; Van de Graaff generator relies on corona discharge and hollow-sphere charge transfer."
        ],
        "common_traps": [
            "Forgetting whether the battery is connected (V constant) or disconnected (Q constant) when inserting a dielectric slab!",
            "Thinking E = 0 implies V = 0 (at the center of a charged shell, E = 0 but V = kQ/R ≠ 0)."
        ],
        "exam_tips": [
            "Whenever a battery supplies charge Q at constant V, it does work QV = CV^2, of which EXACTLY half ((1/2)CV^2) is stored and half dissipates as heat!",
            "For a metallic slab (K = ∞) of thickness t inserted in a capacitor: C = ε0 A / (d - t)."
        ],
        "flashcards": [
            ("A dielectric slab (K) is inserted into an isolated charged capacitor (battery removed). How do V, E, and U change?", "Q stays constant, C becomes KC, so V, E, and stored energy U all decrease by factor 1/K."),
            ("Same dielectric slab (K) inserted while the battery remains connected. How do Q, E, and U change?", "V and E remain constant; C, Q, and stored energy U all increase by factor K."),
            ("What is the electric potential at every point on the equatorial plane of an electric dipole?", "Zero (V = 0 everywhere on the equatorial plane, even though E ≠ 0)."),
            ("Two capacitors C1, C2 charged to V1, V2 are connected in parallel. What is the heat dissipated?", "ΔH = (1/2) [C1 C2 / (C1 + C2)] (V1 - V2)^2.")
        ],
        "mcqs": [
            ("Three capacitors of 6 μF each are connected to obtain an effective capacitance of 4 μF. The arrangement is:",
             ["All three in series", "All three in parallel", "Two in parallel, one in series", "Two in series, one in parallel"], 2,
             "Two in parallel give 12 μF; 12 μF in series with 6 μF gives (12×6)/(12+6) = 4 μF.", "Series: C1C2/(C1+C2)"),
            ("A 10 μF capacitor charged to 100 V is connected across an uncharged identical 10 μF capacitor. Energy lost as heat is:",
             ["0.025 J", "0.050 J", "0.0125 J", "Zero"], 0,
             "Initial U = (1/2)(10×10^-6)(100)^2 = 0.05 J. Half is lost upon sharing with an identical capacitor => 0.025 J.", "ΔH = (1/2)(C1C2/(C1+C2))(V1-V2)^2"),
            ("If V(x,y) = 4x^2 volts, the electric field at point (1 m, 0) is:",
             ["+8 V/m along +x", "-8 V/m along +x", "-4 V/m along +x", "+4 V/m along +x"], 1,
             "E_x = -dV/dx = -8x = -8 V/m at x = 1 m.", "E = -dV/dx")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 3,
        "chapter_name": "Current Electricity",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph103.pdf",
        "diagram_key": "phys_wheatstone",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Drift velocity, mobility, Ohm's law, resistivity temperature dependence, internal resistance of cells, Kirchhoff's laws, Wheatstone bridge, and meter bridge.",
        "formulas": [
            {"name": "Current & Drift Velocity", "expression": "I = n e A v_d,  v_d = e E τ / m", "units": "A, m/s"},
            {"name": "Resistance & Stretching Rule", "expression": "R = ρ L / A  (Volume const => R ∝ L^2 ∝ 1/r^4)", "units": "Ω"},
            {"name": "Cell Terminal Voltage", "expression": "V = E - I r  (discharging),  V = E + I r  (charging)", "units": "V"},
            {"name": "Balanced Wheatstone Bridge", "expression": "R1 / R2 = R3 / R4  (I_g = 0)", "units": "dimensionless"},
            {"name": "Maximum Power Transfer", "expression": "R_ext = r_int  =>  P_max = E^2 / (4r)", "units": "W"},
        ],
        "key_points": [
            "Kirchhoff's Junction Law (ΣI = 0) expresses conservation of charge; Loop Law (ΣΔV = 0) expresses conservation of energy.",
            "When a metal wire is stretched to n times its length (volume constant), its resistance becomes n^2 times R!",
            "Temperature coefficient α is positive for metals (resistivity rises with T due to shorter τ), negative for semiconductors (n increases exponentially), and near zero for alloys like Manganin/Constantan.",
            "In a Wheatstone bridge at balance (R1 R4 = R2 R3), the central galvanometer branch can be completely removed.",
            "For cells in parallel: E_eq = (E1/r1 + E2/r2) / (1/r1 + 1/r2) and 1/r_eq = 1/r1 + 1/r2."
        ],
        "common_traps": [
            "Saying resistance doubles when a wire is stretched to double its length (it QUADRUPLES because area also halves!).",
            "Using V = E - Ir when a battery is being CHARGED (while charging, V = E + Ir > E!)."
        ],
        "exam_tips": [
            "For small % stretching (< 5%), %ΔR ≈ 2(%ΔL) = -4(%Δr).",
            "In bulb rating problems (P, V): R = V^2/P, so in SERIES the lower-wattage bulb glows brighter; in PARALLEL the higher-wattage bulb glows brighter!"
        ],
        "flashcards": [
            ("A wire of resistance 10 Ω is stretched uniformly to double its length. What is its new resistance?", "40 Ω (R ∝ L^2 at constant volume, so 2^2 × 10 = 40 Ω)."),
            ("Between a 40 W and a 100 W (220 V) bulb connected in SERIES across 220 V, which glows brighter?", "The 40 W bulb! It has higher resistance (R = V^2/P), so at equal series current I, P_diss = I^2 R is larger."),
            ("What fundamental conservation laws underlie Kirchhoff's First and Second Laws?", "KCL (Junction Law) = Conservation of Charge; KVL (Loop Law) = Conservation of Energy."),
            ("Why are Manganin and Constantan used for standard resistors and meter bridge wires?", "High resistivity and extremely small temperature coefficient α (resistance barely drifts with heating).")
        ],
        "mcqs": [
            ("A wire of resistance R is stretched so that its radius decreases by 0.5%. The percentage increase in resistance is:",
             ["0.5%", "1.0%", "2.0%", "4.0%"], 2,
             "At constant volume, R ∝ 1/r^4 => ΔR/R = -4(Δr/r) = +2.0%.", "R ∝ 1/r^4"),
            ("Two cells of EMF 2 V (r = 1 Ω) and 4 V (r = 2 Ω) are connected in parallel with like polarities. Equivalent EMF is:",
             ["3.0 V", "2.67 V", "3.33 V", "2.5 V"], 1,
             "E_eq = (2/1 + 4/2) / (1/1 + 1/2) = 4 / (3/2) = 8/3 ≈ 2.67 V.", "E_eq = Σ(E_i/r_i) / Σ(1/r_i)"),
            ("In a meter bridge, the null point is obtained at 40 cm from the left end. If the right gap has a 15 Ω resistor, the left gap resistance is:",
             ["10 Ω", "22.5 Ω", "12 Ω", "6 Ω"], 0,
             "R / 15 = 40 / (100 - 40) = 40/60 = 2/3 => R = 10 Ω.", "R/S = l/(100-l)")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 4,
        "chapter_name": "Moving Charges and Magnetism",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph104.pdf",
        "diagram_key": "phys_magnetism_biot",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Lorentz force, cyclotron radius & frequency, Biot-Savart law, Ampere's circuital law, solenoid, force between parallel currents, and moving-coil galvanometer conversion.",
        "formulas": [
            {"name": "Lorentz Force", "expression": "F = q(E + v × B)", "units": "N"},
            {"name": "Circular Orbit Radius & Period", "expression": "r = mv / (qB),  T = 2πm / (qB)", "units": "m, s"},
            {"name": "Straight Wire & Loop Center Field", "expression": "B_wire = μ0 I / (2πd),  B_loop = μ0 N I / (2R)", "units": "T"},
            {"name": "Solenoid Interior Field", "expression": "B = μ0 n I  (at end: μ0 n I / 2)", "units": "T"},
            {"name": "Ammeter Shunt & Voltmeter Multiplier", "expression": "S = I_g G / (I - I_g),  R_s = (V / I_g) - G", "units": "Ω"},
        ],
        "key_points": [
            "Magnetic Lorentz force F = q(v × B) is ALWAYS perpendicular to velocity, so a static magnetic field does ZERO work and never changes speed/KE!",
            "Cyclotron time period T = 2πm/(qB) is completely independent of particle speed and orbit radius (non-relativistic).",
            "Two parallel wires carrying currents in the SAME direction ATTRACT; opposite currents REPEL (F/L = μ0 I1 I2 / 2πd).",
            "Convert a galvanometer (G) to an Ammeter by connecting a small shunt S in PARALLEL; to a Voltmeter by connecting high resistance R_s in SERIES.",
            "For a helical path (velocity at angle θ to B): radius r = mv sinθ / (qB) and pitch p = (v cosθ) T."
        ],
        "common_traps": [
            "Saying a magnetic field accelerates a proton's speed (it changes velocity DIRECTION, never speed!).",
            "Reversing shunt (parallel for ammeter) vs series resistance (for voltmeter)."
        ],
        "exam_tips": [
            "Use r = sqrt(2mK)/(qB) = sqrt(2m q V)/(qB) to rapidly compare radii of proton, deuteron, and alpha particles!",
            "Velocity selector condition: v = E / B (undeflected when qE = qvB)."
        ],
        "flashcards": [
            ("Does a uniform static magnetic field change the kinetic energy of a moving charge?", "NEVER! Because F = q(v × B) is always perpendicular to v, so power F·v = 0."),
            ("A proton and an alpha particle enter a uniform B-field with equal kinetic energy. What is the ratio of their radii r_p : r_α?", "1 : 1! Because r = sqrt(2mK)/(qB), and m_α/q_α^2 = 4m_p/(2q_p)^2 = m_p/q_p^2."),
            ("What is the magnetic field at one end of a very long solenoid compared to its interior?", "Exactly HALF: B_end = (1/2) μ0 n I."),
            ("How is a moving coil galvanometer converted into an ammeter and a voltmeter?", "Ammeter: low resistance shunt in PARALLEL. Voltmeter: high resistance in SERIES.")
        ],
        "mcqs": [
            ("A proton, deuteron, and alpha particle are accelerated through the same potential difference V and enter a transverse uniform magnetic field B. The ratio of their radii is:",
             ["1 : sqrt(2) : sqrt(2)", "1 : 1 : 2", "1 : 2 : 1", "sqrt(2) : 1 : 1"], 0,
             "r = (1/B) sqrt(2mV/q) ∝ sqrt(m/q). Ratios: sqrt(1/1) : sqrt(2/1) : sqrt(4/2) = 1 : sqrt(2) : sqrt(2).", "r ∝ sqrt(m/q) at same V"),
            ("A galvanometer of resistance 50 Ω shows full-scale deflection for 2 mA. To convert it into a 0–10 V voltmeter, the series resistance needed is:",
             ["4950 Ω", "5000 Ω", "5050 Ω", "4900 Ω"], 0,
             "R = V/I_g - G = 10 / 0.002 - 50 = 5000 - 50 = 4950 Ω.", "R_s = V/I_g - G"),
            ("Two long parallel wires 20 cm apart carry 5 A and 10 A in the same direction. Force per meter between them is:",
             ["5×10^-5 N/m attractive", "5×10^-5 N/m repulsive", "10^-4 N/m attractive", "2.5×10^-5 N/m repulsive"], 0,
             "F/L = (2×10^-7)(5)(10) / 0.2 = 5×10^-5 N/m, attractive for same-direction currents.", "F/L = μ0 I1 I2 / (2πd)")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 5,
        "chapter_name": "Magnetism and Matter",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph105.pdf",
        "diagram_key": "phys_magnetism_biot",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER"],
        "summary": "Bar magnet magnetic dipole moment, Gauss's law for magnetism, magnetization M, magnetic susceptibility χ, and diamagnetic, paramagnetic & ferromagnetic properties.",
        "formulas": [
            {"name": "Gauss's Law in Magnetism", "expression": "∮ B · dA = 0  (No magnetic monopoles)", "units": "Wb"},
            {"name": "Permeability & Susceptibility", "expression": "μ_r = 1 + χ,  B = μ0(H + M)", "units": "T"},
            {"name": "Curie's Law (Paramagnets)", "expression": "χ = C / T", "units": "dimensionless"},
            {"name": "Magnet Oscillation Period", "expression": "T = 2π sqrt(I / (M B))", "units": "s"},
        ],
        "key_points": [
            "Magnetic field lines ALWAYS form continuous closed loops (no isolated north/south monopoles exist).",
            "Diamagnetic (Bi, Cu, H2O, superconductors): χ < 0 (small negative), repelled weakly by magnet, independent of temperature; superconductors have χ = -1 (Meissner effect).",
            "Paramagnetic (Al, O2, Na, Pt): χ > 0 (small positive), weakly attracted, obeys Curie's Law χ ∝ 1/T.",
            "Ferromagnetic (Fe, Co, Ni, Gd): χ >> 1 (huge positive), domains align strongly, becomes paramagnetic above Curie Temperature T_C.",
            "Cutting a bar magnet longitudinally halves pole strength m and M; cutting transversely halves length l and M (pole strength unchanged)."
        ],
        "common_traps": [
            "Confusing χ of diamagnets (temperature independent!) with paramagnets (χ ∝ 1/T).",
            "Thinking cutting a magnet transversely halves its pole strength (it halves magnetic moment M, NOT pole strength!)."
        ],
        "exam_tips": [
            "Remember soft iron (low retentivity, low coercivity, narrow hysteresis loop) is used for electromagnets & transformer cores; Alnico/steel for permanent magnets.",
            "Magnetic dipole moment of a current loop M = N I A."
        ],
        "flashcards": [
            ("What is the magnetic susceptibility χ of a perfect superconductor (Meissner effect)?", "χ = -1 (and relative permeability μ_r = 0, completely expelling B-field)."),
            ("How do diamagnetic, paramagnetic, and ferromagnetic susceptibilities vary with temperature?", "Diamagnetic: independent of T. Paramagnetic: χ ∝ 1/T (Curie law). Ferromagnetic: drops sharply above T_C (Curie-Weiss law)."),
            ("A bar magnet of moment M is bent into a semicircular arc. What is its new magnetic dipole moment?", "M_new = 2M / π (new separation between poles is 2R = 2L/π)."),
            ("Why is soft iron preferred for transformer cores?", "High permeability and narrow hysteresis loop (minimum hysteresis energy loss per AC cycle).")
        ],
        "mcqs": [
            ("Which material has negative magnetic susceptibility independent of temperature?",
             ["Aluminium", "Bismuth", "Nickel", "Oxygen"], 1,
             "Bismuth is diamagnetic, exhibiting small negative temperature-independent χ.", "Diamagnetic: χ < 0"),
            ("A bar magnet of magnetic moment M is cut into two equal halves parallel to its length. The magnetic moment of each piece is:",
             ["M", "M/2", "M/4", "2M"], 1,
             "Cutting longitudinally halves pole strength m while length L stays same => M' = (m/2)L = M/2.", "M = m L"),
            ("Above the Curie temperature, a ferromagnetic substance becomes:",
             ["Diamagnetic", "Paramagnetic", "Superconducting", "Non-magnetic insulator"], 1,
             "Thermal agitation breaks ferromagnetic domains above T_C, turning it paramagnetic.", "Curie-Weiss transition")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 6,
        "chapter_name": "Electromagnetic Induction",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph106.pdf",
        "diagram_key": "phys_ac_phasor",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Faraday's laws of EMI, Lenz's law, motional EMF (Blv & rotating rod), induced charge, self-inductance L, mutual inductance M, and magnetic energy density.",
        "formulas": [
            {"name": "Faraday-Lenz Law", "expression": "ε = -N (dΦ_B / dt)", "units": "V"},
            {"name": "Induced Charge (Time-Independent)", "expression": "Δq = N |ΔΦ_B| / R", "units": "C"},
            {"name": "Motional EMF (Linear & Rotating Rod)", "expression": "ε = B l v,  ε_rot = (1/2) B ω L^2", "units": "V"},
            {"name": "Solenoid Self-Inductance", "expression": "L = μ0 N^2 A / l = μ0 n^2 A l", "units": "H"},
            {"name": "Inductor Energy & Density", "expression": "U = (1/2) L I^2,  u_B = B^2 / (2μ0)", "units": "J, J/m^3"},
        ],
        "key_points": [
            "Lenz's Law (induced current opposes the cause producing it) is a direct statement of Conservation of Energy.",
            "Total induced charge Δq = N ΔΦ / R depends ONLY on total flux change and circuit resistance, NOT on how fast the flux changed!",
            "A metal rod of length L rotating in a perpendicular B-field at angular velocity ω develops EMF = (1/2) B ω L^2 between center and rim.",
            "Mutual inductance of two coaxial coils obeys M <= sqrt(L1 L2); M = k sqrt(L1 L2) where 0 <= k <= 1.",
            "Induced electric field from changing B-field is NON-CONSERVATIVE and forms closed loops: ∮ E · dl = -dΦ_B/dt."
        ],
        "common_traps": [
            "Thinking faster magnet motion increases total induced CHARGE (it increases EMF and current, NOT total charge Δq = ΔΦ/R!).",
            "Missing the factor of 1/2 in rotating rod EMF: ε = (1/2) B ω L^2."
        ],
        "exam_tips": [
            "Always check if the loop is closed vs open: EMF is induced in an open loop too, only current is zero!",
            "For an RL growth circuit: I(t) = (E/R)(1 - e^(-t/τ)) with time constant τ = L/R."
        ],
        "flashcards": [
            ("Does the total induced charge Δq depend on how fast the magnetic flux changes?", "No! Δq = N ΔΦ / R depends only on net flux change and resistance."),
            ("What is the EMF induced across a spoked wheel of radius R spinning at ω in perpendicular field B?", "ε = (1/2) B ω R^2 (independent of the number of spokes, since spokes are in parallel!)."),
            ("What physical law does Lenz's Law enforce?", "Conservation of Energy (mechanical work must be done against magnetic opposition to generate electrical energy)."),
            ("What is the maximum possible mutual inductance between two coils of self-inductances 4 mH and 9 mH?", "M_max = sqrt(4 × 9) = 6 mH.")
        ],
        "mcqs": [
            ("Magnetic flux through a 10 Ω coil changes from 2 Wb to 0.5 Wb in 0.1 s. The total charge flowing through the coil is:",
             ["0.15 C", "1.5 C", "15 C", "0.015 C"], 0,
             "Δq = ΔΦ / R = (2 - 0.5) / 10 = 0.15 C.", "Δq = ΔΦ / R"),
            ("A conducting rod of length 1 m rotates at 20 rad/s about one end in a perpendicular magnetic field of 0.5 T. Induced EMF across its ends is:",
             ["5 V", "10 V", "2.5 V", "20 V"], 0,
             "ε = (1/2) B ω L^2 = 0.5 × 0.5 × 20 × 1^2 = 5 V.", "ε = (1/2) B ω L^2"),
            ("Current in a 5 H inductor drops from 4 A to 0 A uniformly in 0.2 s. The self-induced EMF is:",
             ["25 V", "50 V", "100 V", "200 V"], 2,
             "ε = L |dI/dt| = 5 × (4 / 0.2) = 100 V.", "ε = -L dI/dt")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 7,
        "chapter_name": "Alternating Current",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph107.pdf",
        "diagram_key": "phys_ac_phasor",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "RMS vs average AC values, reactance (X_L, X_C), series LCR phasor impedance, resonance, quality factor Q, average power & wattless current, and transformers.",
        "formulas": [
            {"name": "RMS & Half-Cycle Mean", "expression": "I_rms = I_0 / sqrt(2),  I_avg(half) = 2 I_0 / π", "units": "A"},
            {"name": "Series LCR Impedance", "expression": "Z = sqrt(R^2 + (X_L - X_C)^2),  X_L = ωL,  X_C = 1/(ωC)", "units": "Ω"},
            {"name": "Resonant Frequency & Q-Factor", "expression": "ω_0 = 1 / sqrt(LC),  Q = (1/R) sqrt(L/C)", "units": "rad/s"},
            {"name": "Average AC Power", "expression": "P_avg = V_rms I_rms cosφ,  cosφ = R / Z", "units": "W"},
            {"name": "Ideal Transformer Relation", "expression": "V_s / V_p = N_s / N_p = I_p / I_s", "units": "dimensionless"},
        ],
        "key_points": [
            "Pure Inductor: voltage LEADS current by π/2 (power = 0); Pure Capacitor: current LEADS voltage by π/2 (power = 0 — wattless current).",
            "At series LCR resonance: X_L = X_C, Z_min = R, current is maximum, phase angle φ = 0, power factor cosφ = 1, and V_L cancels V_C!",
            "Total voltage across series LCR is V = sqrt(V_R^2 + (V_L - V_C)^2) — NOT algebraic sum V_R + V_L + V_C!",
            "A transformer works ONLY on AC (not DC!) and obeys V_s/V_p = N_s/N_p; laminated soft-iron cores minimize eddy current & hysteresis losses.",
            "Sharpness of resonance increases with higher Quality Factor Q = ω_0 L / R = ω_0 / Δω (bandwidth)."
        ],
        "common_traps": [
            "Adding V_R + V_L + V_C arithmetically instead of vectorially sqrt(V_R^2 + (V_L - V_C)^2)!",
            "Forgetting that household 220 V AC is the RMS value (peak voltage is 220 sqrt(2) ≈ 311 V!)."
        ],
        "exam_tips": [
            "For DC (f = 0): inductor acts as short circuit (X_L = 0) and capacitor acts as open circuit (X_C = ∞).",
            "Wattless current component is I_rms sinφ; active power component is I_rms cosφ."
        ],
        "flashcards": [
            ("What is the peak voltage of Indian domestic 220 V, 50 Hz AC mains?", "V_0 = 220 sqrt(2) ≈ 311 V (and current reverses direction 100 times per second!)."),
            ("In a series LCR circuit, V_R = 40 V, V_L = 80 V, V_C = 50 V. What is the source RMS voltage?", "V = sqrt(40^2 + (80 - 50)^2) = sqrt(1600 + 900) = 50 V."),
            ("What is the power factor cosφ of a series LCR circuit at resonance?", "cosφ = 1 (purely resistive impedance Z = R, phase angle φ = 0°)."),
            ("Why can't a transformer step up a steady DC voltage?", "Steady DC produces constant magnetic flux (dΦ/dt = 0), so no EMF is induced in the secondary coil.")
        ],
        "mcqs": [
            ("In a series LCR circuit, R = 30 Ω, X_L = 70 Ω, and X_C = 30 Ω. The power factor of the circuit is:",
             ["0.5", "0.6", "0.8", "1.0"], 1,
             "Z = sqrt(30^2 + (70-30)^2) = 50 Ω => cosφ = R/Z = 30/50 = 0.6.", "cosφ = R / sqrt(R^2 + (X_L - X_C)^2)"),
            ("A 200 V AC source is connected across an LCR circuit with V_L = V_C = 300 V. The voltage across the resistor is:",
             ["0 V", "100 V", "200 V", "300 V"], 2,
             "Since V_L = V_C, they cancel completely => V_R = V_source = 200 V (resonance!).", "V = sqrt(V_R^2 + (V_L-V_C)^2)"),
            ("An ideal step-up transformer has turns ratio 1 : 10. If primary input is 220 V, 5 A, the secondary current is:",
             ["50 A", "0.5 A", "5 A", "2.2 A"], 1,
             "For ideal transformer, V_p I_p = V_s I_s => I_s = I_p (N_p/N_s) = 5 / 10 = 0.5 A.", "I_s / I_p = N_p / N_s")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 8,
        "chapter_name": "Electromagnetic Waves",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph108.pdf",
        "diagram_key": "phys_ydse",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER"],
        "summary": "Maxwell's displacement current, Maxwell's equations, transverse nature of EM waves, E/B = c, energy density, Poynting intensity, radiation pressure, and full EM spectrum.",
        "formulas": [
            {"name": "Displacement Current", "expression": "I_d = ε0 (dΦ_E / dt)", "units": "A"},
            {"name": "Speed & Field Amplitude Ratio", "expression": "c = 1 / sqrt(μ0 ε0) = E_0 / B_0", "units": "m/s"},
            {"name": "Average Intensity & Energy Density", "expression": "I = u_avg c = (1/2) ε0 E_0^2 c", "units": "W/m^2"},
            {"name": "Radiation Pressure", "expression": "P_rad = I / c (absorbing),  2I / c (perfectly reflecting)", "units": "Pa"},
        ],
        "key_points": [
            "Accelerated electric charges radiate EM waves; E, B, and propagation vector k are mutually perpendicular, with direction along E × B.",
            "Electric and magnetic fields oscillate IN PHASE and contribute EQUAL average energy densities: u_E = u_B = (1/4) ε0 E_0^2.",
            "EM spectrum in order of INCREASING frequency (decreasing wavelength): Radio < Micro < Infrared < Visible < UV < X-rays < Gamma rays.",
            "In a dielectric medium of μ_r, ε_r: v = c / sqrt(μ_r ε_r) and refractive index n = sqrt(μ_r ε_r).",
            "Ozone layer absorbs harmful UV; greenhouse gases (CO2, H2O) trap terrestrial Infrared radiation."
        ],
        "common_traps": [
            "Thinking E and B are out of phase by 90° in an EM wave (they are IN PHASE — both reach max and zero together!).",
            "Missing the factor of 2 in radiation pressure for a perfectly reflecting mirror (2I/c vs I/c)."
        ],
        "exam_tips": [
            "Use E × B right-hand rule immediately to identify propagation direction in JEE Main vector-wave MCQs.",
            "Memorize wavelength ranges: Visible 400–700 nm, X-rays ~0.01–10 nm, Microwaves ~1 mm–0.1 m (radar/ovens)."
        ],
        "flashcards": [
            ("What is the phase difference between the E-field and B-field in a plane EM wave in vacuum?", "Zero (0 radians) — E and B oscillate in exact phase, perpendicular to each other and to k."),
            ("If E is along +j and wave propagates along +i, what is the direction of B?", "-k! Because E × B must point along +i, and (+j) × (-k) = -i? Careful: (+j) × (+k) = +i, so B is along +k!"),
            ("How is radiation pressure on a perfectly reflecting surface related to that on a perfectly absorbing surface?", "Double! P_ref = 2I/c versus P_abs = I/c."),
            ("In what exact ratio is the energy of an EM wave split between electric and magnetic fields?", "1 : 1 (u_E = u_B = (1/2) u_total).")
        ],
        "mcqs": [
            ("An EM wave in vacuum has peak electric field E_0 = 60 V/m. Its peak magnetic field B_0 is:",
             ["2×10^-7 T", "1.8×10^10 T", "5×10^-7 T", "2×10^-8 T"], 0,
             "B_0 = E_0 / c = 60 / (3×10^8) = 2×10^-7 T.", "B_0 = E_0 / c"),
            ("Which electromagnetic wave is used in LASIK eye surgery and water purification?",
             ["Infrared", "Microwaves", "Ultraviolet", "Radio waves"], 2,
             "Ultraviolet (UV) radiation is focused precisely for LASIK and destroys microbes in water purifiers.", "EM spectrum applications"),
            ("The direction of propagation of an EM wave is along:",
             ["E · B", "E × B", "B × E", "E + B"], 1,
             "Poynting vector S = (1/μ0)(E × B) points strictly in the direction of wave propagation.", "S ∝ E × B")
        ]
    },
    # ===================== CLASS 12 PART 2 (leph201..leph206) =====================
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 9,
        "chapter_name": "Ray Optics and Optical Instruments",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph201.pdf",
        "diagram_key": "phys_ray_optics",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Spherical mirrors, Snell's law, Total Internal Reflection (TIR), refraction at spherical surfaces, Lensmaker's formula, prism minimum deviation, compound microscope & telescope.",
        "formulas": [
            {"name": "Mirror & Thin Lens Equations", "expression": "Mirror: 1/v + 1/u = 1/f  |  Lens: 1/v - 1/u = 1/f", "units": "m^-1"},
            {"name": "Lensmaker's Formula", "expression": "1/f = (n_2/n_1 - 1)(1/R1 - 1/R2)", "units": "m^-1"},
            {"name": "Critical Angle for TIR", "expression": "sin i_c = n_rarer / n_denser = 1 / n", "units": "dimensionless"},
            {"name": "Prism Minimum Deviation", "expression": "n = sin((A + δ_m)/2) / sin(A/2)", "units": "dimensionless"},
            {"name": "Astronomical Telescope (Normal Adj.)", "expression": "M = f_o / f_e,  Length L = f_o + f_e", "units": "dimensionless, m"},
        ],
        "key_points": [
            "Total Internal Reflection requires: (1) light traveling from denser to rarer medium, and (2) angle of incidence i > critical angle i_c.",
            "Dipping a glass convex lens (n = 1.5) in water (n = 1.33) increases its focal length ~4 times; dipping it in CS2 (n = 1.63) makes it act as a DIVERGING (concave) lens!",
            "Minimum distance between a real object and its real image formed by a convex lens is 4f.",
            "Silvering one face of a thin lens makes it a mirror with 1/f_eq = 2/f_lens - 1/f_mirror (using power P_eq = 2P_l + P_m).",
            "For a prism at minimum deviation: i = e, r1 = r2 = A/2, and the refracted ray runs parallel to the base."
        ],
        "common_traps": [
            "Using Mirror formula (+) for a Lens (-) or forgetting Cartesian sign convention (f_convex > 0, f_concave < 0).",
            "Forgetting that cutting a symmetric lens horizontally along the principal axis keeps focal length UNCHANGED (only brightness halves!), whereas cutting vertically DOUBLES focal length!"
        ],
        "exam_tips": [
            "For two thin lenses separated by d: 1/F = 1/f1 + 1/f2 - d/(f1 f2).",
            "Apparent depth d_app = d_real / n when viewed normally from air into a medium of index n."
        ],
        "flashcards": [
            ("What happens to the focal length of a convex lens if it is cut symmetrically into two plano-convex halves vertically?", "Focal length DOUBLES (2f), because power halves."),
            ("What happens if the same convex lens is cut horizontally along the principal axis?", "Focal length stays UNCHANGED (f); only image intensity halves."),
            ("What is the minimum distance between an object and its real image formed by a convex lens of focal length f?", "4f (achieved when object is at 2f and image is at 2f)."),
            ("A glass convex lens (n = 1.5) is immersed in a liquid of refractive index 1.6. How does it behave?", "As a DIVERGING (concave) lens, since (n_lens / n_liq - 1) < 0.")
        ],
        "mcqs": [
            ("An equiconvex glass lens (n = 1.5) has focal length 20 cm in air. Its focal length when immersed in water (n = 4/3) is:",
             ["20 cm", "40 cm", "60 cm", "80 cm"], 3,
             "f_w / f_a = (1.5 - 1) / (1.5/(4/3) - 1) = 0.5 / (1.125 - 1) = 0.5 / 0.125 = 4 => f_w = 80 cm.", "Lensmaker ratio"),
            ("A ray passes symmetrically through an equilateral glass prism (A = 60°) with angle of minimum deviation 30°. Refractive index of glass is:",
             ["sqrt(2)", "sqrt(3)", "1.5", "2 / sqrt(3)"], 0,
             "n = sin((60+30)/2) / sin(60/2) = sin 45° / sin 30° = (1/sqrt(2)) / (1/2) = sqrt(2).", "n = sin((A+δ_m)/2)/sin(A/2)"),
            ("Two thin lenses of power +5 D and -3 D are placed in contact. The focal length of the combination is:",
             ["+50 cm", "-50 cm", "+20 cm", "+25 cm"], 0,
             "P = +5 - 3 = +2 D => f = 1/2 m = +50 cm.", "P = P1 + P2")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 10,
        "chapter_name": "Wave Optics",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph202.pdf",
        "diagram_key": "phys_ydse",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Huygens' principle, coherent superposition, Young's Double Slit Experiment (YDSE), fringe width & slab shift, single-slit Fraunhofer diffraction, Brewster's law & Malus's law.",
        "formulas": [
            {"name": "Resultant Interference Intensity", "expression": "I = I1 + I2 + 2 sqrt(I1 I2) cosφ  (= 4 I0 cos^2(φ/2))", "units": "W/m^2"},
            {"name": "YDSE Fringe Width", "expression": "β = λ D / d", "units": "m"},
            {"name": "Thin Glass Slab Fringe Shift", "expression": "Δy = (n - 1) t D / d = (n - 1) t β / λ", "units": "m"},
            {"name": "Single-Slit Diffraction Minima", "expression": "a sinθ = n λ  (Central max width = 2λD/a)", "units": "m"},
            {"name": "Brewster & Malus Laws", "expression": "tan i_p = n,  I = I_0 cos^2θ", "units": "W/m^2"},
        ],
        "key_points": [
            "In YDSE, immersing the entire apparatus in water (index n) shrinks wavelength to λ/n and fringe width to β/n.",
            "Inserting a transparent film (n, t) in front of one slit shifts the ENTIRE fringe pattern toward that slit by (n-1)t/λ fringes without changing β.",
            "In single-slit diffraction, the central maximum is TWICE as wide (2λD/a) as secondary maxima and carries most of the energy.",
            "At Brewster's polarizing angle (tan i_p = n), reflected and refracted rays are strictly perpendicular (i_p + r = 90°), and reflected light is 100% plane polarized.",
            "Unpolarized light of intensity I_0 passing through an ideal polarizer drops to I_0 / 2 (NOT I_0 cos^2θ!)."
        ],
        "common_traps": [
            "Confusing YDSE maxima (d sinθ = nλ) with Single-Slit Diffraction MINIMA (a sinθ = nλ)!",
            "Forgetting the first polarizer halves unpolarized light intensity to I_0 / 2 before applying Malus's law."
        ],
        "exam_tips": [
            "I_max / I_min = (sqrt(I1) + sqrt(I2))^2 / (sqrt(I1) - sqrt(I2))^2 = (A1 + A2)^2 / (A1 - A2)^2.",
            "Interference obeys Energy Conservation: energy missing at dark fringes is redistributed to bright fringes (I_avg = I1 + I2 = 2I_0)."
        ],
        "flashcards": [
            ("What happens to YDSE fringe width β when the whole setup is immersed in water (n = 4/3)?", "β decreases to (3/4)β because λ_water = λ_air / n."),
            ("In single-slit diffraction, how wide is the central bright fringe compared to a secondary bright fringe?", "Twice as wide: linear width of central max = 2λD/a vs secondary max = λD/a."),
            ("At Brewster's angle, what is the angle between the reflected ray and the refracted ray?", "90° (perpendicular), with tan i_p = n."),
            ("Unpolarized light of intensity I_0 passes through two polaroids at 60° to each other. What is the transmitted intensity?", "(I_0 / 2) × cos^2(60°) = (I_0 / 2) × (1/4) = I_0 / 8.")
        ],
        "mcqs": [
            ("Two coherent sources have intensity ratio 9 : 1. The ratio of maximum to minimum intensity in interference is:",
             ["4 : 1", "9 : 1", "16 : 4", "25 : 9"], 0,
             "A1/A2 = sqrt(9/1) = 3/1 => I_max/I_min = (3+1)^2 / (3-1)^2 = 16/4 = 4 : 1.", "(sqrt(I1)+sqrt(I2))^2 / (sqrt(I1)-sqrt(I2))^2"),
            ("Unpolarized light of intensity I_0 passes through two polaroids with pass axes at 45°. Emergent intensity is:",
             ["I_0 / 2", "I_0 / 4", "I_0 / 8", "I_0 / sqrt(2)"], 1,
             "After 1st polaroid: I_0/2. After 2nd polaroid: (I_0/2) cos^2(45°) = I_0 / 4.", "Malus's Law"),
            ("For glass of refractive index sqrt(3), Brewster's polarizing angle is:",
             ["30°", "45°", "60°", "53°"], 2,
             "tan i_p = sqrt(3) => i_p = 60°.", "tan i_p = n")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 11,
        "chapter_name": "Dual Nature of Radiation and Matter",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph203.pdf",
        "diagram_key": "phys_photoelectric",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Photon energy & momentum, photoelectric effect laws, Einstein's photoelectric equation, stopping potential graphs, and de Broglie matter waves.",
        "formulas": [
            {"name": "Photon Energy Shortcut", "expression": "E (eV) = 12400 / λ(Å) = 1240 / λ(nm)", "units": "eV"},
            {"name": "Einstein Photoelectric Equation", "expression": "K_max = e V_0 = h ν - φ_0", "units": "J or eV"},
            {"name": "de Broglie Wavelength", "expression": "λ = h / p = h / sqrt(2 m q V)", "units": "m"},
            {"name": "Electron de Broglie Shortcut", "expression": "λ_e (Å) = 12.27 / sqrt(V)", "units": "Å"},
        ],
        "key_points": [
            "Photoelectric emission is instantaneous (< 10^-9 s) and occurs ONLY if incident frequency ν > threshold frequency ν_0 (λ < λ_0).",
            "Stopping potential V_0 and K_max depend ONLY on frequency and work function, completely INDEPENDENT of light intensity!",
            "Saturation photocurrent is directly proportional to intensity (number of photons per second) at fixed frequency.",
            "On a V_0 vs ν plot, ALL metals yield parallel straight lines with identical slope h/e and x-intercept ν_0.",
            "Davisson-Germer experiment directly confirmed electron diffraction and de Broglie's wave hypothesis."
        ],
        "common_traps": [
            "Thinking increasing light intensity increases photoelectron K_max (it ONLY increases photo-current!).",
            "Forgetting to convert eV to Joules when computing velocity v = sqrt(2 K_max / m)."
        ],
        "exam_tips": [
            "Memorize hc ≈ 1240 eV·nm and λ_e ≈ 12.27 / sqrt(V) Å — saves huge arithmetic time in JEE/NEET!",
            "At constant accelerating potential V, λ ∝ 1 / sqrt(m q)."
        ],
        "flashcards": [
            ("What does the slope of the Stopping Potential (V_0) vs Frequency (ν) graph represent?", "h / e (Planck's constant divided by elementary charge) — universal for all metals!"),
            ("If incident light intensity is doubled at fixed frequency (ν > ν_0), what happens to V_0 and saturation current?", "Stopping potential V_0 remains UNCHANGED; saturation photocurrent DOUBLES."),
            ("What is the de Broglie wavelength of an electron accelerated through 100 V?", "λ = 12.27 / sqrt(100) = 1.227 Å."),
            ("What is the energy (in eV) of a photon of wavelength 400 nm?", "E = 1240 / 400 = 3.1 eV.")
        ],
        "mcqs": [
            ("Light of photon energy 4.5 eV strikes a metal of work function 2.0 eV. The stopping potential is:",
             ["6.5 V", "2.5 V", "2.0 V", "4.5 V"], 1,
             "eV_0 = E - φ_0 = 4.5 - 2.0 = 2.5 eV => V_0 = 2.5 V.", "eV_0 = hν - φ_0"),
            ("An electron and a proton have the same kinetic energy. The ratio of their de Broglie wavelengths (λ_e / λ_p) is:",
             ["1", "sqrt(m_p / m_e)", "sqrt(m_e / m_p)", "m_p / m_e"], 1,
             "λ = h / sqrt(2mK) => λ_e / λ_p = sqrt(m_p / m_e) ≈ 43.", "λ = h / sqrt(2mK)"),
            ("The de Broglie wavelength of an electron accelerated from rest through 144 V is approximately:",
             ["1.02 Å", "12.27 Å", "0.10 Å", "2.04 Å"], 0,
             "λ = 12.27 / sqrt(144) = 12.27 / 12 ≈ 1.02 Å.", "λ_e = 12.27 / sqrt(V) Å")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 12,
        "chapter_name": "Atoms",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph204.pdf",
        "diagram_key": "phys_bohr_atom",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Rutherford alpha scattering & distance of closest approach, Bohr's quantization postulates, hydrogen-like radii/speeds/energies, and Lyman-Balmer-Paschen spectral series.",
        "formulas": [
            {"name": "Bohr Radius & Velocity", "expression": "r_n = 0.529 (n^2 / Z) Å,  v_n = (c / 137) (Z / n)", "units": "Å, m/s"},
            {"name": "Bohr Energy Levels", "expression": "E_n = -13.6 (Z^2 / n^2) eV", "units": "eV"},
            {"name": "Rydberg Spectral Formula", "expression": "1/λ = R_H Z^2 (1/n1^2 - 1/n2^2)", "units": "m^-1"},
            {"name": "Maximum Spectral Lines from n", "expression": "N_lines = n(n - 1) / 2", "units": "count"},
        ],
        "key_points": [
            "Hydrogen energy levels: n=1 (-13.6 eV), n=2 (-3.4 eV), n=3 (-1.51 eV), n=4 (-0.85 eV), n=∞ (0 eV).",
            "In every Bohr orbit: Kinetic energy K = -E > 0, Potential energy U = 2E < 0, so K : U : E = 1 : -2 : -1.",
            "Spectral series regions: Lyman (n1=1, UV), Balmer (n1=2, Visible), Paschen (n1=3, IR), Brackett (n1=4, IR), Pfund (n1=5, Far IR).",
            "de Broglie explanation of Bohr's angular momentum quantization: 2π r_n = n λ => L = n h / (2π).",
            "Distance of closest approach for head-on alpha scattering: r_0 = (2 Z e^2) / (4πε0 K_α)."
        ],
        "common_traps": [
            "Mixing up first excitation energy (n=1 -> 2, 10.2 eV) with ionization energy (n=1 -> ∞, 13.6 eV).",
            "Forgetting Z^2 scaling for He+ (Z=2) and Li2+ (Z=3)!"
        ],
        "exam_tips": [
            "Memorize H transition energies: 2->1 = 10.2 eV (121.6 nm), 3->1 = 12.09 eV, 3->2 = 1.89 eV (H-alpha 656 nm).",
            "Number of emission lines between level n2 and n1 (for a gas sample) is (n2 - n1)(n2 - n1 + 1)/2."
        ],
        "flashcards": [
            ("What are the ground state and first excited state energies of a Hydrogen atom?", "E_1 = -13.6 eV (ground), E_2 = -3.4 eV (1st excited); excitation energy = 10.2 eV."),
            ("In a Bohr orbit with total energy E = -3.4 eV, what are its Kinetic Energy K and Potential Energy U?", "K = +3.4 eV and U = -6.8 eV (always K = -E, U = 2E)."),
            ("How many distinct spectral emission lines can a sample of H atoms in the n = 4 state emit?", "n(n - 1)/2 = 4(3)/2 = 6 spectral lines."),
            ("What is the ionization energy of the He+ ion (Z = 2) from its ground state?", "13.6 × Z^2 = 13.6 × 4 = 54.4 eV.")
        ],
        "mcqs": [
            ("The ratio of wavelengths of the last line of Balmer series (series limit) to the last line of Lyman series is:",
             ["1 : 4", "4 : 1", "2 : 1", "1 : 2"], 1,
             "1/λ_Balmer,∞ = R(1/4), 1/λ_Lyman,∞ = R(1/1) => λ_B / λ_L = 4 : 1.", "1/λ = R(1/n1^2 - 0)"),
            ("The radius of the 2nd Bohr orbit of He+ (Z = 2) compared to the 1st Bohr orbit of H (a_0) is:",
             ["a_0", "2 a_0", "4 a_0", "0.5 a_0"], 1,
             "r_n = a_0 (n^2 / Z) = a_0 (2^2 / 2) = 2 a_0.", "r_n ∝ n^2 / Z"),
            ("A hydrogen atom absorbs a 12.09 eV photon from its ground state. The maximum number of spectral lines it can subsequently emit is:",
             ["1", "2", "3", "6"], 2,
             "-13.6 + 12.09 = -1.51 eV => n = 3. Max lines = 3(2)/2 = 3.", "N = n(n-1)/2")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 13,
        "chapter_name": "Nuclei",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph205.pdf",
        "diagram_key": "phys_nuclear_binding",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Nuclear radius & constant density, mass defect, Einstein mass-energy equivalence, binding energy per nucleon curve, nuclear force, fission & fusion Q-values.",
        "formulas": [
            {"name": "Nuclear Radius Formula", "expression": "R = R_0 A^(1/3)  (R_0 ≈ 1.2 fm)", "units": "m"},
            {"name": "Mass-Energy Equivalence", "expression": "1 u = 931.5 MeV/c^2,  BE = Δm · c^2", "units": "MeV"},
            {"name": "Reaction Q-Value", "expression": "Q = (m_reactants - m_products) c^2 = BE_products - BE_reactants", "units": "MeV"},
            {"name": "Radioactive Decay Law (Entrance)", "expression": "N = N_0 e^(-λt),  T_1/2 = 0.693 / λ", "units": "s"},
        ],
        "key_points": [
            "Nuclear density ρ ≈ 2.3 × 10^17 kg/m^3 is CONSTANT and completely independent of mass number A!",
            "Nuclear force is the strongest force in nature, short-ranged (~1–2 fm), charge-independent (p-p ≈ n-n ≈ p-n), and saturates.",
            "Fe-56 sits near the peak of the BE/A curve (~8.79 MeV/nucleon); both light-nuclei fusion and heavy-nuclei fission move toward higher BE/A, releasing energy.",
            "Exothermic nuclear reaction has Q > 0, meaning total product binding energy EXCEEDS reactant binding energy (total product mass is smaller!).",
            "Thermal neutrons (~0.025 eV) trigger U-235 fission releasing ~200 MeV per fission and ~2.5 secondary neutrons."
        ],
        "common_traps": [
            "Writing Q = BE_reactants - BE_products (WRONG! Q = BE_products - BE_reactants, opposite sign to mass defect!).",
            "Thinking heavier nuclei have higher nuclear density (density is identical for Al-27 and U-238!)."
        ],
        "exam_tips": [
            "Check nucleon (A) and charge (Z) conservation on both sides of any nuclear equation first.",
            "For radius ratios: R1/R2 = (A1/A2)^(1/3); common cube roots: 27^(1/3)=3, 64^(1/3)=4, 125^(1/3)=5, 216^(1/3)=6."
        ],
        "flashcards": [
            ("How does nuclear density vary from Al-27 to Te-125?", "It is IDENTICAL (1 : 1)! Because Volume ∝ R^3 ∝ A, so Density ∝ A/A = constant."),
            ("What is the ratio of nuclear radii of Al-27 and Te-125?", "R1 / R2 = (27 / 125)^(1/3) = 3 : 5."),
            ("What energy equivalent corresponds to 1 atomic mass unit (1 u)?", "931.5 MeV."),
            ("In an exothermic nuclear reaction (Q > 0), which has larger total binding energy: reactants or products?", "Products! Higher binding energy means tighter binding and lower rest mass.")
        ],
        "mcqs": [
            ("The ratio of nuclear radii of nuclei with mass numbers 27 and 64 is:",
             ["3 : 4", "9 : 16", "27 : 64", "2 : 3"], 0,
             "R1/R2 = (27/64)^(1/3) = 3 : 4.", "R = R_0 A^(1/3)"),
            ("If the binding energy per nucleon of deuteron (H-2) is 1.1 MeV and alpha particle (He-4) is 7.0 MeV, energy released when two deuterons fuse to form He-4 is:",
             ["23.6 MeV", "5.9 MeV", "11.8 MeV", "28.0 MeV"], 0,
             "Q = BE(He-4) - 2 BE(H-2) = 4(7.0) - 2×2(1.1) = 28.0 - 4.4 = 23.6 MeV.", "Q = BE_prod - BE_react"),
            ("The ratio of nuclear densities of O-16 and Fe-56 is:",
             ["2 : 7", "1 : 1", "16 : 56", "4 : 7"], 1,
             "Nuclear density is independent of mass number A => 1 : 1.", "ρ_nuc = constant")
        ]
    },
    {
        "subject": "Physics", "class_level": "12", "chapter_number": 14,
        "chapter_name": "Semiconductor Electronics: Materials, Devices and Simple Circuits",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/leph206.pdf",
        "diagram_key": "phys_pn_junction",
        "exam_tags": ["Class 12", "JEE Main", "JEE Advanced", "NEET", "IISER", "NEST"],
        "summary": "Energy bands in solids, intrinsic vs extrinsic (n-type & p-type) semiconductors, p-n junction depletion barrier, forward/reverse bias, half & full-wave rectifiers, Zener & logic gates.",
        "formulas": [
            {"name": "Mass Action Law", "expression": "n_e · n_h = n_i^2", "units": "m^-6"},
            {"name": "Semiconductor Conductivity", "expression": "σ = e (n_e μ_e + n_h μ_h)", "units": "S/m"},
            {"name": "Si & Ge Band Gaps / Knee Voltages", "expression": "Si: E_g = 1.1 eV (V_k ≈ 0.7 V) | Ge: E_g = 0.7 eV (V_k ≈ 0.3 V)", "units": "eV, V"},
            {"name": "Rectifier Ripple Frequency", "expression": "Half-Wave: f_out = f  |  Full-Wave: f_out = 2f", "units": "Hz"},
        ],
        "key_points": [
            "n-type semiconductor: doped with pentavalent donors (P, As, Sb); majority = electrons, yet the crystal as a whole is ELECTRICALLY NEUTRAL!",
            "p-type semiconductor: doped with trivalent acceptors (B, Al, In); majority = holes, crystal is ELECTRICALLY NEUTRAL!",
            "Forward bias narrows the depletion region and lowers the potential barrier; reverse bias widens the depletion region and raises the barrier.",
            "Special diodes: Photodiode & Zener diode operate in REVERSE bias; LED operates in FORWARD bias; Solar cell requires NO external bias.",
            "NAND and NOR are Universal Logic Gates; De Morgan's Laws: ~(A·B) = ~A + ~B and ~(A+B) = ~A · ~B."
        ],
        "common_traps": [
            "Saying an n-type semiconductor is negatively charged (it is strictly electrically NEUTRAL!).",
            "Thinking Zener diode voltage regulation happens in forward bias (it operates in REVERSE breakdown!)."
        ],
        "exam_tips": [
            "Always test Boolean/Logic gate circuit options with a quick 4-row truth table (00, 01, 10, 11) — 100% foolproof!",
            "Remember full-wave rectifier doubles the mains ripple frequency (50 Hz input -> 100 Hz ripple)."
        ],
        "flashcards": [
            ("Is an n-type semiconductor negatively charged?", "NO! It is electrically neutral; each pentavalent donor atom adds one extra electron AND one extra nuclear proton."),
            ("In which bias modes do LED, Photodiode, and Zener Diode operate?", "LED: Forward bias. Photodiode & Zener Diode: Reverse bias."),
            ("What is the ripple frequency of a full-wave rectifier fed with 50 Hz AC mains?", "100 Hz (2f), whereas a half-wave rectifier has 50 Hz ripple."),
            ("Which two logic gates are called Universal Gates?", "NAND and NOR — every Boolean function (NOT, AND, OR, XOR) can be constructed using only NAND or only NOR.")
        ],
        "mcqs": [
            ("If an intrinsic semiconductor with n_i = 1.5×10^16 m^-3 is doped with phosphorus to give n_e = 4.5×10^22 m^-3, the hole concentration n_h is:",
             ["5×10^9 m^-3", "3×10^6 m^-3", "5×10^10 m^-3", "1.5×10^16 m^-3"], 0,
             "n_h = n_i^2 / n_e = (2.25×10^32) / (4.5×10^22) = 5×10^9 m^-3.", "n_e n_h = n_i^2"),
            ("In forward bias of a p-n junction diode, the depletion layer width and barrier height:",
             ["Both increase", "Both decrease", "Width increases, barrier decreases", "Remain unchanged"], 1,
             "Forward bias opposes the built-in field, reducing both depletion width and potential barrier.", "Forward bias physics"),
            ("The output of a 2-input NAND gate with both inputs tied together acts as a:",
             ["AND gate", "OR gate", "NOT gate", "XOR gate"], 2,
             "Y = ~(A · A) = ~A, which is a NOT gate.", "De Morgan / Universal gates")
        ]
    },
    # ===================== PHYSICS ENTRANCE / BSc-MSc DUAL (3 Bridge Chapters) =====================
    {
        "subject": "Physics", "class_level": "Entrance", "chapter_number": 15,
        "chapter_name": "Experimental Physics, Vernier Calipers, Screw Gauge & Error Analysis",
        "pdf_url": "https://ncert.nic.in/exemplar-problems.php",
        "diagram_key": "phys_wheatstone",
        "exam_tags": ["JEE Main", "JEE Advanced", "NEET", "IISER", "NEST", "BSc-MSc Dual"],
        "summary": "High-yield NTA/IIT experimental physics: Vernier Calipers least count & zero error, Screw Gauge pitch, Searle's apparatus, resonance tube end correction, and optical bench.",
        "formulas": [
            {"name": "Vernier Calipers Least Count", "expression": "LC = 1 MSD - 1 VSD = 1 MSD / N", "units": "mm"},
            {"name": "Screw Gauge Least Count", "expression": "LC = Pitch / (Number of Circular Scale Divisions)", "units": "mm"},
            {"name": "Corrected Reading", "expression": "True Reading = Observed Reading - (Signed Zero Error)", "units": "mm"},
            {"name": "Resonance Tube End Correction", "expression": "e = (l2 - 3 l1) / 2,  λ = 2(l2 - l1)", "units": "cm"},
        ],
        "key_points": [
            "Every recent JEE Main & JEE Advanced paper includes 1–2 guaranteed questions on Vernier Calipers, Screw Gauge, or Meter Bridge!",
            "Positive zero error is SUBTRACTED from observed reading; negative zero error is ADDED (True = MSR + VSR×LC - ZeroError).",
            "In a resonance air column tube, end correction e ≈ 0.3 d eliminates cleanly via λ/2 = l2 - l1 => v = 2f(l2 - l1).",
            "In Searle's Young's modulus experiment, plotting load vs extension removes dead-weight zero error."
        ],
        "common_traps": [
            "Adding positive zero error instead of subtracting it!",
            "Using standard LC = 1 MSD / N when 10 VSD = 9 MSD doesn't hold (e.g. if 10 VSD = 11 MSD, read carefully!)."
        ],
        "exam_tips": [
            "Always read the exact relation between N VSD and M MSD from the question stem before computing LC = 1 MSD - (M/N) MSD.",
            "In screw gauge, check if pitch is 0.5 mm or 1.0 mm (1 full rotation = pitch)."
        ],
        "flashcards": [
            ("What is the formula for True Reading when an instrument has a positive zero error +e?", "True Reading = Observed Reading - (+e). Subtract positive zero error, add negative zero error."),
            ("A screw gauge has pitch 0.5 mm and 50 circular divisions. What is its least count?", "LC = 0.5 mm / 50 = 0.01 mm."),
            ("In a resonance column experiment, 1st and 2nd resonances occur at l1 and l2. What is the end correction e?", "e = (l2 - 3 l1) / 2, and speed of sound v = 2 f (l2 - l1)."),
            ("In a non-standard Vernier where 20 VSD = 19 MSD (1 MSD = 1 mm), what is the least count?", "LC = 1 - 19/20 = 0.05 mm.")
        ],
        "mcqs": [
            ("A screw gauge has pitch 1 mm and 100 divisions on its circular scale. When jaws touch, the 4th division lies above the reference line (negative error? No: zero is below reference -> positive error +0.04 mm). If MSR = 2 mm and CSR = 45, true diameter is:",
             ["2.41 mm", "2.49 mm", "2.45 mm", "2.04 mm"], 0,
             "LC = 0.01 mm; Observed = 2.45 mm; True = 2.45 - 0.04 = 2.41 mm.", "True = Obs - (+ZE)"),
            ("In a resonance tube using a 500 Hz fork, 1st and 2nd resonances occur at 16 cm and 50 cm. Speed of sound is:",
             ["320 m/s", "330 m/s", "340 m/s", "350 m/s"], 2,
             "v = 2 f (l2 - l1) = 2 × 500 × (0.50 - 0.16) = 1000 × 0.34 = 340 m/s.", "v = 2f(l2 - l1)"),
            ("In a Vernier calipers, 10 VSD coincide with 9 MSD (1 MSD = 1 mm). If MSR = 3.2 cm and 6th Vernier mark coincides (zero error = 0), reading is:",
             ["3.26 cm", "3.80 cm", "3.206 cm", "3.36 cm"], 0,
             "LC = 0.1 mm = 0.01 cm => Reading = 3.2 + 6(0.01) = 3.26 cm.", "Reading = MSR + n×LC")
        ]
    },
    {
        "subject": "Physics", "class_level": "Entrance", "chapter_number": 16,
        "chapter_name": "Rigid Body Mechanics & Multi-Concept Conservation (JEE Adv / NEST)",
        "pdf_url": "https://jeeadv.ac.in/archive.html",
        "diagram_key": "phys_rotational",
        "exam_tags": ["JEE Advanced", "IISER", "NEST", "BSc-MSc Dual"],
        "summary": "Instantaneous Axis of Rotation (IAOR), angular impulse & off-center collisions, variable mass systems, combined rolling + SHM, and electrostatic-mechanics coupling.",
        "formulas": [
            {"name": "Angular Impulse", "expression": "J_ang = r_perp × J_lin = ΔL = I Δω", "units": "kg·m^2/s"},
            {"name": "Total Angular Momentum (General)", "expression": "L_O = L_cm + r_cm × (M v_cm)", "units": "kg·m^2/s"},
            {"name": "Physical Pendulum Period", "expression": "T = 2π sqrt(I / (M g d))", "units": "s"},
        ],
        "key_points": [
            "For any rigid body undergoing pure rolling, taking torque about the Instantaneous Axis of Rotation (contact point) eliminates unknown static friction instantly!",
            "Center of Percussion of a uniform rod pivoted at one end lies at distance (2/3)L from the pivot (zero horizontal hinge impulse!).",
            "Angular momentum about any fixed point P is conserved whenever the net external torque about P is zero — even if linear momentum is NOT conserved (e.g., hinged rod collision!).",
            "A rolling cylinder attached to a horizontal spring k at its center oscillates with T = 2π sqrt(3M / 2k)."
        ],
        "common_traps": [
            "Conserving linear momentum when a rod is hinged at a pivot (the hinge exerts an impulsive reaction!).",
            "Forgetting the M v_cm r_cm orbital term in L = I_cm ω + M r_cm × v_cm."
        ],
        "exam_tips": [
            "Always choose the contact point or hinge as your reference point for angular momentum conservation in JEE Advanced collisions.",
            "Remember for a uniform rod of length L hinged at one end: I_hinge = ML^2 / 3."
        ],
        "flashcards": [
            ("Where is the center of percussion of a uniform rod of length L pivoted at one end?", "At distance (2/3)L from the pivot (striking there produces zero horizontal impulse at the hinge)."),
            ("A uniform solid cylinder (M, R) is connected at its axle to a horizontal spring k and rolls without slipping. What is its SHM period?", "T = 2π sqrt((3M) / (2k)), since effective inertia is M(1 + k^2/R^2) = 1.5 M."),
            ("When a bullet hits a hinged rod, which quantity is conserved about the hinge during impact?", "Angular momentum about the hinge (linear momentum is NOT conserved due to hinge impulse!)."),
            ("What is the minimum time period of a uniform rod physical pendulum of length L?", "Achieved at pivot distance d = k_cm = L / sqrt(12) from center of mass.")
        ],
        "mcqs": [
            ("A uniform rod of mass M and length L is pivoted smoothly at one end and hangs vertically. A particle of mass M moving horizontally at v hits the lower end and sticks. Angular velocity right after impact is:",
             ["3v / (4L)", "v / L", "3v / (2L)", "v / (2L)"], 0,
             "L_i = MvL = (ML^2/3 + ML^2) ω = (4/3)ML^2 ω => ω = 3v / (4L).", "Conserve L about pivot"),
            ("A solid sphere of mass M rolls without slipping on a horizontal surface attached at its center to a spring of constant k. Its SHM angular frequency is:",
             ["sqrt(k/M)", "sqrt(5k / 7M)", "sqrt(2k / 3M)", "sqrt(7k / 5M)"], 1,
             "Total E = (1/2)(7/5)M v^2 + (1/2)k x^2 => ω = sqrt(5k / 7M).", "M_eff = M(1 + 2/5)"),
            ("A uniform rod of length L is released from horizontal position about a smooth hinge at one end. Its initial angular acceleration is:",
             ["g / L", "3g / (2L)", "2g / L", "g / (2L)"], 1,
             "τ = Mg(L/2) = Iα = (ML^2/3)α => α = 3g / (2L).", "τ = Iα")
        ]
    },
    {
        "subject": "Physics", "class_level": "Entrance", "chapter_number": 17,
        "chapter_name": "Quantum Mechanics, Relativity & Statistical Foundations (IISER / NEST / BSc-MSc Dual)",
        "pdf_url": "https://www.nestexam.in/docs/27/NEST2027_Syllabus.pdf",
        "diagram_key": "phys_bohr_atom",
        "exam_tags": ["IISER", "NEST", "BSc-MSc Dual", "JEE Advanced"],
        "summary": "Heisenberg uncertainty principle, 1D infinite potential well quantization, Compton scattering, special relativity time dilation/length contraction, and Boltzmann factor.",
        "formulas": [
            {"name": "Heisenberg Uncertainty Principle", "expression": "Δx · Δp >= ħ/2  (ħ = h / 2π)", "units": "J·s"},
            {"name": "1D Particle in a Box Energy", "expression": "E_n = n^2 h^2 / (8 m L^2)", "units": "J"},
            {"name": "Relativistic Energy-Momentum", "expression": "E^2 = (pc)^2 + (m_0 c^2)^2,  γ = 1 / sqrt(1 - v^2/c^2)", "units": "J^2"},
            {"name": "Compton Wavelength Shift", "expression": "Δλ = (h / m_e c)(1 - cosθ) = 0.02426 (1 - cosθ) Å", "units": "Å"},
        ],
        "key_points": [
            "Particle in a 1D box has non-zero zero-point energy E_1 = h^2/(8mL^2) demanded by the Uncertainty Principle.",
            "Compton shift Δλ depends ONLY on scattering angle θ, NOT on incident wavelength; maximum shift is 2h/(m_e c) ≈ 0.0485 Å at θ = 180°.",
            "In special relativity, moving clocks run slow (Δt = γ Δt_0) and moving rods contract along direction of motion (L = L_0 / γ).",
            "Boltzmann distribution gives relative population of two energy states: N2 / N1 = (g2 / g1) exp(-(E2 - E1) / k_B T)."
        ],
        "common_traps": [
            "Confusing proper time Δt_0 (measured in rest frame of the clock) with dilated time Δt = γ Δt_0.",
            "Thinking Compton shift depends on incident photon energy (Δλ is independent of λ!)."
        ],
        "exam_tips": [
            "For IISER IAT / NEST / BSc-MSc Dual interviews, connect E_n ∝ n^2/L^2 directly to standing de Broglie waves L = n(λ/2).",
            "Remember rest energy of an electron m_e c^2 = 0.511 MeV."
        ],
        "flashcards": [
            ("At what scattering angle is the Compton wavelength shift Δλ maximum?", "θ = 180° (backscattering), giving Δλ_max = 2h/(m_e c) ≈ 0.0485 Å."),
            ("How do energy levels E_n scale with quantum number n in a 1D infinite potential well?", "E_n ∝ n^2 (so E_1 : E_2 : E_3 = 1 : 4 : 9, unlike Hydrogen's -1/n^2!)."),
            ("A muon moves at v = 0.6c. What is its Lorentz factor γ?", "γ = 1 / sqrt(1 - 0.36) = 1 / 0.8 = 1.25."),
            ("What is the rest mass energy of an electron?", "m_e c^2 ≈ 0.511 MeV (so pair production γ -> e- + e+ requires at least 1.022 MeV).")
        ],
        "mcqs": [
            ("If the width L of a 1D infinite square well is doubled, the ground-state energy E_1 changes by a factor of:",
             ["1/2", "1/4", "2", "4"], 1,
             "E_1 = h^2 / (8 m L^2) ∝ 1/L^2 => doubling L reduces E_1 to 1/4.", "E_n ∝ 1/L^2"),
            ("A spaceship moves at 0.8c relative to Earth. A 10 m rod aligned along its velocity appears on Earth to have length:",
             ["6 m", "8 m", "12.5 m", "16.7 m"], 0,
             "γ = 1/sqrt(1 - 0.64) = 1/0.6 = 5/3 => L = L_0 / γ = 10 × 0.6 = 6 m.", "L = L_0 sqrt(1 - v^2/c^2)"),
            ("The minimum photon energy required for electron-positron pair production near a heavy nucleus is:",
             ["0.511 MeV", "1.022 MeV", "2.044 MeV", "13.6 eV"], 1,
             "E_min = 2 m_e c^2 = 2 × 0.511 = 1.022 MeV.", "Pair production threshold")
        ]
    },
]
