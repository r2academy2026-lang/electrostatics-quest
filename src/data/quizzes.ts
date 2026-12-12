import { ModuleId, QuizQuestion } from '../types/electrostatics';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Module 1: Charge Basics
  {
    id: 'q-cb-1',
    moduleId: 'charge-basics',
    type: 'quantitative',
    question: 'Approximately how many excess electrons correspond to a net charge of −3.20 µC?',
    options: ['2.00 × 10¹³ electrons', '5.12 × 10¹³ electrons', '2.00 × 10¹⁹ electrons', '3.20 × 10¹² electrons'],
    correctIndex: 0,
    explanation:
      'n = |q| / e = (3.20 × 10⁻⁶ C) / (1.602 × 10⁻¹⁹ C) ≈ 2.00 × 10¹³ electrons.',
  },
  {
    id: 'q-cb-2',
    moduleId: 'charge-basics',
    type: 'quantitative',
    question:
      'Two identical metal spheres carry charges +10 µC and −4 µC. They are touched together and separated. What is the final charge on each sphere?',
    options: ['+7 µC', '+3 µC', '+6 µC', '−3 µC'],
    correctIndex: 1,
    explanation:
      'Total conserved charge is +10 µC + (−4 µC) = +6 µC. Shared equally between two identical spheres gives +3 µC each.',
  },
  {
    id: 'q-cb-3',
    moduleId: 'charge-basics',
    type: 'conceptual',
    question:
      'Which of the following charge values CANNOT exist in isolation on a macroscopic sphere?',
    options: ['+3.20 × 10⁻¹⁹ C', '−4.81 × 10⁻¹⁹ C', '+2.40 × 10⁻¹⁹ C', '−1.60 × 10⁻¹⁸ C'],
    correctIndex: 2,
    explanation:
      'Charge is quantized in multiples of e = 1.602 × 10⁻¹⁹ C. Dividing +2.40 × 10⁻¹⁹ C by e gives 1.5, which is not an integer.',
  },
  {
    id: 'q-cb-4',
    moduleId: 'charge-basics',
    type: 'conceptual',
    question:
      'A negatively charged ebonite rod is brought near (without touching) the knob of a neutral gold-leaf electroscope. Why do the leaves diverge?',
    options: [
      'Electrons are repelled down into the leaves, giving both leaves a net negative charge',
      'Protons travel up from the leaves into the knob',
      'Air ionizes around the rod and sprays positive ions onto the leaves',
      'The magnetic field of the rod pulls the leaves apart',
    ],
    correctIndex: 0,
    explanation:
      'By electrostatic induction/polarization, the negative rod repels mobile conduction electrons downward into both gold leaves, which repel each other.',
  },
  {
    id: 'q-cb-5',
    moduleId: 'charge-basics',
    type: 'conceptual',
    question:
      'A charged plastic comb picks up small neutral bits of dry paper. What is the primary mechanism?',
    options: [
      'Conduction of charge across the air gap',
      'Dielectric polarization of the paper molecules',
      'Gravitational attraction enhanced by static charge',
      'Nuclear exchange of protons',
    ],
    correctIndex: 1,
    explanation:
      'The comb polarizes bound charges inside the insulating paper, pulling opposite induced charges slightly closer to the comb so net attraction occurs.',
  },

  // Module 2: Coulomb's Law
  {
    id: 'q-cl-1',
    moduleId: 'coulombs-law',
    type: 'quantitative',
    question:
      'Two point charges +2.0 µC and +3.0 µC are 0.30 m apart in vacuum. What is the magnitude of the repulsive force between them?',
    options: ['0.18 N', '0.60 N', '1.80 N', '0.060 N'],
    correctIndex: 1,
    explanation:
      'F = k |q₁q₂| / r² = (8.99 × 10⁹)(2.0 × 10⁻⁶)(3.0 × 10⁻⁶) / (0.30)² = 0.0539 / 0.09 ≈ 0.60 N.',
  },
  {
    id: 'q-cl-2',
    moduleId: 'coulombs-law',
    type: 'conceptual',
    question:
      'Two charges attract each other with force F. If the magnitude of each charge is doubled and the distance between them is halved, the new force is:',
    options: ['2F', '4F', '8F', '16F'],
    correctIndex: 3,
    explanation:
      'F_new = k(2q₁)(2q₂)/(r/2)² = (4 / 0.25) F = 16F.',
  },
  {
    id: 'q-cl-3',
    moduleId: 'coulombs-law',
    type: 'quantitative',
    question:
      'Charge q₁ = +4.0 µC is at x = 0 and q₂ = +16 µC is at x = 0.90 m. At what x-coordinate between them is the net force on a test charge zero?',
    options: ['x = 0.18 m', 'x = 0.30 m', 'x = 0.45 m', 'x = 0.60 m'],
    correctIndex: 1,
    explanation:
      '4/x² = 16/(0.90 − x)² ⇒ (0.90 − x)/x = 2 ⇒ 0.90 = 3x ⇒ x = 0.30 m (closer to the smaller +4.0 µC charge).',
  },
  {
    id: 'q-cl-4',
    moduleId: 'coulombs-law',
    type: 'quantitative',
    question:
      'At the corner of a square of side a, a charge +q experiences equal perpendicular forces F₀ from two adjacent +q charges. What is the magnitude of their vector sum?',
    options: ['2 F₀', 'F₀ / 2', '√2 F₀', '0'],
    correctIndex: 2,
    explanation:
      'Two perpendicular vectors of equal magnitude F₀ add via the Pythagorean theorem to √(F₀² + F₀²) = √2 F₀.',
  },
  {
    id: 'q-cl-5',
    moduleId: 'coulombs-law',
    type: 'conceptual',
    question:
      'A +1 µC charge and a +100 µC charge are 1 m apart. How does the force on the +1 µC charge compare to the force on the +100 µC charge?',
    options: [
      'They have equal magnitude and opposite directions',
      'The +1 µC charge feels 100× greater force',
      'The +100 µC charge feels 100× greater force',
      'The forces point in the same direction',
    ],
    correctIndex: 0,
    explanation:
      'Coulomb interaction is a Newton Third Law action-reaction pair: equal magnitudes and opposite directions.',
  },

  // Module 3: Electric Field
  {
    id: 'q-ef-1',
    moduleId: 'electric-field',
    type: 'quantitative',
    question:
      'A point charge of −3.0 nC experiences a downward force of 6.0 × 10⁻⁵ N. What are the magnitude and direction of the electric field at that point?',
    options: [
      '2.0 × 10⁴ N/C downward',
      '2.0 × 10⁴ N/C upward',
      '1.8 × 10⁻¹³ N/C upward',
      '5.0 × 10⁻⁵ N/C downward',
    ],
    correctIndex: 1,
    explanation:
      '|E| = |F| / |q| = (6.0 × 10⁻⁵) / (3.0 × 10⁻⁹) = 2.0 × 10⁴ N/C. Because q is negative, E points opposite to F (upward).',
  },
  {
    id: 'q-ef-2',
    moduleId: 'electric-field',
    type: 'quantitative',
    question:
      'What is the electric field magnitude at a distance of 2.0 m from a +4.0 µC point charge?',
    options: ['1.8 × 10⁴ N/C', '9.0 × 10³ N/C', '3.6 × 10⁴ N/C', '4.5 × 10³ N/C'],
    correctIndex: 1,
    explanation:
      'E = k q / r² = (8.99 × 10⁹)(4.0 × 10⁻⁶) / (2.0)² ≈ 9.0 × 10³ N/C.',
  },
  {
    id: 'q-ef-3',
    moduleId: 'electric-field',
    type: 'conceptual',
    question:
      'At great distances r along the axis of an electric dipole, how does the electric field magnitude vary with r?',
    options: ['1 / r', '1 / r²', '1 / r³', 'Constant independent of r'],
    correctIndex: 2,
    explanation:
      'Because +q and −q nearly cancel at large r, the net dipole field decays faster than a monopole, scaling as 1 / r³.',
  },
  {
    id: 'q-ef-4',
    moduleId: 'electric-field',
    type: 'conceptual',
    question:
      'In a field-line sketch, 12 lines leave charge Q₁ and 4 lines terminate on charge Q₂. What is the ratio Q₁ / Q₂?',
    options: ['+3', '−3', '+1/3', '−1/3'],
    correctIndex: 1,
    explanation:
      'Lines leaving Q₁ mean Q₁ > 0; lines entering Q₂ mean Q₂ < 0. The ratio of line counts is 12 / 4 = 3, so Q₁ / Q₂ = −3.',
  },
  {
    id: 'q-ef-5',
    moduleId: 'electric-field',
    type: 'conceptual',
    question:
      'A proton enters a uniform vertical electric field horizontally with velocity v₀. Neglecting gravity, what path does it follow inside the field?',
    options: ['A straight diagonal line', 'A circle', 'A parabola', 'A hyperbola'],
    correctIndex: 2,
    explanation:
      'Constant horizontal velocity combined with constant vertical acceleration a = eE/m produces a parabolic trajectory.',
  },

  // Module 4: Electric Potential
  {
    id: 'q-ep-1',
    moduleId: 'electric-potential',
    type: 'quantitative',
    question:
      'Two point charges +5.0 nC and −2.0 nC are each 0.30 m from point P. What is the net electric potential V at point P?',
    options: ['+90 V', '+210 V', '−90 V', '+30 V'],
    correctIndex: 0,
    explanation:
      'V = k(q₁ + q₂)/r = (8.99 × 10⁹)(5.0 × 10⁻⁹ − 2.0 × 10⁻⁹) / 0.30 ≈ +90 V.',
  },
  {
    id: 'q-ep-2',
    moduleId: 'electric-potential',
    type: 'quantitative',
    question:
      'How much work is required by an external force to move a +2.0 µC charge from a point at 100 V to a point at 400 V at constant speed?',
    options: ['0.20 mJ', '0.60 mJ', '0.80 mJ', '1.00 mJ'],
    correctIndex: 1,
    explanation:
      'W_ext = q (V_B − V_A) = (2.0 × 10⁻⁶ C)(400 V − 100 V) = 6.0 × 10⁻⁴ J = 0.60 mJ.',
  },
  {
    id: 'q-ep-3',
    moduleId: 'electric-potential',
    type: 'conceptual',
    question:
      'If the electric potential V is constant throughout a three-dimensional region of space, what can you conclude about the electric field E in that region?',
    options: [
      'E is large and uniform',
      'E is zero everywhere in that region',
      'E points radially outward',
      'E is proportional to V',
    ],
    correctIndex: 1,
    explanation:
      'Since E = −∇V (rate of spatial change of V), if V does not change with position, E must be zero everywhere in that region.',
  },
  {
    id: 'q-ep-4',
    moduleId: 'electric-potential',
    type: 'quantitative',
    question:
      'Parallel plates separated by 4.0 mm have a potential difference of 200 V. What is the electric field strength between them?',
    options: ['800 V/m', '5.0 × 10⁴ V/m', '50 V/m', '2.0 × 10⁴ V/m'],
    correctIndex: 1,
    explanation:
      'E = ΔV / d = 200 V / (4.0 × 10⁻³ m) = 5.0 × 10⁴ V/m.',
  },
  {
    id: 'q-ep-5',
    moduleId: 'electric-potential',
    type: 'conceptual',
    question:
      'Which statement accurately describes the relationship between electric field lines and equipotential surfaces?',
    options: [
      'Field lines are always parallel to equipotentials',
      'Field lines always intersect equipotentials at 90° and point toward lower V',
      'Field lines always point toward higher V',
      'Equipotential surfaces can intersect each other at right angles',
    ],
    correctIndex: 1,
    explanation:
      'Zero work is done along an equipotential, so E has no component tangent to it—it must cross at 90° pointing toward decreasing potential.',
  },

  // Module 5: Gauss's Law
  {
    id: 'q-gl-1',
    moduleId: 'gauss-law',
    type: 'quantitative',
    question:
      'A uniform electric field of 600 N/C makes an angle of 30° with the plane of a flat 0.50 m² sheet. What is the electric flux through the sheet?',
    options: ['300 N·m²/C', '260 N·m²/C', '150 N·m²/C', '0 N·m²/C'],
    correctIndex: 2,
    explanation:
      'If the angle with the plane is 30°, the angle with the surface NORMAL is θ = 90° − 30° = 60°. Φ_E = E A cos(60°) = 600 × 0.50 × 0.5 = 150 N·m²/C.',
  },
  {
    id: 'q-gl-2',
    moduleId: 'gauss-law',
    type: 'conceptual',
    question:
      'A point charge +q is located at the center of a cube. What is the electric flux through ONE face of the cube?',
    options: ['q / ε₀', 'q / (4ε₀)', 'q / (6ε₀)', 'Zero'],
    correctIndex: 2,
    explanation:
      'Total flux through all 6 identical faces is q / ε₀ by Gauss’s Law. By symmetry, each single face receives 1/6 of the total: q / (6ε₀).',
  },
  {
    id: 'q-gl-3',
    moduleId: 'gauss-law',
    type: 'conceptual',
    question:
      'A closed Gaussian surface encloses +5 µC and −5 µC, while a +20 µC charge sits just outside it. What is the net outward flux?',
    options: ['+20 µC / ε₀', '+25 µC / ε₀', 'Zero', '−5 µC / ε₀'],
    correctIndex: 2,
    explanation:
      'Q_enc = +5 µC + (−5 µC) = 0. External charges (+20 µC) contribute zero net flux through any closed surface.',
  },
  {
    id: 'q-gl-4',
    moduleId: 'gauss-law',
    type: 'conceptual',
    question:
      'Inside a solid insulating sphere of radius R with uniform volume charge density ρ, how does the electric field E(r) depend on r (for r < R)?',
    options: [
      'Zero everywhere inside',
      'Proportional to r (linear increase from center)',
      'Proportional to 1 / r²',
      'Constant nonzero value',
    ],
    correctIndex: 1,
    explanation:
      'Q_enc scales as r³ while Gaussian area scales as r², giving E = Q_enc/(4πε₀r²) = ρ r / (3ε₀) ∝ r.',
  },
  {
    id: 'q-gl-5',
    moduleId: 'gauss-law',
    type: 'conceptual',
    question:
      'A hollow metal sphere carries a total charge of +10 µC. What is the electric field at a point halfway from the center to the inner wall?',
    options: ['k(10 µC)/(R/2)²', 'Zero', 'σ / ε₀', 'σ / (2ε₀)'],
    correctIndex: 1,
    explanation:
      'All charge resides on the outer surface of a conductor in equilibrium; Q_enc inside the hollow cavity is zero, so E = 0.',
  },

  // Module 6: Capacitors
  {
    id: 'q-cap-1',
    moduleId: 'capacitors',
    type: 'quantitative',
    question:
      'A 10 µF capacitor and a 15 µF capacitor are connected in series. What is their equivalent capacitance?',
    options: ['25 µF', '12.5 µF', '6.0 µF', '5.0 µF'],
    correctIndex: 2,
    explanation:
      '1/C_eq = 1/10 + 1/15 = 5/30 = 1/6 ⇒ C_eq = 6.0 µF.',
  },
  {
    id: 'q-cap-2',
    moduleId: 'capacitors',
    type: 'quantitative',
    question:
      'A parallel-plate capacitor has capacitance 20 pF. If plate area is doubled and separation is halved, what is the new capacitance?',
    options: ['20 pF', '40 pF', '80 pF', '5.0 pF'],
    correctIndex: 2,
    explanation:
      'C = ε₀ A / d. Doubling A and halving d multiplies C by 2 / (1/2) = 4, giving 80 pF.',
  },
  {
    id: 'q-cap-3',
    moduleId: 'capacitors',
    type: 'quantitative',
    question:
      'A 4.0 µF capacitor stores 0.18 mJ of energy. What is the voltage across its plates?',
    options: ['3.0 V', '9.5 V', '90 V', '45 V'],
    correctIndex: 1,
    explanation:
      'U = ½ C V² ⇒ V = √(2U / C) = √(2 × 0.18 × 10⁻³ / 4.0 × 10⁻⁶) = √90 ≈ 9.5 V.',
  },
  {
    id: 'q-cap-4',
    moduleId: 'capacitors',
    type: 'conceptual',
    question:
      'An air capacitor is charged to 24 V and disconnected from the battery. A dielectric slab (κ = 3) is then slid completely between the plates. What is the new voltage across the capacitor?',
    options: ['72 V', '24 V', '8.0 V', '2.7 V'],
    correctIndex: 2,
    explanation:
      'Disconnected means Q is constant. Since C′ = 3C, V′ = Q / C′ = V / 3 = 24 V / 3 = 8.0 V.',
  },
  {
    id: 'q-cap-5',
    moduleId: 'capacitors',
    type: 'conceptual',
    question:
      'Three identical capacitors are connected in parallel across a 10 V battery, storing total energy U_p. If reconnected in series across the same 10 V battery, what is the total stored energy?',
    options: ['U_p / 9', 'U_p / 3', '3 U_p', '9 U_p'],
    correctIndex: 0,
    explanation:
      'Parallel gives C_p = 3C; series gives C_s = C/3, so C_s = C_p / 9. At fixed V, U = ½ C V² scales directly with C, yielding U_p / 9.',
  },
];

export function buildMasteryExam(count = 15): QuizQuestion[] {
  const byModule: Record<ModuleId, QuizQuestion[]> = {
    'charge-basics': [],
    'coulombs-law': [],
    'electric-field': [],
    'electric-potential': [],
    'gauss-law': [],
    capacitors: [],
  };
  for (const q of QUIZ_QUESTIONS) {
    byModule[q.moduleId].push(q);
  }
  const modules = Object.keys(byModule) as ModuleId[];
  const picked: QuizQuestion[] = [];
  // Pick 2-3 from each module so every topic is represented fairly
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  for (const m of modules) {
    const shuffled = shuffle(byModule[m]);
    picked.push(...shuffled.slice(0, 2));
  }
  const remainingPool = shuffle(QUIZ_QUESTIONS.filter((q) => !picked.some((p) => p.id === q.id)));
  while (picked.length < count && remainingPool.length > 0) {
    const next = remainingPool.pop();
    if (next) picked.push(next);
  }
  return shuffle(picked);
}
