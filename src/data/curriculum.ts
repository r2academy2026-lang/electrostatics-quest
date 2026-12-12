import { CurriculumModule } from '../types/electrostatics';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    id: 'charge-basics',
    order: 1,
    title: 'Electric Charge & Charging',
    subtitle: 'Quantization, conservation, conductors vs. insulators, conduction & induction',
    durationMinutes: 15,
    difficulty: 'Foundation',
    objectives: [
      'State the elementary charge e and apply charge quantization q = n e.',
      'Explain charge conservation during contact between conductors.',
      'Distinguish charging by friction, conduction, and electrostatic induction.',
      'Predict gold-leaf electroscope behavior under induction and grounding.',
    ],
    simulationTitle: 'Electroscope & Charge Transfer Lab',
    simulationDescription:
      'Approach a neutral electroscope with a charged rod, switch between induction and conduction, and toggle grounding to trap net charge.',
    sections: [
      {
        id: 'cb-1',
        title: '1.1 Properties of Electric Charge',
        summary: 'Charge is a fundamental conserved, quantized property of matter.',
        body: [
          'Electric charge comes in two polarities—positive (+) and negative (−). Like charges repel while opposite charges attract. Ordinary neutral matter contains equal numbers of protons (+e) and electrons (−e).',
          'Charge is quantized: every observable free charge is an integer multiple of the elementary charge e = 1.602 × 10⁻¹⁹ C. When an object gains or loses electrons, its net charge changes in discrete steps of ±e.',
          'Charge is strictly conserved in any isolated system. Charging an object never creates net charge from nothing; it only transfers or separates existing charges.',
        ],
        formulas: [
          {
            label: 'Charge Quantization',
            equation: 'q = n e',
            variables: 'n ∈ ℤ (integer count of excess/missing elementary charges), e = 1.602 × 10⁻¹⁹ C',
          },
          {
            label: 'Charge Sharing (Identical Conductors)',
            equation: 'q_final = (q₁ + q₂) / 2',
            variables: 'q₁, q₂: initial charges before contact on identical conducting spheres',
          },
        ],
        keyTakeaway:
          'Net charge changes by transferring electrons: losing N electrons yields q = +Ne; gaining N electrons yields q = −Ne.',
      },
      {
        id: 'cb-2',
        title: '1.2 Conductors, Insulators & Polarization',
        summary: 'Free electrons allow metals to redistribute charge instantly.',
        body: [
          'In conductors (such as copper, aluminum, or gold), outer valence electrons are delocalized and move freely throughout the lattice. Any excess charge placed on a conductor quickly spreads over its outer surface.',
          'In insulators (such as glass, rubber, or dry air), electrons remain tightly bound to individual atoms. Excess charge stays localized where it was deposited.',
          'Even a neutral object can experience electrostatic attraction to a charged rod via polarization: mobile charges in a conductor shift across the object, or bound electron clouds in an insulator slightly distort, placing opposite charge closer to the rod.',
        ],
        keyTakeaway:
          'A charged object attracts a neutral conductor or insulator because the closer induced opposite charge experiences a stronger force than the farther like charge.',
      },
      {
        id: 'cb-3',
        title: '1.3 Charging by Conduction vs. Induction',
        summary: 'Contact shares the same sign; grounding during induction traps the opposite sign.',
        body: [
          'Charging by conduction occurs when a charged object physically touches a neutral conductor. Electrons flow to reduce the potential difference, leaving the conductor with the same sign of charge as the source rod.',
          'Charging by induction requires no direct contact with the charged rod. Bringing a negatively charged rod near a neutral conductor repels electrons to the far side. Connecting a ground wire lets those repelled electrons escape to Earth.',
          'Crucially, you must disconnect the ground wire before removing the inducing rod. Once ungrounded and isolated, the conductor retains a net positive charge—opposite to the inducing rod.',
        ],
        keyTakeaway:
          'Conduction produces the SAME polarity as the charging rod; induction with grounding produces the OPPOSITE polarity.',
      },
    ],
    inlineChecks: [
      {
        id: 'cb-check-1',
        prompt:
          'A neutral metal sphere is touched briefly by a glass rod carrying +6.0 nC. What polarity does the sphere acquire?',
        options: [
          'Positive, because electrons flow from the sphere onto the rod',
          'Negative, because protons flow from the rod onto the sphere',
          'Neutral, because glass is an insulator and cannot transfer any charge',
          'Negative, due to electrostatic induction',
        ],
        correctIndex: 0,
        explanation:
          'During contact (conduction), electrons are mobile and move from the neutral metal sphere onto the positively charged rod, leaving the sphere positively charged.',
      },
      {
        id: 'cb-check-2',
        prompt:
          'To charge an electroscope negatively by induction using a positively charged rod, what is the correct sequence?',
        options: [
          'Bring rod near → remove rod → connect ground → disconnect ground',
          'Bring rod near → connect ground → disconnect ground → remove rod',
          'Touch rod to knob → connect ground → remove rod',
          'Connect ground → touch rod to knob → disconnect ground',
        ],
        correctIndex: 1,
        explanation:
          'With the positive rod held nearby, grounding draws electrons up from Earth onto the electroscope. Breaking the ground connection first traps those extra electrons when the rod is moved away.',
      },
    ],
  },
  {
    id: 'coulombs-law',
    order: 2,
    title: "Coulomb's Law & Superposition",
    subtitle: 'Inverse-square electrostatic force, vector direction, and 2D force addition',
    durationMinutes: 18,
    difficulty: 'Foundation',
    objectives: [
      "Compute electrostatic force magnitude using Coulomb's Law.",
      'Determine attractive vs. repulsive force directions along the line joining charges.',
      'Apply vector superposition to find net force in 1D and 2D configurations.',
      'Locate electrostatic equilibrium positions between two charges.',
    ],
    simulationTitle: '2D Multi-Charge Force Vector Sandbox',
    simulationDescription:
      'Drag point charges in 2D space, tune microcoulomb magnitudes, and inspect live component and resultant force vectors.',
    sections: [
      {
        id: 'cl-1',
        title: "2.1 Coulomb's Law",
        summary: 'Electrostatic force scales with the product of charges and inverse square of distance.',
        body: [
          "Charles-Augustin de Coulomb measured the force between small charged spheres using a torsion balance. The magnitude of the electrostatic force between two point charges q₁ and q₂ separated by distance r is directly proportional to |q₁ q₂| and inversely proportional to r².",
          'In vacuum (or dry air), the proportionality constant is k = 1 / (4πε₀) ≈ 8.988 × 10⁹ N·m²/C². Because electrostatic force obeys Newton’s Third Law, the force exerted by q₁ on q₂ has the exact same magnitude and opposite direction as the force exerted by q₂ on q₁—even if |q₁| ≠ |q₂|.',
        ],
        formulas: [
          {
            label: "Coulomb's Law (Magnitude)",
            equation: 'F = k |q₁ q₂| / r²',
            variables: 'k = 8.988 × 10⁹ N·m²/C², q₁, q₂ in Coulombs (C), r in meters (m)',
          },
          {
            label: 'Vector Form (Force on 2 by 1)',
            equation: 'F₁₂ = (k q₁ q₂ / r²) r̂₁₂',
            variables: 'r̂₁₂ is the unit vector pointing from q₁ toward q₂',
          },
        ],
        keyTakeaway:
          'Doubling the distance reduces the force by a factor of 4 (1/2²); halving the distance increases the force by a factor of 4.',
      },
      {
        id: 'cl-2',
        title: '2.2 Principle of Superposition',
        summary: 'Multiple forces add strictly as vectors—never as simple scalars.',
        body: [
          'When three or more point charges are present, the electrostatic interaction between any pair is unaffected by the presence of the other charges. To find the net force on a target charge, compute each individual pairwise force vector and add them component-by-component.',
          'In 2D problems, decompose every force into x and y components: F_net,x = Σ F_i,x and F_net,y = Σ F_i,y. Then recover the resultant magnitude √(F_x² + F_y²) and direction θ = atan2(F_y, F_x).',
        ],
        formulas: [
          {
            label: '2D Vector Superposition',
            equation: 'F_net = Σ F_i = (Σ F_ix) î + (Σ F_iy) ĵ',
            variables: 'Add x and y components separately before computing |F_net|',
          },
        ],
        keyTakeaway:
          'Never add force magnitudes directly unless all forces point along the exact same line and direction.',
      },
      {
        id: 'cl-3',
        title: '2.3 Electrostatic Equilibrium Points',
        summary: 'Equilibrium occurs closer to the smaller-magnitude charge.',
        body: [
          'A test charge is in electrostatic equilibrium wherever the net force on it vanishes (F_net = 0). Between two like-sign charges (both + or both −), there is always an equilibrium point on the line segment connecting them.',
          'Between two opposite-sign charges of unequal magnitude, the equilibrium point cannot lie between them (since both forces point the same way); instead it lies on the external line closer to the charge with the smaller absolute magnitude.',
        ],
        keyTakeaway:
          'At an equilibrium point between two charges, |q₁|/r₁² = |q₂|/r₂², so distance from each charge scales with √|q|.',
      },
    ],
    inlineChecks: [
      {
        id: 'cl-check-1',
        prompt:
          'Charge A (+1 µC) and Charge B (+9 µC) are separated by distance d. Compare the magnitude of force on A versus the force on B.',
        options: [
          'The force on A is 9 times larger than on B',
          'The force on B is 9 times larger than on A',
          'Both charges experience the exact same magnitude of force',
          'The ratio depends on whether they are in vacuum or air',
        ],
        correctIndex: 2,
        explanation:
          "By Newton's Third Law and Coulomb's Law F = k|q₁q₂|/r², the mutual force magnitude is identical on both charges, regardless of how unequal their charges are.",
      },
      {
        id: 'cl-check-2',
        prompt:
          'If the distance between two point charges is tripled while one charge is doubled, how does the electrostatic force change?',
        options: ['Increases by 2/3', 'Decreases to 2/9 of original', 'Decreases to 2/3 of original', 'Increases by 6×'],
        correctIndex: 1,
        explanation:
          'F_new = k(2q₁)(q₂)/(3r)² = (2/9) · k q₁ q₂ / r² = (2/9) F_old.',
      },
    ],
  },
  {
    id: 'electric-field',
    order: 3,
    title: 'Electric Field & Field Lines',
    subtitle: 'Field intensity E = F/q₀, point-charge fields, dipoles, and continuous field lines',
    durationMinutes: 18,
    difficulty: 'Intermediate',
    objectives: [
      'Define the electric field vector E in terms of force on a positive test charge.',
      'Calculate electric field vectors from one or more point charges using superposition.',
      'Interpret electric field line diagrams, including dipoles and uniform plate fields.',
      'Predict the motion of positive and negative charges placed in an electric field.',
    ],
    simulationTitle: 'Electric Field Line & Test Probe Visualizer',
    simulationDescription:
      'Explore continuous RK4 field lines, vector grids, dipoles, and parallel plates with a live test-charge force & field probe.',
    sections: [
      {
        id: 'ef-1',
        title: '3.1 The Electric Field Concept',
        summary: 'Space itself is modified around a charge, independent of any test probe.',
        body: [
          'Rather than thinking of charges acting across empty space instantaneously, Michael Faraday introduced the electric field E(r). A source charge creates a vector field at every point in space; a small positive test charge q₀ placed at that point experiences force F = q₀ E.',
          'Critically, the electric field depends ONLY on the source charges and the location in space—not on the test charge q₀ used to measure it. Its SI unit is Newtons per Coulomb (N/C), equivalent to Volts per meter (V/m).',
        ],
        formulas: [
          {
            label: 'Electric Field Definition',
            equation: 'E = F / q₀   ⇒   F = q E',
            variables: 'E in N/C (or V/m), F in N, q in C. If q < 0, F points opposite to E.',
          },
          {
            label: 'Point Charge Electric Field',
            equation: 'E = (k q / r²) r̂',
            variables: 'Points radially outward from +q and radially inward toward −q',
          },
        ],
        keyTakeaway:
          'Positive charges accelerate IN the direction of E; negative charges (like electrons) accelerate OPPOSITE to E.',
      },
      {
        id: 'ef-2',
        title: '3.2 Rules of Electric Field Lines',
        summary: 'Field line direction shows tangent vector E; line spacing shows field strength.',
        body: [
          'Electric field lines provide a geometric map of the vector field. At every point along a smooth field line, the tangent vector points in the direction of the net electric field E.',
          'Three universal rules govern field lines: (1) Lines originate on positive charges (or infinity) and terminate on negative charges (or infinity). (2) The number of lines emerging from or entering a charge is proportional to |q|, so denser lines indicate a stronger field. (3) Field lines can NEVER cross, because E has a single unique direction at any non-singular point.',
        ],
        keyTakeaway:
          'Closer field lines mean stronger |E|; parallel equally spaced field lines represent a uniform electric field.',
      },
      {
        id: 'ef-3',
        title: '3.3 Electric Dipoles & Parallel Plates',
        summary: 'Opposite-charge pairs and uniform capacitor fields follow distinct geometries.',
        body: [
          'An electric dipole consists of two equal and opposite charges +q and −q separated by a small distance d, characterized by dipole moment p = q d pointing from −q to +q. Far from the dipole, its electric field drops off faster than a point charge: as 1/r³ instead of 1/r².',
          'Between two large oppositely charged parallel conducting plates, edge fringing is negligible near the center and the electric field is remarkably uniform: constant in both magnitude and direction from the positive plate to the negative plate.',
        ],
        formulas: [
          {
            label: 'Electric Dipole Moment',
            equation: 'p = q d',
            variables: 'p points from −q to +q, SI unit C·m',
          },
        ],
        keyTakeaway:
          'Uniform fields give constant acceleration a = qE/m, producing parabolic trajectories identical to projectile motion in gravity.',
      },
    ],
    inlineChecks: [
      {
        id: 'ef-check-1',
        prompt:
          'An electron is released from rest in a uniform electric field pointing due East. Which way does the electron accelerate?',
        options: ['Due East', 'Due West', 'Due North', 'It remains stationary'],
        correctIndex: 1,
        explanation:
          'Since F = qE and the electron carries a negative charge (q = −e), the force and acceleration point opposite to E—due West.',
      },
      {
        id: 'ef-check-2',
        prompt: 'Why can two electric field lines never intersect at any point in empty space?',
        options: [
          'Charges repel field lines away from one another',
          'An intersection would imply two different directions for net E at the same point',
          'Field lines only exist in two dimensions',
          'Opposite charges cancel out lines before they cross',
        ],
        correctIndex: 1,
        explanation:
          'At any point in space (away from point charges), the net electric field is a single unique vector, so there can only be one tangent direction.',
      },
    ],
  },
  {
    id: 'electric-potential',
    order: 4,
    title: 'Electric Potential & Energy',
    subtitle: 'Potential energy U, scalar voltage V, work-energy theorem, and equipotential surfaces',
    durationMinutes: 20,
    difficulty: 'Intermediate',
    objectives: [
      'Distinguish electric potential energy U (Joules) from electric potential V (Volts).',
      'Compute total potential at a point by scalar addition V = Σ kqᵢ/rᵢ.',
      'Relate potential difference ΔV, work W = qΔV, and kinetic energy in electron-volts.',
      'Describe how equipotential contours relate geometrically to electric field lines.',
    ],
    simulationTitle: 'Equipotential Contour & Voltage Probe Lab',
    simulationDescription:
      'Visualize live scalar potential heatmaps, equipotential rings, and calculate work W = qΔV between any two probe points A and B.',
    sections: [
      {
        id: 'ep-1',
        title: '4.1 Electric Potential Energy & Scalar Potential',
        summary: 'Potential V is potential energy per unit charge—a scalar quantity.',
        body: [
          'Because the electrostatic force is conservative, work done moving a charge depends only on its endpoints, not the path taken. Two point charges separated by r store mutual electric potential energy U = k q₁ q₂ / r (taking U = 0 at r = ∞).',
          'Dividing potential energy by test charge q₀ defines electric potential V = U / q₀, measured in Volts (1 V = 1 J/C). Unlike electric field E, potential V is a scalar—meaning you simply add signed numbers (+ and −) without worrying about vector angles!',
        ],
        formulas: [
          {
            label: 'Point-Charge Potential',
            equation: 'V = Σ (k qᵢ / rᵢ)',
            variables: 'V in Volts (J/C); include the sign (+ or −) of each charge qᵢ',
          },
          {
            label: 'System Potential Energy (Pair)',
            equation: 'U = k q₁ q₂ / r',
            variables: 'Positive U = repulsive stored energy; Negative U = bound attractive system',
          },
        ],
        keyTakeaway:
          'Potential V can be zero halfway between +q and −q even while the electric field E is large and nonzero!',
      },
      {
        id: 'ep-2',
        title: '4.2 Work, Potential Difference & Electron-Volts',
        summary: 'Positive charges naturally move toward lower potential; negative charges toward higher.',
        body: [
          'When charge q moves from point A to point B through potential difference ΔV = V_B − V_A, the electric field does work W_elec = −q ΔV, while an external agent moving the charge without changing its kinetic energy must do work W_ext = +q ΔV.',
          'By energy conservation, a charge released from rest converts lost potential energy into kinetic energy: ΔK = −q ΔV. At atomic scales, energy is conveniently measured in electron-volts (1 eV = 1.602 × 10⁻¹⁹ J), the energy gained by an elementary charge accelerating through 1 V.',
        ],
        formulas: [
          {
            label: 'Work & Energy Conservation',
            equation: 'W_ext = q ΔV   |   ΔK = −q ΔV',
            variables: 'ΔV = V_final − V_initial in Volts; 1 eV = 1.602 × 10⁻¹⁹ J',
          },
        ],
        keyTakeaway:
          'Moving a charge along a constant-voltage surface requires zero net electrostatic work (W = 0).',
      },
      {
        id: 'ep-3',
        title: '4.3 Equipotentials & Field-Potential Gradient',
        summary: 'Field lines always cross equipotential surfaces at 90°, pointing downhill in V.',
        body: [
          'An equipotential surface is the locus of all points sharing the same electric potential V. Because ΔV = 0 along an equipotential, the electric field component tangent to the surface must be zero—meaning E is everywhere perpendicular to equipotential surfaces.',
          'Furthermore, E points in the direction of most rapid decrease in V: E_x = −∂V/∂x. In a uniform field, potential varies linearly with distance: ΔV = −E d, so |E| = |ΔV| / d.',
        ],
        formulas: [
          {
            label: 'Field from Potential (Uniform Field)',
            equation: 'E = −ΔV / Δx   (1 N/C = 1 V/m)',
            variables: 'E points from higher potential toward lower potential',
          },
        ],
        keyTakeaway:
          'Every conducting object in electrostatic equilibrium is an equipotential volume—all points inside and on its surface have the exact same V.',
      },
    ],
    inlineChecks: [
      {
        id: 'ep-check-1',
        prompt:
          'At the exact midpoint between a +5 µC charge and a −5 µC charge, what are V and E?',
        options: [
          'V = 0 and E = 0',
          'V = 0 and E ≠ 0',
          'V ≠ 0 and E = 0',
          'Both V and E depend on the test charge sign',
        ],
        correctIndex: 1,
        explanation:
          'The scalar potentials (+kQ/r and −kQ/r) sum to zero, while the two electric field vectors both point toward the negative charge and add constructively.',
      },
      {
        id: 'ep-check-2',
        prompt:
          'A proton moves from a region at V = +200 V to a region at V = +50 V under only the electric force. What happens to its kinetic energy?',
        options: [
          'Decreases by 150 eV',
          'Increases by 150 eV',
          'Remains unchanged',
          'Increases by 250 eV',
        ],
        correctIndex: 1,
        explanation:
          'ΔK = −q ΔV = −(+1 e)(50 V − 200 V) = +150 eV. Positive charges speed up when moving toward lower electric potential.',
      },
    ],
  },
  {
    id: 'gauss-law',
    order: 5,
    title: "Gauss's Law & Electric Flux",
    subtitle: 'Electric flux Φ_E, enclosed charge symmetry, conductors, and radial E(r) profiles',
    durationMinutes: 22,
    difficulty: 'Advanced',
    objectives: [
      'Calculate electric flux Φ_E = E A cosθ through open and closed surfaces.',
      "Apply Gauss's Law ∮ E·dA = Q_enc / ε₀ to find total flux regardless of surface shape.",
      'Derive E(r) inside and outside spherical shells, solid spheres, line charges, and sheets.',
      'Explain electrostatic shielding and why E = 0 inside a static conductor.',
    ],
    simulationTitle: 'Gaussian Surface & Flux Explorer',
    simulationDescription:
      'Tilt a planar area vector in a uniform field to compute flux, and probe closed spherical Gaussian shells with live E(r) vs. r curves.',
    sections: [
      {
        id: 'gl-1',
        title: '5.1 Electric Flux',
        summary: 'Flux counts the net number of field lines piercing a surface.',
        body: [
          'Electric flux Φ_E measures how much electric field passes through a surface area A. For a flat surface in a uniform field E, flux is the dot product Φ_E = E · A = E A cosθ, where θ is the angle between E and the outward surface normal vector A (perpendicular to the surface!).',
          'Watch out for the common trap: if a problem gives the angle between E and the flat plane itself (say α), then θ = 90° − α. When E is parallel to the surface (θ = 90°), flux is zero; when E passes straight through (θ = 0°), flux is maximized.',
        ],
        formulas: [
          {
            label: 'Uniform-Field Electric Flux',
            equation: 'Φ_E = E A cosθ',
            variables: 'θ is the angle between E and the surface NORMAL; SI unit N·m²/C',
          },
        ],
        keyTakeaway:
          'Always measure θ from the normal (perpendicular) to the surface—not from the surface plane itself.',
      },
      {
        id: 'gl-2',
        title: "5.2 Gauss's Law & Symmetry",
        summary: 'Total outward flux through any closed surface depends only on enclosed charge.',
        body: [
          "Gauss's Law states that the net outward electric flux through any closed surface (a Gaussian surface) equals the total enclosed charge divided by vacuum permittivity ε₀ = 8.854 × 10⁻¹² C²/(N·m²).",
          'Charges located outside the closed surface contribute ZERO net flux because every field line entering the closed surface also exits it. While Gauss’s Law is always true, it is easiest to solve for |E| when high symmetry (spherical, cylindrical, or planar) keeps |E| constant over the Gaussian surface.',
        ],
        formulas: [
          {
            label: "Gauss's Law (Integral Form)",
            equation: '∮ E · dA = Q_enc / ε₀',
            variables: 'ε₀ = 8.854 × 10⁻¹² C²/(N·m²); Q_enc is net charge strictly inside',
          },
          {
            label: 'Infinite Line Charge & Infinite Sheet',
            equation: 'E_line = λ / (2π ε₀ r)   |   E_sheet = σ / (2 ε₀)',
            variables: 'λ = linear charge density (C/m); σ = surface charge density (C/m²)',
          },
        ],
        keyTakeaway:
          'A spherical shell of radius R has E = 0 everywhere inside (r < R) and behaves like a point charge kQ/r² everywhere outside (r > R).',
      },
      {
        id: 'gl-3',
        title: '5.3 Conductors in Electrostatic Equilibrium',
        summary: 'Free charges migrate entirely to the outer surface, creating E = 0 inside.',
        body: [
          'Inside the conducting material of any static conductor, the electric field must be zero (E = 0); otherwise free electrons would still be accelerating. By drawing a Gaussian surface just beneath the conductor’s outer surface, Gauss’s Law proves Q_enc = 0—meaning ALL net charge resides on the exterior surface.',
          'Just outside a conductor’s surface, the electric field is perpendicular to the surface with magnitude E = σ / ε₀ (twice the field of a nonconducting sheet because field lines only exit outward into air, not into the metal interior).',
        ],
        keyTakeaway:
          'A hollow conducting enclosure shields its interior cavity from external electric fields—the principle behind a Faraday cage.',
      },
    ],
    inlineChecks: [
      {
        id: 'gl-check-1',
        prompt:
          'A +2 µC point charge sits at the center of a spherical Gaussian surface of radius R. If you double the radius to 2R, what happens to the total outward electric flux?',
        options: [
          'Decreases by a factor of 4',
          'Doubles',
          'Remains completely unchanged',
          'Increases by a factor of 4',
        ],
        correctIndex: 2,
        explanation:
          "By Gauss's Law, Φ_E = Q_enc / ε₀ depends only on the enclosed charge, not on the radius or shape of the Gaussian surface.",
      },
      {
        id: 'gl-check-2',
        prompt:
          'Inside a uniformly charged hollow conducting spherical shell (r < R), what is the electric field magnitude?',
        options: ['kQ / R²', 'kQ / r²', 'Zero everywhere inside', 'σ / (2ε₀)'],
        correctIndex: 2,
        explanation:
          'A spherical Gaussian surface of radius r < R encloses zero charge (Q_enc = 0), so by spherical symmetry E = 0 everywhere inside the shell.',
      },
    ],
  },
  {
    id: 'capacitors',
    order: 6,
    title: 'Capacitors & Dielectrics',
    subtitle: 'Capacitance geometry, stored energy, series/parallel networks, and dielectric effects',
    durationMinutes: 20,
    difficulty: 'Advanced',
    objectives: [
      'Calculate parallel-plate capacitance from plate area A, gap d, and dielectric constant κ.',
      'Compute charge Q and stored electrostatic energy U = ½CV² = Q²/(2C).',
      'Simplify series and parallel capacitor combinations to equivalent capacitance C_eq.',
      'Predict how inserting a dielectric changes C, Q, V, E, and U with battery connected vs. disconnected.',
    ],
    simulationTitle: 'Parallel-Plate Capacitor & Dielectric Bench',
    simulationDescription:
      'Adjust plate area, gap, voltage, and dielectric slabs while toggling battery connection to observe live Q, C, E, and stored energy U.',
    sections: [
      {
        id: 'cap-1',
        title: '6.1 Capacitance & Parallel-Plate Geometry',
        summary: 'Capacitance measures charge stored per Volt and depends solely on geometry & material.',
        body: [
          'A capacitor stores separated positive (+Q) and negative (−Q) charges across two conductors held at potential difference V. Capacitance is defined as C = Q / V, measured in Farads (1 F = 1 C/V).',
          'Crucially, for any fixed geometry, capacitance C is independent of V or Q: doubling the battery voltage doubles Q so the ratio Q/V stays constant. For parallel plates of area A separated by gap d with dielectric constant κ, C = κ ε₀ A / d.',
        ],
        formulas: [
          {
            label: 'Capacitance & Parallel-Plate Formula',
            equation: 'C = Q / V   |   C = κ ε₀ A / d',
            variables: 'κ ≥ 1 (vacuum κ = 1); A in m², d in m, C in Farads (F)',
          },
          {
            label: 'Stored Energy',
            equation: 'U = ½ Q V = ½ C V² = Q² / (2C)',
            variables: 'Energy U in Joules (J) is stored in the electric field between plates',
          },
        ],
        keyTakeaway:
          'Larger plate area A or higher dielectric κ increases C; larger plate separation d decreases C.',
      },
      {
        id: 'cap-2',
        title: '6.2 Series & Parallel Capacitor Networks',
        summary: 'Parallel adds directly; series adds reciprocally.',
        body: [
          'When capacitors are connected in parallel, they share the same voltage V across each branch while their charges add (Q_total = Q₁ + Q₂). Thus parallel capacitance adds linearly: C_eq = C₁ + C₂ + … (always larger than the biggest individual capacitor).',
          'When connected in series, the isolated inner plates force every capacitor to hold the exact same charge Q while their voltages add (V_total = V₁ + V₂). Thus series capacitance obeys reciprocal addition: 1/C_eq = 1/C₁ + 1/C₂ + … (always smaller than the smallest capacitor).',
        ],
        formulas: [
          {
            label: 'Parallel & Series Rules',
            equation: 'C_parallel = Σ Cᵢ   |   1 / C_series = Σ (1 / Cᵢ)',
            variables: 'Opposite of resistor rules: parallel increases C, series decreases C',
          },
        ],
        keyTakeaway:
          'In series: same Q, voltages divide inversely with C. In parallel: same V, charges divide proportionally with C.',
      },
      {
        id: 'cap-3',
        title: '6.3 Dielectrics: Battery Connected vs. Disconnected',
        summary: 'Check first which variable is locked: V (connected) or Q (isolated).',
        body: [
          'Inserting an insulating dielectric (κ > 1) always increases capacitance to C′ = κ C because induced dipoles partially oppose the internal electric field. What happens to Q, V, E, and U depends strictly on whether the battery stays attached.',
          'Case 1 — Battery Connected (V constant): The battery pushes additional charge onto the plates so Q′ = κ Q, E = V/d stays unchanged, and stored energy INCREASES to U′ = κ U.',
          'Case 2 — Battery Disconnected (Q constant): Charge is trapped on the plates, so voltage drops to V′ = V / κ, internal field drops to E′ = E / κ, and stored energy DECREASES to U′ = U / κ (the capacitor physically pulls the dielectric inward!).',
        ],
        keyTakeaway:
          'Battery connected ⇒ V fixed (U = ½CV² grows by κ). Battery disconnected ⇒ Q fixed (U = Q²/2C shrinks by κ).',
      },
    ],
    inlineChecks: [
      {
        id: 'cap-check-1',
        prompt:
          'An isolated (disconnected) charged parallel-plate capacitor has its plate separation d doubled. What happens to the stored energy U?',
        options: [
          'Halves (U / 2)',
          'Doubles (2U)',
          'Quadruples (4U)',
          'Stays constant',
        ],
        correctIndex: 1,
        explanation:
          'Because the capacitor is isolated, Q is constant. Doubling d halves capacitance (C′ = C/2). Using U = Q²/(2C), halving C doubles the stored energy (you do positive work pulling opposite plates apart).',
      },
      {
        id: 'cap-check-2',
        prompt:
          'A capacitor stays connected to a 12 V battery while a glass dielectric (κ = 4) is inserted. What happens to the charge Q on the plates?',
        options: ['Drops to Q / 4', 'Remains unchanged', 'Increases to 4Q', 'Increases to 16Q'],
        correctIndex: 2,
        explanation:
          'With V locked at 12 V and C increasing by κ = 4, Q = C V increases by a factor of 4.',
      },
    ],
  },
];
